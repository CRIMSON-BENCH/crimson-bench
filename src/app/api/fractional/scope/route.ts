import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { isClaudeConfigured, AiNotConfiguredError } from '@crimson-bench/core/ai'
import { meteredRun } from '@/lib/metered'
import { InsufficientTokensError, WalletNotConfiguredError } from '@crimson-bench/core/wallet'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import { getFractionalRole, SCOPER_SYSTEM_PROMPT } from '@/lib/fractional'
import { APP_ID } from '@/lib/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function previewText(situation: string, roleKey?: string): string {
  const role = roleKey ? getFractionalRole(roleKey) : undefined
  const lines = [
    'Engagement preview',
    '',
    role ? `A fractional ${role.full} fits this. They would own:` : 'Based on your situation, a fractional operator fits. A typical mandate covers:',
  ]
  if (role) role.mandates.forEach((m) => lines.push(`• ${m}`))
  else lines.push('• A diagnostic to find the real constraint', '• A 90-day operating plan', '• The one hire or system that unblocks growth')
  lines.push('', 'Sign in and add tokens for a tailored scope-of-work on your exact situation.')
  return lines.join('\n')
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
  const body = (await req.json().catch(() => null)) as { situation?: string; role?: string } | null
  const situation = (body?.situation || '').trim()
  if (!situation) return NextResponse.json({ error: 'situation_required' }, { status: 400 })
  const roleKey = typeof body?.role === 'string' ? body.role : undefined

  const userId = await getAuthedUserId().catch(() => null)
  if (!userId) return NextResponse.json({ output: previewText(situation, roleKey), preview: true, needsAuth: true })
  if (await aiPausedForApp()) return NextResponse.json({ output: '', paused: true })
  if (!isClaudeConfigured()) return NextResponse.json({ output: '', unconfigured: true })

  try {
    const role = roleKey ? getFractionalRole(roleKey) : undefined
    const prompt = [`Situation: ${situation}`, role ? `Founder is leaning toward a fractional ${role.full}.` : '', 'Scope the engagement.']
      .filter(Boolean)
      .join('\n')
    const out = await meteredRun({
      tier: 'standard',
      userId,
      feature: 'fractional-scope',
      system: SCOPER_SYSTEM_PROMPT,
      prompt,
      maxTokens: 800,
    })
    return NextResponse.json({ output: out.text, model: out.model, tokensCharged: out.tokensCharged })
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return NextResponse.json({ error: 'insufficient_tokens', upsellUrl: e.upsellUrl ?? null }, { status: 402 })
    }
    if (e instanceof AiNotConfiguredError || e instanceof WalletNotConfiguredError) {
      return NextResponse.json({ output: '', unconfigured: true })
    }
    return NextResponse.json({ error: 'scope_error' }, { status: 500 })
  }
}
