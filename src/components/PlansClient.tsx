'use client'

import { useState } from 'react'
import { TIERS, tierYearlyCents, type Tier } from '@/lib/catalog'
import { startCheckout } from '@/lib/checkout'
import PurchaseTerms from '@/components/PurchaseTerms'

function monthlyDisplay(tier: Tier, billing: 'monthly' | 'annual'): string {
  if (tier.monthlyUsd === null) return 'Custom'
  if (tier.monthlyUsd === 0) return '$0'
  if (billing === 'monthly') return `$${tier.monthlyUsd}`
  const yearly = tierYearlyCents(tier)
  if (yearly === null) return `$${tier.monthlyUsd}`
  return `$${Math.round(yearly / 12 / 100)}`
}

export default function PlansClient() {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly')

  return (
    <div data-commerce>
      <div className="flex items-center justify-center gap-3 mb-10">
        <button
          onClick={() => setBilling('monthly')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium ${billing === 'monthly' ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          aria-pressed={billing === 'monthly'}
        >
          Monthly
        </button>
        <button
          onClick={() => setBilling('annual')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium ${billing === 'annual' ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          aria-pressed={billing === 'annual'}
        >
          Annual <span className="text-xs opacity-80">−20%</span>
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {TIERS.map((t) => {
          const highlight = !!t.highlight
          const isFree = t.monthlyUsd === 0
          const isEnterprise = t.monthlyUsd === null
          return (
            <div
              key={t.id}
              className={`relative rounded-2xl border p-6 flex flex-col ${highlight ? 'border-brand-500 bg-brand-50/40 dark:bg-brand-950/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'}`}
            >
              {highlight && (
                <div className="absolute -top-3 left-6 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-white bg-brand-600 rounded-full uppercase">Most popular</div>
              )}
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wide">{t.name}</div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{monthlyDisplay(t, billing)}</span>
                {!isEnterprise && <span className="text-sm text-slate-500 dark:text-slate-400">/mo</span>}
              </div>
              {billing === 'annual' && !isFree && !isEnterprise && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">billed annually</p>
              )}
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">{t.blurb}</p>
              <ul className="mt-5 space-y-2 text-sm text-slate-700 dark:text-slate-300 flex-1">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <svg className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0z" /></svg>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              {isFree ? (
                <a href="/sign-up" className="mt-6 inline-flex justify-center rounded-lg px-4 py-2.5 text-sm font-medium bg-slate-900 hover:bg-slate-700 text-white dark:bg-white dark:hover:bg-slate-200 dark:text-slate-900">Get started</a>
              ) : isEnterprise ? (
                <a href="/contact" className="mt-6 inline-flex justify-center rounded-lg px-4 py-2.5 text-sm font-medium bg-slate-900 hover:bg-slate-700 text-white dark:bg-white dark:hover:bg-slate-200 dark:text-slate-900">Contact sales</a>
              ) : (
                <button
                  onClick={() => startCheckout(billing === 'annual' ? 'subscription_annual' : 'subscription_monthly', { plan: t.id, consent: true })}
                  className={`mt-6 inline-flex justify-center rounded-lg px-4 py-2.5 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${highlight ? 'bg-brand-600 hover:bg-brand-700 text-white' : 'bg-slate-900 hover:bg-slate-700 text-white dark:bg-white dark:hover:bg-slate-200 dark:text-slate-900'}`}
                >
                  Choose {t.name}
                </button>
              )}
            </div>
          )
        })}
      </div>
      <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
        Larger AI features are token-metered on top of your plan — you only pay for the AI you run.
      </p>
      <PurchaseTerms className="mt-3 text-center" />
    </div>
  )
}
