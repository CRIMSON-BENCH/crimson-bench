import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import InstantCompanyBuilder from '@/components/InstantCompanyBuilder'
import { getBusinessType, allBusinessTypeSlugs, CROSS_SELL, STARTER_PRODUCTS } from '@/lib/instant-company'
import { crossAppUrl } from '@/lib/app'
import { howToLd, faqLd, breadcrumbLd, jsonLdString } from '@crimson-bench/core/seo'

export function generateStaticParams() {
  return allBusinessTypeSlugs().map((type) => ({ type }))
}

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }): Promise<Metadata> {
  const { type } = await params
  const bt = getBusinessType(type)
  if (!bt) return {}
  return {
    title: `How to Start a ${titleCase(bt.name)} — Starter Kit + AI Tools`,
    description: `Start a ${bt.name} the fast way: formation, brand, site, first products, and the AI agents to run operations. A complete ${bt.name} starter kit, assembled for you.`,
    alternates: { canonical: `/start-a-company/${type}` },
    // SEO-CONTENT-PLAYBOOK §5: these programmatic pages are currently templated (name swapped),
    // so they ship noindex (follow) until fleshed with real per-type data via @crimson-bench/core/ai
    // and the owner approves the business-type cluster (§9). The builder is still fully usable.
    robots: { index: false, follow: true },
  }
}

function titleCase(s: string): string {
  return s.replace(/\b\w/g, (c) => c.toUpperCase())
}

export default async function BusinessTypePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params
  const bt = getBusinessType(type)
  if (!bt) notFound()

  const base = 'https://www.crimsonbench.com'
  const steps = [
    { name: 'Name it and validate', text: `Lock a short, ownable name for your ${bt.name} and confirm demand before you build.` },
    { name: 'Form the entity', text: `File your formation and EIN, set founder equity, and open a business bank account.` },
    { name: 'Stand up the site', text: `Launch a 5-page site: home, product, pricing, about, and a way to book or buy.` },
    { name: 'Launch the first product', text: `Ship your first offer with clear pricing — ${STARTER_PRODUCTS[bt.category][0].toLowerCase()} and up.` },
    { name: 'Put agents on ops', text: `Hand growth, pricing, and operations to AI agents so you can focus on customers.` },
  ]
  const faqs = [
    { q: `How much does it cost to start a ${bt.name}?`, a: `Less than you think to launch — formation fees plus a site. The Crimson Bench assembles the kit; you pay only for the tailored AI build and anything you choose to file.` },
    { q: `What AI tools do I need to run a ${bt.name}?`, a: `Start with a growth agent, a pricing agent, and an operations agent — all in the Crimson Bench AI Agent Store, runnable on your real numbers.` },
  ]
  const crossSell = CROSS_SELL[bt.category]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(howToLd({ name: `How to start a ${bt.name}`, steps })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqLd(faqs.map((f) => ({ question: f.q, answer: f.a })))) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbLd([{ name: 'Start a Company', url: `${base}/start-a-company` }, { name: titleCase(bt.name), url: `${base}/start-a-company/${bt.slug}` }])) }} />

      <div className="max-w-4xl mx-auto px-6 py-14">
        <nav className="mb-6 text-sm"><Link href="/start-a-company" className="text-slate-500 hover:text-brand-600">← Start a Company</Link></nav>

        <h1 className="font-serif text-4xl font-normal tracking-tight text-slate-900 dark:text-white mb-4">
          How to start a {bt.name}
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 mb-10">{bt.blurb} Here is the fast path — and the starter kit to skip the busywork.</p>

        <section className="mb-12">
          <h2 className="section-heading mb-4">The 5 steps</h2>
          <ol className="space-y-3">
            {steps.map((s, i) => (
              <li key={s.name} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white text-xs font-mono">{i + 1}</span>
                <span><span className="font-medium text-slate-900 dark:text-white">{s.name}.</span> <span className="text-slate-600 dark:text-slate-400">{s.text}</span></span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mb-12">
          <h2 className="section-heading mb-2">Your {bt.name} starter kit</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Describe your spin on it and get the kit assembled for you.</p>
          <InstantCompanyBuilder typeSlug={bt.slug} category={bt.category} placeholder={`My ${bt.name} that...`} />
        </section>

        <section className="mb-12">
          <h2 className="section-heading mb-4">AI tools to run a {bt.name}</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/agents/gtm-strategist" className="rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:border-brand-500">Go-to-Market Strategist</Link>
            <Link href="/agents/pricing-strategist" className="rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:border-brand-500">Pricing Strategist</Link>
            <Link href="/agents/ops-playbook" className="rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:border-brand-500">Ops Playbook Builder</Link>
            <Link href="/agents" className="rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm text-brand-600 hover:border-brand-500">All agents →</Link>
          </div>
        </section>

        <section>
          <h2 className="section-heading mb-4">Grow it with the ecosystem</h2>
          <ul className="space-y-2">
            {crossSell.map((c) => (
              <li key={c.url} className="text-sm">
                <a href={crossAppUrl(c.url, { campaign: `start-${bt.slug}` })} className="font-medium text-brand-600 hover:underline">{c.name}</a>
                <span className="text-slate-500 dark:text-slate-400"> — {c.why}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
