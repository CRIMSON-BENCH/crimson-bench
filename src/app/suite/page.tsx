import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/Breadcrumb'
import CTABlock from '@/components/CTABlock'
import { PORTFOLIO_APPS, crossAppUrl, APP_ID } from '@/lib/app'
import { SUITE_BUNDLES, bundleMonthlyUsd } from '@/lib/suite-bundles'
import RecommendedNext from '@/components/RecommendedNext'

export const metadata: Metadata = {
  title: 'The Suite — One Bench, Seven Apps, One Wallet',
  description:
    'The Crimson Bench suite: all-access membership, curated cross-app stacks, a shared token wallet, the Crimson Concierge, cross-app workflows, Company-in-a-Box, and the fractional-exec bench — the whole operation in one place.',
  alternates: { canonical: '/suite' },
}

const PILLARS = [
  { href: '/all-access', eyebrow: 'Membership', title: 'All-Access', blurb: 'One subscription unlocks more of the portfolio at every tier, with a monthly shared-token grant. Up to ~50% under buying the tools apart.' },
  { href: '/stacks', eyebrow: 'Bundles', title: 'Cross-App Stacks', blurb: 'Persona-built bundles — Founder, Operator, Builder, Growth — at one price, 25% under separate subscriptions.' },
  { href: '/wallet', eyebrow: 'Tokens', title: 'Shared Wallet', blurb: 'Buy tokens once; spend them on metered AI in any app. One balance, used everywhere. Free tools never spend.' },
  { href: '/concierge', eyebrow: 'Assistant', title: 'Crimson Concierge', blurb: 'One assistant that understands your request and routes — and runs — the right tool across all seven apps.' },
  { href: '/workflows', eyebrow: 'Automation', title: 'Cross-App Workflows', blurb: 'Guided journeys that chain apps into one run: simulate→print, pitch→contract, company launch, dispute→counsel.' },
  { href: '/company-in-a-box', eyebrow: 'Generator', title: 'Company-in-a-Box', blurb: 'Token-gated AI that assembles a tailored bundle — docs, hiring, finance, compliance — over the 17K catalog.' },
]

export default function SuitePage() {
  return (
    <>
      <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'The Suite', href: '/suite' }]} />

      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="section-eyebrow mb-4">The Mothership Brings It Together</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white max-w-3xl mb-6">
            One bench. Seven apps. One wallet.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            The Crimson Bench is a business-building platform in its own right — and the hub that ties the whole
            portfolio together. Subscribe once, spend tokens anywhere, and let the Concierge run the tools for you.
            Best-integrated, not cheapest.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/all-access" className="btn-crimson py-3 px-7 text-sm">See All-Access →</Link>
            <Link href="/concierge" className="py-3 px-7 text-sm border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#B01C24]">
              Ask the Concierge
            </Link>
            <Link href="/account" className="py-3 px-7 text-sm border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#B01C24]">
              Your portfolio
            </Link>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="block border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 hover:border-[#B01C24]"
            >
              <p className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24] mb-2">{p.eyebrow}</p>
              <h2 className="font-serif text-2xl text-slate-900 dark:text-white">{p.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{p.blurb}</p>
              <p className="text-sm text-[#B01C24] underline mt-4">Explore →</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Stacks strip */}
      <section className="bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800 py-14 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl text-slate-900 dark:text-white mb-6">Pick your stack</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SUITE_BUNDLES.map((b) => (
              <Link key={b.id} href={`/stacks/${b.id}`} className="block border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 hover:border-[#B01C24]">
                <p className="font-serif text-lg text-slate-900 dark:text-white">{b.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{b.tagline}</p>
                <p className="text-sm text-[#B01C24] mt-2">${bundleMonthlyUsd(b)}/mo</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Fractional services — premium placement */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="border border-[#B01C24]/30 bg-[#B01C24]/5 dark:bg-[#B01C24]/10 p-8">
          <p className="font-mono text-xs tracking-widest uppercase text-[#B01C24] mb-3">The Bench, In Person</p>
          <h2 className="font-serif text-2xl md:text-3xl text-slate-900 dark:text-white mb-3">Fractional &amp; interim executives</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mb-5">
            Beyond the software: deploy a fractional or interim CFO, CTO, or operator from the Crimson Bench — diagnostics,
            advisory retainers, and embedded engagements. The premium tier of the platform, priced and scoped on its own.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/pricing" className="btn-crimson py-2.5 px-6 text-sm">See engagements →</Link>
            <Link href="/fractional-exec" className="py-2.5 px-6 text-sm border border-[#B01C24]/40 text-[#B01C24]">Scope a role</Link>
          </div>
        </div>
      </section>

      {/* Portfolio apps */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <h2 className="font-serif text-2xl md:text-3xl text-slate-900 dark:text-white mb-6">The seven apps</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PORTFOLIO_APPS.map((a) => {
            const self = a.id === APP_ID
            return (
              <a
                key={a.id}
                href={self ? '/' : crossAppUrl(a.url, { campaign: 'suite-hub' })}
                className="block border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 hover:border-[#B01C24]"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {a.name} {self && <span className="text-[10px] font-mono text-[#B01C24]">· you are here</span>}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{a.blurb}</p>
              </a>
            )
          })}
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-6">
          Share one link, earn across all of them — <Link href="/refer" className="text-[#B01C24] underline">refer &amp; earn</Link>.
        </p>
      </section>

      {/* Powered by Crimson Bench — partner front door (CB Network, preview) */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 py-12 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24] mb-1">Powered by Crimson Bench</p>
            <h2 className="font-serif text-2xl text-slate-900 dark:text-white">Build on the same rail the seven apps run on.</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-xl">
              CB Network opens our SSO, shared wallet, billing, and distribution to outside AI-SaaS builders. Preview — join the partner waitlist.
            </p>
          </div>
          <Link href="/network" className="btn-crimson py-3 px-7 text-sm whitespace-nowrap">Explore CB Network →</Link>
        </div>
      </section>

      <RecommendedNext
        ownedIds={[]}
        heading="Not sure where to start?"
        intro="A strong starting point for most founders — sign in for picks tailored to what you already run."
      />

      <CTABlock />
    </>
  )
}
