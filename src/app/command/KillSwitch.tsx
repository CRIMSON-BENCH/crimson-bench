'use client'

import { useState } from 'react'

interface AppRow {
  id: string
  name: string
}

export default function KillSwitch({
  apps,
  initial,
}: {
  apps: AppRow[]
  initial: Record<string, boolean>
}) {
  const [state, setState] = useState<Record<string, boolean>>(initial)
  const [busy, setBusy] = useState<string | null>(null)
  const [msg, setMsg] = useState<string>('')

  async function toggle(id: string) {
    const next = !state[id]
    setBusy(id)
    setState((s) => ({ ...s, [id]: next }))
    try {
      const r = await fetch('/api/command/kill-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appId: id, paused: next }),
      })
      const d = (await r.json().catch(() => null)) as { persisted?: boolean; error?: string } | null
      if (!r.ok) {
        setState((s) => ({ ...s, [id]: !next }))
        setMsg(d?.error || 'Failed to update.')
      } else {
        setMsg(d?.persisted ? '' : 'Saved for this session only — connect Supabase (app_flags) to persist.')
      }
    } catch {
      setState((s) => ({ ...s, [id]: !next }))
      setMsg('Network error — try again.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
      {apps.map((a) => {
        const paused = !!state[a.id]
        return (
          <div key={a.id} className="flex items-center justify-between gap-4 px-4 py-3">
            <div className="flex items-center gap-3">
              <span
                className={`h-2 w-2 rounded-full ${paused ? 'bg-red-500' : 'bg-emerald-500'}`}
                aria-hidden="true"
              />
              <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{a.name}</span>
              <span
                className={`text-[11px] font-mono uppercase tracking-wider ${
                  paused ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {paused ? 'Paid AI paused' : 'Live'}
              </span>
            </div>
            <button
              type="button"
              disabled={busy === a.id}
              onClick={() => toggle(a.id)}
              aria-pressed={paused}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
                paused
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
            >
              {paused ? 'Resume paid AI' : 'Pause paid AI'}
            </button>
          </div>
        )
      })}
      {msg && <p className="px-4 py-3 text-xs text-amber-600 dark:text-amber-400">{msg}</p>}
    </div>
  )
}
