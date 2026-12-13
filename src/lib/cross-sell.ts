// Cross-sell / cross-app discovery (§3.10). Given the apps a user already holds (resolved from
// their entitlement plan), recommend the complementary apps, the stack they're partway into, and
// the all-access upgrade that would cover them for less. Deterministic — no AI, no secrets — so it
// runs anywhere (server pages, API) and for anonymous visitors (ownedIds = []).

import { PORTFOLIO_APPS, type PortfolioApp } from '@/lib/app'
import { SUITE_BUNDLES, type SuiteBundle } from '@/lib/suite-bundles'
import { TIERS, type Tier } from '@/lib/catalog'
import { TIER_APPS, appById, savingsPct } from '@/lib/suite'

export interface AppRec {
  app: PortfolioApp
  reason: string
}
export interface StackRec {
  stack: SuiteBundle
  have: number
  total: number
  reason: string
}
export interface AllAccessRec {
  tierId: string
  name: string
  savingsPct: number | null
  addsAppIds: string[]
}
export interface Recommendations {
  ownedIds: string[]
  apps: AppRec[]
  stacks: StackRec[]
  allAccess: AllAccessRec | null
}

// How many curated stacks each app appears in — a proxy for how "central" it is.
const APP_POPULARITY: Record<string, number> = (() => {
  const m: Record<string, number> = {}
  for (const b of SUITE_BUNDLES) for (const id of b.appIds) m[id] = (m[id] || 0) + 1
  return m
})()

// The owned app a candidate most often shares a stack with — drives the "Pairs with …" reason.
function bestPair(candidateId: string, ownedIds: string[]): { score: number; withId: string | null } {
  const counts: Record<string, number> = {}
  for (const b of SUITE_BUNDLES) {
    if (!b.appIds.includes(candidateId)) continue
    for (const o of ownedIds) if (b.appIds.includes(o)) counts[o] = (counts[o] || 0) + 1
  }
  let withId: string | null = null
  let score = 0
  for (const [id, c] of Object.entries(counts)) {
    if (c > score) {
      score = c
      withId = id
    }
  }
  return { score, withId }
}

// Smallest priced all-access tier whose app set is a clean superset of what the user owns.
function pickTierCovering(ownedIds: string[]): Tier | null {
  for (const id of ['starter', 'pro', 'business', 'scale']) {
    const set = TIER_APPS[id] || []
    if (ownedIds.every((o) => set.includes(o)) && set.length > ownedIds.length) {
      return TIERS.find((t) => t.id === id) || null
    }
  }
  return TIERS.find((t) => t.id === 'business') || null
}

export function recommendForOwned(ownedIds: string[]): Recommendations {
  const owned = new Set(ownedIds)

  const scored = PORTFOLIO_APPS.filter((a) => !owned.has(a.id)).map((app) => {
    const { score, withId } = bestPair(app.id, ownedIds)
    const withApp = withId ? appById(withId) : undefined
    const reason = withApp
      ? `Pairs with ${withApp.name}`
      : ownedIds.length === 0
        ? 'A strong place to start'
        : 'Rounds out your stack'
    return { app, reason, rank: score * 10 + (APP_POPULARITY[app.id] || 0) }
  })
  scored.sort((a, b) => b.rank - a.rank)
  const apps: AppRec[] = scored.slice(0, 3).map(({ app, reason }) => ({ app, reason }))

  const stacks: StackRec[] = SUITE_BUNDLES.map((stack) => ({
    stack,
    have: stack.appIds.filter((id) => owned.has(id)).length,
    total: stack.appIds.length,
  }))
    .filter((s) => s.have < s.total)
    .sort((a, b) =>
      ownedIds.length === 0
        ? (b.stack.bestValue ? 1 : 0) - (a.stack.bestValue ? 1 : 0)
        : b.have - a.have
    )
    .slice(0, 2)
    .map((s) => ({
      ...s,
      reason:
        s.have === 0
          ? s.stack.bestValue
            ? 'Most founders start here'
            : 'A popular bundle'
          : `You already have ${s.have} of ${s.total} — add the rest and save`,
    }))

  let allAccess: AllAccessRec | null = null
  if (ownedIds.length >= 2 && ownedIds.length < PORTFOLIO_APPS.length) {
    const tier = pickTierCovering(ownedIds)
    if (tier) {
      allAccess = {
        tierId: tier.id,
        name: tier.name,
        savingsPct: savingsPct(tier),
        addsAppIds: (TIER_APPS[tier.id] || []).filter((id) => !owned.has(id)),
      }
    }
  }

  return { ownedIds, apps, stacks, allAccess }
}
