'use client'

import { useState } from 'react'
import { FRACTIONAL_ROLES } from '@/lib/fractional'
import AiDisclaimer from '@/components/AiDisclaimer'

export default function FractionalScoper() {
  const [situation, setSituation] = useState('')
  const [role, setRole] = useState('')
  const [output, setOutput] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'preview' | 'done' | 'soon' | 'upsell' | 'error'>('idle')

  async function run() {
    if (!situation.trim()) return
    setState('loading')
    setOutput('')
    try {
      const res = await fetch('/api/fractional/scope', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ situation, role: role || undefined }),
      })
      if (res.status === 402) {
        setState('upsell')
        return
      }
      const d = await res.json().catch(() => null)
      if (d?.paused || d?.unconfigured) {
        setState('soon')
        return
      }
      if (d?.output) {
        setOutput(d.output)
        setState(d.needsAuth || d.preview ? 'preview' : 'done')
        return
      }
      setState('soon')
    } catch {
      setState('error')
    }
  }

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5">
      <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end">
        <label className="block">
          <span className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400">Your situation</span>
          <textarea
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
            rows={3}
            placeholder="Revenue stalled at $4M ARR, no one owns GTM, founder still closing every deal..."
            className="mt-2 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm outline-none focus:border-brand-600 text-slate-900 dark:text-slate-100"
          />
        </label>
        <label className="block">
          <span className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400">Role (optional)</span>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm outline-none focus:border-brand-600 text-slate-900 dark:text-slate-100"
          >
            <option value="">Let us recommend</option>
            {FRACTIONAL_ROLES.map((r) => (
              <option key={r.key} value={r.key}>{`Fractional ${r.title}`}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button
          onClick={run}
          disabled={state === 'loading' || !situation.trim()}
          className="rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 text-sm font-medium disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          {state === 'loading' ? 'Scoping…' : 'Scope my engagement'}
        </button>
        <span className="text-xs text-slate-500 dark:text-slate-400">Free recommendation · tailored SoW uses tokens</span>
      </div>

      {output && (
        <div className="mt-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">{output}</p>
          <AiDisclaimer className="mt-3" />
        </div>
      )}
      {state === 'preview' && (
        <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
          <a href="/sign-in" className="underline">Sign in</a> and add tokens for a tailored scope-of-work — or{' '}
          <a href="/contact" className="underline">talk to an operator</a>.
        </p>
      )}
      {state === 'upsell' && (
        <p className="mt-3 text-sm text-amber-600 dark:text-amber-400">
          You&rsquo;re out of AI tokens. <a href="/plans" className="underline">Upgrade or top up</a> to generate the scope-of-work.
        </p>
      )}
      {state === 'soon' && <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">The AI scoper is being connected. Meanwhile, <a href="/contact" className="underline">talk to an operator</a>.</p>}
      {state === 'error' && <p className="mt-3 text-sm text-red-600">Couldn&rsquo;t reach the scoper. Try again in a moment.</p>}
    </div>
  )
}
