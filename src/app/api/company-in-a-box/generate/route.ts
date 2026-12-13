import { NextResponse } from 'next/server'
import { isClaudeConfigured, AiNotConfiguredError } from '@crimson-bench/core/ai'
import { meteredRun } from '@/lib/metered'
import { InsufficientTokensError, WalletNotConfiguredError } from '@crimson-bench/core/wallet'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import { aiPausedForApp } from '@/lib/ai-guard'
import { boxDeliverables, CIB_JSON_PROMPT, type CIBResult, type CompanyProfile, type Stage } from '@/lib/company-in-a-box'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const STAGES: Stage[] = ['idea', 'seed', 'growth', 'scale']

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
  const deliverables = boxDeliverables(profile)

  // Anonymous → deterministic deliverables manifest only (no paid AI, §3.3).
  const userId = await getAuthedUserId().catch(() => null)
  if (!userId) return NextResponse.json({ deliverables, needsAuth: true })
  if (await aiPausedForApp()) return NextResponse.json({ deliverables, paused: true })
  if (!isClaudeConfigured()) return NextResponse.json({ deliverables, unconfigured: true })

  try {
    const prompt = [
      `Company: ${profile.name || 'unnamed'}`,
      `Stage: ${stage}`,
      `Industry: ${profile.industry || 'n/a'}`,
      `Team size: ${profile.teamSize ?? 'n/a'}`,
      `Priorities: ${profile.priorities || 'n/a'}`,
      `Deliverable families: ${deliverables.map((d) => d.familyName).join(', ')}`,
      'Produce the tailored Company-in-a-Box.',
    ].join('\n')
    const out = await meteredRun<CIBResult>({
      tier: 'standard',
      userId,
      feature: 'company-in-a-box',
      system: CIB_JSON_PROMPT,
      prompt,
      json: true,
      maxTokens: 1200,
    })
    const r = out.data
    return NextResponse.json({
      deliverables,
      headline: r?.headline ?? null,
      gaps: Array.isArray(r?.gaps) ? r!.gaps : [],
      mostUrgent: r?.mostUrgent ?? null,
      model: out.model,
      tokensCharged: out.tokensCharged,
    })
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return NextResponse.json({ deliverables, error: 'insufficient_tokens', upsellUrl: e.upsellUrl ?? null }, { status: 402 })
    }
    if (e instanceof AiNotConfiguredError || e instanceof WalletNotConfiguredError) {
      return NextResponse.json({ deliverables, unconfigured: true })
    }
    return NextResponse.json({ deliverables, error: 'generate_error' }, { status: 500 })
  }
}
