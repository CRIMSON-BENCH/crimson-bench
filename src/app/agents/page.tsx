import type { Metadata } from 'next'
import { AGENTS, AGENT_CATEGORIES } from '@/lib/agents'
import { FeatureCard } from '@crimson-bench/core/ui'
import { webApplicationLd, jsonLdString } from '@crimson-bench/core/seo'

export const metadata: Metadata = {
  title: 'AI Agent Store — Operator Agents for Building a Company',
  description:
    'Run operator-grade AI agents on your real numbers: a fractional CFO, hiring architect, GTM strategist, pricing and fundraising agents, and more. Live in-browser or as an MCP server + Claude plugin.',
  alternates: { canonical: '/agents' },
}

export default function AgentsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString(
            webApplicationLd({
              name: 'The Crimson Bench AI Agent Store',
              url: 'https://www.crimsonbench.com/agents',
              description:
                'Operator-grade AI agents for building and running a company — runnable in-browser (token-metered) and available as MCP servers and Claude plugins.',
              category: 'BusinessApplication',
            })
          ),
        }}
      />

      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-6 py-20 md:py-28">
          <p className="section-eyebrow mb-4">The AI Agent Store</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white max-w-3xl mb-6">
            Operator agents that run on your real numbers.
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl">
            Each agent carries a fractional C-suite operator&rsquo;s judgment. Run them in your browser, or
            plug them into your stack as an MCP server and a Claude plugin. Free preview for everyone; live
            runs use tokens.
          </p>
        </div>
      </section>

      <section className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40">
        <div className="max-w-6xl mx-auto px-6 py-10 grid gap-5 sm:grid-cols-3">
          <div>
            <p className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24] mb-1">Run in browser</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">Try any agent free (deterministic preview); live runs meter against your shared wallet.</p>
          </div>
          <div>
            <p className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24] mb-1">MCP server</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">Call every agent as an MCP tool over JSON-RPC with one Bearer key — wire it into Claude or your own stack.</p>
          </div>
          <div>
            <p className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24] mb-1">Claude plugin</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">Install as a Claude plugin and run the operator agents right where you work.</p>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 py-16 space-y-16">
        {AGENT_CATEGORIES.map((cat) => {
          const inCat = AGENTS.filter((a) => a.category === cat)
          if (inCat.length === 0) return null
          return (
            <section key={cat}>
              <h2 className="section-heading mb-6">{cat}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {inCat.map((a) => (
                  <FeatureCard
                    key={a.slug}
                    href={`/agents/${a.slug}`}
                    title={a.name}
                    desc={a.tagline}
                    badge={a.mcp && a.plugin ? 'MCP · Plugin · Runnable' : 'Runnable'}
                  />
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}
