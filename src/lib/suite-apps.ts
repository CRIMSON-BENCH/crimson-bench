// The canonical Crimson Bench suite registry — the single source of truth for the eight apps.
//
// Everything that renders "the apps" reads from here: the Command Center launcher, the suite
// hub, the ecosystem bar/footer, cross-sell cards, and the CB Network front door. `app.ts`
// derives PORTFOLIO_APPS from this list, so adding or correcting an app happens in ONE place.
//
// This file is pure data — no imports from app.ts or anywhere else — so it can be consumed by
// both server and client components without pulling in Clerk/analytics.

export interface SuiteApp {
  /** Stable id used in Stripe ids, UTM, entitlements, and kill-switches. */
  id: string
  /** Canonical display name. */
  name: string
  /** Production URL (absolute, no trailing slash). */
  url: string
  /** Tight structural descriptor for cards and the launcher. */
  blurb: string
  /** Grouping label for the launcher. */
  category: string
  /** True for this app (The Crimson Bench) — the hub itself. */
  self?: boolean
}

/** The eight apps of the Crimson Bench suite, hub first. One source of truth. */
export const SUITE_APPS: SuiteApp[] = [
  {
    id: 'cb',
    name: 'The Crimson Bench',
    url: 'https://www.crimsonbench.com',
    blurb: 'Business-building platform + suite hub',
    category: 'Hub',
    self: true,
  },
  {
    id: '3db',
    name: '3DBuildBot',
    url: 'https://3dbuildbot.com',
    blurb: 'Parametric 3D + print',
    category: 'Build',
  },
  {
    id: 'poly',
    name: 'PolySim OS',
    url: 'https://polysimos.com',
    blurb: 'The browser MATLAB',
    category: 'Simulate',
  },
  {
    id: 'rfp',
    name: 'RFPScribe',
    url: 'https://rfpscribe.com',
    blurb: 'Grants & RFP drafting',
    category: 'Funding',
  },
  {
    id: 'syl',
    name: 'SyllioAI',
    url: 'https://syllioai.com',
    blurb: 'Student & teacher OS',
    category: 'Education',
  },
  {
    id: 'pit',
    name: 'PitchReadyAI',
    url: 'https://pitchreadyai.com',
    blurb: 'Creator pitch decks',
    category: 'Pitch',
  },
  {
    id: 'dis',
    name: 'AI Dispute Engine',
    url: 'https://aidisputeengine.com',
    blurb: 'Legal self-help',
    category: 'Legal',
  },
  {
    id: 'scv',
    name: 'Scoville Splice',
    url: 'https://scovillesplice.farm',
    blurb: 'Collaborative product-build platform',
    category: 'Build',
  },
]

/** How many apps the suite spans. Use this instead of hard-coding a number in copy. */
export const SUITE_APP_COUNT = SUITE_APPS.length

/** The number spelled out, for prose ("eight apps"). */
export const SUITE_APP_COUNT_WORD = 'eight'

export function suiteAppById(id: string): SuiteApp | undefined {
  return SUITE_APPS.find((a) => a.id === id)
}

/** Every app except the hub — for cross-app strips and cross-sell. */
export function siblingApps(): SuiteApp[] {
  return SUITE_APPS.filter((a) => !a.self)
}
