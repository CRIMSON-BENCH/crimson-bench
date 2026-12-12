// Instant Company (owner-green-lit flagship / first-to-market wedge). A solo founder
// describes an idea → the platform spins up a starter kit: brand, formation docs, a site
// blueprint, a first product set, and the ops agents to run it — proving out the Crimson
// Bench stack and cross-selling the other six apps. All AI generation is metered + wallet-
// gated (free preview → paid full build) via @crimson-bench/core/ai (§3.3).

export type BizCategory = 'services' | 'ecommerce' | 'software' | 'creator' | 'local' | 'professional'

export interface BusinessType {
  slug: string
  name: string
  category: BizCategory
  blurb: string
}

export const BUSINESS_TYPES: BusinessType[] = [
  { slug: 'consulting-firm', name: 'consulting firm', category: 'services', blurb: 'Sell expertise on retainer or by project.' },
  { slug: 'marketing-agency', name: 'marketing agency', category: 'services', blurb: 'Run campaigns and content for clients.' },
  { slug: 'cleaning-service', name: 'cleaning service', category: 'local', blurb: 'Recurring residential or commercial cleaning.' },
  { slug: 'landscaping-business', name: 'landscaping business', category: 'local', blurb: 'Seasonal maintenance and design.' },
  { slug: 'coffee-shop', name: 'coffee shop', category: 'local', blurb: 'A neighborhood cafe with a loyal base.' },
  { slug: 'bakery', name: 'bakery', category: 'local', blurb: 'Fresh goods, wholesale and retail.' },
  { slug: 'food-truck', name: 'food truck', category: 'local', blurb: 'A mobile kitchen with a tight menu.' },
  { slug: 'fitness-studio', name: 'fitness studio', category: 'local', blurb: 'Classes, memberships, and coaching.' },
  { slug: 'photography-business', name: 'photography business', category: 'creator', blurb: 'Portraits, events, or commercial work.' },
  { slug: 'etsy-shop', name: 'Etsy shop', category: 'ecommerce', blurb: 'Handmade or print-on-demand goods.' },
  { slug: 'ecommerce-brand', name: 'e-commerce brand', category: 'ecommerce', blurb: 'A direct-to-consumer product line.' },
  { slug: 'dropshipping-store', name: 'dropshipping store', category: 'ecommerce', blurb: 'Sell without holding inventory.' },
  { slug: 'subscription-box', name: 'subscription box', category: 'ecommerce', blurb: 'Curated goods on a recurring plan.' },
  { slug: 'saas-startup', name: 'SaaS startup', category: 'software', blurb: 'Software sold by subscription.' },
  { slug: 'mobile-app', name: 'mobile app', category: 'software', blurb: 'A consumer or prosumer app.' },
  { slug: 'ai-startup', name: 'AI startup', category: 'software', blurb: 'An AI-native product or tool.' },
  { slug: 'online-course', name: 'online course business', category: 'creator', blurb: 'Teach a skill, sell cohorts or self-paced.' },
  { slug: 'newsletter', name: 'newsletter', category: 'creator', blurb: 'Paid email with a sharp niche.' },
  { slug: 'podcast', name: 'podcast', category: 'creator', blurb: 'Audience-first, sponsor-monetized.' },
  { slug: 'youtube-channel', name: 'YouTube channel', category: 'creator', blurb: 'Build an audience, monetize many ways.' },
  { slug: 'freelance-writing', name: 'freelance writing business', category: 'services', blurb: 'Content and copy for clients.' },
  { slug: 'web-design-studio', name: 'web design studio', category: 'services', blurb: 'Sites and brand for small businesses.' },
  { slug: 'bookkeeping-practice', name: 'bookkeeping practice', category: 'professional', blurb: 'Monthly books for small businesses.' },
  { slug: 'accounting-firm', name: 'accounting firm', category: 'professional', blurb: 'Tax and advisory for SMBs.' },
  { slug: 'law-practice', name: 'law practice', category: 'professional', blurb: 'A focused solo or boutique firm.' },
  { slug: 'real-estate-brokerage', name: 'real estate brokerage', category: 'professional', blurb: 'Represent buyers and sellers.' },
  { slug: 'property-management', name: 'property management company', category: 'professional', blurb: 'Manage units for owners.' },
  { slug: 'personal-training', name: 'personal training business', category: 'creator', blurb: 'In-person or online coaching.' },
  { slug: 'catering-company', name: 'catering company', category: 'local', blurb: 'Events and corporate meals.' },
  { slug: 'event-planning', name: 'event planning business', category: 'services', blurb: 'Weddings, corporate, and private events.' },
  { slug: 'interior-design', name: 'interior design business', category: 'creator', blurb: 'Residential or commercial spaces.' },
  { slug: 'handyman-business', name: 'handyman business', category: 'local', blurb: 'Repairs and small installs.' },
  { slug: 'pet-grooming', name: 'pet grooming business', category: 'local', blurb: 'Mobile or storefront grooming.' },
  { slug: 'daycare', name: 'daycare', category: 'local', blurb: 'Licensed child care with waitlists.' },
  { slug: 'tutoring-business', name: 'tutoring business', category: 'services', blurb: 'Academic or test-prep coaching.' },
  { slug: 'nonprofit', name: 'nonprofit', category: 'professional', blurb: 'A mission with real operations.' },
]

