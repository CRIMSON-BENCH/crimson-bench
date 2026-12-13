import { describe, it, expect } from 'vitest'
import { planCatalogId, tierMonthlyCents, tierYearlyCents, TIERS } from '@/lib/catalog'
import { tokenPackCatalogId, tokenPackByCatalogId } from '@/lib/tokens'
import {
  suiteBundleCatalogId,
  unlockedAppIdsForPlan,
  planUnlocksApp,
  tokensForPlan,
  getSuiteBundle,
  bundleMonthlyUsd,
  bundleSavingsPct,
} from '@/lib/suite-bundles'
import { TIER_APPS } from '@/lib/suite'
import { isValidReferralCode, referralCodeFor } from '@/lib/referral'

// These guard the money paths: Stripe product ids, cross-app entitlement unlocks, pricing math,
// token-pack crediting, and referral attribution. If any invariant breaks, billing or unlocks
// break silently — so they are asserted here and run in CI on every push.

describe('Stripe catalog id convention ({appId}_{family}_{slug})', () => {
  it('plans, token packs, and stacks produce stable canonical ids', () => {
    expect(planCatalogId('pro')).toBe('cb_plan_pro')
    expect(tokenPackCatalogId('builder')).toBe('cb_token_builder')
    expect(suiteBundleCatalogId('founder-stack')).toBe('cb_bundle_founder-stack')
  })

  it('token-pack ids round-trip back to the pack (what the webhook credits on)', () => {
    expect(tokenPackByCatalogId('cb_token_builder')?.id).toBe('builder')
    expect(tokenPackByCatalogId('cb_token_nope')).toBeUndefined()
  })
})

describe('Cross-app entitlement resolution (tier OR stack → apps)', () => {
  it('a tier plan unlocks exactly its app set', () => {
    expect(unlockedAppIdsForPlan('business')).toEqual(TIER_APPS.business)
    expect(unlockedAppIdsForPlan('business')).toContain('rfp')
    expect(unlockedAppIdsForPlan('free')).toEqual([])
    expect(unlockedAppIdsForPlan(null)).toEqual([])
  })

  it('a stack plan unlocks its member apps', () => {
    expect(unlockedAppIdsForPlan('founder-stack')).toEqual(['cb', 'rfp', 'pit'])
  })

  it('planUnlocksApp gates correctly', () => {
    expect(planUnlocksApp('pro', 'cb')).toBe(true)
    expect(planUnlocksApp('free', 'cb')).toBe(false)
    expect(planUnlocksApp('founder-stack', 'pit')).toBe(true)
    expect(planUnlocksApp('founder-stack', 'syl')).toBe(false)
  })

  it('token grant per plan', () => {
    expect(tokensForPlan('business')).toBe(1_000_000)
    expect(tokensForPlan('free')).toBe(0)
    expect(tokensForPlan('founder-stack')).toBe(300_000)
    expect(tokensForPlan(undefined)).toBe(0)
  })
})

describe('Pricing math', () => {
  it('annual = monthly × 12 × 0.8 (−20%)', () => {
    const pro = TIERS.find((t) => t.id === 'pro')!
    expect(tierMonthlyCents(pro)).toBe(7900)
    expect(tierYearlyCents(pro)).toBe(75840)
  })

  it('stacks are 25% under the member apps bought apart', () => {
    const founder = getSuiteBundle('founder-stack')!
    expect(bundleSavingsPct(founder)).toBe(25)
    // cb 79 + rfp 79 + pit 49 = 207; ×0.75 = 155.25 → 155
    expect(bundleMonthlyUsd(founder)).toBe(155)
  })
})

describe('Referral attribution', () => {
  it('validates the CB-XXXXXX code shape', () => {
    expect(isValidReferralCode('CB-ABC123')).toBe(true)
    expect(isValidReferralCode('cb-abc123')).toBe(false)
    expect(isValidReferralCode('CB-AB')).toBe(false)
    expect(isValidReferralCode('XX-ABC123')).toBe(false)
  })

  it('derives a stable, well-formed code per user', () => {
    const a = referralCodeFor('user_abc123')
    expect(a).toMatch(/^CB-[0-9A-Z]{6}$/)
    expect(referralCodeFor('user_abc123')).toBe(a) // deterministic
  })
})
