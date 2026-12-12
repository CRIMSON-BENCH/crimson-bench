'use client'

import { useState } from 'react'
import AiDisclaimer from '@/components/AiDisclaimer'

interface PlanFamily {
  id: string
  name: string
  blurb: string
  catalogFamily: string
  items: string[]
}

export default function CompanyBoxGenerator() {
  const [name, setName] = useState('')
  const [stage, setStage] = useState('seed')
  const [industry, setIndustry] = useState('')
  const [teamSize, setTeamSize] = useState('')
  const [priorities, setPriorities] = useState('')
  const [plan, setPlan] = useState<PlanFamily[]>([])
  const [generated, setGenerated] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'preview' | 'done' | 'soon' | 'upsell' | 'error'>('idle')

  async function generate() {
    setState('loading')
    setGenerated('')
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
      if (d?.plan) setPlan(d.plan as PlanFamily[])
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
        <span className="text-xs text-slate-500 dark:text-slate-400">Free outline · full tailored build uses tokens</span>
      </div>

      {plan.length > 0 && (
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {plan.map((f) => (
            <div key={f.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <p className="font-serif text-lg text-slate-900 dark:text-white">{f.name}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">{f.blurb}</p>
              <ul className="space-y-1.5">
                {f.items.map((i) => (
                  <li key={i} className="text-sm text-slate-700 dark:text-slate-300 flex gap-2"><span className="text-brand-600">·</span>{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {generated && (
        <div className="mt-6 rounded-xl border border-brand-200 dark:border-brand-800 bg-brand-50/40 dark:bg-brand-950/20 p-6">
          <p className="font-mono text-[10px] tracking-widest uppercase text-brand-700 dark:text-brand-300 mb-2">Your tailored build</p>
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">{generated}</p>
          <AiDisclaimer className="mt-3" />
        </div>
      )}
      {state === 'preview' && (
        <p className="mt-4 text-sm text-amber-600 dark:text-amber-400">
          That&rsquo;s your free outline. <a href="/sign-in" className="underline">Sign in</a> and add tokens to generate the full, tailored build with first-draft content.
        </p>
      )}
      {state === 'upsell' && (
        <p className="mt-4 text-sm text-amber-600 dark:text-amber-400">
          You&rsquo;re out of AI tokens. <a href="/plans" className="underline">Upgrade or top up</a> to generate the full build.
        </p>
      )}
      {state === 'soon' && <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">The full generator is being connected — your outline above is ready now.</p>}
      {state === 'error' && <p className="mt-4 text-sm text-red-600">Something went wrong. Try again in a moment.</p>}
    </div>
  )
}
