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

// iOS commerce posture (Apple Guideline 3.1.1) — one switch for the whole app.
//
//   IOS_IAP_ENABLED = true  → FULL APPLE IAP. The three pages that sell a digital good with a
//     StoreKit equivalent — /plans and /all-access (the auto-renewing subscriptions) and /wallet
//     (the consumable token packs) — RENDER on iOS and show the real in-app StoreKit buy buttons
//     (<MobileTokenStoreCb>). The Stripe controls on those same pages stay hidden via
//     `.ios-companion [data-commerce]`, and /api/stripe/checkout still 403s, so the ONLY purchase
//     path a reviewer sees on iOS is Apple IAP. The remaining storefronts (below) still redirect,
//     because they price things with no clean per-item IAP product (cross-app bundles/stacks, the
//     suite overview, the toolkit store) or a real-world consulting service (/pricing). Requires
//     the App Store Connect IAP products + the Paid Applications Agreement to be live (owner-gated).
//
//   IOS_IAP_ENABLED = false → FREE-COMPANION v1. Every commerce/pricing page (IAP pages included)
//     redirects to /companion, so no in-app purchase path shows at all — the safe fallback used
//     before the IAP products existed. Flip this one constant to switch the whole posture; keep the
//     globals.css link-hide block (below) in step with it.
//
// NOTE: the gate hides the dedicated purchase/pricing PAGES + their nav links (globals.css). Digital
// price *mentions* baked into marketing copy / FAQs / metadata on content pages (e.g. "Toolkit Pro
// $180/mo" on /pro-tools, /start; toolkit prices on /digital-products) are a separate content pass.
export const IOS_IAP_ENABLED = true

/** Digital-good pages with a StoreKit IAP equivalent — shown on iOS when IAP is live, else redirected. */
const IAP_COMMERCE_PAGES = [
  '/all-access', // all-access membership → com.crimsonbench.app.sub.{starter,pro,business,scale}
  '/plans', // plans & pricing tiers → the same auto-renewing subscriptions
  '/wallet', // token wallet storefront → com.crimsonbench.app.tokens.{small,medium,large}
] as const

/** Storefronts with no clean per-item IAP mapping, or a real-world service — always redirected on iOS. */
const NON_IAP_COMMERCE_PAGES = [
  '/suite', // suite overview — renders cross-app stack pricing
  '/pricing', // consulting pricing page (real-world service; also references the digital tiers)
  '/bundles', // curated cross-app bundles (no per-bundle IAP product)
  '/stacks', // cross-app stacks / bundled subscriptions (no per-stack IAP product)
  '/digital-products', // digital toolkit store (index + [slug] + category) — unlocked with wallet tokens, bought on web
] as const

export const COMMERCE_PAGE_PREFIXES: readonly string[] = IOS_IAP_ENABLED
  ? NON_IAP_COMMERCE_PAGES
  : [...IAP_COMMERCE_PAGES, ...NON_IAP_COMMERCE_PAGES]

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
