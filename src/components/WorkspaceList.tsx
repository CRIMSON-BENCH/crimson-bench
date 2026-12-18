'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { SavedGeneration } from '@/lib/generations'

/**
 * The Workspace list: the user's saved AI outputs, newest first. Each can be expanded, copied,
 * or deleted (DELETE /api/generations?id=). `configured:false` means the DB isn't wired yet, so
 * we show a calm "coming online" note instead of an empty error.
 */
function featureLabel(feature: string): string {
  const k = feature.split(':').pop() || feature
  const map: Record<string, string> = {
    agent: 'Concierge',
    company: 'Company-in-a-Box',
    instant: 'Instant Company',
  }
  return map[k] || k.replace(/[-_]/g, ' ')
}

function when(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function WorkspaceList({
  initialItems,
  configured,
}: {
  initialItems: SavedGeneration[]
  configured: boolean
}) {
  const [items, setItems] = useState<SavedGeneration[]>(initialItems)
  const [openId, setOpenId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  async function remove(id: string) {
    setBusyId(id)
    try {
      const res = await fetch(`/api/generations?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (res.ok) setItems((prev) => prev.filter((i) => i.id !== id))
    } catch {
      /* leave item in place on failure */
    } finally {
      setBusyId(null)
    }
  }

  async function copy(item: SavedGeneration) {
    try {
      await navigator.clipboard.writeText(item.output)
      setCopiedId(item.id)
      window.setTimeout(() => setCopiedId((c) => (c === item.id ? null : c)), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }

  if (!configured) {
    return (
      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6">
        <p className="text-slate-600 dark:text-slate-300">
          Your Workspace saves every answer you generate so you can come back to it. It switches on
          the moment the shared data store is connected — until then, keep working from the{' '}
          <Link href="/dashboard" className="text-[#B01C24] underline">dashboard</Link>.
        </p>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6">
        <p className="text-slate-600 dark:text-slate-300">
          Nothing saved yet. Ask Crimson a question on the{' '}
          <Link href="/dashboard" className="text-[#B01C24] underline">dashboard</Link> or open the{' '}
          <Link href="/concierge" className="text-[#B01C24] underline">concierge</Link> — every answer lands here.
        </p>
      </div>
    )
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => {
        const open = openId === item.id
        return (
          <li key={item.id} className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
            <div className="flex items-start justify-between gap-3 p-4">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : item.id)}
                className="text-left flex-1"
                aria-expanded={open}
              >
                <span className="inline-flex items-center gap-2 mb-1">
                  <span className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24]">
                    {featureLabel(item.feature)}
                  </span>
                  <span className="text-xs text-slate-400">{when(item.created_at)}</span>
                </span>
                <span className="block text-sm font-medium text-slate-900 dark:text-white line-clamp-2">
                  {item.title}
                </span>
              </button>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => copy(item)}
                  className="text-xs border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-slate-600 dark:text-slate-300 hover:border-[#B01C24] hover:text-[#B01C24]"
                >
                  {copiedId === item.id ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  disabled={busyId === item.id}
                  className="text-xs border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-slate-500 dark:text-slate-400 hover:border-[#B01C24] hover:text-[#B01C24] disabled:opacity-40"
                >
                  {busyId === item.id ? '…' : 'Delete'}
                </button>
              </div>
            </div>
            {open && (
              <div className="border-t border-slate-200 dark:border-slate-800 p-4">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {item.output}
                </p>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
