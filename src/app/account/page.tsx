import type { Metadata } from 'next'
import Link from 'next/link'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import Breadcrumb from '@/components/Breadcrumb'
import RecommendedNext from '@/components/RecommendedNext'
import DeleteAccount from '@/components/DeleteAccount'
import { CLERK_ENABLED, crossAppUrl, APP_ID } from '@/lib/app'
import { getUserPlan } from '@/lib/entitlement-server'
import { unlockedAppIdsForPlan, tokensForPlan, getSuiteBundle } from '@/lib/suite-bundles'
import { appById, tokenLabel } from '@/lib/suite'
import { TIERS } from '@/lib/catalog'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Your Portfolio — Crimson Bench',
  description: 'Your plan, the apps it unlocks, your shared token wallet, and what to add next.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/account' },
}

function Prompt({ signIn }: { signIn?: boolean }) {
  return (
    <div className="max-w-xl mx-auto px-6 py-24 text-center">
      <p className="font-mono text-xs tracking-widest uppercase text-[#B01C24] mb-3">Your Portfolio</p>
      <h1 className="font-serif text-2xl text-slate-900 dark:text-white mb-3">Sign in to see your bench</h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {signIn
          ? 'Sign in to view your plan, the apps it unlocks, and your shared token wallet.'
          : 'Accounts unlock once the shared Clerk org (CB_SSO_ORG_ID) is live.'}
      </p>
      {signIn && (
        <Link href="/sign-in" className="btn-crimson inline-flex mt-6 px-5 py-2.5 text-sm">
          Sign in
        </Link>
      )}
    </div>
  )
}

function planDisplayName(plan: string): string {
  const tier = TIERS.find((t) => t.id === plan)
  if (tier) return tier.name
  const stack = getSuiteBundle(plan)
  if (stack) return stack.name
  return plan === 'free' ? 'Free' : plan
}

export default async function AccountPage() {
  if (!CLERK_ENABLED) return <Prompt />
  const userId = await getAuthedUserId().catch(() => null)
  if (!userId) return <Prompt signIn />

  const { plan } = await getUserPlan(userId)
  const ownedIds = unlockedAppIdsForPlan(plan)
  const ownedApps = ownedIds.map((id) => appById(id)).filter(Boolean)
  const grant = tokensForPlan(plan)

  return (
    <>
      <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Your Portfolio', href: '/account' }]} />

      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-12 px-6">
        <div className="max-w-6xl mx-auto flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="section-eyebrow mb-3">Your Portfolio</p>
            <h1 className="font-serif text-3xl md:text-4xl text-slate-900 dark:text-white">The whole bench, in one place</h1>
          </div>
          <span className="inline-flex items-center gap-2 border border-[#B01C24]/40 bg-[#B01C24]/5 dark:bg-[#B01C24]/10 px-3 py-1.5 text-sm">
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24]">Plan</span>
            <span className="text-slate-900 dark:text-white font-medium">{planDisplayName(plan)}</span>
          </span>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-12 grid gap-10 lg:grid-cols-3">
        {/* Unlocked apps */}
        <div className="lg:col-span-2">
          <h2 className="font-serif text-2xl text-slate-900 dark:text-white mb-4">Apps you&apos;ve unlocked</h2>
          {ownedApps.length === 0 ? (
            <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6">
              <p className="text-slate-600 dark:text-slate-300">
                No apps unlocked yet. <Link href="/all-access" className="text-[#B01C24] underline">Go all-access</Link> or{' '}
                <Link href="/stacks" className="text-[#B01C24] underline">pick a stack</Link> to unlock the portfolio.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {ownedApps.map((a) => (
                <a
                  key={a!.id}
                  href={a!.id === APP_ID ? '/' : crossAppUrl(a!.url, { campaign: 'account' })}
                  className="block border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 hover:border-[#B01C24]"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{a!.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{a!.blurb}</p>
                  <p className="text-xs text-[#B01C24] mt-2">Open →</p>
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Wallet */}
        <div>
          <h2 className="font-serif text-2xl text-slate-900 dark:text-white mb-4">Token wallet</h2>
          <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">Monthly grant on your plan</p>
            <p className="font-serif text-3xl text-slate-900 dark:text-white mt-1">{tokenLabel(grant)}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Spendable on metered AI across every app. Top up any time.
            </p>
            <Link href="/wallet" className="btn-crimson inline-flex mt-4 px-4 py-2 text-sm">
              Open wallet →
            </Link>
          </div>
        </div>
      </section>

      <RecommendedNext
        ownedIds={ownedIds}
        heading="What to add next"
        intro="Picked for what you already run — the apps that pair with it, the stack you're partway into, and the all-access upgrade when it beats buying apart."
      />

      <section id="delete-account" className="max-w-6xl mx-auto px-6 pb-16 pt-4">
        <h2 className="font-serif text-2xl text-slate-900 dark:text-white mb-4">Account &amp; data</h2>
        <DeleteAccount />
      </section>
    </>
  )
}
