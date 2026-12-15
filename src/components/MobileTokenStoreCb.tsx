'use client'

import { useAuth } from '@clerk/nextjs'
import { MobileTokenStore } from '@crimson-bench/core/mobile-iap'

/**
 * Crimson Bench's in-app (Capacitor iOS) store for the all-access membership and the
 * shared token wallet.
 *
 * Under the iOS shell this renders real StoreKit 2 buy buttons that credit the shared
 * token wallet (same `cb_wallet_ledger` as Stripe) through `@crimson-bench/core/mobile-iap`
 * → POST /api/iap/apple/credit. Off iOS (web + Android) it renders `fallback` — here `null`,
 * because those platforms already see the full Stripe flow (PlansClient / all-access tiers /
 * WalletDashboard) on the page, so there's nothing extra to show and they stay unchanged.
 *
 * Placed OUTSIDE the `data-commerce` gate so the iOS companion CSS (which hides the Stripe
 * controls) does not hide the IAP buttons. The companion middleware lets the IAP pages
 * (/all-access, /plans, /wallet) render on iOS; /pricing, /bundles and /stacks still redirect.
 *
 * Needs the native `CbStoreKit` plugin in the iOS project (see mobile/ios/) and the matching
 * App Store Connect products:
 *   com.crimsonbench.app.tokens.{small,medium,large}
 *   com.crimsonbench.app.sub.{starter,pro,business,scale}
 *
 * See side-session-notes iap-mobile-client-handover.md for the full contract.
 */
export default function MobileTokenStoreCb({
  show = 'both',
  className,
}: {
  show?: 'tokens' | 'subs' | 'both'
  className?: string
}) {
  const { getToken } = useAuth()
  return (
    <MobileTokenStore
      appId="cb"
      getToken={getToken}
      show={show}
      fallback={null}
      onCredited={() => location.reload()}
      className={className}
    />
  )
}
