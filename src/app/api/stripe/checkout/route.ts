import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createCheckoutSession } from '@crimson-bench/core/stripe'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import { planPriceKeys } from '@/lib/catalog'
import { getSuiteBundle, bundleMonthlyCents, bundleYearlyCents } from '@/lib/suite-bundles'
import { isValidReferralCode } from '@/lib/referral'
import { APP_ID } from '@/lib/app'
import { recordPurchaseConsent, CLICKWRAP_VERSION } from '@/lib/consent'
import { randomUUID } from 'node:crypto'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface Body {
  type: string
  item_id?: string
  name?: string
  amount?: number // cents
  items?: string[]
  plan?: string // subscription tier id (e.g. 'pro', 'business'); defaults to 'pro'
  bundle_id?: string // cross-app stack id (e.g. 'founder-stack')
  ref?: string // portfolio referral code (CB-XXXXXX)
  consent?: boolean // per-purchase clickwrap acceptance (required)
  return_origin?: string
}

/** Creates a Stripe Checkout Session (first-party; replaces the old external checkout). Subscriptions use
 *  the §3.4 price lookup keys; one-time items use ad-hoc price_data so they work before the
 *  full catalog is seeded. Returns { url: null } when Stripe isn't configured → client
 *  falls back to /contact, preserving the current UX. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Body | null
  if (!body || typeof body.type !== 'string') {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  }
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return NextResponse.json({ url: null })

  const stripe = new Stripe(key)
  const origin = body.return_origin || new URL(req.url).origin
  const successUrl = `${origin}/?checkout=success`
  const cancelUrl = `${origin}/pricing/?checkout=cancel`
  const userId = await getAuthedUserId().catch(() => null)
  const referralCode = body.ref && isValidReferralCode(body.ref) ? body.ref : ''
  const ref: Record<string, string> = referralCode ? { referral_code: referralCode } : {}

  // Per-purchase clickwrap (BUILD-SPEC §3.6): the buy control carries the acknowledgement; the
  // server requires acceptance and records a versioned consent BEFORE creating the Stripe
  // session. The consent ref is stamped on the session metadata so order ↔ consent are linkable.
  if (body.consent !== true) {
    return NextResponse.json({ error: 'consent_required' }, { status: 400 })
  }
  const consentRef = `cw_${randomUUID()}`
  ref.clickwrap_ref = consentRef
  ref.clickwrap_version = CLICKWRAP_VERSION
  if (userId) {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || undefined
    const userAgent = req.headers.get('user-agent') || undefined
    await recordPurchaseConsent({ userId, ref: consentRef, ip, userAgent })
  }

  try {
    if (body.type === 'subscription_monthly' || body.type === 'subscription_annual') {
      const plan = body.plan || 'pro'
      const keys = planPriceKeys(plan)
      const lookupKey = body.type === 'subscription_annual' ? keys.yearly : keys.monthly
      const session = await createCheckoutSession(stripe, {
        mode: 'subscription',
        lookupKey,
        successUrl,
        cancelUrl,
        clientReferenceId: userId ?? undefined,
        allowPromotionCodes: true,
        metadata: { app_id: APP_ID, plan, kind: body.type, ...ref },
      })
      return NextResponse.json({ url: session.url })
    }

    // Cross-app stack subscription — price computed server-side from the bundle (never trust
    // the client). Uses ad-hoc recurring price_data so it works before the catalog is seeded;
    // entitlement.plan = bundle id, which the suite resolver maps to the member apps.
    if (body.type === 'bundle_monthly' || body.type === 'bundle_annual') {
      const bundle = body.bundle_id ? getSuiteBundle(body.bundle_id) : undefined
      if (!bundle) return NextResponse.json({ error: 'unknown_bundle' }, { status: 404 })
      const annual = body.type === 'bundle_annual'
      const unit = annual ? bundleYearlyCents(bundle) : bundleMonthlyCents(bundle)
      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'usd',
              unit_amount: unit,
              recurring: { interval: annual ? 'year' : 'month' },
              product_data: { name: `Crimson Bench — ${bundle.name}` },
            },
          },
        ],
        success_url: successUrl,
        cancel_url: cancelUrl,
        client_reference_id: userId ?? undefined,
        allow_promotion_codes: true,
        subscription_data: { metadata: { app_id: APP_ID, plan: bundle.id, client_reference_id: userId ?? '' } },
        metadata: { app_id: APP_ID, plan: bundle.id, kind: body.type, ...ref },
      })
      return NextResponse.json({ url: session.url })
    }

    const amount = typeof body.amount === 'number' ? Math.round(body.amount) : 0
    if (amount <= 0) return NextResponse.json({ error: 'amount_required' }, { status: 400 })
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: amount,
            product_data: { name: body.name || 'The Crimson Bench purchase' },
          },
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: userId ?? undefined,
      allow_promotion_codes: true,
      metadata: {
        app_id: APP_ID,
        item_id: body.item_id ?? '',
        kind: body.type,
        items: (body.items || []).join(','),
        ...ref,
      },
    })
    return NextResponse.json({ url: session.url })
  } catch (e) {
    return NextResponse.json({ error: 'checkout_error', message: (e as Error).message }, { status: 500 })
  }
}
