import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { isClaudeConfigured, AiNotConfiguredError } from '@crimson-bench/core/ai'
import { meteredRun } from '@/lib/metered'
import { InsufficientTokensError, WalletNotConfiguredError } from '@crimson-bench/core/wallet'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import { buildStarterPlan, CIB_SYSTEM_PROMPT, type CompanyProfile, type Stage } from '@/lib/company-in-a-box'
import { APP_ID } from '@/lib/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const STAGES: Stage[] = ['idea', 'seed', 'growth', 'scale']

function serialize(plan: ReturnType<typeof buildStarterPlan>) {
  return plan.map((p) => ({
    id: p.family.id,
    name: p.family.name,
    blurb: p.family.blurb,
    catalogFamily: p.family.catalogFamily,
    items: p.items,
  }))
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
  const body = (await req.json().catch(() => null)) as Partial<CompanyProfile> | null
  const stage: Stage = STAGES.includes(body?.stage as Stage) ? (body!.stage as Stage) : 'seed'
  const profile: CompanyProfile = {
    name: typeof body?.name === 'string' ? body.name : undefined,
    stage,
    industry: typeof body?.industry === 'string' ? body.industry : undefined,
    teamSize: typeof body?.teamSize === 'number' ? body.teamSize : undefined,
    priorities: typeof body?.priorities === 'string' ? body.priorities : undefined,
  }
  const plan = buildStarterPlan(profile)
  const serialized = serialize(plan)

  // Anonymous → deterministic preview plan only (no paid AI, §3.3).
  const userId = await getAuthedUserId().catch(() => null)
  if (!userId) return NextResponse.json({ plan: serialized, needsAuth: true })

  if (await aiPausedForApp()) return NextResponse.json({ plan: serialized, paused: true })
  if (!isClaudeConfigured()) return NextResponse.json({ plan: serialized, unconfigured: true })

  try {
    const prompt = [
      `Company: ${profile.name || 'unnamed'}`,
      `Stage: ${stage}`,
      `Industry: ${profile.industry || 'n/a'}`,
      `Team size: ${profile.teamSize ?? 'n/a'}`,
      `Priorities: ${profile.priorities || 'n/a'}`,
      `Candidate families: ${plan.map((p) => p.family.name).join(', ')}`,
      'Produce the tailored Company-in-a-Box.',
    ].join('\n')
    const out = await meteredRun({
      tier: 'standard',
      userId,
      feature: 'company-in-a-box',
      system: CIB_SYSTEM_PROMPT,
      prompt,
      maxTokens: 1200,
    })
    return NextResponse.json({ plan: serialized, generated: out.text, model: out.model, tokensCharged: out.tokensCharged })
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return NextResponse.json({ plan: serialized, error: 'insufficient_tokens', upsellUrl: e.upsellUrl ?? null }, { status: 402 })
    }
    if (e instanceof AiNotConfiguredError || e instanceof WalletNotConfiguredError) {
      return NextResponse.json({ plan: serialized, unconfigured: true })
    }
    return NextResponse.json({ plan: serialized, error: 'generate_error' }, { status: 500 })
  }
}
