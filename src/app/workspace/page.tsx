import type { Metadata } from 'next'
import Link from 'next/link'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import Breadcrumb from '@/components/Breadcrumb'
import WorkspaceList from '@/components/WorkspaceList'
import { CLERK_ENABLED } from '@/lib/app'
import { listGenerations } from '@/lib/generations'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Your Workspace — Crimson Bench',
  description: 'Everything you’ve generated with Crimson Bench, saved and ready to pick back up.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/workspace' },
}

function Prompt({ signIn }: { signIn?: boolean }) {
  return (
    <div className="max-w-xl mx-auto px-6 py-24 text-center">
      <p className="font-mono text-xs tracking-widest uppercase text-[#B01C24] mb-3">Your Workspace</p>
      <h1 className="font-serif text-2xl text-slate-900 dark:text-white mb-3">Sign in to see your saved work</h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {signIn
          ? 'Every answer you generate is saved here so you can revisit, copy, and keep building.'
          : 'Your Workspace unlocks once the shared Clerk org is live.'}
      </p>
      {signIn && (
        <Link href="/sign-in" className="btn-crimson inline-flex mt-6 px-5 py-2.5 text-sm">
          Sign in
        </Link>
      )}
    </div>
  )
}

export default async function WorkspacePage() {
  if (!CLERK_ENABLED) return <Prompt />
  const userId = await getAuthedUserId().catch(() => null)
  if (!userId) return <Prompt signIn />

  const { configured, items } = await listGenerations(userId)

  return (
    <>
      <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Your Workspace', href: '/workspace' }]} />

      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-12 px-6">
        <div className="max-w-5xl mx-auto flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="section-eyebrow mb-3">Your Workspace</p>
            <h1 className="font-serif text-3xl md:text-4xl text-slate-900 dark:text-white">Everything you’ve built</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-xl">
              Your saved AI answers — plans, analyses, drafts — kept in one place. Open one to read it, copy it, or
              clear it out.
            </p>
          </div>
          <Link href="/dashboard" className="btn-crimson inline-flex px-5 py-2.5 text-sm">
            Back to dashboard
          </Link>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-10">
        <WorkspaceList initialItems={items} configured={configured} />
      </section>
    </>
  )
}
