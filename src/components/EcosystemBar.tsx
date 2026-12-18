'use client'

import { SignInButton, UserButton, useAuth } from '@clerk/nextjs'
import { APP_ID, CLERK_ENABLED, PORTFOLIO_APPS, crossAppUrl } from '@/lib/app'
import ThemeToggle from '@/components/ThemeToggle'

/** Clerk Core 3 removed the <SignedIn>/<SignedOut> control components, so the auth UI
 *  is driven off the useAuth() hook instead. On a statically prerendered page the hook
 *  reports isLoaded=false, so nothing renders at build time and Clerk hydrates it on the
 *  client — the 16K SEO pages stay static. Only mounted when CLERK_ENABLED, so useAuth()
 *  is never called outside a <ClerkProvider>. */
function ClerkAuthControls() {
  const { isLoaded, isSignedIn } = useAuth()
  if (!isLoaded) return null
  return isSignedIn ? (
    <div className="flex items-center gap-3">
      {/* Signed-in command surfaces. The Dashboard is the hub; Account holds the Delete Account
          flow (Apple Guideline 5.1.1(v)). Both render in the iOS WebView — neither is a commerce
          surface, so the free-companion gate never hides or redirects them. */}
      <a
        href="/dashboard"
        className="hidden sm:inline font-mono tracking-wider uppercase text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      >
        Dashboard
      </a>
      <a
        href="/account"
        className="font-mono tracking-wider uppercase text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      >
        Account
      </a>
      <UserButton />
    </div>
  ) : (
    <SignInButton mode="modal">
      <button className="font-mono tracking-wider uppercase text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
        Sign In
      </button>
    </SignInButton>
  )
}

/** The cross-app hub strip (§3.10) + theme + auth. The Crimson Bench is the portfolio
 *  hub, so this ships here first; sibling apps link back through the same UTM funnels. */
export default function EcosystemBar() {
  const others = PORTFOLIO_APPS.filter((a) => a.id !== APP_ID)
  return (
    <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4 text-xs">
        <details className="relative">
          <summary className="list-none cursor-pointer inline-flex items-center gap-1.5 font-mono tracking-wider uppercase text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-600" aria-hidden="true" />
            Crimson Bench Ecosystem
          </summary>
          <div className="absolute left-0 mt-2 z-50 w-72 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 shadow-lg">
            {others.map((a) => (
              <a
                key={a.id}
                href={crossAppUrl(a.url, { campaign: 'ecosystem-bar' })}
                className="block rounded px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">{a.name}</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">{a.blurb}</span>
              </a>
            ))}
          </div>
        </details>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {CLERK_ENABLED ? (
            <ClerkAuthControls />
          ) : (
            <a
              href="/sign-in"
              className="font-mono tracking-wider uppercase text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
            >
              Sign In
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
