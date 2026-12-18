'use client'

import { useState } from 'react'
import Link from 'next/link'
import { cbHaptic } from '@crimson-bench/core'

/**
 * "Ask Crimson" — the Command Dashboard's inline operator. Runs one metered concierge step
 * (the shared fractional-operator model) and shows the answer in place. Every answer is saved to
 * the user's Workspace server-side, so the hub is a stateful console. No pricing is rendered, so
 * it is safe under the iOS free-companion build; the token-economics gate lives server-side.
 */
type State = 'idle' | 'asking' | 'done' | 'error'

const EXAMPLES = [
  'Draft a 90-day plan for a new Head of Sales.',
  'What should my SaaS gross margin be, and how do I get there?',
  'Write a tight investor update for a flat month.',
]

export default function QuickAsk() {
  const [input, setInput] = useState('')
  const [state, setState] = useState<State>('idle')
  const [answer, setAnswer] = useState('')
  const [note, setNote] = useState('')

  async function ask(q?: string) {
    const prompt = (q ?? input).trim()
    if (!prompt || state === 'asking') return
    cbHaptic('light') // native tap feedback on the Capacitor shell; no-op on web
    if (q) setInput(q)
    setState('asking')
    setAnswer('')
    setNote('')
    try {
      const res = await fetch('/api/concierge/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appId: 'cb', capabilityKey: 'agent', input: prompt }),
      })
      if (res.status === 401) {
        setNote('Sign in to ask Crimson.')
        setState('error')
        return
      }
      if (res.status === 402) {
        setNote('You’re out of tokens. Top up from your account to keep using AI features.')
        setState('error')
        return
      }
      const data = (await res.json().catch(() => ({}))) as {
        executed?: boolean
        text?: string
        unconfigured?: boolean
        paused?: boolean
      }
      if (data.unconfigured) {
        setNote('AI isn’t switched on in this environment yet.')
        setState('error')
        return
      }
      if (data.paused) {
        setNote('AI features are paused right now. Please try again shortly.')
        setState('error')
        return
      }
      if (data.executed && data.text) {
        setAnswer(data.text)
        setState('done')
        return
      }
      setNote('Something went wrong. Please try again.')
      setState('error')
    } catch {
      setNote('Something went wrong. Please try again.')
      setState('error')
    }
  }

  return (
    <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="font-serif text-xl text-slate-900 dark:text-white">Ask Crimson</h2>
        <span className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24]">Concierge</span>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
        Put a real operating question to your fractional bench. Answers are saved to your{' '}
        <Link href="/workspace" className="text-[#B01C24] underline">Workspace</Link>.
      </p>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={3}
        disabled={state === 'asking'}
        placeholder="e.g. How should I price a new usage-based tier?"
        className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-[#B01C24] focus:outline-none disabled:opacity-60 resize-y"
      />

      <div className="mt-2 flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => ask(ex)}
            disabled={state === 'asking'}
            className="text-xs border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-slate-600 dark:text-slate-300 hover:border-[#B01C24] hover:text-[#B01C24] disabled:opacity-50"
          >
            {ex}
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => ask()}
          disabled={state === 'asking' || !input.trim()}
          className="btn-crimson inline-flex px-5 py-2.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {state === 'asking' ? 'Thinking…' : 'Ask Crimson'}
        </button>
      </div>

      {state === 'error' && note && (
        <p className="mt-3 text-sm text-[#B01C24]" role="alert">
          {note}
        </p>
      )}

      {state === 'done' && answer && (
        <div className="mt-4 border-t border-slate-200 dark:border-slate-800 pt-4">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200">{answer}</p>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Saved to your{' '}
            <Link href="/workspace" className="text-[#B01C24] underline">Workspace</Link>.
          </p>
        </div>
      )}
    </div>
  )
}
