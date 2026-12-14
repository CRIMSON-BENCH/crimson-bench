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

/** Dedicated storefront / pricing pages hidden in the iOS companion build (redirected to /companion). */
export const COMMERCE_PAGE_PREFIXES = [
  '/all-access', // all-access membership
  '/wallet', // token wallet storefront + buys
  '/plans', // plans & pricing table
  '/pricing', // pricing
  '/bundles', // curated cross-app bundles
  '/stacks', // cross-app stacks (bundled subscriptions)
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
