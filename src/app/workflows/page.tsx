import type { Metadata } from 'next'
import Link from 'next/link'
import Breadcrumb from '@/components/Breadcrumb'
import CTABlock from '@/components/CTABlock'
import { WORKFLOWS } from '@/lib/workflows'
import { adapterFor } from '@/lib/cross-app'

export const metadata: Metadata = {
  title: 'Cross-App Workflows — Guided Journeys Across the Bench',
  description:
    'Chain the Crimson Bench apps into one guided run: company launch, simulate-to-print, pitch-to-contract, dispute-to-counsel. Each step runs where it can and hands off where it must.',
  alternates: { canonical: '/workflows' },
}

export default function WorkflowsPage() {
  return (
    <>
      <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Workflows', href: '/workflows' }]} />
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-14 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="section-eyebrow mb-4">Guided Cross-App Journeys</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white max-w-3xl mb-5">
            The work that spans apps, run as one flow.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            Some jobs cross tools — model it, then fabricate it; pitch it, then paper it. Workflows chain the right apps
            in order, run every step they can against your shared wallet, and carry the output forward.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-14">
        <div className="grid gap-5 md:grid-cols-2">
          {WORKFLOWS.map((wf) => (
            <Link
              key={wf.slug}
              href={`/workflows/${wf.slug}`}
              className="block border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 hover:border-[#B01C24]"
            >
              <h2 className="font-serif text-2xl text-slate-900 dark:text-white">{wf.name}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{wf.tagline}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {wf.steps.map((s, i) => (
                  <span key={i} className="flex items-center gap-2">
                    <span className="text-[11px] border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 text-slate-600 dark:text-slate-300">
                      {adapterFor(s.appId)?.name ?? s.appId}
                    </span>
                    {i < wf.steps.length - 1 && <span className="text-[#B01C24]">→</span>}
                  </span>
                ))}
              </div>
              <p className="text-sm text-[#B01C24] underline mt-4">Run this workflow →</p>
            </Link>
          ))}
        </div>
      </section>

      <CTABlock />
    </>
  )
}
