import type { Metadata } from 'next'
import Link from 'next/link'
import FractionalScoper from '@/components/FractionalScoper'
import { FRACTIONAL_ROLES, ENGAGEMENT_TIERS } from '@/lib/fractional'
import { webApplicationLd, faqLd, jsonLdString } from '@crimson-bench/core/seo'

export const metadata: Metadata = {
  title: 'Fractional Executives — Scope the Right Engagement in Minutes',
  description:
    'Not sure which fractional executive you need, or at what scope? Describe your situation and get a recommended role, engagement tier, and 90-day mandate — then deploy an Ivy League operator within 48 hours.',
  alternates: { canonical: '/fractional-exec' },
}

const FAQS = [
  { q: 'How do I know which fractional role I need?', a: 'Describe your situation in the scoper above. It recommends the role, the engagement tier, and a concrete 90-day mandate — free. For a tailored scope-of-work, run it live on a plan.' },
  { q: 'How fast can an executive start?', a: 'The standard deployment SLA is 48 hours from engagement authorization. Operators are pre-vetted and on call.' },
  { q: 'Is a fractional executive an employee?', a: 'No — engagements run under a Consulting Services Agreement, not employment. Faster to start, simpler to end.' },
]

export default function FractionalExecPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(webApplicationLd({ name: 'Fractional Engagement Scoper', url: 'https://www.crimsonbench.com/fractional-exec', description: 'Recommends the fractional role, engagement tier, and 90-day mandate from your situation.', category: 'BusinessApplication' })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqLd(FAQS.map((f) => ({ question: f.q, answer: f.a })))) }} />

      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-6 py-20 md:py-28">
          <p className="section-eyebrow mb-4">Fractional Executives</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white max-w-3xl mb-6">
            The right operator, at the right scope, in 48 hours.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl">
            Describe what&rsquo;s stuck. Get a recommended role, engagement tier, and a 90-day mandate — then
            deploy an Ivy League-educated operator from the bench.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-14">
        <FractionalScoper />
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-10">
        <h2 className="section-heading mb-6">The eight capacities</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FRACTIONAL_ROLES.map((r) => (
            <Link key={r.key} href={`/bench/${r.key}`} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-brand-500 transition-colors">
              <p className="font-mono text-xs tracking-widest uppercase text-brand-600 mb-1">{r.title}</p>
              <p className="font-serif text-lg text-slate-900 dark:text-white mb-1">Fractional {r.title}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{r.whenYouNeedOne}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-20">
        <h2 className="section-heading mb-6">Engagement tiers</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {ENGAGEMENT_TIERS.map((t) => (
            <div key={t.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="font-medium text-slate-900 dark:text-white text-sm">{t.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.note}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
