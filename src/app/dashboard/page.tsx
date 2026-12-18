import type { Metadata } from 'next'
import Link from 'next/link'
import { getAuthedUserId } from '@crimson-bench/core/auth'
import Breadcrumb from '@/components/Breadcrumb'
import QuickAsk from '@/components/QuickAsk'
import TokenBalance from '@/components/TokenBalance'
import AppLauncher from '@/components/AppLauncher'
import { CLERK_ENABLED, crossAppUrl, APP_ID } from '@/lib/app'
import { getUserPlan } from '@/lib/entitlement-server'
import { unlockedAppIdsForPlan, tokensForPlan, getSuiteBundle } from '@/lib/suite-bundles'
import { appById, tokenLabel } from '@/lib/suite'
import { listGenerations } from '@/lib/generations'
import { TIERS } from '@/lib/catalog'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Dashboard — Crimson Bench',
  description: 'Your command center: run the AI bench, pick up saved work, and open every app you own.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/dashboard' },
}

function planDisplayName(plan: string): string {
  const tier = TIERS.find((t) => t.id === plan)
  if (tier) return tier.name
  const stack = getSuiteBundle(plan)
  if (stack) return stack.name
  return plan === 'free' ? 'Free' : plan
}

// Non-commerce launch tiles — every one renders in the iOS free-companion build (none is a
// storefront/pricing route, so none is redirected or hidden).
const LAUNCH = [
  { href: '/concierge', title: 'Crimson Concierge', blurb: 'Run a multi-step operating plan across the suite.' },
  { href: '/company-in-a-box', title: 'Company-in-a-Box', blurb: 'Generate a tailored build from the catalog.' },
  { href: '/agents', title: 'AI Agents', blurb: 'Fractional operators you can run on demand.' },
  { href: '/start-a-company', title: 'Start a Company', blurb: 'Stand up the first version of a business.' },
  { href: '/tools', title: 'Free Tools', blurb: 'Instant calculators and models — no tokens.' },
  { href: '/workflows', title: 'Workflows', blurb: 'Chained, cross-app operating routines.' },
]

function Prompt({ signIn }: { signIn?: boolean }) {
  return (
    <div className="max-w-xl mx-auto px-6 py-24 text-center">
      <p className="font-mono text-xs tracking-widest uppercase text-[#B01C24] mb-3">Dashboard</p>
      <h1 className="font-serif text-2xl text-slate-900 dark:text-white mb-3">Sign in to open your command center</h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {signIn
          ? 'Your plan, your shared token wallet, your saved work, and one-tap access to every app you own.'
          : 'The dashboard unlocks once the shared Clerk org is live.'}
      </p>
      {signIn && (
        <Link href="/sign-in" className="btn-crimson inline-flex mt-6 px-5 py-2.5 text-sm">
          Sign in
        </Link>
      )}
    </div>
  )
}

function featureLabel(feature: string): string {
  const k = feature.split(':').pop() || feature
  const map: Record<string, string> = { agent: 'Concierge', company: 'Company-in-a-Box', instant: 'Instant Company' }
  return map[k] || k.replace(/[-_]/g, ' ')
}

export default async function DashboardPage() {
  if (!CLERK_ENABLED) return <Prompt />
  const userId = await getAuthedUserId().catch(() => null)
  if (!userId) return <Prompt signIn />

  const { plan } = await getUserPlan(userId)
  const ownedIds = unlockedAppIdsForPlan(plan)
  const ownedApps = ownedIds.map((id) => appById(id)).filter(Boolean)
  const grant = tokensForPlan(plan)
  const { items: recent } = await listGenerations(userId, 5)

  return (
    <>
      <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Dashboard', href: '/dashboard' }]} />

      {/* Header: plan + live balance + grant */}
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <p className="section-eyebrow mb-3">Command Center</p>
          <h1 className="font-serif text-3xl md:text-4xl text-slate-900 dark:text-white">Your bench, ready to run</h1>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 border border-[#B01C24]/40 bg-[#B01C24]/5 dark:bg-[#B01C24]/10 px-3 py-1.5 text-sm">
              <span className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24]">Plan</span>
              <span className="text-slate-900 dark:text-white font-medium">{planDisplayName(plan)}</span>
            </span>
            <TokenBalance />
            {grant ? (
              <span className="inline-flex items-center gap-2 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-sm">
                <span className="font-mono text-[10px] tracking-widest uppercase text-slate-500 dark:text-slate-400">
                  Monthly grant
                </span>
                <span className="text-slate-900 dark:text-white font-medium">{tokenLabel(grant)}</span>
              </span>
            ) : null}
          </div>
        </div>
      </section>

      {/* App launcher — the whole suite, one tap away (SSO carries through). */}
      <section className="max-w-6xl mx-auto px-6 pt-10">
        <div className="flex items-end justify-between gap-4 mb-4 flex-wrap">
          <div>
            <h2 className="font-serif text-2xl text-slate-900 dark:text-white">Open any app</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              All eight Crimson Bench apps, one sign-in, one shared wallet.
            </p>
          </div>
          <Link href="/suite" className="text-sm text-[#B01C24] underline whitespace-nowrap">
            About the suite →
          </Link>
        </div>
        <AppLauncher ownedIds={ownedIds} />
      </section>

      <section className="max-w-6xl mx-auto px-6 py-10 grid gap-10 lg:grid-cols-3">
        {/* Left: Ask Crimson + launch tiles */}
        <div className="lg:col-span-2 space-y-8">
          <QuickAsk />

          <div>
            <h2 className="font-serif text-2xl text-slate-900 dark:text-white mb-4">Jump in</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {LAUNCH.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="block border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 hover:border-[#B01C24]"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{l.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{l.blurb}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right: recent work + owned apps */}
        <div className="space-y-8">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-2xl text-slate-900 dark:text-white">Recent work</h2>
              <Link href="/workspace" className="text-sm text-[#B01C24] underline">
                All →
              </Link>
            </div>
            {recent.length === 0 ? (
              <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Ask Crimson a question and it’s saved here automatically.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {recent.map((r) => (
                  <li
                    key={r.id}
                    className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3"
                  >
                    <span className="font-mono text-[10px] tracking-widest uppercase text-[#B01C24]">
                      {featureLabel(r.feature)}
                    </span>
                    <Link href="/workspace" className="block text-sm text-slate-900 dark:text-white mt-1 line-clamp-2 hover:underline">
                      {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h2 className="font-serif text-2xl text-slate-900 dark:text-white mb-4">Apps you&apos;ve unlocked</h2>
            {ownedApps.length === 0 ? (
              <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Manage your plan and the apps it unlocks from your{' '}
                  <Link href="/account" className="text-[#B01C24] underline">account</Link>.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {ownedApps.map((a) => (
                  <a
                    key={a!.id}
                    href={a!.id === APP_ID ? '/' : crossAppUrl(a!.url, { campaign: 'dashboard' })}
                    className="block border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 hover:border-[#B01C24]"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{a!.name}</p>
                    <p className="text-xs text-[#B01C24] mt-0.5">Open →</p>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
