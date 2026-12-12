import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { tokenPackByCatalogId } from '@/lib/tokens'
import { creditWallet } from '@/lib/wallet-credit'
import { APP_ID } from '@/lib/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function supabase() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
}

async function setEntitlement(
  userId: string,
  pro: boolean,
  plan: string,
  period?: { currentPeriodEnd?: string | null; cancelAtPeriodEnd?: boolean }
) {
  const sb = supabase()
  if (!sb) return
  await sb.from('entitlements').upsert(
    {
      user_id: userId,
      app_id: APP_ID,
      pro,
      plan,
      current_period_end: period?.currentPeriodEnd ?? null,
      cancel_at_period_end: period?.cancelAtPeriodEnd ?? false,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,app_id' }
  )
}

async function recordPurchase(userId: string, productId: string, sessionId: string) {
  const sb = supabase()
  if (!sb || !productId) return
  // Idempotent on the Stripe session id — a replayed webhook won't double-grant.
  await sb
    .from('purchases')
    .upsert(
      { user_id: userId, product_id: productId, app_id: APP_ID, stripe_session_id: sessionId },
      { onConflict: 'stripe_session_id' }
    )
}

/** Portfolio referral attribution (§3.10) — idempotent on the session id. */
async function recordReferral(referredUserId: string, code: string, sessionId: string) {
  const sb = supabase()
  if (!sb) return
  await sb
    .from('referrals')
    .upsert(
      { referred_user_id: referredUserId, code, app_id: APP_ID, stripe_session_id: sessionId },
      { onConflict: 'stripe_session_id' }
    )
}

const iso = (unixSeconds: number | null | undefined) =>
  unixSeconds ? new Date(unixSeconds * 1000).toISOString() : null

// `current_period_end` moved from the subscription top-level to the subscription item in
// recent Stripe API versions — read it defensively so it works across versions.
function subPeriodEnd(sub: Stripe.Subscription): number | null {
  const s = sub as unknown as {
    current_period_end?: number
    items?: { data?: Array<{ current_period_end?: number }> }
  }
  return s.items?.data?.[0]?.current_period_end ?? s.current_period_end ?? null
}

/** Stripe webhook → entitlement + purchase sync (schema v2). Returns 200 when not configured
 *  so test pings don't error; a bad signature is a hard 400. */
export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY
  const whSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!key || !whSecret) return NextResponse.json({ received: false, reason: 'not_configured' })

  const stripe = new Stripe(key)
  const sig = req.headers.get('stripe-signature')
  const raw = await req.text()

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(raw, sig ?? '', whSecret)
  } catch {
    return NextResponse.json({ error: 'bad_signature' }, { status: 400 })
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const s = event.data.object as Stripe.Checkout.Session
      const userId = s.client_reference_id
      const referralCode = (s.metadata?.referral_code as string) || ''
      if (userId && referralCode) await recordReferral(userId, referralCode, s.id)
      if (s.mode === 'subscription' && s.subscription && userId) {
        // All-access membership OR a cross-app stack — plan is the tier id or the stack id;
        // the suite resolver maps either to the member apps (consumed by every sibling app).
        const sub = await stripe.subscriptions.retrieve(s.subscription as string)
        await setEntitlement(userId, true, (s.metadata?.plan as string) || 'pro', {
          currentPeriodEnd: iso(subPeriodEnd(sub)),
          cancelAtPeriodEnd: sub.cancel_at_period_end,
        })
      } else if (userId) {
        // One-time purchase → grant the specific product (idempotent on session id).
        const productId = (s.metadata?.item_id as string) || ''
        if (productId) await recordPurchase(userId, productId, s.id)
        // Token pack → credit the shared wallet (balance spends across every app).
        if ((s.metadata?.kind as string) === 'tokens' && productId) {
          const pack = tokenPackByCatalogId(productId)
          if (pack) await creditWallet({ userId, tokens: pack.tokens, ref: s.id })
        }
      }
    } else if (event.type === 'customer.subscription.updated') {
      const sub = event.data.object as Stripe.Subscription
      const userId = (sub.metadata?.client_reference_id as string) || null
      if (userId) {
        const sb = supabase()
        if (sb) {
          await sb
            .from('entitlements')
            .update({
              current_period_end: iso(subPeriodEnd(sub)),
              cancel_at_period_end: sub.cancel_at_period_end,
              updated_at: new Date().toISOString(),
            })
            .eq('user_id', userId)
            .eq('app_id', APP_ID)
        }
      }
    } else if (event.type === 'customer.subscription.deleted') {
      const sub = event.data.object as Stripe.Subscription
      const userId = (sub.metadata?.client_reference_id as string) || null
      if (userId) await setEntitlement(userId, false, 'free')
    }
  } catch {
    // Swallow so Stripe retries; never 500 on a transient DB hiccup.
  }

  return NextResponse.json({ received: true })
}
