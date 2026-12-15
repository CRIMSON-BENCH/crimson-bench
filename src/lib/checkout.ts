import { track } from '@vercel/analytics'
import { cbHaptic } from '@crimson-bench/core'

// Checkout seam → the app's own Stripe route (/api/stripe/checkout), which uses
// @crimson-bench/core/stripe. When Stripe isn't configured the route returns { url: null }
// and buttons fall back to /contact (preserving the pre-Stripe UX).

export type CheckoutType =
  | 'subscription_monthly'
  | 'subscription_annual'
  | 'bundle_monthly'
  | 'bundle_annual'
  | 'tokens'
  | 'sim_3pack'
  | 'company_model'
  | 'toolkit'

/** Read the portfolio referral code the hub stored (?ref= → cookie), to attribute a purchase. */
function readReferralCookie(): string | undefined {
  if (typeof document === 'undefined') return undefined
  const m = document.cookie.match(/(?:^|;\s*)cb_ref=([^;]+)/)
  return m ? decodeURIComponent(m[1]) : undefined
}

/** Start a Stripe Checkout for the given purchase. Redirects to Stripe (or /contact when
 *  Stripe isn't live yet). For one-time toolkits, pass name + amount (in cents). For stacks,
 *  pass bundleId; for token packs, pass itemId + amount. */
export async function startCheckout(
  type: CheckoutType,
  opts: {
    itemId?: string
    name?: string
    amount?: number
    items?: string[]
    plan?: string
    bundleId?: string
    ref?: string
    /** Per-purchase clickwrap acceptance — clicking a buy control accepts the Terms shown at the
     *  purchase surface. The server requires this and records a versioned consent before Stripe. */
    consent?: boolean
  } = {}
): Promise<void> {
  // Haptic on the primary purchase tap — native only (@cb/core/mobile-ui), a no-op on web.
  cbHaptic('light')
  try {
    const res = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type,
        item_id: opts.itemId,
        name: opts.name,
        amount: opts.amount,
        items: opts.items,
        plan: opts.plan,
        bundle_id: opts.bundleId,
        ref: opts.ref ?? readReferralCookie(),
        consent: opts.consent === true,
        return_origin: window.location.origin,
      }),
    })
    const data = await res.json().catch(() => null)
    if (data && data.url) {
      // Funnel step: a real Stripe Checkout is about to open (not the /contact fallback).
      track('checkout_started', { type, item: opts.itemId ?? opts.bundleId ?? opts.plan ?? type })
      window.location.href = data.url
      return
    }
    window.location.href = '/contact'
  } catch {
    window.location.href = '/contact'
  }
}
