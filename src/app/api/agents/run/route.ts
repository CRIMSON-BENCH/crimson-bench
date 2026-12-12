import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { isClaudeConfigured, AiNotConfiguredError } from '@crimson-bench/core/ai'
import { meteredRun } from '@/lib/metered'
import { InsufficientTokensError, WalletNotConfiguredError } from '@crimson-bench/core/wallet'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import { getAgent, type Agent } from '@/lib/agents'
import { APP_ID } from '@/lib/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Deterministic, capped preview for anonymous users — no paid AI (§3.3). */
function preview(agent: Agent, input: string): string {
  return [
    `${agent.name} — preview`,
    '',
    `For your input: "${input.slice(0, 160)}${input.length > 160 ? '…' : ''}"`,
    '',
    'A live run would deliver:',
    ...agent.inside.map((i) => `• ${i}`),
    '',
    'Sign in and add tokens to run this agent live on your exact situation.',
  ].join('\n')
}

async function aiPausedForApp(): Promise<boolean> {
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) return false
    const sb = createClient(url, key, { auth: { persistSession: false } })
    const { data } = await sb.from('app_flags').select('ai_paused').eq('app_id', APP_ID).maybeSingle()
    return !!data?.ai_paused
  } catch {
    return false
  }
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { slug?: string; input?: string } | null
  const agent = body?.slug ? getAgent(body.slug) : undefined
  if (!agent) return NextResponse.json({ error: 'unknown_agent' }, { status: 404 })
  const input = (body?.input || '').trim()
  if (!input) return NextResponse.json({ error: 'input_required' }, { status: 400 })

  // Anonymous → capped deterministic preview (no paid AI).
  const userId = await getAuthedUserId().catch(() => null)
  if (!userId) return NextResponse.json({ output: preview(agent, input), preview: true, needsAuth: true })

  if (await aiPausedForApp()) return NextResponse.json({ output: '', paused: true })
  if (!isClaudeConfigured()) return NextResponse.json({ output: '', unconfigured: true })

  try {
    const out = await meteredRun({
      tier: 'standard',
      userId,
      feature: `agent:${agent.slug}`,
      system: agent.systemPrompt,
      prompt: input,
      maxTokens: 900,
    })
    return NextResponse.json({ output: out.text, model: out.model, tokensCharged: out.tokensCharged })
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return NextResponse.json({ error: 'insufficient_tokens', upsellUrl: e.upsellUrl ?? null }, { status: 402 })
    }
    if (e instanceof AiNotConfiguredError || e instanceof WalletNotConfiguredError) {
      return NextResponse.json({ output: '', unconfigured: true })
    }
    return NextResponse.json({ error: 'agent_error' }, { status: 500 })
  }
}
