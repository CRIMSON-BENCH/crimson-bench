'use client'

import { useState } from 'react'
import AiDisclaimer from '@/components/AiDisclaimer'

interface Props {
  slug: string
  inputLabel: string
  inputPlaceholder: string
}

export default function AgentRunner({ slug, inputLabel, inputPlaceholder }: Props) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'preview' | 'soon' | 'upsell' | 'error'>('idle')

  async function run() {
    if (!input.trim()) return
    setState('loading')
    setOutput('')
    try {
      const res = await fetch('/api/agents/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, input }),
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
        setState(d.needsAuth || d.preview ? 'preview' : 'idle')
        return
      }
      setState('soon')
    } catch {
      setState('error')
    }
  }

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5">
      <label className="block">
        <span className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400">
          {inputLabel}
        </span>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={4}
          placeholder={inputPlaceholder}
          className="mt-2 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-brand-600"
        />
      </label>
      <div className="mt-3 flex items-center gap-3">
        <button
          onClick={run}
          disabled={state === 'loading' || !input.trim()}
          className="rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 text-sm font-medium disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
          {state === 'loading' ? 'Running…' : 'Run agent'}
        </button>
        <span className="text-xs text-slate-500 dark:text-slate-400">Live runs use tokens · free preview for everyone</span>
      </div>

      {output && (
        <div className="mt-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">{output}</p>
          <AiDisclaimer className="mt-3" />
        </div>
      )}
      {state === 'preview' && (
        <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
          This is a preview. <a href="/sign-in" className="underline">Sign in</a> and add tokens to run it live on your real numbers.
        </p>
      )}
      {state === 'upsell' && (
        <p className="mt-3 text-sm text-amber-600 dark:text-amber-400">
          You’re out of AI tokens. <a href="/plans" className="underline">Upgrade or top up</a> to run this agent live.
        </p>
      )}
      {state === 'soon' && (
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Live agents are being connected and will be available here shortly.</p>
      )}
      {state === 'error' && <p className="mt-3 text-sm text-red-600">Couldn’t reach the agent. Try again in a moment.</p>}
    </div>
  )
}
