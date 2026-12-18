'use client'

import { cbHaptic } from '@crimson-bench/core'
import { SUITE_APPS } from '@/lib/suite-apps'
import { APP_ID, crossAppUrl } from '@/lib/app'

/**
 * The Command Center app launcher — the one grid that proves the suite is one product.
 * Renders all eight apps; each tile deep-launches the sibling with the shared Clerk session
 * carried through (the apps share the Crimson Bench SSO org), plus the standard UTM funnel.
 *
 * `ownedIds` are the apps the member's plan unlocks (from unlockedAppIdsForPlan). Owned apps get
 * an "In your plan" badge; the rest stay fully launchable — every app is a live public product.
 *
 * A light native haptic fires on tap via `cbHaptic` (@crimson-bench/core → mobile-ui): real on the
 * Capacitor shell, a no-op on web.
 */
export default function AppLauncher({ ownedIds = [] }: { ownedIds?: string[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {SUITE_APPS.map((a) => {
        const self = a.id === APP_ID
        const owned = self || ownedIds.includes(a.id)
        const href = self ? '/' : crossAppUrl(a.url, { campaign: 'command-launcher' })
        return (
          <a
            key={a.id}
            href={href}
            onClick={() => cbHaptic('light')}
            className="group flex flex-col border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 hover:border-[#B01C24] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B01C24]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-widest uppercase text-slate-400">
                {a.category}
              </span>
              {self ? (
                <span className="font-mono text-[9px] tracking-widest uppercase text-[#B01C24]">
                  You&apos;re here
                </span>
              ) : owned ? (
                <span className="font-mono text-[9px] tracking-widest uppercase text-[#B01C24]">
                  In your plan
                </span>
              ) : null}
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[#B01C24]">
              {a.name}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex-1">{a.blurb}</p>
            <p className="mt-3 font-mono text-[11px] tracking-wide uppercase text-[#B01C24]">
              {self ? 'Open →' : 'Launch →'}
            </p>
          </a>
        )
      })}
    </div>
  )
}
