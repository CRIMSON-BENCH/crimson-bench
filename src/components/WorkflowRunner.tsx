'use client'

import { useState } from 'react'
import AiDisclaimer from '@/components/AiDisclaimer'

interface Step {
  appId: string
  appName: string
  label: string
  description: string
  live: boolean
  deepLink: string
}
interface RunResult {
  summary?: string
  steps?: Step[]
  needsAuth?: boolean
  unconfigured?: boolean
  paused?: boolean
  executedApps?: string[]
  error?: string
  upsellUrl?: string | null
}

export default function WorkflowRunner({
  slug,
  initialSteps,
}: {
  slug: string
  initialSteps: Step[]
}) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [res, setRes] = useState<RunResult | null>(null)

  async function run() {
    if (loading) return
    setLoading(true)
    setRes(null)
    try {
      const r = await fetch('/api/workflows/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, input }),
      })
      const data = (await r.json().catch(() => null)) as RunResult | null
      if (r.status === 402) setRes({ error: 'insufficient_tokens', upsellUrl: data?.upsellUrl ?? '/wallet' })
      else setRes(data)
    } catch {
      setRes({ error: 'workflow_error' })
    } finally {
      setLoading(false)
    }
  }

  const steps = res?.steps ?? initialSteps
  const executed = new Set(res?.executedApps ?? [])

  return (
    <div className="space-y-6">
      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5">
        <label className="block font-mono text-xs tracking-widest uppercase text-[#B01C24] mb-2">Your context (optional)</label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={2}
          placeholder="A sentence or two about your situation, so the run plan is tailored to you."
          className="w-full border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#B01C24]"
        />
        <div className="mt-3 flex items-center gap-3">
          <button onClick={run} disabled={loading} className="btn-crimson py-2.5 px-6 text-sm disabled:opacity-50">
            {loading ? 'Running…' : 'Run this workflow →'}
          </button>
          <span className="text-xs text-slate-400 dark:text-slate-500">Metered when run live · free preview otherwise</span>
        </div>
      </div>

      {res?.error === 'insufficient_tokens' && (
        <p className="text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 p-4">
          You&apos;re out of tokens. <a href={res.upsellUrl || '/wallet'} className="text-[#B01C24] underline">Top up your wallet</a> to run live.
        </p>
      )}
      {res?.paused && <p className="text-slate-600 dark:text-slate-300">Live AI is paused right now. Try again shortly.</p>}
      {res?.summary && (
        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5">
          <p className="text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">{res.summary}</p>
          <AiDisclaimer className="pt-3" />
        </div>
      )}

      <ol className="space-y-3">
        {steps.map((s, i) => (
          <li key={i} className="flex items-start gap-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4">
            <span className="font-mono text-sm text-[#B01C24] mt-0.5">{i + 1}</span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {s.appName}
                {executed.has(s.appId) && <span className="ml-2 text-[10px] font-mono uppercase text-green-600">ran</span>}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">{s.description}</p>
              <a href={s.deepLink} className="text-xs text-[#B01C24] underline mt-1 inline-block">
                {s.live ? 'Open in app →' : 'Go to app →'}
              </a>
            </div>
          </li>
        ))}
      </ol>

      {(res?.needsAuth || res?.unconfigured) && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          <a href="/sign-in" className="text-[#B01C24] underline">Sign in</a> and add tokens to run the full workflow live across apps.
        </p>
      )}
    </div>
  )
}
