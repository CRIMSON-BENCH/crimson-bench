// All-Access membership model (suite layer). The Crimson Bench plan tiers (§6.1)
// double as the portfolio all-access pass: one subscription unlocks progressively
// more of the 7 apps plus a monthly shared-wallet token grant. This decorates the
// existing catalog TIERS — it does not introduce a second price line.
//
// Cross-app unlock mechanism: a membership writes entitlements(user_id, app_id='cb',
// plan=<tier>) in the SHARED Supabase project. Every sibling app reads that same row
// and grants itself when its id is in the tier's app set (contract consumed by all 7).

import { TIERS, type Tier } from '@/lib/catalog'
import { PORTFOLIO_APPS, type PortfolioApp } from '@/lib/app'

/** Which of the 7 apps each paid tier unlocks (progressive; all 7 by Business). */
export const TIER_APPS: Record<string, string[]> = {
  free: [],
  starter: ['cb', 'dis'],
  pro: ['cb', 'dis', 'pit', '3db'],
  business: ['cb', 'dis', 'pit', '3db', 'rfp', 'poly'],
  scale: ['cb', '3db', 'poly', 'rfp', 'syl', 'pit', 'dis'],
  enterprise: ['cb', '3db', 'poly', 'rfp', 'syl', 'pit', 'dis'],
}

/** Monthly shared-wallet token grant per tier (null = custom at Enterprise). */
export const TIER_TOKENS: Record<string, number | null> = {
  free: 0,
  starter: 50_000,
  pro: 250_000,
  business: 1_000_000,
  scale: 5_000_000,
  enterprise: null,
}

/** Representative standalone monthly (Pro-equivalent) per app — the "buy separately"
 *  reference for the all-access savings comparison. Honest list price, not inflated. */
export const APP_REFERENCE_MONTHLY_USD: Record<string, number> = {
  cb: 79,
  '3db': 79,
  poly: 99,
  rfp: 79,
  syl: 8,
  pit: 49,
  dis: 15,
}

const APP_BY_ID: Record<string, PortfolioApp> = Object.fromEntries(
  PORTFOLIO_APPS.map((a) => [a.id, a])
)

/** The PortfolioApp records a tier unlocks (in portfolio order). */
export function appsForTier(tierId: string): PortfolioApp[] {
  const ids = TIER_APPS[tierId] ?? []
  return PORTFOLIO_APPS.filter((a) => ids.includes(a.id))
}

/** Monthly token grant for a tier (null = custom). */
export function tokensForTier(tierId: string): number | null {
  return tierId in TIER_TOKENS ? TIER_TOKENS[tierId] : 0
}

/** Sum of standalone reference prices for the apps a tier unlocks. */
export function buySeparatelyUsd(tierId: string): number {
  return (TIER_APPS[tierId] ?? []).reduce(
    (sum, id) => sum + (APP_REFERENCE_MONTHLY_USD[id] ?? 0),
    0
  )
}

/** Whole-percent savings of the all-access price vs buying the unlocked apps
 *  separately. Returns null when there's no positive saving (Scale/Enterprise are
 *  the power tiers — priced for API/seats/SSO, not framed as a discount). */
export function savingsPct(tier: Tier): number | null {
  if (tier.monthlyUsd === null || tier.monthlyUsd <= 0) return null
  const separate = buySeparatelyUsd(tier.id)
  if (separate <= tier.monthlyUsd) return null
  return Math.round((1 - tier.monthlyUsd / separate) * 100)
}

/** A tier enriched with its all-access unlocks — what the membership page renders. */
export interface AllAccessTier {
  tier: Tier
  apps: PortfolioApp[]
  monthlyTokens: number | null
  buySeparatelyUsd: number
  savingsPct: number | null
  /** Scale+ carry the power features (API/MCP, seats, SSO) rather than a discount. */
  powerTier: boolean
}

export function allAccessTiers(): AllAccessTier[] {
  return TIERS.map((tier) => ({
    tier,
    apps: appsForTier(tier.id),
    monthlyTokens: tokensForTier(tier.id),
    buySeparatelyUsd: buySeparatelyUsd(tier.id),
    savingsPct: savingsPct(tier),
    powerTier: tier.id === 'scale' || tier.id === 'enterprise',
  }))
}

/** Human token label, e.g. 250_000 → "250K", 1_000_000 → "1M". */
export function tokenLabel(n: number | null): string {
  if (n === null) return 'Custom'
  if (n === 0) return '—'
  if (n >= 1_000_000) return `${n / 1_000_000}M`
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`
  return String(n)
}

/** The portfolio apps, for cross-app rendering. */
export function allPortfolioApps(): PortfolioApp[] {
  return PORTFOLIO_APPS
}

export function appById(id: string): PortfolioApp | undefined {
  return APP_BY_ID[id]
}
