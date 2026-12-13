import type { Metadata } from 'next'
import Link from 'next/link'
import InstantCompanyBuilder from '@/components/InstantCompanyBuilder'
import { BUSINESS_TYPES } from '@/lib/instant-company'
import { webApplicationLd, faqLd, jsonLdString } from '@crimson-bench/core/seo'

export const metadata: Metadata = {
  title: 'Start a Company — From Idea to Launched, Instantly',
  description:
    'Describe your business idea and spin up the whole starter kit in minutes: formation docs, a brand, a site, your first products, and the AI agents to run operations. The consumer-grade instant company, powered by The Crimson Bench.',
  alternates: { canonical: '/start-a-company' },
}

const FAQS = [
  { q: 'What do I get?', a: 'A starter kit for your idea: formation and legal to file first, a 5-page site blueprint, a first product and pricing set, and the ops agents to run the business day one. Free as an outline; the full tailored build runs on tokens.' },
  { q: 'Who is this for?', a: 'Solo founders and first-time operators who want to go from idea to launched without stitching together ten tools.' },
  { q: 'Can it handle physical products or fundraising?', a: 'Yes — it hands those off to the right Crimson Bench app: 3DBuildBot for physical products, PitchReadyAI for the raise, and more.' },
]

export default function StartACompanyPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(webApplicationLd({ name: 'Instant Company by The Crimson Bench', url: 'https://www.crimsonbench.com/start-a-company', description: 'Go from a business idea to a launched company — formation, brand, site, products, and ops agents — in minutes.', category: 'BusinessApplication' })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqLd(FAQS.map((f) => ({ question: f.q, answer: f.a })))) }} />

      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-6 py-20 md:py-28">
          <p className="section-eyebrow mb-4">Instant Company</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white max-w-3xl mb-6">
            From idea to launched — in one sitting.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl">
            Agent marketplaces are built for developers. This is built for founders. Describe your idea and
            watch the whole company take shape: formation, brand, a site, first products, and the AI agents to
            run it — proven on the Crimson Bench stack itself.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-14">
        <InstantCompanyBuilder />
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-20">
        <h2 className="section-heading mb-2">Start a specific business</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6">Pick a type for a tailored guide and starter kit.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {BUSINESS_TYPES.map((b) => (
            <Link key={b.slug} href={`/start-a-company/${b.slug}`} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-700 dark:text-slate-300 hover:border-brand-500 transition-colors capitalize">
              {b.name}
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
