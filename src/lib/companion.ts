// Free-companion gate (Apple App Store Guideline 3.1.1) — single source of truth.
//
// The native iOS/Android shells (Capacitor) append a UA marker to the WebView user agent
// (capacitor.config.json → ios/android.appendUserAgent). On the iOS marker we ship a FREE
// companion build: every in-app commerce surface (all-access membership, token wallet
// storefront, token buys, pricing, checkout) is hidden and the purchase APIs hard-403, so a
// reviewer never sees a non-IAP purchase path. Android and the normal web keep full commerce.
//
// Three layers consume the constants below, so the markers live in exactly one place:
//   1. the pre-paint script in src/app/layout.tsx (adds .ios-companion / .android-app to <html>)
//   2. the route gate in src/middleware.ts (redirects commerce pages, 403s commerce APIs)
//   3. the server backstop in the checkout route

/** UA marker appended by the iOS shell. Checked case-sensitively (it is our own literal). */
export const IOS_COMPANION_UA = 'CrimsonBenchiOS'

/** UA marker appended by the Android shell. Android keeps full commerce; this is informational. */
export const ANDROID_APP_UA = 'CrimsonBenchAndroid'

/** True when the request is from the iOS free-companion WebView. */
export function isIosCompanion(ua: string | null | undefined): boolean {
  return typeof ua === 'string' && ua.includes(IOS_COMPANION_UA)
}

/** True when the request is from the Android shell WebView. */
export function isAndroidApp(ua: string | null | undefined): boolean {
  return typeof ua === 'string' && ua.includes(ANDROID_APP_UA)
}

// Dedicated storefront pages with NO per-app IAP equivalent — the iOS companion build still
// redirects these to /companion. The IAP-bearing pages (/all-access, /wallet, /plans) are
// intentionally NOT listed: they render on iOS so the StoreKit 2 buy UI (MobileTokenStore,
// mounted OUTSIDE the data-commerce gate) can show, while the Stripe controls stay hidden via
// `.ios-companion [data-commerce]` and /api/stripe/checkout still 403s on the iOS UA.
// (/pricing is real-world consulting; /bundles + /stacks are cross-app Stripe bundles that have
// no single-app IAP product id.)
export const COMMERCE_PAGE_PREFIXES = [
  '/pricing', // flat-rate consulting services pricing (real-world services)
  '/bundles', // curated cross-app bundles (Stripe only)
  '/stacks', // cross-app stacks / bundled subscriptions (Stripe only)
] as const

/** Purchase API routes that must hard-403 under the iOS companion UA. The single checkout
 *  route handles subscriptions, bundles AND one-time/token-pack payments, so it is the complete
 *  server backstop. */
export const COMMERCE_API_PREFIXES = ['/api/stripe/checkout'] as const

function matchesPrefix(pathname: string, prefixes: readonly string[]): boolean {
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + '/'))
}

/** A dedicated commerce/storefront page that the iOS companion build redirects away from. */
export function isCommercePage(pathname: string): boolean {
  return matchesPrefix(pathname, COMMERCE_PAGE_PREFIXES)
}

/** A purchase API route the iOS companion build must block with 403. */
export function isCommerceApi(pathname: string): boolean {
  return matchesPrefix(pathname, COMMERCE_API_PREFIXES)
}
