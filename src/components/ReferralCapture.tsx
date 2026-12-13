'use client'

import { useEffect } from 'react'
import { isValidReferralCode, REFERRAL_COOKIE } from '@/lib/referral'

/** Captures an inbound ?ref=CB-XXXXXX into a first-party cookie so a later checkout (on any
 *  page, any app via the shared layer) attributes the purchase to the referrer (§3.10). */
export default function ReferralCapture() {
  useEffect(() => {
    try {
      const code = new URLSearchParams(window.location.search).get('ref')
      if (code && isValidReferralCode(code)) {
        const maxAge = 60 * 60 * 24 * 90 // 90 days
        document.cookie = `${REFERRAL_COOKIE}=${encodeURIComponent(code)}; path=/; max-age=${maxAge}; SameSite=Lax`
      }
    } catch {
      /* no-op */
    }
  }, [])
  return null
}
