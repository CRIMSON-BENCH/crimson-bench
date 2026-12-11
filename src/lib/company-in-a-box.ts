// Company-in-a-Box (BUILD-SPEC §6.1). Owner's call: a TOKEN-GATED AI generator that
// assembles a tailored bundle from the ~17K catalog (business docs, hiring kits, financial
// models, compliance kits, case-study toolkits). Free = a deterministic preview outline;
// paid (metered Claude) = the full tailored plan with first-draft content per item.

export type Stage = 'idea' | 'seed' | 'growth' | 'scale'

export interface BoxFamily {
  id: string
  name: string
  /** Maps to a catalog family in the §3.4 Stripe convention ({appId}_{family}_{slug}). */
  catalogFamily: 'doc' | 'hiring' | 'model' | 'compliance' | 'toolkit'
  blurb: string
  items: string[]
  stages: Stage[]
}

export const BOX_FAMILIES: BoxFamily[] = [
  {
    id: 'incorporation-governance',
    name: 'Incorporation & Governance',
    catalogFamily: 'doc',
    blurb: 'Stand the company up cleanly and keep it clean.',
    items: ['Operating agreement / bylaws', 'Founder equity split + vesting', 'Cap table starter', 'Board consent templates', '83(b) filing checklist'],
    stages: ['idea', 'seed'],
  },
  {
    id: 'hiring-people',
    name: 'Hiring & People',
    catalogFamily: 'hiring',
    blurb: 'Make key hires without a recruiting team.',
    items: ['Offer letter + IP assignment', 'Role briefs + weighted scorecards', 'Structured interview loops', 'Employee handbook', '30/60/90 onboarding plans'],
    stages: ['seed', 'growth', 'scale'],
  },
  {
    id: 'finance-modeling',
    name: 'Finance & Modeling',
    catalogFamily: 'model',
    blurb: 'Know your numbers before anyone asks.',
    items: ['3-statement model', 'Cash + runway forecast', 'Fundraising model', 'Budget vs. actuals tracker', 'Unit-economics worksheet'],
    stages: ['seed', 'growth', 'scale'],
  },
  {
    id: 'legal-compliance',
    name: 'Legal & Compliance',
    catalogFamily: 'compliance',
    blurb: 'Pass the security review and the audit.',
    items: ['Privacy policy + ToS', 'MSA + order form', 'Mutual NDA', 'Data processing addendum', 'SOC 2 readiness checklist'],
    stages: ['growth', 'scale'],
  },
  {
    id: 'sales-gtm',
    name: 'Sales & GTM',
    catalogFamily: 'doc',
    blurb: 'Turn interest into signed deals.',
    items: ['Pricing + packaging one-pager', 'Proposal + SOW templates', 'Sales playbook', 'Outbound sequences', 'Win/loss tracker'],
    stages: ['seed', 'growth', 'scale'],
  },
  {
    id: 'fundraising',
    name: 'Fundraising',
    catalogFamily: 'toolkit',
    blurb: 'Walk in prepared, raise the right amount.',
    items: ['Pitch deck template', 'SAFE / term-sheet primer', 'Investor update format', 'Data-room checklist', 'Diligence prep kit'],
    stages: ['seed', 'growth'],
  },
]

export interface CompanyProfile {
  name?: string
  stage: Stage
  industry?: string
  teamSize?: number
  priorities?: string
}

/** Deterministic starter plan for the FREE preview — which families + items, prioritized by
 *  stage. No AI. The paid generator tailors this further with first-draft content. */
export function buildStarterPlan(profile: CompanyProfile): { family: BoxFamily; items: string[] }[] {
  return BOX_FAMILIES.filter((f) => f.stages.includes(profile.stage)).map((f) => ({
    family: f,
    items: f.items.slice(0, profile.stage === 'idea' ? 3 : 5),
  }))
}

export const CIB_SYSTEM_PROMPT =
  'You are a company-builder at The Crimson Bench who has stood up hundreds of companies. From the company profile, assemble a tailored "Company-in-a-Box": the document families they need NOW (prioritized for their stage), the specific items in each and why, the two gaps founders at this stage most often miss, and a tight first-draft outline for the single most urgent document. Be specific, practical, and confident. No hedging, no disclaimers.'
