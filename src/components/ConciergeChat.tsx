'use client'

import { useState } from 'react'
import AiDisclaimer from '@/components/AiDisclaimer'

interface Step {
  appId: string
  capabilityKey: string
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
  tokensCharged?: number
  error?: string
  upsellUrl?: string | null
}
interface RunState {
  loading?: boolean
  text?: string
  done?: boolean
  deepLink?: string
  appName?: string
  error?: string
  upsellUrl?: string | null
  unconfigured?: boolean
  paused?: boolean
  tokens?: number
}

const SUGGESTIONS = [
  'I’m raising a pre-seed round — deck + cap-table model, where do I start?',
  'Draft a demand letter for an unpaid invoice.',
  'Form a company and generate my operating agreement.',
  'Model unit economics and a 12-month runway.',
  'Write a grant proposal for an SBIR solicitation.',
]

export default function ConciergeChat() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [res, setRes] = useState<Result | null>(null)
  const [runs, setRuns] = useState<Record<number, RunState>>({})

  async function run() {
    if (!input.trim() || loading) return
    setLoading(true)
    setRes(null)
    setRuns({})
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

  async function runStep(i: number, s: Step) {
    setRuns((prev) => ({ ...prev, [i]: { loading: true } }))
    try {
      const r = await fetch('/api/concierge/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appId: s.appId, capabilityKey: s.capabilityKey, input }),
      })
      const d = (await r.json().catch(() => null)) as
        | (RunState & { executed?: boolean; tokensCharged?: number })
        | null
      if (r.status === 402) {
        setRuns((prev) => ({ ...prev, [i]: { error: 'insufficient_tokens', upsellUrl: d?.upsellUrl ?? '/wallet' } }))
      } else if (d?.error) {
        setRuns((prev) => ({ ...prev, [i]: { error: d.error } }))
      } else if (d?.unconfigured) {
        setRuns((prev) => ({ ...prev, [i]: { unconfigured: true } }))
      } else if (d?.paused) {
        setRuns((prev) => ({ ...prev, [i]: { paused: true } }))
      } else {
        setRuns((prev) => ({
          ...prev,
          [i]: { done: true, text: d?.text, deepLink: d?.deepLink, appName: d?.appName, tokens: d?.tokensCharged },
        }))
      }
    } catch {
      setRuns((prev) => ({ ...prev, [i]: { error: 'run_error' } }))
    }
  }

  const liveStep = res?.needsAuth || res?.unconfigured ? false : true

  return (
    <div className="space-y-6">
      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5">
        <label className="block font-mono text-xs tracking-widest uppercase text-[#B01C24] mb-2">Ask the Concierge</label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={3}
          placeholder="e.g. I'm raising a pre-seed round and need a deck and a cap-table model — where do I start?"
          className="w-full border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#B01C24]"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setInput(s)}
              className="text-xs border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-full px-3 py-1 hover:border-[#B01C24] hover:text-[#B01C24]"
            >
              {s.length > 42 ? s.slice(0, 40) + '…' : s}
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button onClick={run} disabled={loading || !input.trim()} className="btn-crimson py-2.5 px-6 text-sm disabled:opacity-50">
            {loading ? 'Routing…' : 'Route my request →'}
          </button>
          <span className="text-xs text-slate-400 dark:text-slate-500">Spans all 7 apps · metered when you run a step live</span>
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
          {typeof res.tokensCharged === 'number' && res.tokensCharged > 0 && (
            <p className="text-[11px] text-slate-400 dark:text-slate-500">Routing cost: {res.tokensCharged.toLocaleString()} tokens.</p>
          )}

          {res.steps && res.steps.length > 0 && (
            <ol className="space-y-3">
              {res.steps.map((s, i) => {
                const rs = runs[i]
                return (
                  <li key={i} className="flex items-start gap-3 border-l-2 border-[#B01C24]/40 pl-3">
                    <span className="font-mono text-xs text-[#B01C24] mt-0.5">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {s.appName} <span className="font-normal text-slate-500">· {s.capability}</span>
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{s.why}</p>

                      <div className="mt-1.5 flex items-center gap-3">
                        {liveStep && s.live ? (
                          <button
                            onClick={() => runStep(i, s)}
                            disabled={rs?.loading}
                            className="text-xs font-medium text-[#B01C24] hover:underline disabled:opacity-50"
                          >
                            {rs?.loading ? 'Running…' : rs?.done ? 'Run again' : 'Run live →'}
                          </button>
                        ) : (
                          <a href={s.deepLink} className="text-xs text-[#B01C24] underline">
                            {s.live ? 'Open in app →' : 'Go to app →'}
                          </a>
                        )}
                        {typeof rs?.tokens === 'number' && rs.tokens > 0 && (
                          <span className="text-[11px] text-slate-400">{rs.tokens.toLocaleString()} tokens</span>
                        )}
                      </div>

                      {rs?.text && (
                        <div className="mt-2 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3 text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap">
                          {rs.text}
                        </div>
                      )}
                      {rs?.done && !rs.text && (
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                          Ran in {rs.appName || s.appName}.{' '}
                          {rs.deepLink && <a href={rs.deepLink} className="text-[#B01C24] underline">Open the result →</a>}
                        </p>
                      )}
                      {rs?.error === 'insufficient_tokens' && (
                        <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
                          Out of tokens. <a href={rs.upsellUrl || '/wallet'} className="text-[#B01C24] underline">Top up →</a>
                        </p>
                      )}
                      {rs?.unconfigured && <p className="mt-2 text-xs text-slate-500">Live run isn&apos;t available yet — use the app link.</p>}
                      {rs?.paused && <p className="mt-2 text-xs text-slate-500">Live AI is paused right now.</p>}
                      {rs?.error && rs.error !== 'insufficient_tokens' && (
                        <p className="mt-2 text-xs text-slate-500">That step didn&apos;t run — try the app link.</p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          )}

          {(res.needsAuth || res.unconfigured) && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This is a routing preview. <a href="/sign-in" className="text-[#B01C24] underline">Sign in</a> and add tokens to run the full orchestration live.
            </p>
          )}

          {res.summary && <AiDisclaimer className="pt-2" />}
        </div>
      )}
    </div>
  )
}
