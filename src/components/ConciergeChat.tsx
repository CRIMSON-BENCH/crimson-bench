'use client'

import { useState } from 'react'
import AiDisclaimer from '@/components/AiDisclaimer'

interface Step {
  appId: string
  appName: string
  capability: string
  why: string
  live: boolean
  deepLink: string
}
interface Result {
  summary?: string
  steps?: Step[]
  preview?: boolean
  needsAuth?: boolean
  unconfigured?: boolean
  paused?: boolean
  executed?: unknown
  error?: string
  upsellUrl?: string | null
}

export default function ConciergeChat() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [res, setRes] = useState<Result | null>(null)

  async function run() {
    if (!input.trim() || loading) return
    setLoading(true)
    setRes(null)
    try {
      const r = await fetch('/api/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
      })
      const data = (await r.json().catch(() => null)) as Result | null
      if (r.status === 402) setRes({ error: 'insufficient_tokens', upsellUrl: data?.upsellUrl ?? '/wallet' })
      else setRes(data)
    } catch {
      setRes({ error: 'concierge_error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5">
        <label className="block font-mono text-xs tracking-widest uppercase text-[#B01C24] mb-2">
          Ask the Concierge
        </label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={3}
          placeholder="e.g. I'm raising a pre-seed round and need a deck and a cap-table model — where do I start?"
          className="w-full border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#B01C24]"
        />
        <div className="mt-3 flex items-center gap-3">
          <button onClick={run} disabled={loading || !input.trim()} className="btn-crimson py-2.5 px-6 text-sm disabled:opacity-50">
            {loading ? 'Routing…' : 'Route my request →'}
          </button>
          <span className="text-xs text-slate-400 dark:text-slate-500">Spans all 7 apps · metered when you run live</span>
        </div>
      </div>

      {res && (
        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 space-y-4">
          {res.error === 'insufficient_tokens' && (
            <p className="text-slate-700 dark:text-slate-200">
              You&apos;re out of tokens. <a href={res.upsellUrl || '/wallet'} className="text-[#B01C24] underline">Top up your wallet</a> to run this live.
            </p>
          )}
          {res.error === 'concierge_error' && <p className="text-slate-600 dark:text-slate-300">Something went wrong — try again.</p>}
          {res.paused && <p className="text-slate-600 dark:text-slate-300">Live AI is paused right now. Try again shortly.</p>}

          {res.summary && <p className="text-slate-800 dark:text-slate-100 leading-relaxed">{res.summary}</p>}

          {res.steps && res.steps.length > 0 && (
            <ol className="space-y-3">
              {res.steps.map((s, i) => (
                <li key={i} className="flex items-start gap-3 border-l-2 border-[#B01C24]/40 pl-3">
                  <span className="font-mono text-xs text-[#B01C24] mt-0.5">{i + 1}</span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {s.appName} <span className="font-normal text-slate-500">· {s.capability}</span>
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{s.why}</p>
                    <a href={s.deepLink} className="text-xs text-[#B01C24] underline mt-1 inline-block">
                      {s.live ? 'Open in app →' : 'Go to app →'}
                    </a>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {(res.needsAuth || res.unconfigured) && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This is a routing preview.{' '}
              <a href="/sign-in" className="text-[#B01C24] underline">Sign in</a> and add tokens to run the full orchestration live.
            </p>
          )}

          {res.summary && <AiDisclaimer className="pt-2" />}
        </div>
      )}
    </div>
  )
}
