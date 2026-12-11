import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createCheckoutSession } from '@crimson-bench/core/stripe'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import { planPriceKeys } from '@/lib/catalog'
import { APP_ID } from '@/lib/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface Body {
  type: string
  item_id?: string
  name?: string
  amount?: number // cents
  items?: string[]
  plan?: string // subscription tier id (e.g. 'pro', 'business'); defaults to 'pro'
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
        metadata: { app_id: APP_ID, plan, kind: body.type },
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
      },
    })
    return NextResponse.json({ url: session.url })
  } catch (e) {
    return NextResponse.json({ error: 'checkout_error', message: (e as Error).message }, { status: 500 })
  }
}
