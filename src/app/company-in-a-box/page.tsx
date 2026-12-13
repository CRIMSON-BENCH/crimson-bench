import type { Metadata } from 'next'
import CompanyBoxGenerator from '@/components/CompanyBoxGenerator'
import { BOX_FAMILIES } from '@/lib/company-in-a-box'
import { webApplicationLd, faqLd, jsonLdString } from '@crimson-bench/core/seo'

export const metadata: Metadata = {
  title: 'Company-in-a-Box — Your Whole Operating Stack, Assembled',
  description:
    'Describe your company and get a tailored operating box: incorporation, hiring, finance models, legal & compliance, GTM, and fundraising — the exact documents and kits you need now, assembled from 17,000+ templates. Free outline; full tailored build uses tokens.',
  alternates: { canonical: '/company-in-a-box' },
}

const FAQS = [
  { q: 'What is Company-in-a-Box?', a: 'A guided generator that assembles the exact operating documents, hiring kits, financial models, and compliance kits your company needs right now — drawn from 17,000+ templates and tailored to your stage and priorities.' },
  { q: 'What is free vs paid?', a: 'The prioritized outline — which families and items you need — is free. The full tailored build, with first-draft content generated for your situation, uses AI tokens on a paid plan.' },
  { q: 'Can I use the documents commercially?', a: 'Yes. Everything you generate is yours to use in your business under the product license.' },
]

export default function CompanyInABoxPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(webApplicationLd({ name: 'Company-in-a-Box', url: 'https://www.crimsonbench.com/company-in-a-box', description: 'Assemble your whole operating stack from 17,000+ templates, tailored to your stage.', category: 'BusinessApplication' })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqLd(FAQS.map((f) => ({ question: f.q, answer: f.a })))) }} />

      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-6 py-20 md:py-28">
          <p className="section-eyebrow mb-4">Company-in-a-Box</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white max-w-3xl mb-6">
            Your whole operating stack, assembled to order.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl">
            Describe your company. Get the exact documents, hiring kits, financial models, and compliance kits
            you need at your stage — pulled from 17,000+ templates and tailored to your priorities. The outline
            is free; the full build runs on tokens.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-14">
        <CompanyBoxGenerator />
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-20">
        <h2 className="section-heading mb-6">What a box can include</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BOX_FAMILIES.map((f) => (
            <div key={f.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <p className="font-serif text-lg text-slate-900 dark:text-white">{f.name}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{f.blurb}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
