import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Breadcrumb from '@/components/Breadcrumb'
import CTABlock from '@/components/CTABlock'
import BuyButton from '@/components/BuyButton'
import { crossAppUrl } from '@/lib/app'
import {
  SUITE_BUNDLES,
  getSuiteBundle,
  bundleApps,
  bundleMonthlyUsd,
  bundleYearlyCents,
  bundleSeparateUsd,
  bundleSavingsPct,
} from '@/lib/suite-bundles'
import { tokenLabel } from '@/lib/suite'

export function generateStaticParams() {
  return SUITE_BUNDLES.map((b) => ({ slug: b.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const b = getSuiteBundle(slug)
  if (!b) return { title: 'Stack not found' }
  return {
    title: `${b.name} — ${b.tagline}`,
    description: `${b.forWho} ${b.name} bundles ${bundleApps(b).map((a) => a.name).join(', ')} at one price, ${bundleSavingsPct(b)}% under buying them separately.`,
    alternates: { canonical: `/stacks/${b.id}` },
  }
}

export default async function StackDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const b = getSuiteBundle(slug)
  if (!b) notFound()
  const apps = bundleApps(b)
  const yearly = bundleYearlyCents(b)

  return (
    <>
      <Breadcrumb
        items={[
          { name: 'Home', href: '/' },
          { name: 'Stacks', href: '/stacks' },
          { name: b.name, href: `/stacks/${b.id}` },
        ]}
      />

      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-14 px-6">
        <div className="max-w-4xl mx-auto">
          <p className="section-eyebrow mb-4">Cross-App Stack</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white mb-4">{b.name}</h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed mb-6">{b.tagline}</p>
          <div className="flex flex-wrap items-end gap-4">
            <p className="font-serif text-4xl text-slate-900 dark:text-white">
              ${bundleMonthlyUsd(b)}<span className="text-base text-slate-500">/mo</span>
            </p>
            <p className="text-sm text-slate-400 line-through mb-1">${bundleSeparateUsd(b)}/mo separately</p>
            <span className="bg-[#B01C24]/10 text-[#B01C24] text-xs font-semibold px-2 py-1 mb-1">Save {bundleSavingsPct(b)}%</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            or ${(yearly / 100).toLocaleString()}/yr (−20%) · {tokenLabel(b.monthlyTokens)} shared tokens / month
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <BuyButton type="bundle_monthly" bundleId={b.id} className="btn-crimson py-3 px-7 text-sm">
              Get {b.name} — monthly
            </BuyButton>
            <BuyButton
              type="bundle_annual"
              bundleId={b.id}
              className="py-3 px-7 text-sm border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#B01C24]"
            >
              Annual — save 20%
            </BuyButton>
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-6 py-14 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="font-serif text-2xl text-slate-900 dark:text-white mb-3">Who it&apos;s for</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{b.forWho}</p>

          <h2 className="font-serif text-2xl text-slate-900 dark:text-white mt-8 mb-3">What&apos;s inside</h2>
          <ul className="space-y-2">
            {b.includes.map((i) => (
              <li key={i} className="text-slate-600 dark:text-slate-300 flex gap-2">
                <span className="text-[#B01C24]">·</span>
                {i}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-serif text-2xl text-slate-900 dark:text-white mb-3">The apps in this stack</h2>
          <div className="space-y-3">
            {apps.map((a) => (
              <a
                key={a.id}
                href={crossAppUrl(a.url, { campaign: `stack:${b.id}` })}
                className="block border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 hover:border-[#B01C24]"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{a.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{a.blurb}</p>
              </a>
            ))}
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-6">
            Want everything? <Link href="/all-access" className="text-[#B01C24] underline">All-Access</Link> unlocks the whole bench.
          </p>
        </div>
      </section>

      <CTABlock />
    </>
  )
}
