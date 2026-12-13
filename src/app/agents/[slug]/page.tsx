import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getAgent, allAgentSlugs } from '@/lib/agents'
import AgentRunner from '@/components/AgentRunner'
import AgentConnect from '@/components/AgentConnect'
import { productLd, faqLd, breadcrumbLd, jsonLdString } from '@crimson-bench/core/seo'

export function generateStaticParams() {
  return allAgentSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const agent = getAgent(slug)
  if (!agent) return {}
  return {
    title: `${agent.name} — AI Agent`,
    description: `${agent.tagline} ${agent.forWho}`,
    alternates: { canonical: `/agents/${slug}` },
  }
}

export default async function AgentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const agent = getAgent(slug)
  if (!agent) notFound()

  const related = agent.related.map((s) => getAgent(s)).filter((a): a is NonNullable<typeof a> => !!a)
  const base = 'https://www.crimsonbench.com'

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString(
            productLd({ name: agent.name, description: agent.tagline, url: `${base}/agents/${agent.slug}`, brand: 'The Crimson Bench' })
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(faqLd(agent.faqs.map((f) => ({ question: f.q, answer: f.a })))) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString(
            breadcrumbLd([
              { name: 'AI Agent Store', url: `${base}/agents` },
              { name: agent.name, url: `${base}/agents/${agent.slug}` },
            ])
          ),
        }}
      />

      <div className="max-w-5xl mx-auto px-6 py-14">
        <nav className="mb-6 text-sm">
          <Link href="/agents" className="text-slate-500 hover:text-brand-600">← AI Agent Store</Link>
        </nav>

        <header className="mb-10">
          <p className="section-eyebrow mb-3">{agent.category}</p>
          <h1 className="font-serif text-4xl font-normal tracking-tight text-slate-900 dark:text-white mb-3">{agent.name}</h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl">{agent.tagline}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center rounded-md border border-brand-200 dark:border-brand-800 bg-brand-50 dark:bg-brand-950/40 px-2 py-0.5 text-[11px] font-medium text-brand-700 dark:text-brand-300">Runnable in-browser</span>
            {agent.mcp && <span className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">MCP server</span>}
            {agent.plugin && <span className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">Claude plugin</span>}
            <span className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">Unlimited on {agent.tier[0].toUpperCase() + agent.tier.slice(1)}</span>
          </div>
        </header>

        <section className="mb-10">
          <AgentRunner slug={agent.slug} inputLabel={agent.inputLabel} inputPlaceholder={agent.inputPlaceholder} />
        </section>

        <AgentConnect
          agentName={agent.name}
          toolName={`agent_${agent.slug.replace(/-/g, '_')}`}
          mcp={agent.mcp}
          plugin={agent.plugin}
        />

        <div className="grid md:grid-cols-2 gap-10 mb-12">
          <section>
            <h2 className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-3">Who it&rsquo;s for</h2>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{agent.forWho}</p>
          </section>
          <section>
            <h2 className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-3">Outcomes</h2>
            <ul className="space-y-2">
              {agent.outcomes.map((o) => (
                <li key={o} className="text-slate-700 dark:text-slate-300 flex gap-2"><span className="text-brand-600">—</span>{o}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className="mb-12">
          <h2 className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-3">What&rsquo;s inside</h2>
          <ul className="grid sm:grid-cols-2 gap-3">
            {agent.inside.map((i) => (
              <li key={i} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-sm text-slate-700 dark:text-slate-300">{i}</li>
            ))}
          </ul>
        </section>

        <section className="mb-12">
          <h2 className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-3">FAQ</h2>
          <div className="space-y-4">
            {agent.faqs.map((f) => (
              <div key={f.q}>
                <p className="font-medium text-slate-900 dark:text-white">{f.q}</p>
                <p className="text-slate-600 dark:text-slate-400 mt-1">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        {related.length > 0 && (
          <section>
            <h2 className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-3">Related agents</h2>
            <div className="flex flex-wrap gap-3">
              {related.map((r) => (
                <Link key={r.slug} href={`/agents/${r.slug}`} className="rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:border-brand-500">{r.name}</Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
