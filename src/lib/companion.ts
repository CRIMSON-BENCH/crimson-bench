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

// Free-companion v1 (Apple Guideline 3.1.1): on the iOS WebView UA, redirect EVERY dedicated
// commerce / pricing / storefront page to /companion so no digital pricing or checkout shows — the
// safest submission posture (matches PolySim/Syllio). This supersedes, for v1, the IAP
// reconciliation that let /all-access, /wallet and /plans render on iOS: the Apple IAP store
// (MobileTokenStore) stays in the codebase but is gated off iOS until the App Store Connect IAP
// products exist and the owner re-enables it.
// NOTE: this hides the dedicated purchase/pricing PAGES. Digital price *mentions* baked into
// marketing copy / FAQs / metadata on content pages (e.g. "Toolkit Pro $180/mo" on /pro-tools,
// /start; toolkit prices on /digital-products) are NOT covered by this gate — scrubbing those is a
// separate content pass. (/pricing is flat-rate CONSULTING = a real-world service allowed to be
// priced externally, but the page also references the digital tiers, so it redirects on iOS too.)
export const COMMERCE_PAGE_PREFIXES = [
  '/all-access', // all-access membership (digital subscription)
  '/plans', // plans & pricing tiers (digital subscription)
  '/wallet', // token wallet storefront + buys (digital consumable)
  '/suite', // suite overview — renders cross-app stack pricing
  '/pricing', // consulting pricing page (also references the digital tiers)
  '/bundles', // curated cross-app bundles
  '/stacks', // cross-app stacks / bundled subscriptions
  '/digital-products', // digital toolkit store (index + [slug] + category) — free-companion v1: buy on web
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
