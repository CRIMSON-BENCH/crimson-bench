import { NextResponse } from 'next/server'
import { isClaudeConfigured, AiNotConfiguredError } from '@crimson-bench/core/ai'
import { meteredRun } from '@/lib/metered'
import { InsufficientTokensError, WalletNotConfiguredError } from '@crimson-bench/core/wallet'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import { aiPausedForApp } from '@/lib/ai-guard'
import { APP_ID } from '@/lib/app'
import { executeCapability, adapterFor, capabilityFor, deepLink } from '@/lib/cross-app'
import { CIB_SYSTEM_PROMPT } from '@/lib/company-in-a-box'
import { INSTANT_COMPANY_SYSTEM_PROMPT } from '@/lib/instant-company'
import { saveGeneration } from '@/lib/generations'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Run ONE concierge step. The hub's own capabilities execute in-process (metered Claude) — no
// HTTP self-call, so they work locally and don't depend on NEXT_PUBLIC_SITE_URL. Sibling apps run
// over their wired /api/v1 (executeCapability), or hand back a deep link when not wired yet.
const CB_CAP: Record<string, { system: string; maxTokens: number }> = {
  agent: {
    system:
      'You are a seasoned fractional operator at The Crimson Bench — CFO, COO, or Head of Growth as the request fits. Give a sharp, specific, immediately usable answer with concrete numbers, steps, or structure. Lead with the outcome. No disclaimers, no hedging.',
    maxTokens: 900,
  },
  company: { system: CIB_SYSTEM_PROMPT, maxTokens: 1200 },
  instant: { system: INSTANT_COMPANY_SYSTEM_PROMPT, maxTokens: 1000 },
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as
    | { appId?: string; capabilityKey?: string; input?: string }
    | null
  const appId = (body?.appId || '').trim()
  const capabilityKey = (body?.capabilityKey || '').trim()
  const input = (body?.input || '').trim()
  if (!appId || !capabilityKey || !input) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  }

  const userId = await getAuthedUserId().catch(() => null)
  if (!userId) return NextResponse.json({ error: 'not_authenticated' }, { status: 401 })
  if (await aiPausedForApp()) return NextResponse.json({ paused: true })

  try {
    if (appId === APP_ID) {
      if (!isClaudeConfigured()) return NextResponse.json({ unconfigured: true })
      const cap = CB_CAP[capabilityKey] ?? CB_CAP.agent
      const out = await meteredRun({
        tier: 'standard',
        userId,
        feature: `concierge:cb:${capabilityKey}`,
        system: cap.system,
        prompt: input,
        maxTokens: cap.maxTokens,
      })
      // Persist to the user's Workspace so the answer is revisitable (flagship: stateful hub).
      // Best-effort — never blocks or fails the response.
      void saveGeneration({
        userId,
        feature: `concierge:${capabilityKey}`,
        title: input,
        input,
        output: out.text,
        model: out.model,
      })
      return NextResponse.json({
        executed: true,
        appId,
        text: out.text,
        tokensCharged: out.tokensCharged,
        model: out.model,
      })
    }

    const result = await executeCapability({ appId, capabilityKey, input, userId, campaign: 'concierge' })
    if (result.executed) {
      return NextResponse.json({ executed: true, appId, result: result.result })
    }
    return NextResponse.json({
      executed: false,
      appId,
      appName: adapterFor(appId)?.name ?? appId,
      capability: capabilityFor(appId, capabilityKey)?.label ?? capabilityKey,
      deepLink: result.deepLink ?? deepLink(appId, 'concierge'),
    })
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return NextResponse.json({ error: 'insufficient_tokens', upsellUrl: e.upsellUrl ?? null }, { status: 402 })
    }
    if (e instanceof AiNotConfiguredError || e instanceof WalletNotConfiguredError) {
      return NextResponse.json({ unconfigured: true })
    }
    return NextResponse.json({ error: 'run_error' }, { status: 500 })
  }
}
