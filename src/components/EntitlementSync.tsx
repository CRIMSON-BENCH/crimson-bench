'use client'

import { useEffect } from 'react'
import { useAuth } from '@clerk/nextjs'

/** Mirrors the signed-in user's Stripe entitlement into localStorage `cb_pro` so useIsPro()
 *  and the gated runners unlock instantly (Clerk-native replacement for the old Supabase
 *  sync). Fires on sign-in/out; clears Pro on sign-out. */
export default function EntitlementSync() {
  const { isSignedIn, userId } = useAuth()

  useEffect(() => {
    const broadcast = () => window.dispatchEvent(new Event('cb-entitlement'))
    if (!isSignedIn) {
      try {
        localStorage.removeItem('cb_pro')
      } catch {
        /* no storage */
      }
      broadcast()
      return
    }
    fetch('/api/entitlement')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { pro?: boolean } | null) => {
        try {
          if (d?.pro) localStorage.setItem('cb_pro', '1')
          else localStorage.removeItem('cb_pro')
        } catch {
          /* no storage */
        }
        broadcast()
      })
      .catch(() => {
        /* offline — keep prior state */
      })
  }, [isSignedIn, userId])

  return null
}
