import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { isClaudeConfigured, AiNotConfiguredError } from '@crimson-bench/core/ai'
import { meteredRun } from '@/lib/metered'
import { InsufficientTokensError, WalletNotConfiguredError } from '@crimson-bench/core/wallet'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import { APP_ID } from '@/lib/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface Body {
  tool: string
  inputs: Record<string, number>
  results: Record<string, string>
  question?: string
  tier?: 'free' | 'pro'
}

/** Templated, deterministic operator read for FREE tools — no model call, ever (§3.3). */
function deterministicAnalysis(b: Body): string {
  const entries = Object.entries(b.results)
  const bullets = entries.map(([k, v]) => `• ${k}: ${v}`).join('\n')
  const headline = entries[0]
  const lead = headline
    ? `Your ${b.tool.toLowerCase()} lands at ${headline[1]} (${headline[0]}).`
    : `Here is the read on your ${b.tool.toLowerCase()}.`
  return [
    `Operator's read — ${b.tool}`,
    '',
    lead,
    '',
    bullets,
    '',
    'What an operator would do next: pressure-test the two assumptions that move this number most, model a downside case, and decide the one lever worth pulling this quarter.',
    '',
    'Want a tailored, AI-written analysis on your exact scenario? Unlock a plan — the simulators run it against the full model.',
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
  const body = (await req.json().catch(() => null)) as Body | null
  if (!body || typeof body.tool !== 'string') {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  }
  const tier = body.tier === 'pro' ? 'pro' : 'free'

  // HOUSE RULE (§3.3): free tools never call paid AI. Free tier = deterministic template.
  if (tier === 'free') {
    return NextResponse.json({ analysis: deterministicAnalysis(body), mode: 'deterministic' })
  }

  // Pro tier → metered Claude, never anonymous.
  const userId = await getAuthedUserId().catch(() => null)
  if (!userId) return NextResponse.json({ error: 'sign_in' }, { status: 401 })

  // Economics kill-switch: if the owner paused paid AI for this app, don't spend.
  if (await aiPausedForApp()) return NextResponse.json({ analysis: '', paused: true })

  // Not provisioned yet → graceful "coming soon" (no spend, no crash).
  if (!isClaudeConfigured()) return NextResponse.json({ analysis: '' })

  try {
    const system =
      'You are a seasoned fractional C-suite operator at The Crimson Bench. Give a sharp, specific, numbers-led read. No hedging, no disclaimers. Lead with the outcome, then the two levers that matter most and the one move to make next.'
    const prompt = [
      `Tool: ${body.tool}`,
      `Inputs: ${JSON.stringify(body.inputs)}`,
      `Results: ${JSON.stringify(body.results)}`,
      body.question ? `The user asks: ${body.question}` : '',
      'Write a concise operator analysis of 120–200 words.',
    ]
      .filter(Boolean)
      .join('\n')

    const out = await meteredRun({
      tier: 'standard',
      userId,
      feature: 'tool-analysis',
      system,
      prompt,
      maxTokens: 700,
    })
    return NextResponse.json({ analysis: out.text, model: out.model, tokensCharged: out.tokensCharged })
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return NextResponse.json({ error: 'insufficient_tokens', upsellUrl: e.upsellUrl ?? null }, { status: 402 })
    }
    if (e instanceof AiNotConfiguredError || e instanceof WalletNotConfiguredError) {
      return NextResponse.json({ analysis: '' })
    }
    return NextResponse.json({ error: 'ai_error' }, { status: 500 })
  }
}
