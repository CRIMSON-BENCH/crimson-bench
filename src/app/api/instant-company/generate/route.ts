import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { isClaudeConfigured, AiNotConfiguredError } from '@crimson-bench/core/ai'
import { meteredRun } from '@/lib/metered'
import { InsufficientTokensError, WalletNotConfiguredError } from '@crimson-bench/core/wallet'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import { getAgent } from '@/lib/agents'
import {
  getBusinessType,
  CROSS_SELL,
  STARTER_PRODUCTS,
  INSTANT_COMPANY_SYSTEM_PROMPT,
  type BizCategory,
} from '@/lib/instant-company'
import { APP_ID, crossAppUrl } from '@/lib/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const OPS_AGENT_SLUGS = ['gtm-strategist', 'pricing-strategist', 'ops-playbook']

function buildKit(idea: string, category: BizCategory) {
  const opsAgents = OPS_AGENT_SLUGS.map((s) => getAgent(s))
    .filter((a): a is NonNullable<typeof a> => !!a)
    .map((a) => ({ slug: a.slug, name: a.name }))
  return {
    category,
    brand: {
      tagline: 'Name it for the outcome you deliver, not the thing you make.',
      hint: 'Pick a short, ownable name; secure the .com and the handle before you build.',
    },
    formation: ['Choose entity (LLC vs C-corp)', 'File formation + EIN', 'Founder equity + vesting', 'Operating agreement / bylaws', 'Business bank account'],
    site: ['Home (hero + proof)', 'Product / Services', 'Pricing', 'About', 'Contact / Book'],
    products: STARTER_PRODUCTS[category],
    opsAgents,
    crossSell: CROSS_SELL[category].map((c) => ({
      name: c.name,
      why: c.why,
      url: crossAppUrl(c.url, { campaign: 'instant-company' }),
    })),
    ideaEcho: idea.slice(0, 200),
  }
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
  const body = (await req.json().catch(() => null)) as { idea?: string; typeSlug?: string; category?: string } | null
  const idea = (body?.idea || '').trim()
  if (!idea) return NextResponse.json({ error: 'idea_required' }, { status: 400 })

  const bt = body?.typeSlug ? getBusinessType(body.typeSlug) : undefined
  const CATS: BizCategory[] = ['services', 'ecommerce', 'software', 'creator', 'local', 'professional']
  const category: BizCategory = bt?.category || (CATS.includes(body?.category as BizCategory) ? (body!.category as BizCategory) : 'services')
  const kit = buildKit(idea, category)

  const userId = await getAuthedUserId().catch(() => null)
  if (!userId) return NextResponse.json({ kit, needsAuth: true })
  if (await aiPausedForApp()) return NextResponse.json({ kit, paused: true })
  if (!isClaudeConfigured()) return NextResponse.json({ kit, unconfigured: true })

  try {
    const prompt = [`Business idea: ${idea}`, bt ? `Type: ${bt.name}` : '', `Category: ${category}`, 'Produce the starter kit.']
      .filter(Boolean)
      .join('\n')
    const out = await meteredRun({
      tier: 'standard',
      userId,
      feature: 'instant-company',
      system: INSTANT_COMPANY_SYSTEM_PROMPT,
      prompt,
      maxTokens: 1300,
    })
    return NextResponse.json({ kit, generated: out.text, model: out.model, tokensCharged: out.tokensCharged })
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return NextResponse.json({ kit, error: 'insufficient_tokens', upsellUrl: e.upsellUrl ?? null }, { status: 402 })
    }
    if (e instanceof AiNotConfiguredError || e instanceof WalletNotConfiguredError) {
      return NextResponse.json({ kit, unconfigured: true })
    }
    return NextResponse.json({ kit, error: 'generate_error' }, { status: 500 })
  }
}
