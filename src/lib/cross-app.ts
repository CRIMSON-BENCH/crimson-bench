// Cross-app execution layer (§3.9/§3.10). The Concierge and the workflow runner drive the
// other six apps through this adapter registry. Each app exposes the canonical REST surface
// ({domain}/api/v1 — the §3.9 convention). An app is "live" here only when the owner has wired
// its API base (env CB_APP_API_<ID>); otherwise we route the user with a deep link. CB itself
// is always live (its own /api/v1). This ships now and lights up each sibling as its API comes
// online — no build-time dependency on the other repos.

import { APP_ID, PORTFOLIO_APPS, crossAppUrl, type PortfolioApp } from '@/lib/app'

export interface CrossAppCapability {
  key: string
  label: string
  /** Imperative description for the Concierge's plan ("draft a demand letter"). */
  verb: string
  /** Path under the app's /api/v1 base. */
  path: string
  method: 'POST'
  /** Wallet feature key for telemetry when executed. */
  feature: string
}

export interface AppAdapter {
  id: string
  name: string
  url: string
  blurb: string
  /** REST base, e.g. https://rfpscribe.com/api/v1. Empty when not wired. */
  apiBase: string
  /** True when a real API base is configured (owner-wired) — otherwise deep-link only. */
  live: boolean
  capabilities: CrossAppCapability[]
}

// What each app can do, in cross-app terms (derived from each app's §6 OWNS).
const CAPABILITIES: Record<string, CrossAppCapability[]> = {
  cb: [
    { key: 'agent', label: 'Operator agent', verb: 'run a fractional-exec agent (CFO, hiring, GTM…)', path: '/agents/run', method: 'POST', feature: 'xapp:cb:agent' },
    { key: 'company', label: 'Company-in-a-Box', verb: 'assemble a tailored company bundle', path: '/company-in-a-box/generate', method: 'POST', feature: 'xapp:cb:company' },
    { key: 'instant', label: 'Instant Company', verb: 'generate a formation kit', path: '/instant-company/generate', method: 'POST', feature: 'xapp:cb:instant' },
  ],
  '3db': [
    { key: 'text-to-3d', label: 'Text → 3D', verb: 'generate a parametric 3D model', path: '/generate', method: 'POST', feature: 'xapp:3db:gen' },
    { key: 'dfm', label: 'Print/DFM check', verb: 'run a print-failure / DFM analysis', path: '/dfm', method: 'POST', feature: 'xapp:3db:dfm' },
  ],
  poly: [
    { key: 'simulate', label: 'Run simulation', verb: 'run a simulation or model', path: '/simulate', method: 'POST', feature: 'xapp:poly:sim' },
  ],
  rfp: [
    { key: 'draft', label: 'Draft proposal', verb: 'draft a proposal / grant section', path: '/draft', method: 'POST', feature: 'xapp:rfp:draft' },
    { key: 'compliance', label: 'Compliance matrix', verb: 'build a compliance matrix', path: '/compliance', method: 'POST', feature: 'xapp:rfp:compliance' },
  ],
  syl: [
    { key: 'study-guide', label: 'Study guide', verb: 'generate a study guide / flashcards', path: '/study-guide', method: 'POST', feature: 'xapp:syl:study' },
  ],
  pit: [
    { key: 'deck', label: 'Pitch deck', verb: 'generate a pitch deck', path: '/deck', method: 'POST', feature: 'xapp:pit:deck' },
    { key: 'score', label: 'Pitch Score', verb: 'score a pitch', path: '/score', method: 'POST', feature: 'xapp:pit:score' },
  ],
  dis: [
    { key: 'demand-letter', label: 'Demand letter', verb: 'draft a demand letter', path: '/demand-letter', method: 'POST', feature: 'xapp:dis:letter' },
    { key: 'analyze', label: 'Contract analysis', verb: 'analyze a contract ("am I screwed?")', path: '/analyze', method: 'POST', feature: 'xapp:dis:analyze' },
  ],
}

function envApiBase(appId: string): string {
  // e.g. CB_APP_API_3DB, CB_APP_API_RFP
  return process.env[`CB_APP_API_${appId.toUpperCase()}`] || ''
}

function buildAdapter(app: PortfolioApp): AppAdapter {
  const isSelf = app.id === APP_ID
  // CB resolves to its own origin at runtime; siblings need an explicit wired base.
  const configured = envApiBase(app.id)
  const apiBase = isSelf ? (process.env.NEXT_PUBLIC_SITE_URL || app.url) + '/api/v1' : configured
  return {
    id: app.id,
    name: app.name,
    url: app.url,
    blurb: app.blurb,
    apiBase,
    live: isSelf || !!configured,
    capabilities: CAPABILITIES[app.id] ?? [],
  }
}

export function allAdapters(): AppAdapter[] {
  return PORTFOLIO_APPS.map(buildAdapter)
}

