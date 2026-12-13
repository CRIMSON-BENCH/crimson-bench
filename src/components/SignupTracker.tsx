'use client'

import { useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { track } from '@vercel/analytics'

/** Fires the Vercel Analytics `signup` conversion event once — the first time a freshly-created
 *  account loads the app (Clerk createdAt within 2 minutes). A localStorage flag makes it
 *  idempotent across reloads, and marking every first load as handled means a returning sign-in
 *  on an existing account is never retro-counted as a signup. Top of the funnel:
 *  signup → checkout_started → paid. */
export default function SignupTracker() {
  const { isLoaded, isSignedIn, user } = useUser()

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user) return
    try {
      if (localStorage.getItem('cb_signup_tracked')) return
      const created = user.createdAt ? user.createdAt.getTime() : 0
      const fresh = created > 0 && Date.now() - created < 120_000
      // Mark handled regardless, so an existing account's first load here never fires signup.
      localStorage.setItem('cb_signup_tracked', '1')
      if (fresh) track('signup')
    } catch {
      /* no storage → skip quietly */
    }
  }, [isLoaded, isSignedIn, user])

  return null
}
