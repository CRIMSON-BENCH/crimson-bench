import { NextResponse } from 'next/server'
import { isClaudeConfigured, AiNotConfiguredError } from '@crimson-bench/core/ai'
import { meteredRun } from '@/lib/metered'
import { InsufficientTokensError, WalletNotConfiguredError } from '@crimson-bench/core/wallet'
import { resolveApiKeyUser } from '@/lib/api-auth'
import { aiPausedForApp } from '@/lib/ai-guard'
import { getToolSystem } from '@/lib/api-tools'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Public REST API (BUILD-SPEC §3.9): run any tool (agent or generator) by its stable name —
 *  the same tools the MCP server exposes, over REST. Bearer API key → the owning user's token
 *  wallet; metering, AI-pause, and insufficient-token handling match /api/v1/agents/run. */
export async function POST(req: Request) {
  const userId = await resolveApiKeyUser(req)
  if (!userId) return NextResponse.json({ error: 'invalid_api_key' }, { status: 401 })

  const body = (await req.json().catch(() => null)) as { tool?: string; input?: string } | null
  const name = (body?.tool || '').trim()
  const system = name ? getToolSystem(name) : null
  if (!system) return NextResponse.json({ error: 'unknown_tool' }, { status: 404 })
  const input = (body?.input || '').trim()
  if (!input) return NextResponse.json({ error: 'input_required' }, { status: 400 })

  if (await aiPausedForApp()) return NextResponse.json({ error: 'ai_paused' }, { status: 503 })
  if (!isClaudeConfigured()) return NextResponse.json({ error: 'ai_unconfigured' }, { status: 503 })

  try {
    const out = await meteredRun({
      tier: 'standard',
      userId,
      feature: `api:tool:${name}`,
      system,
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
    return NextResponse.json({ error: 'tool_error' }, { status: 500 })
  }
}
