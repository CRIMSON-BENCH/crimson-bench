import type { Metadata } from 'next'
import Breadcrumb from '@/components/Breadcrumb'
import CTABlock from '@/components/CTABlock'
import BuyButton from '@/components/BuyButton'
import MobileTokenStoreCb from '@/components/MobileTokenStoreCb'
import { allAccessTiers, tokenLabel } from '@/lib/suite'
import { tierYearlyCents } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'All-Access — One Membership, the Whole Bench',
  description:
    'One Crimson Bench membership unlocks more of the eight-app portfolio at every tier, plus a monthly shared-token grant that spends across all of them. Priced well under buying the tools separately.',
  alternates: { canonical: '/all-access' },
}

export default function AllAccessPage() {
  const tiers = allAccessTiers()
  return (
    <>
      <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'All-Access', href: '/all-access' }]} />

      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="section-eyebrow mb-4">One Membership · Eight Apps</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white max-w-3xl mb-6">
            The whole bench, one subscription.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            All-Access unlocks more of the portfolio at every tier — and every tier comes with a monthly shared-token
            grant you can spend on metered AI in any app. It is the best-integrated way to run your whole operation,
            and it costs well under subscribing to the tools one by one.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        {/* Capacitor iOS: real in-app subscription purchases (StoreKit 2 → shared wallet).
            Renders only inside the iOS shell; web + Android render null and use the Stripe
            tier cards below, so they stay unchanged. Outside the data-commerce gate. */}
        <MobileTokenStoreCb show="subs" className="mb-10" />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tiers.map(({ tier, apps, monthlyTokens, savingsPct, buySeparatelyUsd, powerTier }) => {
            const yearly = tierYearlyCents(tier)
            const isFree = tier.monthlyUsd === 0
            const isCustom = tier.monthlyUsd === null
            return (
              <div
                key={tier.id}
                className={`relative border bg-white dark:bg-slate-950 p-6 flex flex-col ${
                  tier.highlight ? 'border-[#B01C24] shadow-sm' : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {tier.highlight && (
                  <span className="absolute -top-2.5 left-6 bg-[#B01C24] text-white text-[10px] font-mono tracking-widest uppercase px-2 py-0.5">
                    Most popular
                  </span>
                )}
                <h2 className="font-serif text-2xl text-slate-900 dark:text-white">{tier.name}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{tier.blurb}</p>

                <div className="mt-4">
                  {isCustom ? (
                    <p className="font-serif text-3xl text-slate-900 dark:text-white">Custom</p>
                  ) : (
                    <p className="font-serif text-4xl text-slate-900 dark:text-white">
                      ${tier.monthlyUsd}
                      {!isFree && <span className="text-base text-slate-500">/mo</span>}
                    </p>
                  )}
                  {!isFree && !isCustom && yearly && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">or ${(yearly / 100).toLocaleString()}/yr — save 20%</p>
                  )}
                </div>

                {savingsPct && (
                  <p className="mt-3 inline-block self-start bg-[#B01C24]/10 text-[#B01C24] text-xs font-semibold px-2 py-1">
                    Save {savingsPct}% vs ${buySeparatelyUsd}/mo bought separately
                  </p>
                )}
                {powerTier && (
                  <p className="mt-3 inline-block self-start bg-slate-900/5 dark:bg-white/10 text-slate-600 dark:text-slate-300 text-xs font-semibold px-2 py-1">
                    All 7 apps + API/MCP, seats &amp; SSO
                  </p>
                )}

                {apps.length > 0 && (
                  <div className="mt-4">
                    <p className="font-mono text-[10px] tracking-widest uppercase text-slate-400 mb-1.5">Unlocks</p>
                    <div className="flex flex-wrap gap-1.5">
                      {apps.map((a) => (
                        <span key={a.id} className="text-[11px] border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 text-slate-600 dark:text-slate-300">
                          {a.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <p className="text-sm text-slate-600 dark:text-slate-300 mt-4">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{tokenLabel(monthlyTokens)}</span>{' '}
                  {monthlyTokens === null ? 'token grant' : monthlyTokens === 0 ? '— pay-as-you-go tokens' : 'tokens / month, shared across apps'}
                </p>

                <ul className="mt-4 space-y-1.5 flex-1">
                  {tier.features.map((f) => (
                    <li key={f} className="text-sm text-slate-600 dark:text-slate-300 flex gap-2">
                      <span className="text-[#B01C24]">·</span>
                      {f}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 space-y-2">
                  {isFree ? (
                    <a href="/sign-up" className="btn-crimson w-full py-2.5 text-sm text-center block">Start free →</a>
                  ) : isCustom ? (
                    <a href="/contact" className="btn-crimson w-full py-2.5 text-sm text-center block">Talk to us →</a>
                  ) : (
                    <>
                      <BuyButton type="subscription_monthly" plan={tier.id} className="btn-crimson w-full py-2.5 text-sm text-center">
                        Get {tier.name} — monthly
                      </BuyButton>
                      <BuyButton
                        type="subscription_annual"
                        plan={tier.id}
                        className="w-full py-2.5 text-sm text-center border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#B01C24]"
                      >
                        Annual — save 20%
                      </BuyButton>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-8">
          Prefer a focused set? See the <a href="/stacks" className="text-[#B01C24] underline">cross-app Stacks</a> or buy{' '}
          <a href="/wallet" className="text-[#B01C24] underline">tokens</a> on their own.
        </p>
      </section>

      <CTABlock />
    </>
  )
}
