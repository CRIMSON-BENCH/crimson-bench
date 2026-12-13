import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { tokenPackByCatalogId } from '@/lib/tokens'
import { creditWallet } from '@/lib/wallet-credit'
import { APP_ID } from '@/lib/app'
import { sendReceipt, sendSubscriptionWelcome, sendPaymentFailed, fmtAmount } from '@/lib/email'
import type { ReceiptLineItem } from '@crimson-bench/core/email'
import { track } from '@vercel/analytics/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Authoritative conversion events (Vercel Analytics) fire from the webhook — on the real Stripe
// payment, not a client redirect that may never return. `paid` completes the signup → checkout →
// paid funnel; `wallet_topup` breaks out token-pack purchases. Never blocks or breaks the 200.
async function safeTrack(name: string, props: Record<string, string | number | boolean | null>) {
  try {
    await track(name, props)
  } catch {
    /* analytics is best-effort; never affect webhook control flow */
  }
}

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
        await safeTrack('paid', {
          kind: 'subscription',
          plan: (s.metadata?.plan as string) || 'pro',
          amount: (s.amount_total ?? 0) / 100,
          currency: (s.currency || 'usd').toUpperCase(),
        })
      } else if (userId) {
        // One-time purchase → grant the specific product (idempotent on session id).
        const productId = (s.metadata?.item_id as string) || ''
        if (productId) await recordPurchase(userId, productId, s.id)
        // Token pack → credit the shared wallet (balance spends across every app). Idempotent on
        // the Stripe payment-intent id so a replayed webhook never double-credits.
        const isTokens = (s.metadata?.kind as string) === 'tokens'
        if (isTokens && productId) {
          const pack = tokenPackByCatalogId(productId)
          const creditRef =
            typeof s.payment_intent === 'string'
              ? s.payment_intent
              : s.payment_intent?.id ?? s.id
          if (pack) await creditWallet({ userId, tokens: pack.tokens, ref: creditRef })
        }
        // Purchase receipt (CB-EMAIL-CATALOG §2.1) — also the token-wallet top-up confirmation
        // for token-pack purchases (§5.7). Idempotent on the Stripe event id (replay-safe).
        const email = s.customer_details?.email || s.customer_email || ''
        if (email) {
          let items: ReceiptLineItem[] = []
          try {
            const li = await stripe.checkout.sessions.listLineItems(s.id, { limit: 50 })
            items = li.data.map((it) => ({
              name: it.description || 'Item',
              quantity: it.quantity ?? 1,
              amount: fmtAmount(it.amount_total, s.currency || 'usd'),
            }))
          } catch {
            /* line items unavailable → synthesize one from the session total below */
          }
          if (items.length === 0) {
            const pack = isTokens && productId ? tokenPackByCatalogId(productId) : null
            items = [
              {
                name: pack ? `${pack.tokens.toLocaleString()} tokens` : productId || 'Purchase',
                quantity: 1,
                amount: fmtAmount(s.amount_total, s.currency || 'usd'),
              },
            ]
          }
          await sendReceipt({
            to: email,
            name: s.customer_details?.name || undefined,
            orderId: s.id,
            items,
            total: fmtAmount(s.amount_total, s.currency || 'usd'),
            currency: (s.currency || 'usd').toUpperCase(),
            idempotencyKey: event.id,
          })
        }
        // Conversion events: a token pack is a wallet top-up; any other one-time buy is `paid`.
        const paidAmount = (s.amount_total ?? 0) / 100
        const paidCurrency = (s.currency || 'usd').toUpperCase()
        if (isTokens) {
          const pack = productId ? tokenPackByCatalogId(productId) : null
          await safeTrack('wallet_topup', {
            tokens: pack?.tokens ?? 0,
            item: productId || '',
            amount: paidAmount,
            currency: paidCurrency,
          })
        } else {
          await safeTrack('paid', {
            kind: 'product',
            item: productId || '',
            amount: paidAmount,
            currency: paidCurrency,
          })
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
    } else if (event.type === 'customer.subscription.created') {
      // Membership/subscription welcome (CB-EMAIL-CATALOG §1.3). The subscription object carries
      // no email, so resolve it from the customer. Idempotent on the Stripe event id.
      const sub = event.data.object as Stripe.Subscription
      let email = ''
      let name: string | undefined
      try {
        const cust = await stripe.customers.retrieve(sub.customer as string)
        if (cust && !(cust as { deleted?: boolean }).deleted) {
          email = (cust as Stripe.Customer).email || ''
          name = (cust as Stripe.Customer).name || undefined
        }
      } catch {
        /* customer unreadable → skip the welcome */
      }
      if (email) await sendSubscriptionWelcome({ to: email, name, idempotencyKey: event.id })
    } else if (event.type === 'invoice.payment_failed') {
      // First, factual billing alert (CB-EMAIL-CATALOG §2.5). Idempotent on the Stripe event id.
      const inv = event.data.object as Stripe.Invoice
      const email = inv.customer_email || ''
      if (email) {
        await sendPaymentFailed({
          to: email,
          name: inv.customer_name || undefined,
          amount: fmtAmount(inv.amount_due, inv.currency || 'usd'),
          idempotencyKey: event.id,
        })
      }
    }
  } catch {
    // Swallow so Stripe retries; never 500 on a transient DB hiccup.
  }

  return NextResponse.json({ received: true })
}
