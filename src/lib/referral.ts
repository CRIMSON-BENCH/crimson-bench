// Portfolio-wide referral (§3.10). One code per user; the referrer earns when the referred
// person buys ANY app, bundle, or membership. Attribution travels on the shared UTM layer
// plus a `ref` param that checkout stamps into Stripe metadata (`referral_code`), so every
// app's webhook can credit the same referrer.

import { APP_DOMAIN } from '@/lib/app'

/** Reward policy (recurring commission + referred-user incentive). */
export const REFERRAL_REWARD = {
  /** Referrer earns this share of the referred person's spend, recurring. */
  referrerPct: 20,
  /** Referred person's first-purchase discount. */
  referredPct: 10,
  /** How long commission runs on a referred subscriber. */
  durationMonths: 12,
}

/** Deterministic, stable, shareable code from a Clerk user id. */
export function referralCodeFor(userId: string): string {
  let h = 0
  for (let i = 0; i < userId.length; i++) {
    h = (h * 31 + userId.charCodeAt(i)) >>> 0
  }
  return 'CB-' + h.toString(36).toUpperCase().padStart(6, '0').slice(0, 6)
}

/** The user's portfolio-wide referral link (lands on the hub; the code rides to any app). */
export function referralLink(code: string, origin?: string): string {
  const base = origin || `https://${APP_DOMAIN}`
  const u = new URL('/suite', base)
  u.searchParams.set('ref', code)
  return u.toString()
}

/** Cookie the hub sets when a visitor arrives with ?ref= — read by checkout. */
export const REFERRAL_COOKIE = 'cb_ref'

/** A referral code is `CB-` + 6 base36 chars. Validate before trusting an inbound value. */
export function isValidReferralCode(code: string): boolean {
  return /^CB-[0-9A-Z]{6}$/.test(code)
}
