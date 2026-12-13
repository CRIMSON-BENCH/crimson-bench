// Curated cross-app "Stacks" (§3.10) — persona bundles that package several of the 7 apps
// at one subscription price. Distinct from src/lib/bundles.ts (which bundles digital-product
// SKUs). Family `bundle` in the Stripe catalog ({appId}_bundle_{slug}).

import { catalogId, yearlyFromMonthlyCents } from '@crimson-bench/core/stripe'
import { APP_ID, PORTFOLIO_APPS, type PortfolioApp } from '@/lib/app'
import { APP_REFERENCE_MONTHLY_USD, TIER_APPS, TIER_TOKENS } from '@/lib/suite'

/** Stacks save 25% vs subscribing to the member apps separately. */
export const STACK_DISCOUNT = 0.25

export interface SuiteBundle {
  id: string
  name: string
  tagline: string
  /** Who it's for (§3.7). */
  forWho: string
  appIds: string[]
  includes: string[]
  /** Monthly shared-wallet token grant for subscribers to this stack. */
  monthlyTokens: number
  bestValue?: boolean
}

export const SUITE_BUNDLES: SuiteBundle[] = [
  {
    id: 'founder-stack',
    name: 'Founder Stack',
    tagline: 'Stand the company up — formation to first pitch.',
    forWho: 'First-time founders going from idea to incorporated, documented, and raising.',
    appIds: ['cb', 'rfp', 'pit'],
    includes: [
      'The Crimson Bench — formation, operating docs, hiring + finance kits',
      'RFPScribe — grant & RFP drafting to fund the build',
      'PitchReadyAI — investor decks, Pitch Score, data room',
      'Fractional-CFO Copilot runs included',
    ],
    monthlyTokens: 300_000,
    bestValue: true,
  },
  {
    id: 'operator-stack',
    name: 'Operator Stack',
    tagline: 'Run the company day to day — ops, compliance, proposals.',
    forWho: 'Operators keeping the business moving: hiring, compliance, and winning work.',
    appIds: ['cb', 'dis', 'rfp'],
    includes: [
      'The Crimson Bench — ops playbooks, hiring architect, compliance checker',
      'AI Dispute Engine — demand letters, contract analysis, dispute responses',
      'RFPScribe — proposals, compliance matrices, teaming',
      'Portfolio-wide shared token wallet',
    ],
    monthlyTokens: 300_000,
  },
  {
    id: 'builder-stack',
    name: 'Builder Stack',
    tagline: 'For technical builders — simulate, model, fabricate.',
    forWho: 'Engineers and makers who build the product, not just the company.',
    appIds: ['poly', '3db', 'cb'],
    includes: [
      'PolySim OS — the browser MATLAB: simulation, notebooks, viz',
      '3DBuildBot — parametric 3D, STL customizer, text-to-3D, DFM AI',
      'The Crimson Bench — unit economics + GTM for what you build',
      'Simulate→Print cross-app workflow included',
    ],
    monthlyTokens: 400_000,
  },
  {
    id: 'growth-stack',
    name: 'Growth Stack',
    tagline: 'Get customers — pitch, prove, and model the upside.',
    forWho: 'Teams focused on demand: pitching, modeling, and closing.',
    appIds: ['pit', 'cb', 'poly'],
    includes: [
      'PitchReadyAI — decks, sizzle scripts, investor emails',
      'The Crimson Bench — pricing strategist, GTM strategist, board decks',
      'PolySim OS — model the market and the unit math',
      'Pitch→Contract cross-app workflow included',
    ],
    monthlyTokens: 300_000,
  },
]

export function getSuiteBundle(id: string): SuiteBundle | undefined {
  return SUITE_BUNDLES.find((b) => b.id === id)
}

const APP_BY_ID: Record<string, PortfolioApp> = Object.fromEntries(
  PORTFOLIO_APPS.map((a) => [a.id, a])
)

export function bundleApps(b: SuiteBundle): PortfolioApp[] {
  return b.appIds.map((id) => APP_BY_ID[id]).filter(Boolean) as PortfolioApp[]
}

/** Sum of the member apps' standalone reference prices. */
export function bundleSeparateUsd(b: SuiteBundle): number {
  return b.appIds.reduce((s, id) => s + (APP_REFERENCE_MONTHLY_USD[id] ?? 0), 0)
}

/** Stack monthly price: member apps' reference sum, less the stack discount, rounded to $1. */
export function bundleMonthlyUsd(b: SuiteBundle): number {
  return Math.round(bundleSeparateUsd(b) * (1 - STACK_DISCOUNT))
}

export function bundleMonthlyCents(b: SuiteBundle): number {
  return bundleMonthlyUsd(b) * 100
}

export function bundleYearlyCents(b: SuiteBundle): number {
  return yearlyFromMonthlyCents(bundleMonthlyCents(b))
}

export function bundleSavingsPct(b: SuiteBundle): number {
  return Math.round(STACK_DISCOUNT * 100)
}

/** Canonical Stripe product id for a stack, e.g. `cb_bundle_founder-stack`. */
export function suiteBundleCatalogId(bundleId: string): string {
  return catalogId({ appId: APP_ID, family: 'bundle', slug: bundleId })
}

// --- Combined plan → unlocked apps resolver -------------------------------------------------
// Entitlement `plan` can be an all-access tier (free/starter/.../enterprise) OR a stack id.
// This is the single source every unlock check (and every sibling app) consults.

/** The app ids a given entitlement plan unlocks (tier or stack). */
export function unlockedAppIdsForPlan(plan: string | null | undefined): string[] {
  if (!plan) return []
  if (plan in TIER_APPS) return TIER_APPS[plan]
  const bundle = getSuiteBundle(plan)
  return bundle ? bundle.appIds : []
}

/** Monthly token grant for an entitlement plan (tier or stack); null = custom. */
export function tokensForPlan(plan: string | null | undefined): number | null {
  if (!plan) return 0
  if (plan in TIER_TOKENS) return TIER_TOKENS[plan]
  const bundle = getSuiteBundle(plan)
  return bundle ? bundle.monthlyTokens : 0
}

/** Does this plan unlock the given app id? (What a sibling app calls.) */
export function planUnlocksApp(plan: string | null | undefined, appId: string): boolean {
  return unlockedAppIdsForPlan(plan).includes(appId)
}
