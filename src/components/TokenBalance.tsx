'use client'

import { useEffect, useState } from 'react'

/**
 * Live shared-wallet token balance for the Command Dashboard. Reads /api/wallet/balance (the
 * same endpoint the wallet storefront uses). Renders nothing until a configured balance comes
 * back, so it stays invisible when the wallet service isn't wired — no empty state, no pricing.
 */
export default function TokenBalance() {
  const [balance, setBalance] = useState<number | null>(null)

  useEffect(() => {
    let alive = true
    fetch('/api/wallet/balance')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { configured?: boolean; balance?: number } | null) => {
        if (alive && d?.configured && typeof d.balance === 'number') setBalance(d.balance)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  if (balance === null) return null
  return (
    <span className="inline-flex items-center gap-2 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-sm">
      <span className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24]">Balance</span>
      <span className="text-slate-900 dark:text-white font-medium">{balance.toLocaleString('en-US')} tokens</span>
    </span>
  )
}
