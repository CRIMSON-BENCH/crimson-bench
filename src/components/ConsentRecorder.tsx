'use client'

import { useEffect } from 'react'
import { useAuth } from '@clerk/nextjs'
import { LEGAL_VERSION } from '@crimson-bench/core/legal'

/** Guarantees a versioned, timestamped consent record for every signed-in user — even
 *  those who signed up via OAuth (BUILD-SPEC §3.6). Posts once per user per legal version;
 *  the server (/api/legal/consent) ties it to the Clerk user id and stores it. */
export default function ConsentRecorder() {
  const { isSignedIn, userId } = useAuth()

  useEffect(() => {
    if (!isSignedIn || !userId) return
    const key = `cb_consent_${userId}`
    try {
      if (localStorage.getItem(key) === LEGAL_VERSION) return
    } catch {
      /* no storage — still try to record */
    }
    fetch('/api/legal/consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ version: LEGAL_VERSION }),
    })
      .then((r) => {
        if (r.ok) {
          try {
            localStorage.setItem(key, LEGAL_VERSION)
          } catch {
            /* ignore */
          }
        }
      })
      .catch(() => {
        /* best-effort; retried next load */
      })
  }, [isSignedIn, userId])

  return null
}
