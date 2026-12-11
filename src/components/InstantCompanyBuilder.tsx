'use client'

import { useState } from 'react'
import AiDisclaimer from '@/components/AiDisclaimer'

interface Kit {
  category: string
  brand: { tagline: string; hint: string }
  formation: string[]
  site: string[]
  products: string[]
  opsAgents: { slug: string; name: string }[]
  crossSell: { name: string; why: string; url: string }[]
}

export default function InstantCompanyBuilder({
  typeSlug,
  category,
  placeholder,
}: {
  typeSlug?: string
  category?: string
  placeholder?: string
}) {
  const [idea, setIdea] = useState('')
  const [kit, setKit] = useState<Kit | null>(null)
  const [generated, setGenerated] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'preview' | 'done' | 'soon' | 'upsell' | 'error'>('idle')

  async function build() {
    if (!idea.trim()) return
    setState('loading')
    setGenerated('')
    try {
      const res = await fetch('/api/instant-company/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea, typeSlug, category }),
      })
      const d = await res.json().catch(() => null)
      if (d?.kit) setKit(d.kit as Kit)
      if (res.status === 402) {
        setState('upsell')
        return
      }
      if (d?.paused || d?.unconfigured) {
        setState('soon')
        return
      }
      if (d?.generated) {
        setGenerated(d.generated)
        setState('done')
        return
      }
      setState(d?.needsAuth ? 'preview' : 'soon')
    } catch {
      setState('error')
    }
  }

  const Block = ({ title, items }: { title: string; items: string[] }) => (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
      <p className="font-mono text-[10px] tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-2">{title}</p>
      <ul className="space-y-1.5">
        {items.map((i) => (
          <li key={i} className="text-sm text-slate-700 dark:text-slate-300 flex gap-2"><span className="text-brand-600">·</span>{i}</li>
        ))}
      </ul>
    </div>
  )

  return (
    <div>
      <label className="block">
        <span className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400">Describe your business idea</span>
        <textarea
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          rows={3}
          placeholder={placeholder || 'A subscription box of single-origin coffee for people who work from home...'}
          className="mt-2 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm outline-none focus:border-brand-600 text-slate-900 dark:text-slate-100"
        />
      </label>
      <div className="mt-3 flex items-center gap-3">
        <button
          onClick={build}
          disabled={state === 'loading' || !idea.trim()}
          className="rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 text-sm font-medium disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          {state === 'loading' ? 'Spinning up…' : 'Spin up my company'}
        </button>
        <span className="text-xs text-slate-500 dark:text-slate-400">Free starter kit · full tailored build uses tokens</span>
      </div>

      {kit && (
        <div className="mt-8 space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Block title="Formation & legal" items={kit.formation} />
            <Block title="Your 5-page site" items={kit.site} />
            <Block title="First products" items={kit.products} />
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="font-mono text-[10px] tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-2">Ops agents to run it</p>
            <div className="flex flex-wrap gap-2">
              {kit.opsAgents.map((a) => (
                <a key={a.slug} href={`/agents/${a.slug}`} className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-sm text-slate-700 dark:text-slate-300 hover:border-brand-500">{a.name}</a>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="font-mono text-[10px] tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-2">Grow with the Crimson Bench ecosystem</p>
            <ul className="space-y-2">
              {kit.crossSell.map((c) => (
                <li key={c.url} className="text-sm">
                  <a href={c.url} className="font-medium text-brand-600 hover:underline">{c.name}</a>
                  <span className="text-slate-500 dark:text-slate-400"> — {c.why}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {generated && (
        <div className="mt-6 rounded-xl border border-brand-200 dark:border-brand-800 bg-brand-50/40 dark:bg-brand-950/20 p-6">
          <p className="font-mono text-[10px] tracking-widest uppercase text-brand-700 dark:text-brand-300 mb-2">Your tailored launch plan</p>
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">{generated}</p>
          <AiDisclaimer className="mt-3" />
        </div>
      )}
      {state === 'preview' && (
        <p className="mt-4 text-sm text-amber-600 dark:text-amber-400">
          That&rsquo;s your free starter kit. <a href="/sign-in" className="underline">Sign in</a> and add tokens to generate the full, tailored launch plan with brand names, site copy, and pricing.
        </p>
      )}
      {state === 'upsell' && (
        <p className="mt-4 text-sm text-amber-600 dark:text-amber-400">
          You&rsquo;re out of AI tokens. <a href="/plans" className="underline">Upgrade or top up</a> to generate the full launch plan.
        </p>
      )}
      {state === 'soon' && <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">The full builder is being connected — your starter kit above is ready now.</p>}
      {state === 'error' && <p className="mt-4 text-sm text-red-600">Something went wrong. Try again in a moment.</p>}
    </div>
  )
}
