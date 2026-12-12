import {
  catalogId,
  priceLookupKeys,
  yearlyFromMonthlyCents,
  productMetadata,
} from '@crimson-bench/core/stripe'
import { APP_ID } from '@/lib/app'
import { PRODUCTS } from '@/lib/pricing'

// Pricing tiers (BUILD-SPEC §6.1). Annual = monthly × 12 × 0.8 (−20%), via cb-core.
export interface Tier {
  id: string
  name: string
  /** Monthly price in whole USD; null = custom/contact (Enterprise). */
  monthlyUsd: number | null
  blurb: string
  features: string[]
  highlight?: boolean
}

export const TIERS: Tier[] = [
  { id: 'free', name: 'Free', monthlyUsd: 0, blurb: 'Every free tool + SEO library.', features: ['All free calculators', 'Deterministic operator reads', 'Public resource library'] },
  { id: 'starter', name: 'Starter', monthlyUsd: 29, blurb: 'For solo founders.', features: ['Everything in Free', 'AI analysis (metered tokens)', 'Starter template pack'] },
  { id: 'pro', name: 'Pro', monthlyUsd: 79, blurb: 'For operators.', features: ['Everything in Starter', 'All simulators unlocked', 'Excel/PDF export', 'Priority AI'], highlight: true },
  { id: 'business', name: 'Business', monthlyUsd: 199, blurb: 'For teams.', features: ['Everything in Pro', 'Team seats', 'Company-in-a-Box generator', 'Hiring + finance kits'] },
  { id: 'scale', name: 'Scale', monthlyUsd: 499, blurb: 'For scaling companies.', features: ['Everything in Business', 'API + MCP access', 'Bulk catalog', 'Dedicated onboarding'] },
  { id: 'enterprise', name: 'Enterprise', monthlyUsd: null, blurb: 'Custom deployment.', features: ['Everything in Scale', 'SSO + security review', 'Custom SLAs', 'Fractional-exec program'] },
]

export const ANNUAL_DISCOUNT = 0.2

export function tierMonthlyCents(tier: Tier): number | null {
  return tier.monthlyUsd === null ? null : tier.monthlyUsd * 100
}
export function tierYearlyCents(tier: Tier): number | null {
  const m = tierMonthlyCents(tier)
  return m === null ? null : yearlyFromMonthlyCents(m)
}

/** Canonical Stripe product id for a subscription plan, e.g. `cb_plan_pro`. */
export function planCatalogId(tierId: string): string {
  return catalogId({ appId: APP_ID, family: 'plan', slug: tierId })
}
/** Monthly/yearly price lookup keys for a plan (resolved to price ids at checkout). */
export function planPriceKeys(tierId: string) {
  return priceLookupKeys(planCatalogId(tierId))
}

// --- Catalog manifest (the Stripe MCP / seed script reads this; §3.4) ---
export interface CatalogEntry {
  productId: string
  name: string
  mode: 'payment' | 'subscription'
  amountCents?: number
  metadata: Record<string, string>
}

/** Build the Stripe catalog manifest from the product data. Pure/deterministic — the
 *  seed script prints this (dry-run) and only the owner creates live products from it. */
export function buildCatalogManifest(): CatalogEntry[] {
  const planEntries: CatalogEntry[] = TIERS.filter((t) => t.monthlyUsd && t.monthlyUsd > 0).map((t) => ({
    productId: planCatalogId(t.id),
    name: `The Crimson Bench — ${t.name}`,
    mode: 'subscription',
    amountCents: tierMonthlyCents(t) ?? undefined,
    metadata: productMetadata({ appId: APP_ID, family: 'plan', catalog: 'plans', seoSlug: `pricing/${t.id}`, license: 'subscription' }),
  }))

  const productEntries: CatalogEntry[] = PRODUCTS.filter((p) => typeof p.price === 'number').map((p) => ({
    productId: catalogId({ appId: APP_ID, family: p.type === 'monthly' || p.type === 'annual' ? 'plan' : 'service', slug: p.id }),
    name: p.name,
    mode: p.stripeMode === 'subscription' ? 'subscription' : 'payment',
    amountCents: typeof p.price === 'number' ? Math.round(p.price * 100) : undefined,
    metadata: productMetadata({ appId: APP_ID, family: 'service', catalog: 'services', seoSlug: `services/${p.id}`, license: 'one-time' }),
  }))

  return [...planEntries, ...productEntries]
}