export function adapterFor(appId: string): AppAdapter | undefined {
  const app = PORTFOLIO_APPS.find((a) => a.id === appId)
  return app ? buildAdapter(app) : undefined
}

export function capabilityFor(appId: string, key: string): CrossAppCapability | undefined {
  return (CAPABILITIES[appId] ?? []).find((c) => c.key === key)
}

/** Deep link into an app, carrying the standard funnel UTM (§3.10). */
export function deepLink(appId: string, campaign: string): string {
  const app = PORTFOLIO_APPS.find((a) => a.id === appId)
  if (!app) return '#'
  return crossAppUrl(app.url, { campaign, medium: 'concierge' })
}

// Deterministic intent → app routing (keyword match). Used for the free (no-paid-AI) preview
// and to pick an adapter before a live run.
const INTENT_RULES: Array<{ appId: string; capability: string; terms: string[] }> = [
  { appId: 'dis', capability: 'demand-letter', terms: ['demand letter', 'dispute', 'landlord', 'tenant', 'deposit', 'small claims', 'debt', 'refund', 'sue', 'contract review', 'am i screwed'] },
  { appId: 'pit', capability: 'deck', terms: ['pitch', 'deck', 'investor', 'raise', 'fundrais', 'sizzle', 'prospectus'] },
  { appId: 'rfp', capability: 'draft', terms: ['rfp', 'grant', 'proposal', 'sam.gov', 'solicitation', 'teaming', 'capability statement'] },
  { appId: '3db', capability: 'text-to-3d', terms: ['3d', 'print', 'stl', 'model a part', 'cad', 'parametric', 'enclosure', 'bracket'] },
  { appId: 'poly', capability: 'simulate', terms: ['simulat', 'matlab', 'solver', 'ode', 'fluid', 'matrix', 'numerical', 'notebook'] },
  { appId: 'syl', capability: 'study-guide', terms: ['study', 'syllabus', 'flashcard', 'course', 'exam', 'student', 'lesson plan'] },
  { appId: 'cb', capability: 'agent', terms: ['cfo', 'runway', 'burn', 'hiring', 'unit economics', 'gtm', 'pricing', 'board', 'incorporat', 'form a company', 'compliance', 'operating agreement'] },
]

export interface RoutedIntent {
  appId: string
  capabilityKey: string
}

export function routeIntent(text: string): RoutedIntent {
  const t = text.toLowerCase()
  for (const rule of INTENT_RULES) {
    if (rule.terms.some((term) => t.includes(term))) {
      return { appId: rule.appId, capabilityKey: rule.capability }
    }
  }
  // Default to the mothership's operator agent.
  return { appId: 'cb', capabilityKey: 'agent' }
}

export interface ExecuteResult {
  appId: string
  capabilityKey: string
  executed: boolean
  /** Present when not executed (app API not wired) — route the user here. */
  deepLink?: string
  /** Opaque result from the app's API when executed. */
  result?: unknown
  error?: string
}

/** Execute a capability on an app's live API (server-to-server), or return a deep link when
 *  the app isn't wired yet. Never throws — the caller degrades to routing. */
export async function executeCapability(args: {
  appId: string
  capabilityKey: string
  input: string
  userId: string
  campaign?: string
}): Promise<ExecuteResult> {
  const adapter = adapterFor(args.appId)
  const cap = capabilityFor(args.appId, args.capabilityKey)
  const campaign = args.campaign || 'concierge'
  if (!adapter || !cap) {
    return { appId: args.appId, capabilityKey: args.capabilityKey, executed: false, deepLink: deepLink(args.appId, campaign) }
  }
  if (!adapter.live || !adapter.apiBase) {
    return { appId: args.appId, capabilityKey: args.capabilityKey, executed: false, deepLink: deepLink(args.appId, campaign) }
  }
  const serviceToken = process.env.CB_WALLET_SERVICE_TOKEN
  try {
    const res = await fetch(`${adapter.apiBase}${cap.path}`, {
      method: cap.method,
      headers: {
        'Content-Type': 'application/json',
        ...(serviceToken ? { Authorization: `Bearer ${serviceToken}` } : {}),
        'X-CB-Source': APP_ID,
      },
      body: JSON.stringify({ input: args.input, userId: args.userId, feature: cap.feature }),
    })
    if (!res.ok) {
      return { appId: args.appId, capabilityKey: args.capabilityKey, executed: false, deepLink: deepLink(args.appId, campaign), error: `status_${res.status}` }
    }
    const result = await res.json().catch(() => null)
    return { appId: args.appId, capabilityKey: args.capabilityKey, executed: true, result }
  } catch (e) {
    return { appId: args.appId, capabilityKey: args.capabilityKey, executed: false, deepLink: deepLink(args.appId, campaign), error: (e as Error).message }
  }
}
