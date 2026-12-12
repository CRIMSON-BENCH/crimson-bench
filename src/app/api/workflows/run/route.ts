import { NextResponse } from 'next/server'
import { isClaudeConfigured, AiNotConfiguredError } from '@crimson-bench/core/ai'
import { meteredRun } from '@/lib/metered'
import { InsufficientTokensError, WalletNotConfiguredError } from '@crimson-bench/core/wallet'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import { aiPausedForApp } from '@/lib/ai-guard'
import { getWorkflow, type Workflow } from '@/lib/workflows'
import { adapterFor, deepLink, executeCapability } from '@/lib/cross-app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function resolveSteps(wf: Workflow) {
  return wf.steps.map((s) => {
    const adapter = adapterFor(s.appId)
    return {
      appId: s.appId,
      appName: adapter?.name ?? s.appId,
      label: s.label,
      description: s.description,
      live: !!adapter?.live,
      deepLink: deepLink(s.appId, `workflow:${wf.slug}`),
    }
  })
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { slug?: string; input?: string } | null
  const wf = body?.slug ? getWorkflow(body.slug) : undefined
  if (!wf) return NextResponse.json({ error: 'unknown_workflow' }, { status: 404 })
  const input = (body?.input || '').trim()
  const steps = resolveSteps(wf)

  const userId = await getAuthedUserId().catch(() => null)
  if (!userId) {
    return NextResponse.json({
      preview: true,
      needsAuth: true,
      summary: `${wf.name}: ${wf.tagline} Sign in and add tokens to run it tailored to your situation.`,
      steps,
    })
  }

  if (await aiPausedForApp()) return NextResponse.json({ paused: true })
  if (!isClaudeConfigured()) return NextResponse.json({ unconfigured: true, summary: wf.tagline, steps })

  try {
    const system = [
      `You are the Crimson Concierge running the "${wf.name}" cross-app workflow: ${wf.tagline}`,
      'The fixed steps are:',
      ...wf.steps.map((s, i) => `${i + 1}. [${s.appId}] ${s.label} — ${s.description}`),
      'Write a short, confident run plan tailored to the user context below: what to do at each step and what to carry forward between apps. No disclaimers.',
    ].join('\n')
    const out = await meteredRun({
      tier: 'standard',
      userId,
      feature: `workflow:${wf.slug}`,
      system,
      prompt: input || `Run the ${wf.name} workflow for a typical user.`,
      maxTokens: 800,
    })

    // Execute any live steps (e.g. CB-local) so the run genuinely advances; the rest hand off
    // via the resolved deep links.
    const executions = await Promise.all(
      wf.steps.map(async (s) => {
        const r = await executeCapability({ appId: s.appId, capabilityKey: s.capabilityKey, input: input || wf.name, userId, campaign: `workflow:${wf.slug}` })
        return { appId: s.appId, executed: r.executed }
      })
    )

    return NextResponse.json({
      summary: out.text,
      steps,
      executedApps: executions.filter((e) => e.executed).map((e) => e.appId),
      tokensCharged: out.tokensCharged,
      model: out.model,
    })
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return NextResponse.json({ error: 'insufficient_tokens', upsellUrl: e.upsellUrl ?? null }, { status: 402 })
    }
    if (e instanceof AiNotConfiguredError || e instanceof WalletNotConfiguredError) {
      return NextResponse.json({ unconfigured: true, summary: wf.tagline, steps })
    }
    return NextResponse.json({ error: 'workflow_error' }, { status: 500 })
  }
}
