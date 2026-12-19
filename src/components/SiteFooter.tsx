import { CbFooter } from '@crimson-bench/core/branding'

const ROLES = ['CEO', 'CFO', 'CTO', 'COO', 'CRO', 'CMO', 'CHRO', 'CISO']

const COLUMNS = [
  {
    title: 'The Suite',
    links: [
      { label: 'All-Access', href: '/all-access' },
      { label: 'Cross-App Stacks', href: '/stacks' },
      { label: 'Token Wallet', href: '/wallet' },
      { label: 'Crimson Concierge', href: '/concierge' },
      { label: 'Workflows', href: '/workflows' },
      { label: 'Refer & Earn', href: '/refer' },
      { label: 'CB Network', href: '/network' },
    ],
  },
  {
    title: 'The Bench',
    links: ROLES.map((r) => ({ label: `Fractional ${r}`, href: `/bench/${r.toLowerCase()}` })),
  },
  {
    title: 'Services',
    links: [
      { label: 'Executive Diagnostic', href: '/services/executive-diagnostic' },
      { label: 'Advisory Retainer', href: '/services/advisory-retainer' },
      { label: 'Scale-Up Fractional', href: '/services/scale-up-fractional' },
      { label: 'Embedded Executive', href: '/services/embedded-executive' },
      { label: 'Board Advisory Seat', href: '/services/board-advisory' },
      { label: 'Crisis Retainer', href: '/services/crisis-retainer' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Start a Company', href: '/start-a-company' },
      { label: 'Plans & Pricing', href: '/plans' },
      { label: 'Fractional Executives', href: '/fractional-exec' },
      { label: 'AI Agent Store', href: '/agents' },
      { label: 'Company-in-a-Box', href: '/company-in-a-box' },
      { label: 'Developers / API', href: '/developers' },
      { label: 'Search', href: '/search' },
      { label: 'Bundles — Save 20%', href: '/bundles' },
      { label: 'Ecosystem', href: '/ecosystem' },
      { label: 'Affiliate Program', href: '/affiliate' },
      { label: 'Guarantee', href: '/guarantee' },
      { label: 'What’s New', href: '/changelog' },
      { label: 'Blog', href: '/blog' },
      { label: 'Glossary', href: '/glossary' },
      { label: 'Compare', href: '/compare' },
      { label: 'Sitemap', href: '/sitemap.xml' },
    ],
  },
]

const LEGAL = [
  { label: 'Terms of Service', href: '/legal/terms' },
  { label: 'Privacy Policy', href: '/legal/privacy' },
  { label: 'Refund Policy', href: '/legal/refund' },
  { label: 'Subscription Terms', href: '/legal/subscription-terms' },
  { label: 'Product License', href: '/legal/license' },
  { label: 'Acceptable Use', href: '/legal/acceptable-use' },
  { label: 'Cookie Policy', href: '/legal/cookies' },
  { label: 'DMCA', href: '/legal/dmca' },
  { label: 'Disclaimer', href: '/legal/disclaimer' },
]

const DISCLAIMER =
  'The Crimson Bench provides fractional consulting and advisory services only. We are not a licensed employment agency, staffing firm, law firm, financial advisor, or registered investment advisor. Nothing on this website constitutes legal, financial, accounting, or professional advice of any kind. Past mandates are provided for illustrative purposes only and do not guarantee future results. “Ivy League” refers to the educational background of individual operators. All engagements are subject to signed Consulting Services Agreements.'

/** Shared cb-core footer, carrying the app's columns, legal links and disclaimer rider.
 *  On the iOS build an in-app notice is appended: memberships and token packs buy right here
 *  via Apple In-App Purchase, while the cross-app bundles/stacks and consulting plans (whose
 *  links the companion CSS hides) stay on the web. Android and the web show the normal footer. */
export default function SiteFooter() {
  return (
    <>
      <CbFooter appName="The Crimson Bench" columns={COLUMNS} legal={LEGAL} disclaimer={DISCLAIMER} />
      <p
        data-companion-only
        className="px-6 py-4 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800"
      >
        Buy memberships and token packs right here in the app. Cross-app bundles and consulting plans
        are managed on the web at crimsonbench.com.
      </p>
    </>
  )
}
