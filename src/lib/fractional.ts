// Fractional-exec feature layer (BUILD-SPEC §6.1). The SEO roster lives at /bench/[role];
// this adds the operator-facing TOOL: a token-gated Engagement Scoper that recommends the
// role, tier, and scope of work. Free = deterministic recommendation; paid = tailored SoW.

export interface FractionalRole {
  key: string
  title: string
  full: string
  whenYouNeedOne: string
  mandates: string[]
}

export const FRACTIONAL_ROLES: FractionalRole[] = [
  { key: 'cfo', title: 'CFO', full: 'Chief Financial Officer', whenYouNeedOne: 'Raising, reforecasting, or the numbers no longer fit in a spreadsheet.', mandates: ['Board-ready reporting', 'Fundraise + model', 'Margin + cash discipline'] },
  { key: 'ceo', title: 'CEO', full: 'Chief Executive Officer', whenYouNeedOne: 'A turnaround, a founder transition, or a leadership gap at the top.', mandates: ['Strategy reset', 'Operating cadence', 'Leadership team build'] },
  { key: 'cto', title: 'CTO', full: 'Chief Technology Officer', whenYouNeedOne: 'Scaling the platform, a rebuild decision, or a technical diligence.', mandates: ['Architecture + roadmap', 'Eng org + hiring', 'Security + reliability'] },
  { key: 'coo', title: 'COO', full: 'Chief Operating Officer', whenYouNeedOne: 'Execution is the bottleneck and the founder is the glue.', mandates: ['Operating system', 'Process + metrics', 'Cross-team delivery'] },
  { key: 'cro', title: 'CRO', full: 'Chief Revenue Officer', whenYouNeedOne: 'Revenue has stalled or the GTM motion needs an owner.', mandates: ['Pipeline + forecast', 'Sales motion', 'Pricing + packaging'] },
  { key: 'cmo', title: 'CMO', full: 'Chief Marketing Officer', whenYouNeedOne: 'Demand is inconsistent or the brand lags the product.', mandates: ['Positioning', 'Demand gen', 'Brand + content engine'] },
  { key: 'chro', title: 'CHRO', full: 'Chief Human Resources Officer', whenYouNeedOne: 'Headcount is growing faster than the people system.', mandates: ['Comp + leveling', 'Performance system', 'Culture + compliance'] },
  { key: 'ciso', title: 'CISO', full: 'Chief Information Security Officer', whenYouNeedOne: 'An enterprise deal, a breach scare, or a SOC 2 / ISO push.', mandates: ['Security program', 'Compliance + audits', 'Incident readiness'] },
]

export const ENGAGEMENT_TIERS = [
  { id: 'diagnostic', name: 'Executive Diagnostic', note: 'One-time audit + triage roadmap.' },
  { id: 'advisory', name: 'Advisory Retainer', note: 'Part-time, recurring, light touch.' },
  { id: 'scale-up', name: 'Scale-Up Fractional', note: 'Multi-day/week embedded operator.' },
  { id: 'embedded', name: 'Embedded Executive', note: 'Near-full-time interim leadership.' },
  { id: 'crisis', name: 'Crisis Retainer', note: 'Turnaround / rapid-response mandate.' },
]

const BY_KEY: Record<string, FractionalRole> = Object.fromEntries(FRACTIONAL_ROLES.map((r) => [r.key, r]))
export function getFractionalRole(key: string): FractionalRole | undefined {
  return BY_KEY[key.toLowerCase()]
}

export const SCOPER_SYSTEM_PROMPT =
  'You are a managing partner at The Crimson Bench who scopes fractional-executive engagements. From the situation, recommend: the fractional role(s) to deploy and why, the right engagement tier (Diagnostic, Advisory Retainer, Scale-Up Fractional, Embedded Executive, or Crisis Retainer), the first 90-day mandate with concrete deliverables, and the single risk to watch. Be decisive and specific. No hedging, no disclaimers.'
