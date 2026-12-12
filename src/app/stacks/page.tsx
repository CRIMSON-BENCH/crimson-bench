import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/Breadcrumb'
import CTABlock from '@/components/CTABlock'
import BuyButton from '@/components/BuyButton'
import {
  SUITE_BUNDLES,
  bundleApps,
  bundleMonthlyUsd,
  bundleSeparateUsd,
  bundleSavingsPct,
} from '@/lib/suite-bundles'

export const metadata: Metadata = {
  title: 'Stacks — Curated Cross-App Bundles',
  description:
    'Persona-built bundles of the Crimson Bench apps — Founder, Operator, Builder, and Growth stacks — each packaging the right tools at one subscription price, 25% under buying them apart.',
  alternates: { canonical: '/stacks' },
}

export default function StacksPage() {
  return (
    <>
      <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Stacks', href: '/stacks' }]} />
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-14 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="section-eyebrow mb-4">Curated Cross-App Bundles</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white max-w-3xl mb-5">
            The right tools for the job, in one stack.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            Each stack bundles the apps a specific operator actually needs — at one price, 25% under subscribing to
            them separately, with a shared-token grant that works across every app in the stack.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-14">
        <div className="grid gap-5 md:grid-cols-2">
          {SUITE_BUNDLES.map((b) => (
            <div
              key={b.id}
              className={`relative border bg-white dark:bg-slate-950 p-6 flex flex-col ${
                b.bestValue ? 'border-[#B01C24]' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              {b.bestValue && (
                <span className="absolute -top-2.5 left-6 bg-[#B01C24] text-white text-[10px] font-mono tracking-widest uppercase px-2 py-0.5">
                  Most popular
                </span>
              )}
              <h2 className="font-serif text-2xl text-slate-900 dark:text-white">{b.name}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{b.tagline}</p>

              <div className="mt-4 flex items-end gap-2">
                <p className="font-serif text-4xl text-slate-900 dark:text-white">${bundleMonthlyUsd(b)}<span className="text-base text-slate-500">/mo</span></p>
                <p className="text-sm text-slate-400 line-through mb-1">${bundleSeparateUsd(b)}</p>
              </div>
              <p className="mt-2 inline-block self-start bg-[#B01C24]/10 text-[#B01C24] text-xs font-semibold px-2 py-1">
                Save {bundleSavingsPct(b)}%
              </p>

              <div className="mt-4">
                <p className="font-mono text-[10px] tracking-widest uppercase text-slate-400 mb-1.5">Includes</p>
                <div className="flex flex-wrap gap-1.5">
                  {bundleApps(b).map((a) => (
                    <span key={a.id} className="text-[11px] border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 text-slate-600 dark:text-slate-300">
                      {a.name}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 mt-4 flex-1">{b.forWho}</p>

              <div className="mt-6 flex items-center gap-3">
                <BuyButton type="bundle_monthly" bundleId={b.id} className="btn-crimson py-2.5 px-5 text-sm flex-1 text-center">
                  Get {b.name}
                </BuyButton>
                <Link href={`/stacks/${b.id}`} className="text-sm text-[#B01C24] underline whitespace-nowrap">
                  Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <CTABlock />
    </>
  )
}
