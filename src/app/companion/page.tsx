import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Open this on the web',
  description: 'Cross-app bundles, stacks and consulting plans for The Crimson Bench are managed on the web.',
  robots: { index: false, follow: false },
}

/** Landing page for the iOS build (Apple Guideline 3.1.1). Memberships and token packs buy
 *  in-app via Apple In-App Purchase (on /plans, /all-access and /wallet). The middleware sends
 *  the remaining storefronts — cross-app bundles/stacks, the suite overview, consulting pricing,
 *  and the toolkit store — here, because those are purchased on the web. */
export default function CompanionPage() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-24 text-center">
      <p className="section-eyebrow mb-4">The Crimson Bench</p>
      <h1 className="section-heading mb-5">Open this one on the web</h1>
      <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
        Memberships and token packs buy right here in the app. Cross-app bundles, stacks and consulting
        plans are purchased at{' '}
        <span className="font-medium text-slate-900 dark:text-slate-100">crimsonbench.com</span> — sign in there,
        set it up, then return to the app to keep working.
      </p>
      <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-10">
        To upgrade your plan or top up your shared token wallet without leaving the app, open{' '}
        <a href="/plans" className="text-[#B01C24] underline">Plans</a> or your{' '}
        <a href="/wallet" className="text-[#B01C24] underline">Token Wallet</a>.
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
