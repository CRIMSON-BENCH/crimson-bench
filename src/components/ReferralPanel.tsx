'use client'

import { useEffect, useState } from 'react'

interface Reward {
  referrerPct: number
  referredPct: number
  durationMonths: number
}
type State =
  | { status: 'loading' }
  | { status: 'anon' }
  | { status: 'ok'; code: string; link: string; referred: number; reward: Reward }

export default function ReferralPanel() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let live = true
    fetch('/api/referral')
      .then(async (r) => (r.status === 401 ? { anon: true } : r.json()))
      .then((d) => {
        if (!live) return
        if (d?.anon) setState({ status: 'anon' })
        else setState({ status: 'ok', code: d.code, link: d.link, referred: d.referred ?? 0, reward: d.reward })
      })
      .catch(() => live && setState({ status: 'anon' }))
    return () => {
      live = false
    }
  }, [])

  async function copy(link: string) {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* no-op */
    }
  }

  if (state.status === 'loading') return <p className="text-slate-500 dark:text-slate-400">Loading your link…</p>
  if (state.status === 'anon')
    return (
      <p className="text-slate-600 dark:text-slate-300">
        <a href="/sign-in" className="text-[#B01C24] underline">Sign in</a> to get your portfolio-wide referral link.
      </p>
    )

  return (
    <div className="space-y-6">
      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6">
        <p className="font-mono text-xs tracking-widest uppercase text-[#B01C24] mb-2">Your referral link</p>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <code className="flex-1 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 break-all">
            {state.link}
          </code>
          <button onClick={() => copy(state.link)} className="btn-crimson py-2.5 px-5 text-sm whitespace-nowrap">
            {copied ? 'Copied ✓' : 'Copy link'}
          </button>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-3">
          Code <span className="font-mono text-[#B01C24]">{state.code}</span> · {state.referred} referral{state.referred === 1 ? '' : 's'} so far.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { n: `${state.reward.referrerPct}%`, l: 'You earn', d: `recurring commission on everything they spend, for ${state.reward.durationMonths} months — on any app in the portfolio.` },
          { n: `${state.reward.referredPct}%`, l: 'They save', d: 'off their first purchase when they come through your link.' },
          { n: '7', l: 'Apps covered', d: 'one link, credited whether they buy the mothership, a stack, tokens, or any sibling app.' },
        ].map((c) => (
          <div key={c.l} className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5">
            <p className="font-serif text-3xl text-slate-900 dark:text-white">{c.n}</p>
            <p className="font-mono text-xs tracking-widest uppercase text-[#B01C24] mt-1">{c.l}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{c.d}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
