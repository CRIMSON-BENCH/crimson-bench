'use client'

import { useEffect, useState } from 'react'
import BuyButton from '@/components/BuyButton'
import { TOKEN_PACKS, tokenPackCatalogId, dollarsPerMillion } from '@/lib/tokens'

type BalanceState =
  | { status: 'loading' }
  | { status: 'anon' }
  | { status: 'ok'; balance: number; configured: boolean }

interface UsageSummary {
  configured: boolean
  last7dTokens: number
  last30dTokens: number
  byApp: { appId: string; tokens: number }[]
  byFeature: { feature: string; tokens: number }[]
  daily: { date: string; tokens: number }[]
  recent: { feature: string; appId: string; tokens: number; model: string | null; at: string }[]
}

type UsageState =
  | { status: 'loading' }
  | { status: 'anon' }
  | { status: 'ok'; data: UsageSummary }

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}k`
  return `${n}`
}

function appLabel(id: string): string {
  return id.toUpperCase()
}

export default function WalletDashboard() {
  const [bal, setBal] = useState<BalanceState>({ status: 'loading' })
  const [use, setUse] = useState<UsageState>({ status: 'loading' })

  useEffect(() => {
    let live = true
    fetch('/api/wallet/balance')
      .then(async (r) => (r.status === 401 ? { anon: true } : r.json()))
      .then((d) => {
        if (!live) return
        if (d?.anon) setBal({ status: 'anon' })
        else setBal({ status: 'ok', balance: d.balance ?? 0, configured: !!d.configured })
      })
      .catch(() => live && setBal({ status: 'ok', balance: 0, configured: false }))

    fetch('/api/wallet/usage')
      .then(async (r) => (r.status === 401 ? { anon: true } : r.json()))
      .then((d) => {
        if (!live) return
        if (d?.anon) setUse({ status: 'anon' })
        else setUse({ status: 'ok', data: d as UsageSummary })
      })
      .catch(() => live && setUse({ status: 'ok', data: { configured: false, last7dTokens: 0, last30dTokens: 0, byApp: [], byFeature: [], daily: [], recent: [] } }))

    return () => {
      live = false
    }
  }, [])

  const days = use.status === 'ok' ? use.data.daily.slice(-14) : []
  const peak = Math.max(1, ...days.map((d) => d.tokens))

  return (
    <div className="space-y-10" data-commerce>
      {/* Balance */}
      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6">
        <p className="font-mono text-xs tracking-widest uppercase text-[#B01C24] mb-2">Your shared wallet</p>
        {bal.status === 'loading' && <p className="text-slate-500 dark:text-slate-400">Loading balance…</p>}
        {bal.status === 'anon' && (
          <p className="text-slate-600 dark:text-slate-300">
            <a href="/sign-in" className="text-[#B01C24] underline">Sign in</a> to see your balance. Tokens you buy here spend across every app in the ecosystem.
          </p>
        )}
        {bal.status === 'ok' && (
          <>
            <p className="font-serif text-4xl text-slate-900 dark:text-white">
              {bal.balance.toLocaleString()} <span className="text-lg text-slate-500">tokens</span>
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {bal.configured
                ? 'Spendable on metered AI in any of the eight apps.'
                : 'Wallet service connecting — your balance appears here once it is live.'}
            </p>
          </>
        )}
      </div>

      {/* Usage / burn — only meaningful for a signed-in user */}
      {use.status !== 'anon' && (
        <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6">
          <div className="flex items-baseline justify-between gap-4 flex-wrap mb-5">
            <p className="font-mono text-xs tracking-widest uppercase text-[#B01C24]">Usage · last 30 days</p>
            {use.status === 'ok' && use.data.configured && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                <span className="text-slate-900 dark:text-white font-medium">{fmt(use.data.last7dTokens)}</span> this week ·{' '}
                <span className="text-slate-900 dark:text-white font-medium">{fmt(use.data.last30dTokens)}</span> this month
              </p>
            )}
          </div>

          {use.status === 'loading' && <p className="text-slate-500 dark:text-slate-400">Loading usage…</p>}

          {use.status === 'ok' && !use.data.configured && (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Your burn chart lights up here once the wallet service is live. Every metered run across the apps lands in one place.
            </p>
          )}

          {use.status === 'ok' && use.data.configured && use.data.last30dTokens === 0 && (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No metered usage yet. Runs you make across the Concierge, the agents, and every sibling app show up here.
            </p>
          )}

          {use.status === 'ok' && use.data.configured && use.data.last30dTokens > 0 && (
            <div className="space-y-6">
              {/* Daily burn (last 14 days) */}
              <div>
                <div className="flex items-end gap-1 h-24" aria-hidden="true">
                  {days.map((d) => (
                    <div key={d.date} className="flex-1 flex flex-col justify-end" title={`${d.date}: ${d.tokens.toLocaleString()} tokens`}>
                      <div
                        className="w-full bg-[#B01C24]/80 dark:bg-[#B01C24] rounded-sm"
                        style={{ height: `${Math.max(d.tokens > 0 ? 4 : 0, Math.round((d.tokens / peak) * 100))}%` }}
                      />
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2">Daily token burn, last 14 days.</p>
              </div>

              {/* By feature + by app */}
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">Top features</p>
                  <ul className="space-y-1.5">
                    {use.data.byFeature.map((f) => (
                      <li key={f.feature} className="flex justify-between text-sm">
                        <span className="text-slate-600 dark:text-slate-400 truncate pr-2">{f.feature}</span>
                        <span className="text-slate-900 dark:text-white tabular-nums">{fmt(f.tokens)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">By app</p>
                  <div className="flex flex-wrap gap-2">
                    {use.data.byApp.map((a) => (
                      <span key={a.appId} className="inline-flex items-center gap-1.5 rounded border border-slate-200 dark:border-slate-800 px-2 py-1 text-xs">
                        <span className="font-mono text-[#B01C24]">{appLabel(a.appId)}</span>
                        <span className="text-slate-500 dark:text-slate-400 tabular-nums">{fmt(a.tokens)}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent runs */}
              {use.data.recent.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">Recent runs</p>
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {use.data.recent.map((r, i) => (
                      <li key={i} className="flex items-center justify-between gap-3 py-1.5 text-sm">
                        <span className="text-slate-600 dark:text-slate-400 truncate">
                          <span className="font-mono text-[11px] text-[#B01C24] mr-2">{appLabel(r.appId)}</span>
                          {r.feature}
                        </span>
                        <span className="text-slate-900 dark:text-white tabular-nums whitespace-nowrap">{fmt(r.tokens)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Packs */}
      <div>
        <p className="font-mono text-xs tracking-widest uppercase text-[#B01C24] mb-4">Top up</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TOKEN_PACKS.map((p) => (
            <div
              key={p.id}
              className={`relative border bg-white dark:bg-slate-950 p-5 flex flex-col ${
                p.bestValue ? 'border-[#B01C24]' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              {p.bestValue && (
                <span className="absolute -top-2.5 left-5 bg-[#B01C24] text-white text-[10px] font-mono tracking-widest uppercase px-2 py-0.5">
                  Best value
                </span>
              )}
              <h3 className="font-serif text-xl text-slate-900 dark:text-white">{p.name}</h3>
              <p className="font-serif text-3xl text-slate-900 dark:text-white mt-2">${p.priceUsd}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {p.tokens.toLocaleString()} tokens · ${dollarsPerMillion(p)}/M
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 flex-1">{p.blurb}</p>
              <BuyButton
                type="tokens"
                itemId={tokenPackCatalogId(p.id)}
                name={`Crimson Bench Tokens — ${p.name}`}
                amount={p.priceUsd * 100}
                className="btn-crimson mt-4 w-full py-2.5 text-sm text-center"
              >
                Buy {p.name}
              </BuyButton>
            </div>
          ))}
        </div>
      </div>

      <p className="text-[11px] text-slate-400 dark:text-slate-500">
        One balance, every app. Tokens never expire. Free tools never spend tokens — only the metered AI features do,
        and they always show the cost before you run.
      </p>
    </div>
  )
}
