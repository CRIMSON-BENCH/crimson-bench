import { NextResponse } from 'next/server'
import { isClaudeConfigured, AiNotConfiguredError } from '@crimson-bench/core/ai'
import { meteredRun } from '@/lib/metered'
import { InsufficientTokensError, WalletNotConfiguredError } from '@crimson-bench/core/wallet'
import { resolveApiKeyUser } from '@/lib/api-auth'
import { aiPausedForApp } from '@/lib/ai-guard'
import { getAgent } from '@/lib/agents'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Public REST API (§3.9): run an agent. Bearer API key → the owning user's token wallet. */
export async function POST(req: Request) {
  const userId = await resolveApiKeyUser(req)
  if (!userId) return NextResponse.json({ error: 'invalid_api_key' }, { status: 401 })

  const body = (await req.json().catch(() => null)) as { slug?: string; input?: string } | null
  const agent = body?.slug ? getAgent(body.slug) : undefined
  if (!agent) return NextResponse.json({ error: 'unknown_agent' }, { status: 404 })
  const input = (body?.input || '').trim()
  if (!input) return NextResponse.json({ error: 'input_required' }, { status: 400 })

  if (await aiPausedForApp()) return NextResponse.json({ error: 'ai_paused' }, { status: 503 })
  if (!isClaudeConfigured()) return NextResponse.json({ error: 'ai_unconfigured' }, { status: 503 })

  try {
    const out = await meteredRun({
      tier: 'standard',
      userId,
      feature: `api:agent:${agent.slug}`,
      system: agent.systemPrompt,
      prompt: input,
      maxTokens: 900,
    })
    return NextResponse.json({ output: out.text, model: out.model, tokensCharged: out.tokensCharged, ref: out.ref })
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return NextResponse.json({ error: 'insufficient_tokens', upsellUrl: e.upsellUrl ?? null }, { status: 402 })
    }
    if (e instanceof AiNotConfiguredError || e instanceof WalletNotConfiguredError) {
      return NextResponse.json({ error: 'ai_unconfigured' }, { status: 503 })
    }
    return NextResponse.json({ error: 'agent_error' }, { status: 500 })
  }
}
