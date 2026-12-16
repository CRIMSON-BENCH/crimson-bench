import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GLOSSARY_TERMS } from '@/lib/glossary'
import { articleSchema, breadcrumbSchema, faqSchema } from '@/lib/schema'
import CTABlock from '@/components/CTABlock'

interface Props { params: Promise<{ slug: string }> }

const TERM_CATEGORIES = [
  { slug: 'finance', name: 'Financial Leadership', description: 'M&A, valuation, capital markets, and CFO-level financial strategy terms.' },
  { slug: 'strategy', name: 'Strategy & Leadership', description: 'CEO strategy, organizational leadership, and growth planning terminology.' },
  { slug: 'operations', name: 'Operations', description: 'COO-level operational terms: supply chain, process design, and scaling systems.' },
  { slug: 'people', name: 'People Operations & HR', description: 'CHRO and HR terms: talent acquisition, comp design, culture, and workforce planning.' },
  { slug: 'technology', name: 'Technology Leadership', description: 'CTO and CISO terminology: architecture, AI, security, and digital transformation.' },
  { slug: 'legal', name: 'Legal & Compliance', description: 'Corporate legal terms: governance, IP, regulatory compliance, and risk management.' },
  { slug: 'general', name: 'General Executive Terms', description: 'Cross-functional executive leadership vocabulary.' },
]

export async function generateStaticParams() {
  const termParams = GLOSSARY_TERMS.map(t => ({ slug: t.slug }))
  const categoryParams = TERM_CATEGORIES.map(c => ({ slug: c.slug }))
  return [...categoryParams, ...termParams]
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const cat = TERM_CATEGORIES.find(c => c.slug === slug)
  if (cat) {
    return {
      title: `${cat.name} Glossary | The Crimson Bench`,
      description: `${cat.description} Definitions from The Crimson Bench — 24,000+ executive mandates, est. 2002 New York City.`,
      alternates: { canonical: `/glossary/${slug}` },
    }
  }
  const entry = GLOSSARY_TERMS.find(t => t.slug === slug)
  if (!entry) return {}
  return {
    title: `${entry.term}: Definition & Guide | The Crimson Bench`,
    description: `${entry.shortDef} Complete definition, examples, and context from The Crimson Bench — 24,000+ executive mandates since 2002.`,
    alternates: { canonical: `/glossary/${slug}` },
  }
}

export default async function GlossarySlugPage({ params }: Props) {
  const { slug } = await params

  // Category view
  const cat = TERM_CATEGORIES.find(c => c.slug === slug)
  if (cat) {
    const terms = GLOSSARY_TERMS.filter(t => t.category === slug)
    const grouped: Record<string, typeof terms> = {}
    for (const term of terms) {
      const letter = term.term[0].toUpperCase()
      if (!grouped[letter]) grouped[letter] = []
      grouped[letter].push(term)
    }
    const letters = Object.keys(grouped).sort()

    return (
      <>
        <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-16 px-6">
          <div className="max-w-6xl mx-auto">
            <p className="section-eyebrow mb-4">
              <a href="/glossary" className="hover:text-[#B01C24] transition-colors">Glossary</a> / {cat.name}
            </p>
            <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white max-w-3xl mb-6">{cat.name}</h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl">{cat.description}</p>
          </div>
        </section>

        <section className="py-16 px-6 bg-white dark:bg-slate-950">
          <div className="max-w-6xl mx-auto">
            {letters.map(letter => (
              <div key={letter} className="mb-12">
                <h2 className="font-mono text-2xl text-[#B01C24] mb-6 pb-2 border-b border-slate-100 dark:border-slate-800">{letter}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {grouped[letter].map(term => (
                    <a key={term.slug} href={`/glossary/${term.slug}`} className="group">
                      <h3 className="font-serif text-lg font-normal text-slate-900 dark:text-white mb-1 group-hover:text-[#B01C24] transition-colors">{term.term}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{term.shortDef}</p>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <CTABlock />
      </>
    )
  }

  // Term view
  const entry = GLOSSARY_TERMS.find(t => t.slug === slug)
  if (!entry) notFound()

  const related = GLOSSARY_TERMS.filter(t =>
    t.category === entry.category && t.slug !== slug
  ).slice(0, 5)

  const jsonLd = [
    articleSchema({
      headline: `${entry.term}: Definition, Examples & Guide`,
      description: entry.shortDef,
      datePublished: '2025-01-01',
      category: 'Glossary',
      slug: `/glossary/${slug}`,
    }),
    breadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Glossary', url: '/glossary' },
      { name: entry.term, url: `/glossary/${slug}` },
    ]),
    faqSchema([
      { q: `What is ${entry.term}?`, a: entry.shortDef },
      ...(entry.faqs ?? []),
    ]),
  ]

  return (
    <>
      {jsonLd.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <p className="section-eyebrow mb-4">
            <a href="/glossary" className="hover:text-[#B01C24] transition-colors">Glossary</a>
            {' / '}
            <a href={`/glossary/${entry.category}`} className="hover:text-[#B01C24] transition-colors capitalize">{entry.category.replace(/-/g, ' ')}</a>
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white mb-6">{entry.term}</h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed border-l-4 border-[#B01C24] pl-6">{entry.shortDef}</p>
        </div>
      </section>

      <section className="py-16 px-6 bg-white dark:bg-slate-950">
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-16">
          <div className="lg:col-span-2 space-y-10">
            <div>
              <h2 className="font-serif text-2xl font-normal text-slate-900 dark:text-white mb-4">Full Definition</h2>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">{entry.fullDef}</p>
            </div>

            {entry.faqs && entry.faqs.length > 0 && (
              <div>
                <h2 className="font-serif text-2xl font-normal text-slate-900 dark:text-white mb-6">FAQs</h2>
                <div className="space-y-5">
                  {entry.faqs.map((faq, i) => (
                    <div key={i} className="border-b border-slate-100 dark:border-slate-800 pb-5">
                      <h3 className="font-serif text-lg font-normal text-slate-900 dark:text-white mb-2">{faq.q}</h3>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {entry.relatedRoles && entry.relatedRoles.length > 0 && (
              <div>
                <h2 className="font-serif text-xl font-normal text-slate-900 dark:text-white mb-4">Relevant Executive Roles</h2>
                <div className="flex flex-wrap gap-3">
                  {entry.relatedRoles.map(role => (
                    <a key={role} href={`/bench/${role}`} className="font-mono text-xs uppercase tracking-wider border border-slate-200 dark:border-slate-700 px-4 py-2 text-slate-600 dark:text-slate-400 hover:border-[#B01C24] hover:text-[#B01C24] transition-colors">
                      Fractional {role.toUpperCase()}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-8">
            {related.length > 0 && (
              <div className="border border-slate-200 dark:border-slate-800 p-6">
                <h3 className="font-mono text-xs text-slate-500 uppercase tracking-wider mb-4">Related Terms</h3>
                <ul className="space-y-3">
                  {related.map(rel => (
                    <li key={rel.slug}>
                      <a href={`/glossary/${rel.slug}`} className="text-sm text-slate-600 dark:text-slate-400 hover:text-[#B01C24] transition-colors">{rel.term}</a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
              <h3 className="font-serif text-lg font-normal text-slate-900 dark:text-white mb-3">Deploy an Executive</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">Put this knowledge into practice. Deploy a fractional C-suite executive within 48 hours.</p>
              <a href="/contact" className="btn-primary w-full text-center block">Get Started</a>
            </div>
          </aside>
        </div>
      </section>

      <CTABlock />
    </>
  )
}
