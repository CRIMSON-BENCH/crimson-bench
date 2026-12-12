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

  // Fail-closed: the Command Center stays locked until the owner allowlist is set.
  // Never default-open to any signed-in user — CB_OWNER_USER_IDS is required.
  if (OWNER_USER_IDS.length === 0) {
    return (
      <Locked reason="The Command Center is locked until the owner allowlist (CB_OWNER_USER_IDS) is set to the owner's Clerk user id(s)." />
    )
  }
  if (!OWNER_USER_IDS.includes(userId)) {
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
      {children}
    </div>
  )
}
