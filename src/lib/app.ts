// Canonical app identity + cross-app funnel helpers (BUILD-SPEC §1, §3.4, §3.10).

/** This app's id — stamps Stripe ids ({appId}_{family}_{slug}), UTM, and wallet metering. */
export const APP_ID = process.env.NEXT_PUBLIC_APP_ID || 'cb'

export const APP_NAME = 'The Crimson Bench'
export const APP_DOMAIN = 'www.crimsonbench.com'

/** Canonical absolute site URL — the single source for metadataBase, robots, sitemap, and
 *  schema bases. Default matches the SEO config (www); the owner overrides via
 *  NEXT_PUBLIC_SITE_URL to match whichever host actually serves production (apex vs www). */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.crimsonbench.com'

/** True when Clerk keys are present; gates auth UI so the site builds/serves without them. */
export const CLERK_ENABLED = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

/** The shared Clerk organization this app roots (consumed by all 7 apps for SSO). */
export const CB_SSO_ORG_ID = process.env.CB_SSO_ORG_ID || ''

/** Owner Clerk user ids allowed into the Command Center (comma-separated env). */
export const OWNER_USER_IDS = (process.env.CB_OWNER_USER_IDS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

/** The 7-app portfolio for the cross-app hub strip (§3.10). This app leads. */
export interface PortfolioApp {
  id: string
  name: string
  url: string
  blurb: string
}
export const PORTFOLIO_APPS: PortfolioApp[] = [
  { id: 'cb', name: 'The Crimson Bench', url: 'https://www.crimsonbench.com', blurb: 'Business-building platform' },
  { id: '3db', name: '3DBuildBot', url: 'https://3dbuildbot.com', blurb: 'Parametric 3D + print' },
  { id: 'poly', name: 'PolySim OS', url: 'https://polysimos.com', blurb: 'The browser MATLAB' },
  { id: 'rfp', name: 'RFPScribe', url: 'https://rfpscribe.com', blurb: 'Grants & RFP drafting' },
  { id: 'syl', name: 'SyllioAI', url: 'https://syllioai.com', blurb: 'Student & teacher OS' },
  { id: 'pit', name: 'PitchReadyAI', url: 'https://pitchreadyai.com', blurb: 'Creator pitch decks' },
  { id: 'dis', name: 'AI Dispute Engine', url: 'https://aidisputeengine.com', blurb: 'Legal self-help' },
]

/** Append the portfolio's standard UTM funnel params to a cross-app link (§3.10). */
export function crossAppUrl(
  baseUrl: string,
  opts: { campaign?: string; medium?: string } = {}
): string {
  const u = new URL(baseUrl)
  u.searchParams.set('utm_source', APP_ID)
  u.searchParams.set('utm_medium', opts.medium || 'xlink')
  if (opts.campaign) u.searchParams.set('utm_campaign', opts.campaign)
  return u.toString()
}
