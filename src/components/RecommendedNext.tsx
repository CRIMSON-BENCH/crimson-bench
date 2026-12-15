import Link from 'next/link'
import { crossAppUrl, APP_ID } from '@/lib/app'
import { recommendForOwned } from '@/lib/cross-sell'
import { bundleMonthlyUsd } from '@/lib/suite-bundles'

// Server component. Renders cross-sell recommendations for a set of owned app ids
// (empty = anonymous / generic discovery). Pure — safe on any page.
export default function RecommendedNext({
  ownedIds,
  heading = 'Recommended next',
  intro,
}: {
  ownedIds: string[]
  heading?: string
  intro?: string
}) {
  const rec = recommendForOwned(ownedIds)
  if (rec.apps.length === 0 && rec.stacks.length === 0 && !rec.allAccess) return null

  return (
    <section className="max-w-6xl mx-auto px-6 py-14">
      <h2 className="font-serif text-2xl md:text-3xl text-slate-900 dark:text-white mb-2">{heading}</h2>
      {intro && <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-2xl">{intro}</p>}

      {/* All-access upsell — only when it genuinely beats what they'd pay apart */}
      {rec.allAccess && (
        <Link
          href="/all-access"
          className="block border border-[#B01C24]/40 bg-[#B01C24]/5 dark:bg-[#B01C24]/10 p-5 mb-6 hover:border-[#B01C24]"
        >
          <p className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24] mb-1">Go all-access</p>
          <p className="text-slate-800 dark:text-slate-100">
            {rec.allAccess.name} unlocks {rec.allAccess.addsAppIds.length} more app
            {rec.allAccess.addsAppIds.length === 1 ? '' : 's'}
            {rec.allAccess.savingsPct ? ` and saves ~${rec.allAccess.savingsPct}% vs buying them apart` : ''}. →
          </p>
        </Link>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Apps */}
        {rec.apps.length > 0 && (
          <div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-3">Apps that fit</p>
            <div className="space-y-3">
              {rec.apps.map(({ app, reason }) => (
                <a
                  key={app.id}
                  href={app.id === APP_ID ? '/' : crossAppUrl(app.url, { campaign: 'cross-sell', medium: 'xsell' })}
                  className="block border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 hover:border-[#B01C24]"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{app.name}</p>
                    <span className="text-[11px] font-mono text-[#B01C24] whitespace-nowrap">{reason}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{app.blurb}</p>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Stacks */}
        {rec.stacks.length > 0 && (
          <div>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-3">Stacks to complete</p>
            <div className="space-y-3">
              {rec.stacks.map(({ stack, reason }) => (
                <Link
                  key={stack.id}
                  href={`/stacks/${stack.id}`}
                  className="block border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 hover:border-[#B01C24]"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{stack.name}</p>
                    <span data-commerce className="text-sm text-[#B01C24] whitespace-nowrap">${bundleMonthlyUsd(stack)}/mo</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{reason}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
