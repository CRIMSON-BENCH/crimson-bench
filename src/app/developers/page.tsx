import type { Metadata } from 'next'
import { webApplicationLd, jsonLdString } from '@crimson-bench/core/seo'

export const metadata: Metadata = {
  title: 'Developers — API, MCP Server & Claude Plugin',
  description:
    'Build on The Crimson Bench: a REST API, an MCP server, and a Claude plugin for every operator agent and company-building tool. Metered against your token wallet. Plans from $29 to $999/mo + usage.',
  alternates: { canonical: '/developers' },
}

const Code = ({ children }: { children: string }) => (
  <pre className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 p-4 overflow-x-auto text-xs leading-relaxed"><code>{children}</code></pre>
)

export default function DevelopersPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(webApplicationLd({ name: 'The Crimson Bench API', url: 'https://www.crimsonbench.com/developers', description: 'REST API, MCP server, and Claude plugin for operator agents and company-building tools.', category: 'DeveloperApplication' })) }} />

      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-6 py-20">
          <p className="section-eyebrow mb-4">Developers</p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight text-slate-900 dark:text-white mb-6">Build on the bench.</h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl">
            Every agent and generator is available three ways — a REST API, an MCP server, and a Claude
            plugin. One key, metered against your token wallet.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-6 py-14 space-y-12">
        <section>
          <h2 className="section-heading mb-3">Get a key</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-4">Create an account, open the developer tab, and generate an API key (<code className="font-mono text-sm">cb_…</code>). Usage meters against your plan&rsquo;s token balance.</p>
          <a href="/sign-up" className="inline-flex rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 text-sm font-medium">Create an account</a>
        </section>

        <section>
          <h2 className="section-heading mb-3">REST API</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-3">List agents, then run one on your data. Full spec at <a href="/openapi.json" className="text-brand-600 hover:underline">/openapi.json</a>.</p>
          <Code>{`curl https://www.crimsonbench.com/api/v1/agents

curl -X POST https://www.crimsonbench.com/api/v1/agents/run \\
  -H "Authorization: Bearer cb_your_key" \\
  -H "Content-Type: application/json" \\
  -d '{"slug":"fractional-cfo","input":"MRR $80k, burn $140k, cash $1.2M"}'`}</Code>
          <p className="text-slate-600 dark:text-slate-400 mt-4 mb-3">Or hit <code className="font-mono text-sm">/api/v1/tools</code> for the full set — every agent <em>and</em> the generators (Company-in-a-Box, Instant Company, fractional scope) — then run any by name. Start at the index: <a href="/api/v1" className="text-brand-600 hover:underline">/api/v1</a>.</p>
          <Code>{`curl https://www.crimsonbench.com/api/v1/tools

curl -X POST https://www.crimsonbench.com/api/v1/tools/run \\
  -H "Authorization: Bearer cb_your_key" \\
  -H "Content-Type: application/json" \\
  -d '{"tool":"company_in_a_box","input":"2-person SaaS, $20k MRR, hiring first AE"}'`}</Code>
        </section>

        <section>
          <h2 className="section-heading mb-3">MCP server</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-3">Point any MCP client at the endpoint; every agent and generator shows up as a tool.</p>
          <Code>{`{
  "mcpServers": {
    "the-crimson-bench": {
      "transport": "http",
      "url": "https://www.crimsonbench.com/api/mcp",
      "headers": { "Authorization": "Bearer cb_your_key" }
    }
  }
}`}</Code>
        </section>

        <section>
          <h2 className="section-heading mb-3">Claude plugin</h2>
          <p className="text-slate-600 dark:text-slate-400">The plugin manifest lives at <a href="/.well-known/ai-plugin.json" className="text-brand-600 hover:underline">/.well-known/ai-plugin.json</a>, with a machine-readable MCP descriptor at <a href="/.well-known/mcp.json" className="text-brand-600 hover:underline">/.well-known/mcp.json</a> — both wire the same tools into Claude, backed by the MCP server above.</p>
        </section>

        <section>
          <h2 className="section-heading mb-3">Plans</h2>
          <p className="text-slate-600 dark:text-slate-400">API + MCP access is included from <strong>Scale</strong>; higher-volume and enterprise tiers<span data-commerce> run $199–$999/mo plus usage</span>. See <a href="/plans" className="text-brand-600 hover:underline">plans &amp; pricing</a>.</p>
        </section>
      </div>
    </>
  )
}