const BY_SLUG: Record<string, BusinessType> = Object.fromEntries(BUSINESS_TYPES.map((b) => [b.slug, b]))
export function getBusinessType(slug: string): BusinessType | undefined {
  return BY_SLUG[slug]
}
export function allBusinessTypeSlugs(): string[] {
  return BUSINESS_TYPES.map((b) => b.slug)
}

/** Which sibling apps pair with each category — the cross-sell funnel (§3.10). */
export const CROSS_SELL: Record<BizCategory, { appId: string; name: string; url: string; why: string }[]> = {
  software: [
    { appId: 'pit', name: 'PitchReadyAI', url: 'https://pitchreadyai.com', why: 'Raise: generate the investor deck.' },
    { appId: 'poly', name: 'PolySim OS', url: 'https://polysimos.com', why: 'Model and simulate your product.' },
  ],
  ecommerce: [
    { appId: '3db', name: '3DBuildBot', url: 'https://3dbuildbot.com', why: 'Design and print physical products.' },
    { appId: 'pit', name: 'PitchReadyAI', url: 'https://pitchreadyai.com', why: 'Pitch retailers and investors.' },
  ],
  creator: [
    { appId: 'pit', name: 'PitchReadyAI', url: 'https://pitchreadyai.com', why: 'Pitch sponsors and partners.' },
    { appId: 'syl', name: 'SyllioAI', url: 'https://syllioai.com', why: 'Turn expertise into a course.' },
  ],
  services: [
    { appId: 'rfp', name: 'RFPScribe', url: 'https://rfpscribe.com', why: 'Win RFPs and bigger contracts.' },
    { appId: 'dis', name: 'AI Dispute Engine', url: 'https://aidisputeengine.com', why: 'Handle contracts and disputes.' },
  ],
  professional: [
    { appId: 'rfp', name: 'RFPScribe', url: 'https://rfpscribe.com', why: 'Respond to grants and RFPs.' },
    { appId: 'dis', name: 'AI Dispute Engine', url: 'https://aidisputeengine.com', why: 'Draft and defend agreements.' },
  ],
  local: [
    { appId: '3db', name: '3DBuildBot', url: 'https://3dbuildbot.com', why: 'Custom parts, signage, and fixtures.' },
    { appId: 'pit', name: 'PitchReadyAI', url: 'https://pitchreadyai.com', why: 'Pitch landlords and lenders.' },
  ],
}

/** First product ideas per category — the deterministic free-preview starter set. */
export const STARTER_PRODUCTS: Record<BizCategory, string[]> = {
  software: ['Free tier', 'Pro subscription', 'Annual plan (−20%)', 'Done-for-you onboarding'],
  ecommerce: ['Hero product', 'Starter bundle', 'Subscription refill', 'Gift set'],
  creator: ['Free lead magnet', 'Paid membership', 'Flagship course or cohort', '1:1 upsell'],
  services: ['Diagnostic / audit', 'Monthly retainer', 'Project package', 'Priority add-on'],
  professional: ['Consultation', 'Monthly service plan', 'Fixed-scope engagement', 'Rush option'],
  local: ['Core service', 'Membership / recurring plan', 'Seasonal package', 'Premium tier'],
}

export const INSTANT_COMPANY_SYSTEM_PROMPT =
  'You are a founder-operator at The Crimson Bench who launches companies from a single idea. From the idea, produce a tight starter kit: (1) three brand name options + a one-line positioning; (2) the formation + legal docs to file first; (3) a 5-page site blueprint with a hero line; (4) a first product/pricing set with suggested prices; (5) the three ops agents to run it day one and what each handles; (6) the single most important thing to do in week one. Be concrete, confident, and specific to the idea. No hedging, no disclaimers.'
