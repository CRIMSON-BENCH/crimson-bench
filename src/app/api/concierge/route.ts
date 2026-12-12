import { NextResponse } from 'next/server'
import { isClaudeConfigured, AiNotConfiguredError } from '@crimson-bench/core/ai'
import { meteredRun } from '@/lib/metered'
import { InsufficientTokensError, WalletNotConfiguredError } from '@crimson-bench/core/wallet'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import { aiPausedForApp } from '@/lib/ai-guard'
import {
  allAdapters,
  routeIntent,
  capabilityFor,
  deepLink,
  executeCapability,
  adapterFor,
} from '@/lib/cross-app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface PlanStep {
  appId: string
  capabilityKey: string
  why: string
}
interface ConciergePlan {
  summary: string
  primaryAppId: string
  steps: PlanStep[]
}

/** Resolve a plan's steps to runnable links / executions (deep-link where an app isn't wired). */
function resolveSteps(steps: PlanStep[]) {
  return steps.map((s) => {
    const adapter = adapterFor(s.appId)
    const cap = capabilityFor(s.appId, s.capabilityKey)
    return {
      appId: s.appId,
      appName: adapter?.name ?? s.appId,
      capability: cap?.label ?? s.capabilityKey,
      why: s.why,
      live: !!adapter?.live,
      deepLink: deepLink(s.appId, 'concierge'),
    }
  })
}

/** Deterministic routing for anonymous/free — no paid AI (§3.3). */
function preview(input: string) {
  const routed = routeIntent(input)
  const adapter = adapterFor(routed.appId)
  const cap = capabilityFor(routed.appId, routed.capabilityKey)
  return {
    preview: true,
    needsAuth: true,
    summary: `This looks like a job for ${adapter?.name ?? 'The Crimson Bench'} — ${cap?.verb ?? 'an operator agent'}.`,
    steps: resolveSteps([{ appId: routed.appId, capabilityKey: routed.capabilityKey, why: 'Best-matched app for your request.' }]),
  }
}

function systemPrompt(): string {
  const lines = allAdapters().map(
    (a) => `- ${a.id} (${a.name}): ${a.blurb}. Can: ${a.capabilities.map((c) => `${c.key}=${c.verb}`).join('; ') || 'route only'}.`
  )
  return [
    'You are the Crimson Concierge — the single assistant across The Crimson Bench ecosystem of seven apps.',
    'Given a user request, produce a concise orchestration plan: which app(s) to use, in order, and why.',
    'Only use these apps and capability keys:',
    ...lines,
    'Return STRICT JSON: {"summary": string, "primaryAppId": string, "steps": [{"appId": string, "capabilityKey": string, "why": string}]}.',
    'Keep steps to the 1–4 that actually move the user forward. summary is one or two sentences, confident and specific. No disclaimers.',
  ].join('\n')
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { input?: string } | null
  const input = (body?.input || '').trim()
  if (!input) return NextResponse.json({ error: 'input_required' }, { status: 400 })

  const userId = await getAuthedUserId().catch(() => null)
  if (!userId) return NextResponse.json(preview(input))

  if (await aiPausedForApp()) return NextResponse.json({ paused: true })
  if (!isClaudeConfigured()) return NextResponse.json({ unconfigured: true, ...preview(input) })

  try {
    const out = await meteredRun<ConciergePlan>({
      tier: 'standard',
      userId,
      feature: 'concierge',
      system: systemPrompt(),
      prompt: input,
      json: true,
      maxTokens: 700,
    })
    const plan = out.data
    if (!plan || !Array.isArray(plan.steps)) {
      return NextResponse.json({ summary: out.text, steps: [], tokensCharged: out.tokensCharged })
    }

    // Full cross-app execution: run the primary step where its app is live; otherwise the
    // resolved steps carry deep links so the user continues in the right app.
    let executed: unknown = null
    const primary = plan.steps.find((s) => s.appId === plan.primaryAppId) ?? plan.steps[0]
    if (primary) {
      const result = await executeCapability({
        appId: primary.appId,
        capabilityKey: primary.capabilityKey,
        input,
        userId,
        campaign: 'concierge',
      })
      if (result.executed) executed = result.result
    }

    return NextResponse.json({
      summary: plan.summary,
      steps: resolveSteps(plan.steps),
      executed,
      tokensCharged: out.tokensCharged,
      model: out.model,
    })
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return NextResponse.json({ error: 'insufficient_tokens', upsellUrl: e.upsellUrl ?? null }, { status: 402 })
    }
    if (e instanceof AiNotConfiguredError || e instanceof WalletNotConfiguredError) {
      return NextResponse.json({ unconfigured: true, ...preview(input) })
    }
    return NextResponse.json({ error: 'concierge_error' }, { status: 500 })
  }
}
