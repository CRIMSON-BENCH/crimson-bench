'use client'

import { useState } from 'react'
import Link from 'next/link'
import AiDisclaimer from '@/components/AiDisclaimer'

interface Deliverable {
  label: string
  slug: string
  catalogId: string
}
interface DeliverableGroup {
  familyId: string
  familyName: string
  catalogFamily: string
  blurb: string
  items: Deliverable[]
}
interface MostUrgent {
  label: string
  draft: string
}

export default function CompanyBoxGenerator() {
  const [name, setName] = useState('')
  const [stage, setStage] = useState('seed')
  const [industry, setIndustry] = useState('')
  const [teamSize, setTeamSize] = useState('')
  const [priorities, setPriorities] = useState('')
  const [groups, setGroups] = useState<DeliverableGroup[]>([])
  const [headline, setHeadline] = useState<string | null>(null)
  const [gaps, setGaps] = useState<string[]>([])
  const [mostUrgent, setMostUrgent] = useState<MostUrgent | null>(null)
  const [tokens, setTokens] = useState<number | null>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'preview' | 'done' | 'soon' | 'upsell' | 'error'>('idle')

  const totalItems = groups.reduce((n, g) => n + g.items.length, 0)

  async function generate() {
    setState('loading')
    setHeadline(null)
    setGaps([])
    setMostUrgent(null)
    setTokens(null)
    try {
      const res = await fetch('/api/company-in-a-box/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name || undefined,
          stage,
          industry: industry || undefined,
          teamSize: teamSize ? Number(teamSize) : undefined,
          priorities: priorities || undefined,
        }),
      })
      const d = await res.json().catch(() => null)
      if (d?.deliverables) setGroups(d.deliverables as DeliverableGroup[])
      if (res.status === 402) return setState('upsell')
      if (d?.paused || d?.unconfigured) return setState('soon')
      if (d?.headline || d?.mostUrgent) {
        setHeadline(d.headline ?? null)
        setGaps(Array.isArray(d.gaps) ? d.gaps : [])
        setMostUrgent(d.mostUrgent ?? null)
        if (typeof d.tokensCharged === 'number') setTokens(d.tokensCharged)
        return setState('done')
      }
      setState(d?.needsAuth ? 'preview' : 'soon')
    } catch {
      setState('error')
    }
  }

  return (
    <div>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-sm text-slate-600 dark:text-slate-300">Company name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Acme Inc." className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm outline-none focus:border-brand-600 text-slate-900 dark:text-slate-100" />
        </label>
        <label className="block">
          <span className="text-sm text-slate-600 dark:text-slate-300">Stage</span>
          <select value={stage} onChange={(e) => setStage(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm outline-none focus:border-brand-600 text-slate-900 dark:text-slate-100">
            <option value="idea">Idea / pre-incorporation</option>
            <option value="seed">Seed / early</option>
            <option value="growth">Growth</option>
            <option value="scale">Scale</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm text-slate-600 dark:text-slate-300">Industry</span>
          <input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="B2B SaaS" className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm outline-none focus:border-brand-600 text-slate-900 dark:text-slate-100" />
        </label>
        <label className="block">
          <span className="text-sm text-slate-600 dark:text-slate-300">Team size</span>
          <input value={teamSize} onChange={(e) => setTeamSize(e.target.value)} type="number" placeholder="6" className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm outline-none focus:border-brand-600 text-slate-900 dark:text-slate-100" />
        </label>
      </div>
      <label className="block mt-4">
        <span className="text-sm text-slate-600 dark:text-slate-300">Top priorities</span>
        <textarea value={priorities} onChange={(e) => setPriorities(e.target.value)} rows={3} placeholder="Closing a seed round, first sales hire, SOC 2 for an enterprise deal..." className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm outline-none focus:border-brand-600 text-slate-900 dark:text-slate-100" />
      </label>

      <div className="mt-4 flex items-center gap-3">
        <button onClick={generate} disabled={state === 'loading'} className="rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 text-sm font-medium disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
          {state === 'loading' ? 'Assembling…' : 'Assemble my Company-in-a-Box'}
        </button>
        <span className="text-xs text-slate-500 dark:text-slate-400">Free deliverables list · tailored build + first draft uses tokens</span>
      </div>

      {/* Tailored headline + gaps + most-urgent first draft (paid build) */}
      {headline && (
        <div className="mt-6 rounded-xl border border-brand-200 dark:border-brand-800 bg-brand-50/40 dark:bg-brand-950/20 p-6">
          <p className="font-mono text-[10px] tracking-widest uppercase text-brand-700 dark:text-brand-300 mb-2">Your tailored build</p>
          <p className="text-slate-800 dark:text-slate-100 leading-relaxed">{headline}</p>
          {gaps.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Gaps most founders miss at this stage</p>
              <ul className="space-y-1">
                {gaps.map((g, i) => (
                  <li key={i} className="text-sm text-slate-700 dark:text-slate-300 flex gap-2"><span className="text-brand-600">—</span>{g}</li>
                ))}
              </ul>
            </div>
          )}
          {mostUrgent && (
            <div className="mt-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">First draft · {mostUrgent.label}</p>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">{mostUrgent.draft}</p>
            </div>
          )}
          <AiDisclaimer className="mt-3" />
        </div>
      )}

      {/* Deliverables manifest — every item bound to a real catalog id */}
      {groups.length > 0 && (
        <div className="mt-8">
          <div className="flex items-baseline justify-between gap-3 mb-4">
            <h3 className="font-serif text-xl text-slate-900 dark:text-white">Your box · {totalItems} deliverables</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">{groups.length} families</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map((g) => (
              <div key={g.familyId} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <p className="font-serif text-lg text-slate-900 dark:text-white">{g.familyName}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">{g.blurb}</p>
                <ul className="space-y-2">
                  {g.items.map((it) => (
                    <li key={it.slug} className="text-sm text-slate-700 dark:text-slate-300">
                      <span className="flex gap-2"><span className="text-brand-600">·</span>{it.label}</span>
                      <code className="ml-4 text-[10px] font-mono text-slate-400 dark:text-slate-500">{it.catalogId}</code>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/all-access" className="rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 text-sm font-medium">
              Get the generator + catalog on All-Access →
            </Link>
            <Link href="/digital-products" className="rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:border-brand-600">
              Browse the full catalog →
            </Link>
          </div>
          {tokens !== null && tokens > 0 && (
            <p className="mt-3 text-[11px] text-slate-400 dark:text-slate-500">Build cost: {tokens.toLocaleString()} tokens.</p>
          )}
        </div>
      )}

      {state === 'preview' && (
        <p className="mt-4 text-sm text-amber-600 dark:text-amber-400">
          That&rsquo;s your free deliverables list. <a href="/sign-in" className="underline">Sign in</a> and add tokens to tailor it and generate the first draft.
        </p>
      )}
      {state === 'upsell' && (
        <p className="mt-4 text-sm text-amber-600 dark:text-amber-400">
          You&rsquo;re out of AI tokens. <a href="/wallet" className="underline">Top up your wallet</a> to generate the tailored build.
        </p>
      )}
      {state === 'soon' && <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">The tailored generator is being connected — your deliverables list above is ready now.</p>}
      {state === 'error' && <p className="mt-4 text-sm text-red-600">Something went wrong. Try again in a moment.</p>}
    </div>
  )
}
