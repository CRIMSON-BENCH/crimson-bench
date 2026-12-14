import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Manage on the web',
  description: 'Membership, wallet and billing for The Crimson Bench are managed on the web.',
  robots: { index: false, follow: false },
}

/** Landing page for the iOS free-companion build (Apple Guideline 3.1.1). The middleware
 *  redirects the commerce/storefront pages here when the request is from the iOS WebView UA.
 *  No pricing or purchase path — purchases happen on the web. */
export default function CompanionPage() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-24 text-center">
      <p className="section-eyebrow mb-4">The Crimson Bench</p>
      <h1 className="section-heading mb-5">Manage your account on the web</h1>
      <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
        Your all-access membership, token wallet and billing are managed at{' '}
        <span className="font-medium text-slate-900 dark:text-slate-100">crimsonbench.com</span>. Sign in there to
        upgrade your plan, top up your shared wallet, or review purchases — then return to the app to keep working.
      </p>
      <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-10">
        Everything you’ve already unlocked stays available here: your tools, agents, workflows and the concierge all
        work in the app with the wallet and membership you set up on the web.
      </p>
      <a
        href="https://www.crimsonbench.com/account"
        className="btn-crimson"
        target="_blank"
        rel="noopener noreferrer"
      >
        Open crimsonbench.com →
      </a>
    </div>
  )
}
