import type { ReactNode } from 'react'
import Link from 'next/link'
import { productLd, faqLd, breadcrumbLd, jsonLdString } from '@crimson-bench/core/seo'

// Reusable §3.7 product-page template (BUILD-SPEC §3.7 + SEO-CONTENT-PLAYBOOK §3/§4). Every
// catalog product page renders through this so none ship thin: the caller passes REAL
// per-product data (who-it's-for, what's-inside, outcomes, sample, FAQ, price, CTA). The
// structure is shared; the data makes each page unique.
export interface Product37Props {
  category?: string
  name: string
  tagline: string
  forWho: string
  inside: string[]
  outcomes: string[]
  sample?: ReactNode
  faqs: { q: string; a: string }[]
  related?: { name: string; href: string }[]
  priceLabel?: string
  cta?: ReactNode
  canonical: string
  crumbs?: { name: string; url: string }[]
}

const SITE = 'https://www.crimsonbench.com'

export default function Product37(props: Product37Props) {
  const url = `${SITE}${props.canonical}`
  return (
    <article className="max-w-4xl mx-auto px-6 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(productLd({ name: props.name, description: props.tagline, url, priceUsd: props.priceLabel?.replace(/[^0-9.]/g, '') || undefined, brand: 'The Crimson Bench' })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqLd(props.faqs.map((f) => ({ question: f.q, answer: f.a })))) }} />
      {props.crumbs && props.crumbs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbLd(props.crumbs)) }} />
      )}

      <header className="mb-10">
        {props.category && <p className="section-eyebrow mb-3">{props.category}</p>}
        <h1 className="font-serif text-4xl font-normal tracking-tight text-slate-900 dark:text-white mb-3">{props.name}</h1>
        {/* Answer-first intro (wins snippets + AI citations). */}
        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl">{props.tagline}</p>
        <div className="mt-5 flex items-center gap-4">
          {props.priceLabel && <span className="font-mono text-lg text-slate-900 dark:text-white">{props.priceLabel}</span>}
          {props.cta}
        </div>
      </header>

      <div className="grid md:grid-cols-2 gap-10 mb-12">
        <section>
          <h2 className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-3">Who it&rsquo;s for</h2>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{props.forWho}</p>
        </section>
        <section>
          <h2 className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-3">Outcomes</h2>
          <ul className="space-y-2">
            {props.outcomes.map((o) => (
              <li key={o} className="text-slate-700 dark:text-slate-300 flex gap-2"><span className="text-brand-600">—</span>{o}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mb-12">
        <h2 className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-3">What&rsquo;s inside</h2>
        <ul className="grid sm:grid-cols-2 gap-3">
          {props.inside.map((i) => (
            <li key={i} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-sm text-slate-700 dark:text-slate-300">{i}</li>
          ))}
        </ul>
      </section>

      {props.sample && (
        <section className="mb-12">
          <h2 className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-3">Sample / preview</h2>
          {props.sample}
        </section>
      )}

      <section className="mb-12">
        <h2 className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-3">FAQ</h2>
        <div className="space-y-4">
          {props.faqs.map((f) => (
            <div key={f.q}>
              <p className="font-medium text-slate-900 dark:text-white">{f.q}</p>
              <p className="text-slate-600 dark:text-slate-400 mt-1">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {props.related && props.related.length > 0 && (
        <section>
          <h2 className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-3">Related</h2>
          <div className="flex flex-wrap gap-3">
            {props.related.map((r) => (
              <Link key={r.href} href={r.href} className="rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:border-brand-500">{r.name}</Link>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
