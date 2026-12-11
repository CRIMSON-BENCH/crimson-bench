// Checkout seam → the app's own Stripe route (/api/stripe/checkout), which uses
// @crimson-bench/core/stripe. When Stripe isn't configured the route returns { url: null }
// and buttons fall back to /contact (preserving the pre-Stripe UX).

export type CheckoutType =
  | 'subscription_monthly'
  | 'subscription_annual'
  | 'sim_3pack'
  | 'company_model'
  | 'toolkit'

/** Start a Stripe Checkout for the given purchase. Redirects to Stripe (or /contact when
 *  Stripe isn't live yet). For one-time toolkits, pass name + amount (in cents). */
export async function startCheckout(
  type: CheckoutType,
  opts: { itemId?: string; name?: string; amount?: number; items?: string[]; plan?: string } = {}
): Promise<void> {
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
        return_origin: window.location.origin,
      }),
    })
    const data = await res.json().catch(() => null)
    if (data && data.url) {
      window.location.href = data.url
      return
    }
    window.location.href = '/contact'
  } catch {
    window.location.href = '/contact'
  }
}
