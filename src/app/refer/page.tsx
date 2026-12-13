import type { Metadata } from 'next'
import Breadcrumb from '@/components/Breadcrumb'
import ReferralPanel from '@/components/ReferralPanel'
import { REFERRAL_REWARD } from '@/lib/referral'

export const metadata: Metadata = {
  title: 'Refer & Earn — One Link, the Whole Portfolio',
  description:
    'Share one link. Earn recurring commission when anyone you refer buys any app, stack, membership, or token pack across the Crimson Bench ecosystem.',
  alternates: { canonical: '/refer' },
  robots: { index: false, follow: true },
}

export default function ReferPage() {
  return (
    <>
      <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Refer', href: '/refer' }]} />
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-14 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="section-eyebrow mb-4">Portfolio-Wide Referral</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white max-w-3xl mb-5">
            One link. Credit on everything they buy.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            Your referral link works across all seven apps. Refer someone once and earn{' '}
            {REFERRAL_REWARD.referrerPct}% recurring on whatever they spend — the mothership, a stack, tokens, or any
            sibling app — for {REFERRAL_REWARD.durationMonths} months.
          </p>
        </div>
      </section>
      <section className="max-w-4xl mx-auto px-6 py-14">
        <ReferralPanel />
      </section>
    </>
  )
}
