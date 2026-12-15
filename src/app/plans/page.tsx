import type { Metadata } from 'next'
import PlansClient from '@/components/PlansClient'
import MobileTokenStoreCb from '@/components/MobileTokenStoreCb'
import { TIERS } from '@/lib/catalog'
import { webApplicationLd, faqLd, jsonLdString } from '@crimson-bench/core/seo'

export const metadata: Metadata = {
  title: 'Plans & Pricing — The Crimson Bench',
  description:
    'Free, Starter ($29), Pro ($79), Business ($199), Scale ($499), and Enterprise. One account across the whole Crimson Bench ecosystem. Annual billing saves 20%; larger AI features are token-metered on top.',
  alternates: { canonical: '/plans' },
}

const FAQS = [
  { q: 'What does a plan include?', a: 'Access to the tools, simulators, agents, and generators at your tier, plus one account that works across every Crimson Bench app. Larger AI features run on tokens on top of your plan.' },
  { q: 'How does annual billing work?', a: 'Annual plans are billed once a year at a 20% discount versus monthly.' },
  { q: 'Can I change plans later?', a: 'Yes — upgrade, downgrade, or cancel anytime from your account.' },
]

export default function PlansPage() {
  const offers = TIERS.filter((t) => t.monthlyUsd && t.monthlyUsd > 0).map((t) => ({ price: String(t.monthlyUsd), priceCurrency: 'USD' }))
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(webApplicationLd({ name: 'The Crimson Bench', url: 'https://www.crimsonbench.com/plans', description: 'Plans and pricing for The Crimson Bench business-building platform.', category: 'BusinessApplication', offers })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqLd(FAQS.map((f) => ({ question: f.q, answer: f.a })))) }} />

      <section className="max-w-6xl mx-auto px-6 py-16 md:py-20">
        <div className="text-center mb-10">
          <p className="section-eyebrow mb-3">Plans &amp; Pricing</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white mb-4">One account. The whole bench.</h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Start free. Upgrade when the tools pay for themselves. Your plan works across every app in the ecosystem.
          </p>
        </div>
        {/* Capacitor iOS: real in-app subscription purchases (StoreKit 2 → shared wallet).
            iOS only; web + Android render null and use the <PlansClient /> Stripe flow below. */}
        <MobileTokenStoreCb show="subs" className="mb-10" />
        <PlansClient />
      </section>

      <section className="max-w-3xl mx-auto px-6 pb-20">
        <h2 className="section-heading mb-6">Pricing FAQ</h2>
        <div className="space-y-4">
          {FAQS.map((f) => (
            <div key={f.q}>
              <p className="font-medium text-slate-900 dark:text-white">{f.q}</p>
              <p className="text-slate-600 dark:text-slate-400 mt-1">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
