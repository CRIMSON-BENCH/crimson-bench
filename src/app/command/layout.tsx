import type { Metadata } from 'next'
import Link from 'next/link'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import { CLERK_ENABLED, OWNER_USER_IDS } from '@/lib/app'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Command Center',
  description: 'Owner command center for the Crimson Bench portfolio.',
  robots: { index: false, follow: false },
}

function Locked({ reason, signIn }: { reason: string; signIn?: boolean }) {
  return (
    <div className="max-w-xl mx-auto px-6 py-24 text-center">
      <p className="font-mono text-xs tracking-widest uppercase text-brand-600 mb-3">Command Center</p>
      <h1 className="font-serif text-2xl text-slate-900 dark:text-white mb-3">Restricted</h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">{reason}</p>
      {signIn && (
        <Link
          href="/sign-in"
          className="inline-flex mt-6 rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 text-sm font-medium"
        >
          Sign in
        </Link>
      )}
    </div>
  )
}

export default async function CommandLayout({ children }: { children: React.ReactNode }) {
  // Never expose the dashboard publicly: if Clerk is not configured, the protecting
  // middleware is a pass-through, so we gate here too.
  if (!CLERK_ENABLED) {
    return (
      <Locked reason="Clerk sign-in is not yet configured. The Command Center unlocks once the shared Clerk org (CB_SSO_ORG_ID) is live." />
    )
  }

  let userId: string | null = null
  try {
    userId = await getAuthedUserId()
  } catch {
    userId = null
  }
  if (!userId) {
    return <Locked reason="Sign in with the owner account to access the Command Center." signIn />
  }

  const allowed = OWNER_USER_IDS.length === 0 || OWNER_USER_IDS.includes(userId)
  if (!allowed) {
    return <Locked reason="This account is not authorized for the Command Center." />
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <header className="mb-8 flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="font-mono text-xs tracking-widest uppercase text-brand-600 mb-1">Command Center</p>
          <h1 className="font-serif text-3xl text-slate-900 dark:text-white">Crimson Bench — Portfolio</h1>
        </div>
      </header>
      {OWNER_USER_IDS.length === 0 && (
        <div className="mb-6 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
          Set <code className="font-mono">CB_OWNER_USER_IDS</code> (comma-separated Clerk user ids) to lock this to the owner. Any signed-in user can view it until you do.
        </div>
      )}
      {children}
    </div>
  )
}
