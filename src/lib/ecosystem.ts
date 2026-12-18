// Cross-promo for the rest of the Crimson Bench suite — the founder's other apps, promoted to
// Crimson Bench buyers with a standing discount (coupon configured inside each app by the owner).
//
// The app list is DERIVED from the canonical suite registry (src/lib/suite-apps.ts) so names and
// URLs are defined once and can never drift. Only the marketing copy (tagline/desc/pairs) lives here.

import { siblingApps } from '@/lib/suite-apps'

export interface EcoApp {
  name: string
  url: string
  tagline: string
  desc: string
  /** What Crimson Bench audience / product this pairs with (for placement + copy). */
  pairs: string
  /** Cross-promo code Crimson Bench buyers use (owner configures it in each app). */
  coupon: string
}

/** Outbound: Crimson Bench customers get this % off the partner apps (code set up in each app). */
export const ECO_DISCOUNT_PCT = 20
export const ECO_COUPON = 'CRIMSON20'

/** Reciprocal / inbound: customers of the partner apps get this % off Crimson Bench. */
export const RECIPROCAL_PCT = 15
export const RECIPROCAL_COUPON = 'CRIMSON15'

/** Per-app cross-promo copy, keyed by the canonical suite id. */
const ECO_COPY: Record<string, { tagline: string; desc: string; pairs: string }> = {
  '3db': {
    tagline: 'AI-assisted parametric 3D, from spec to print.',
    desc: 'Turn a prompt or a spec into print-ready parametric 3D, with a DFM copilot checking every part.',
    pairs: 'Pairs with the construction & hardware operating models.',
  },
  poly: {
    tagline: 'The browser MATLAB for business and science.',
    desc: 'Build, run, and share interactive simulations and quantitative models — no install, right in the browser.',
    pairs: 'Pairs with the 500 Crimson Bench simulators.',
  },
  rfp: {
    tagline: 'Win more grants and RFPs with AI-drafted responses.',
    desc: 'Turn a blank RFP or grant call into a compliant, on-message draft in a fraction of the time.',
    pairs: 'Pairs with the sales & go-to-market toolkits.',
  },
  syl: {
    tagline: 'The AI operating system for students and teachers.',
    desc: 'Lesson plans, study tools, and classroom workflows — one assistant across the whole school day.',
    pairs: 'Pairs with the training & enablement toolkits.',
  },
  pit: {
    tagline: 'Get your pitch investor-ready with AI.',
    desc: 'Sharpen your deck, narrative, and Q&A before you walk into the room — with a Pitch Score and data room.',
    pairs: 'Pairs with the Seed Pitch Deck & fundraising toolkits.',
  },
  dis: {
    tagline: 'Resolve disputes with AI-built cases.',
    desc: 'Draft airtight demand letters, dispute responses, and case files — landlord, contractor, insurance, and debt.',
    pairs: 'Pairs with the finance & operations toolkits.',
  },
  scv: {
    tagline: 'Build and ship products together.',
    desc: 'A collaborative platform for teams to design, build, and release products on one shared rail.',
    pairs: 'Pairs with the product & operations toolkits.',
  },
}

/** The partner apps (every suite app except the hub), with cross-promo copy. */
export const ECOSYSTEM: EcoApp[] = siblingApps().map((a) => {
  const copy = ECO_COPY[a.id] ?? { tagline: a.blurb, desc: a.blurb, pairs: '' }
  return {
    name: a.name,
    url: a.url,
    tagline: copy.tagline,
    desc: copy.desc,
    pairs: copy.pairs,
    coupon: ECO_COUPON,
  }
})
