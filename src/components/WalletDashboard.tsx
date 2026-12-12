'use client'

import { useEffect, useState } from 'react'
import BuyButton from '@/components/BuyButton'
import { TOKEN_PACKS, tokenPackCatalogId, dollarsPerMillion } from '@/lib/tokens'

type BalanceState =
  | { status: 'loading' }
  | { status: 'anon' }
  | { status: 'ok'; balance: number; configured: boolean }

export default function WalletDashboard() {
  const [state, setState] = useState<BalanceState>({ status: 'loading' })

  useEffect(() => {
    let live = true
    fetch('/api/wallet/balance')
      .then(async (r) => {
        if (r.status === 401) return { anon: true }
        return r.json()
      })
      .then((d) => {
        if (!live) return
        if (d?.anon) setState({ status: 'anon' })
        else setState({ status: 'ok', balance: d.balance ?? 0, configured: !!d.configured })
      })
      .catch(() => live && setState({ status: 'ok', balance: 0, configured: false }))
    return () => {
      live = false
    }
  }, [])

  return (
    <div className="space-y-10">
      {/* Balance */}
      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6">
        <p className="font-mono text-xs tracking-widest uppercase text-[#B01C24] mb-2">Your shared wallet</p>
        {state.status === 'loading' && <p className="text-slate-500 dark:text-slate-400">Loading balance…</p>}
        {state.status === 'anon' && (
          <p className="text-slate-600 dark:text-slate-300">
            <a href="/sign-in" className="text-[#B01C24] underline">Sign in</a> to see your balance. Tokens you buy here spend across every app in the ecosystem.
          </p>
        )}
        {state.status === 'ok' && (
          <>
            <p className="font-serif text-4xl text-slate-900 dark:text-white">
              {state.balance.toLocaleString()} <span className="text-lg text-slate-500">tokens</span>
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {state.configured
                ? 'Spendable on metered AI in any of the seven apps.'
                : 'Wallet service connecting — your balance appears here once it is live.'}
            </p>
          </>
        )}
      </div>

      {/* Packs */}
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
      <p className="text-[11px] text-slate-400 dark:text-slate-500">
        One balance, every app. Tokens never expire. Free tools never spend tokens — only the metered AI features do,
        and they always show the cost before you run.
      </p>
    </div>
  )
}
