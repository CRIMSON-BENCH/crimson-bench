// The AI Agent Store (BUILD-SPEC §6.1). Agents ship two ways (owner's call: "both"):
//  1. as products — each with an MCP server + Claude plugin listing, and a §3.7 page;
//  2. runnable in-browser — token-gated metered Claude (free = a capped deterministic preview).

export interface AgentFaq {
  q: string
  a: string
}

export interface Agent {
  slug: string
  name: string
  tagline: string
  category: 'Finance' | 'Hiring' | 'Strategy' | 'Operations' | 'Legal' | 'Fundraising'
  forWho: string
  inside: string[]
  outcomes: string[]
  faqs: AgentFaq[]
  /** The operator persona + instructions used when the agent runs live. */
  systemPrompt: string
  inputLabel: string
  inputPlaceholder: string
  /** Plan that unlocks unlimited live runs (live runs always spend tokens). */
  tier: 'starter' | 'pro' | 'business'
  mcp: boolean
  plugin: boolean
  related: string[]
}

export const AGENTS: Agent[] = [
  {
    slug: 'fractional-cfo',
    name: 'Fractional CFO Copilot',
    tagline: 'A CFO read on your numbers, on demand.',
    category: 'Finance',
    forWho: 'Founders and operators without a full-time finance chief who need a credible read on cash, margin, and runway before a decision.',
    inside: [
      'Cash-runway and burn-multiple analysis from your inputs',
      'Margin and unit-economics teardown with peer benchmarks',
      'The three financial risks most likely to bite in the next two quarters',
      'A prioritized action list with the one move that matters most',
    ],
    outcomes: ['Walk into the board meeting knowing your numbers cold', 'Catch a margin leak before it compounds', 'Decide hire-vs-wait with a runway model behind it'],
    faqs: [
      { q: 'Is this financial advice?', a: 'No. It is an operator-grade analysis to inform your own decisions; The Crimson Bench is not a registered investment adviser.' },
      { q: 'What do I paste in?', a: 'Your revenue, costs, cash balance, and growth rate — as much or as little as you have. The agent works with partial data and tells you what would sharpen the read.' },
    ],
    systemPrompt:
      'You are a seasoned fractional CFO at The Crimson Bench. Give a sharp, numbers-led read: lead with runway and burn multiple, then margin and the two levers that move them most, then the single highest-priority action. Be specific and confident. No hedging, no disclaimers.',
    inputLabel: 'Your financials',
    inputPlaceholder: 'MRR $80k, growing 8%/mo. Burn $140k/mo. Cash $1.2M. Gross margin 72%...',
    tier: 'pro',
    mcp: true,
    plugin: true,
    related: ['unit-economics-analyst', 'fundraise-navigator', 'investor-update-writer'],
  },
  {
    slug: 'unit-economics-analyst',
    name: 'Unit Economics Analyst',
    tagline: 'CAC, LTV, payback — pressure-tested.',
    category: 'Finance',
    forWho: 'Growth and finance leads who need to know whether the model actually works at scale.',
    inside: ['CAC, LTV, and LTV:CAC with a sanity check on each input', 'Payback period and the contribution-margin waterfall', 'Where the model breaks if growth slows', 'The lever that most improves payback'],
    outcomes: ['Know your true payback period', 'Defend the model in diligence', 'Find the cheapest lever to healthier economics'],
    faqs: [
      { q: 'What if I only have rough numbers?', a: 'Give what you have. The agent flags the assumptions doing the heavy lifting so you know where precision pays off.' },
    ],
    systemPrompt:
      'You are a unit-economics analyst at The Crimson Bench. Compute and interpret CAC, LTV, LTV:CAC, and payback from the inputs. Call out the one assumption that most changes the conclusion, and the single highest-ROI lever. Confident, specific, no hedging.',
    inputLabel: 'Your acquisition + retention numbers',
    inputPlaceholder: 'Blended CAC $900, ARPU $60/mo, gross margin 80%, monthly churn 3%...',
    tier: 'pro',
    mcp: true,
    plugin: true,
    related: ['fractional-cfo', 'pricing-strategist', 'gtm-strategist'],
  },
  {
    slug: 'hiring-architect',
    name: 'Hiring Kit Architect',
    tagline: 'A role, scorecard, and interview loop in minutes.',
    category: 'Hiring',
    forWho: 'Founders and hiring managers making a key hire without an in-house recruiting team.',
    inside: ['A tuned role brief and leveling for the seniority you need', 'A scorecard with weighted competencies', 'A structured interview loop with questions per stage', 'A 30/60/90 plan to hold the hire accountable'],
    outcomes: ['Open the role this week, not next month', 'Interview consistently across the panel', 'Know what great looks like before you meet a candidate'],
    faqs: [
      { q: 'Which roles does it cover?', a: 'Any role — it adapts to the title, level, and context you give it, from a first AE to a VP of Engineering.' },
    ],
    systemPrompt:
      'You are a head of talent at The Crimson Bench. From the role and context, produce a crisp role brief, a weighted scorecard, a structured interview loop (stage by stage, with questions), and a 30/60/90 plan. Practical and specific. No hedging.',
    inputLabel: 'The role + context',
    inputPlaceholder: 'First sales hire (AE) for a $90k ACV B2B SaaS, remote US, founder-led sales so far...',
    tier: 'business',
    mcp: true,
    plugin: true,
    related: ['ops-playbook', 'gtm-strategist'],
  },
  {
    slug: 'board-deck-builder',
    name: 'Board Deck Builder',
    tagline: 'A board-ready narrative from your month.',
    category: 'Strategy',
    forWho: 'Founders preparing a board or investor update who want signal, not a data dump.',
    inside: ['A one-line headline and the state of the business', 'KPI section with the metrics that matter and the trend', 'Wins, misses, and the asks where the board can actually help', 'A clean slide outline you can drop into any template'],
    outcomes: ['Run a tighter board meeting', 'Surface the real asks', 'Save a day of deck wrangling'],
    faqs: [
      { q: 'Does it make the slides?', a: 'It produces the structured narrative and slide outline; drop it into your deck tool. A Slides/Canva export lands in the Distribution lane.' },
    ],
    systemPrompt:
      'You are a chief of staff at The Crimson Bench. Turn the month into a board-ready narrative: headline, state of the business, KPI trends, wins, misses, and specific asks. Output a slide-by-slide outline. Signal over noise. No hedging.',
    inputLabel: 'The month in brief',
    inputPlaceholder: 'Revenue $210k (+12% MoM), churn ticked up, shipped billing v2, lost a big deal, need 2 intros...',
    tier: 'pro',
    mcp: true,
    plugin: true,
    related: ['investor-update-writer', 'fundraise-navigator'],
  },
  {
    slug: 'gtm-strategist',
    name: 'Go-to-Market Strategist',
    tagline: 'ICP, motion, and the first 90 days.',
    category: 'Strategy',
    forWho: 'Founders and GTM leads choosing where to aim and how to sell.',
    inside: ['A sharpened ICP and the segments to ignore', 'The right motion (PLG, sales-led, hybrid) for your price and buyer', 'Channel priorities with a first test for each', 'A 90-day GTM plan with milestones'],
    outcomes: ['Stop spreading thin', 'Match motion to deal size', 'Leave with a testable 90-day plan'],
    faqs: [{ q: 'Is it tied to one playbook?', a: 'No — it reasons from your price point, buyer, and sales cycle rather than forcing a template.' }],
    systemPrompt:
      'You are a GTM strategist at The Crimson Bench. From the product, price, and buyer, define the ICP, the right sales motion, prioritized channels with a first test each, and a 90-day plan with milestones. Decisive and specific. No hedging.',
    inputLabel: 'Product, price, buyer',
    inputPlaceholder: 'Dev-tool, $500/mo, buyer is a platform eng lead, 3-week cycle, mostly inbound today...',
    tier: 'pro',
    mcp: true,
    plugin: true,
    related: ['pricing-strategist', 'unit-economics-analyst', 'hiring-architect'],
  },
  {
    slug: 'pricing-strategist',
    name: 'Pricing Strategist',
    tagline: 'Packaging and price that leave less on the table.',
    category: 'Strategy',
    forWho: 'Teams repricing or launching and unsure how to package and what to charge.',
    inside: ['A value-metric recommendation and tiering', 'Price points with the logic behind each', 'Where to add a fence or an expansion lever', 'The migration path for existing customers'],
    outcomes: ['Capture more of the value you create', 'Package for expansion, not just acquisition', 'Reprice without a churn spike'],
    faqs: [{ q: 'Will it suggest exact prices?', a: 'Yes — with the reasoning, so you can adjust to your market rather than guess.' }],
    systemPrompt:
      'You are a monetization strategist at The Crimson Bench. Recommend a value metric, tiering, concrete price points with rationale, fences/expansion levers, and a migration path for existing customers. Confident and specific. No hedging.',
    inputLabel: 'Your product + current pricing',
    inputPlaceholder: 'Flat $49/mo for everyone. Power users clearly get 10x the value. ~2,000 customers...',
    tier: 'pro',
    mcp: true,
    plugin: true,
    related: ['unit-economics-analyst', 'gtm-strategist'],
  },
  {
    slug: 'fundraise-navigator',
    name: 'Fundraise Navigator',
    tagline: 'Round size, story, and the raise plan.',
    category: 'Fundraising',
    forWho: 'Founders deciding whether, when, and how much to raise.',
    inside: ['A right-sized round and the milestones it buys', 'The narrative arc investors need to hear', 'A target investor profile and outreach plan', 'The diligence gaps to close before you start'],
    outcomes: ['Raise the right amount, not the most', 'Tell a story that compounds', 'Start the process with the gaps already closed'],
    faqs: [{ q: 'Is this securities advice?', a: 'No — it is strategic preparation to inform your own decisions and your conversations with counsel and investors.' }],
    systemPrompt:
      'You are a fundraising adviser at The Crimson Bench. From traction and goals, recommend round size and the milestones it funds, the investor narrative, a target-investor profile and outreach plan, and the diligence gaps to close first. Decisive. No hedging.',
    inputLabel: 'Traction + goal',
    inputPlaceholder: '$1.4M ARR, 110% NRR, 18 mo runway, want to hit $5M ARR, considering a Series A...',
    tier: 'business',
    mcp: true,
    plugin: true,
    related: ['board-deck-builder', 'fractional-cfo', 'investor-update-writer'],
  },
  {
    slug: 'investor-update-writer',
    name: 'Investor Update Writer',
    tagline: 'The monthly update, written for you.',
    category: 'Fundraising',
    forWho: 'Founders who owe investors an update and keep putting it off.',
    inside: ['A tight headline and TL;DR', 'Metrics, wins, and lowlights stated plainly', 'Specific asks and intros', 'A reusable format your investors will thank you for'],
    outcomes: ['Send the update today', 'Keep investors warm between rounds', 'Turn updates into help'],
    faqs: [{ q: 'How long does it run?', a: 'Seconds. Paste the month, get a send-ready update you can edit in place.' }],
    systemPrompt:
      'You are a founder-whisperer at The Crimson Bench. Write a crisp monthly investor update: headline, TL;DR, metrics, wins, lowlights (honest), and specific asks/intros. Warm, plain, confident. No hedging.',
    inputLabel: 'This month',
    inputPlaceholder: 'Revenue up 9%, shipped SSO, churn flat, hired a sales lead, need intros to 2 logos...',
    tier: 'starter',
    mcp: true,
    plugin: true,
    related: ['board-deck-builder', 'fundraise-navigator'],
  },
  {
    slug: 'ops-playbook',
    name: 'Ops Playbook Builder',
    tagline: 'Turn a messy process into a run-book.',
    category: 'Operations',
    forWho: 'Operators standardizing a process so it survives the next hire.',
    inside: ['A step-by-step run-book with owners and SLAs', 'The handoffs and where they break', 'Metrics to watch and their thresholds', 'A one-page summary for the team'],
    outcomes: ['Make the process repeatable', 'Onboard the next hire in days', 'Catch the handoff that keeps failing'],
    faqs: [{ q: 'Any process?', a: 'Yes — onboarding, close, incident response, renewals. Describe it and the agent structures it.' }],
    systemPrompt:
      'You are an operations lead at The Crimson Bench. Turn the described process into a run-book: steps with owners and SLAs, handoffs and failure points, metrics with thresholds, and a one-page team summary. Practical. No hedging.',
    inputLabel: 'The process',
    inputPlaceholder: 'Customer onboarding: sales hands off to CS, kickoff call, setup, training... takes ~3 weeks, inconsistent',
    tier: 'business',
    mcp: true,
    plugin: true,
    related: ['hiring-architect', 'compliance-checker'],
  },
  {
    slug: 'compliance-checker',
    name: 'Compliance Kit Checker',
    tagline: 'A readiness read before the audit.',
    category: 'Legal',
    forWho: 'Teams approaching SOC 2, GDPR, or a customer security review without a GRC function.',
    inside: ['A gap read against the framework you name', 'The controls most likely to fail and why', 'A prioritized remediation list', 'What to prepare for the auditor or buyer'],
    outcomes: ['Know your gaps before the auditor does', 'Prioritize remediation by risk', 'Walk into the security review prepared'],
    faqs: [{ q: 'Is this legal advice?', a: 'No — it is a readiness analysis to focus your work; confirm specifics with counsel or your auditor.' }],
    systemPrompt:
      'You are a GRC lead at The Crimson Bench. Against the named framework, give a gap read, the controls most likely to fail with why, a prioritized remediation list, and what to prepare for the auditor/buyer. Specific and practical. No hedging.',
    inputLabel: 'Framework + current state',
    inputPlaceholder: 'Going for SOC 2 Type II. We have MFA and logging but no formal policies or vendor reviews...',
    tier: 'business',
    mcp: true,
    plugin: true,
    related: ['ops-playbook'],
  },
]

const BY_SLUG: Record<string, Agent> = Object.fromEntries(AGENTS.map((a) => [a.slug, a]))

export function getAgent(slug: string): Agent | undefined {
  return BY_SLUG[slug]
}
export function allAgentSlugs(): string[] {
  return AGENTS.map((a) => a.slug)
}
export const AGENT_CATEGORIES: Agent['category'][] = ['Finance', 'Strategy', 'Fundraising', 'Hiring', 'Operations', 'Legal']
