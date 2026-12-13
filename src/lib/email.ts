import 'server-only'
import {
  sendTransactional,
  capture,
  isEmailConfigured,
  type ReceiptLineItem,
  type EmailSendResult,
} from '@crimson-bench/core/email'
import { APP_ID, SITE_URL } from '@/lib/app'

// Lifecycle email for the mothership (CB-EMAIL-CATALOG). One Resend key, seven brands: every
// send routes through @crimson-bench/core/email stamped with appId 'cb', so the from-name,
// reply-to, brand accent, and the operative legal footer (APP_BRANDS.cb.disclaimer) are injected
// automatically — the "legal disclaimer in every email" requirement is met by construction.
// Sends are server-only, idempotent on the source event id (webhook-replay safe), and never throw
// out of a route: a failed send is swallowed and reported, never a 500.

export { isEmailConfigured }

const u = (path: string) => new URL(path, SITE_URL).toString()

/** Format a Stripe minor-unit amount (cents) as a localized currency string. */
export function fmtAmount(minor: number | null | undefined, currency = 'usd'): string {
  const value = (minor ?? 0) / 100
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: (currency || 'usd').toUpperCase(),
    }).format(value)
  } catch {
    return `$${value.toFixed(2)}`
  }
}

async function swallow(send: Promise<EmailSendResult>): Promise<EmailSendResult> {
  try {
    return await send
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'send_failed' }
  }
}

/** §2.1 Purchase receipt (Stripe checkout.session.completed). Also serves as the token-wallet
 *  top-up confirmation when the completed checkout is a token-pack purchase (§5.7 rail). */
export function sendReceipt(opts: {
  to: string
  name?: string
  orderId: string
  items: ReceiptLineItem[]
  total: string
  currency?: string
  cardBrand?: string
  last4?: string
  invoiceUrl?: string
  idempotencyKey?: string
}): Promise<EmailSendResult> {
  return swallow(
    sendTransactional({
      to: opts.to,
      appId: APP_ID,
      template: 'receipt',
      data: {
        name: opts.name,
        orderId: opts.orderId,
        items: opts.items,
        total: opts.total,
        currency: opts.currency,
        cardBrand: opts.cardBrand,
        last4: opts.last4,
        invoiceUrl: opts.invoiceUrl,
      },
      idempotencyKey: opts.idempotencyKey,
    })
  )
}

/** §1.3 Welcome — membership/subscription welcome (Stripe customer.subscription.created). */
export function sendSubscriptionWelcome(opts: {
  to: string
  name?: string
  idempotencyKey?: string
}): Promise<EmailSendResult> {
  return swallow(
    sendTransactional({
      to: opts.to,
      appId: APP_ID,
      template: 'welcome',
      data: {
        name: opts.name,
        firstActionLabel: 'Open your account',
        firstActionUrl: u('/account'),
        dashboardUrl: u('/account'),
      },
      idempotencyKey: opts.idempotencyKey,
    })
  )
}

/** §2.5 Payment failed (Stripe invoice.payment_failed) — the first, factual billing alert. */
export function sendPaymentFailed(opts: {
  to: string
  name?: string
  amount: string
  reason?: string
  pauseDateLabel?: string
  idempotencyKey?: string
}): Promise<EmailSendResult> {
  return swallow(
    sendTransactional({
      to: opts.to,
      appId: APP_ID,
      template: 'payment-failed',
      data: {
        name: opts.name,
        amount: opts.amount,
        reason: opts.reason,
        updateUrl: u('/account'),
        pauseDateLabel: opts.pauseDateLabel,
      },
      idempotencyKey: opts.idempotencyKey,
    })
  )
}

/** §1.3 Welcome — account created (Clerk user.created webhook). */
export function sendAccountWelcome(opts: {
  to: string
  name?: string
  idempotencyKey?: string
}): Promise<EmailSendResult> {
  return swallow(
    sendTransactional({
      to: opts.to,
      appId: APP_ID,
      template: 'welcome',
      data: {
        name: opts.name,
        firstActionLabel: 'Explore the suite',
        firstActionUrl: u('/suite'),
        dashboardUrl: u('/account'),
      },
      idempotencyKey: opts.idempotencyKey,
    })
  )
}

/** §1.1/§1.3 Lead acknowledgement from the first-party contact form; honours the opt-in flag
 *  (capture() subscribes the lead to the app's audience when subscribe is true). */
export function sendLeadWelcome(opts: {
  to: string
  name?: string
  subscribe?: boolean
}): Promise<EmailSendResult> {
  return swallow(
    capture({
      email: opts.to,
      appId: APP_ID,
      subscribe: opts.subscribe,
      kind: 'welcome',
      data: {
        name: opts.name,
        firstActionLabel: 'Explore the suite',
        firstActionUrl: u('/suite'),
        dashboardUrl: u('/account'),
      },
    })
  )
}
