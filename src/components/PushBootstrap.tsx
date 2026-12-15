'use client'

import { useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { PushRegistrar } from '@crimson-bench/core/mobile-push'

/**
 * Headless push + deep-link registration (Column 3) from `@crimson-bench/core/mobile-push`.
 *
 * On the Capacitor shell it: requests notification permission + registers with APNs/FCM on mount,
 * POSTs the device token to the shared wallet (`POST {wallet}/api/push/register`, Clerk JWT only —
 * no service token in the binary), routes a notification tap into the Next router per the shared
 * convention (receipt / purchase / credit / topup → /wallet, reengagement / home → /), and routes
 * Universal Links + the cold-start launch URL (`deepLinks`). Renders nothing.
 *
 * Inert on web and on Android without the plugin (`supported:false` → no-op). Mounted only when
 * Clerk is configured, since it needs the session JWT via getToken.
 */
export default function PushBootstrap() {
  const { getToken } = useAuth()
  const router = useRouter()
  return <PushRegistrar appId="cb" getToken={getToken} router={router} deepLinks />
}
