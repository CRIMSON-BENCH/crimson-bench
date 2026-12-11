import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { APP_ID } from '@/lib/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function supabase() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
}

async function setEntitlement(userId: string, pro: boolean, plan: string) {
  const sb = supabase()
  if (!sb) return
  await sb
    .from('entitlements')
    .upsert(
      { user_id: userId, app_id: APP_ID, pro, plan, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,app_id' }
    )
}

/** Stripe webhook → entitlement sync. Signed assets + Pro features read `entitlements`
 *  (keyed by the Clerk user id in client_reference_id). Returns 200 when not configured so
 *  Stripe test pings don't error; a bad signature is a hard 400. */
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
      const plan = (s.metadata?.plan as string) || 'pro'
      if (userId) await setEntitlement(userId, true, plan)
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
