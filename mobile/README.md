# Mobile (Capacitor) — iOS + Android

The Crimson Bench ships to iOS and Android via **Capacitor 8** (BUILD-SPEC §1). The app is
server-rendered, so the native shell loads the live site (`server.url` in `capacitor.config.json`
→ `https://www.crimsonbench.com`, the canonical SSO-cookie host; the apex 308-redirects to www);
this keeps one codebase and instant updates without re-submitting
binaries for content changes. Toolchain matches the other six shells: **Capacitor 8, SPM (no
CocoaPods), Xcode 26.5.**

## What is already in the repo (this PR)

The **web layer** of the shell is complete and versioned here — it works the moment the native
wrapper loads the live site:

- `capacitor.config.json` — `appId: com.crimsonbench.app`, `server.url: https://www.crimsonbench.com`,
  the free-companion UA markers, and the safe-area overlay config (see below).
- **Free-companion gate** (Apple Guideline 3.1.1): `src/lib/companion.ts`, the pre-paint class in
  `src/app/layout.tsx`, the route gate in `src/middleware.ts`, the `/companion` notice page, the
  `[data-commerce]` hides in `src/app/globals.css`, and `data-commerce` on the shared purchase
  controls. Android + web keep full commerce.
- **Safe-area**: `viewport-fit=cover` + `env(safe-area-inset-*)` rules in `globals.css`.

## Generate the native projects (build machine / CI — needs the GitHub Packages token)

The native `ios/` and `android/` projects are generated with `cap add` on a machine that has
**(a)** the Xcode / Android SDK toolchain and **(b)** `CB_PACKAGES_TOKEN` exported as
`GITHUB_TOKEN` (the repo depends on the private `@crimson-bench/core` package, so `npm ci` /
`npm install` fails without it — this is why the shells are scaffolded on the build machine, not
in a web-only session).

```sh
export GITHUB_TOKEN=<CB_PACKAGES_TOKEN>          # for @crimson-bench/core (GitHub Packages)
npm ci                                            # restores the app deps incl. @crimson-bench/core
npm i @capacitor/core@^8 @capacitor/ios@^8 @capacitor/android@^8 @capacitor/status-bar@^8
npm i -D @capacitor/cli@^8
npx cap add ios
npx cap add android
npx cap sync                                      # propagates capacitor.config.json + plugins
npx cap open ios                                  # build / run in Xcode
npx cap open android                              # build / run in Android Studio
```

`npx cap sync` reads `capacitor.config.json`, so the UA markers, `contentInset`, and the StatusBar
overlay config below flow into both native projects automatically.

## iOS commerce gate (Apple Guideline 3.1.1) — iOS only

The iOS WebView appends `CrimsonBenchiOS` to its user agent (`ios.appendUserAgent`); Android
appends `CrimsonBenchAndroid`. One switch in `src/lib/companion.ts` — `IOS_IAP_ENABLED` — sets the
whole posture:

- **`IOS_IAP_ENABLED = true` (current — full Apple IAP).** `/plans`, `/all-access` and `/wallet`
  render on iOS and show the real StoreKit buy buttons (`<MobileTokenStoreCb>`), so tokens and the
  membership are purchasable in-app. The Stripe controls on those pages stay hidden and
  `/api/stripe/checkout` still 403s, so **Apple IAP is the only purchase path a reviewer sees**. The
  no-IAP storefronts (`/suite`, `/pricing`, `/bundles`, `/stacks`, `/digital-products`) still
  redirect to `/companion`. Requires the ASC IAP products + the Paid Applications Agreement live.
- **`IOS_IAP_ENABLED = false` (fallback — free-companion v1).** Every commerce/pricing page,
  including the IAP pages, redirects to `/companion`; no in-app purchase path shows at all.

Three layers, single source of truth in `src/lib/companion.ts`:

1. **Pre-paint class** (`layout.tsx`) — adds `.ios-companion` to `<html>` before first paint.
2. **Route gate** (`middleware.ts`) — on the iOS UA, redirects the `COMMERCE_PAGE_PREFIXES` pages to
   `/companion` and returns **403** from `/api/stripe/checkout` (the single route for subscriptions,
   bundles and token-pack payments).
3. **CSS** (`globals.css`) — `.ios-companion [data-commerce] { display:none }` hides the Stripe
   controls (shared `BuyButton`, plans table, wallet UI) everywhere, hides links to the redirected
   pages, and shows the `[data-companion-only]` in-app notice. `<MobileTokenStoreCb>` sits outside
   the `[data-commerce]` gate, so the StoreKit buttons are not hidden.

Android and the normal web are untouched — full commerce.

## Safe-area (universal standard) — overlay WebView model

`capacitor.config.json`: `ios.contentInset: "never"` + StatusBar
`{ overlaysWebView: true, style: "DARK", backgroundColor: "#00000000" }`, app `backgroundColor:
#020617`. The web owns the insets: `viewport-fit=cover` (layout.tsx) + `env(safe-area-inset-*)` in
`globals.css` pad the sticky nav below the Dynamic Island, inset `main` L/R in landscape, clear the
home indicator on floating elements, and use `100dvh`. A ≤430px dense-screen guard prevents
horizontal overflow on the busiest screens (AI agent store / storefront).

`appId` is `com.crimsonbench.app` (a **new** App Store record). Store assets: see
`../store-assets/README.md`. Do not submit to the App Store / Play without owner sign-off.

## Native polish + push / deep links (columns 2–3)

Wired via `@crimson-bench/core` `^0.6.0` (`/mobile-ui` polish + `/mobile-push`). All of it is a
no-op on web; on the Capacitor shell it adds offline/splash/error/haptics + push + universal links.

### Capacitor plugins (declared in package.json; `npm i` + `npx cap sync` on the build machine)
`@capacitor/push-notifications`, `@capacitor/app`, `@capacitor/network`, `@capacitor/splash-screen`,
`@capacitor/haptics`, `@capacitor/status-bar` — all optional peers the kit resolves lazily at
runtime (web/Android bundles stay clean; a missing plugin is a graceful no-op).

### capacitor.config.json (set in this PR)
- `plugins.SplashScreen.launchAutoHide = false` — `<MobileSplashGate>` controls the hand-off
  (removes the white launch flash); `backgroundColor #020617`.
- `plugins.PushNotifications.presentationOptions = ["badge","sound","alert"]` — foreground banner.

### App-shell wiring (web layer, in this PR)
- `src/components/MobileShell.tsx` wraps the shell in `<MobileErrorBoundary>` → `<OfflineGuard>` →
  `<MobileSplashGate splash={<CbSplash/>}>` and calls `setupMobileChrome({ style: 'dark' })` on
  mount (reuses the suite `--sat/--sab/--sal/--sar` vars; passes no `overlay`, so the existing
  StatusBar config is untouched).
- `src/components/PushBootstrap.tsx` mounts headless `<PushRegistrar appId="cb" getToken router
  deepLinks/>` (only when Clerk is configured).
- Haptic on the primary purchase tap in `src/lib/checkout.ts` (`cbHaptic('light')`).

### iOS capabilities (Xcode → Signing & Capabilities, on the build machine)
| Capability | Why |
|---|---|
| **Push Notifications** | APNs device token + remote push (`aps-environment`) |
| **Background Modes → Remote notifications** | background / content-available delivery |
| **Associated Domains** | Universal Links — add `applinks:www.crimsonbench.com` **and** `applinks:crimsonbench.com` |
| **In-App Purchase** | (from the IAP lane — `CbStoreKit`) |

### Universal Links — AASA
`public/.well-known/apple-app-site-association` (static JSON, `appID JU96628V6R.com.crimsonbench.app`,
`paths: ["*"]`) serves at `/.well-known/apple-app-site-association`; `next.config.ts` sets its
`Content-Type: application/json`.
> ⚠️ **Apex-redirect gotcha:** Apple fetches the AASA **without following redirects**. `www` serves
> it directly (OK). For `applinks:crimsonbench.com` (apex) to also verify, the apex→www 308 redirect
> must **exclude** `/.well-known/apple-app-site-association` — otherwise drop the apex from the
> entitlement and use `applinks:www.crimsonbench.com` only. Confirm which host actually serves.

### Push server endpoint (mother-owned)
The client POSTs the device token to `POST {wallet}/api/push/register` (Clerk JWT auth, idempotent
upsert; same service as `/api/iap/apple/credit`). The APNs `.p8` / FCM credentials live server-side
only — never in the app binary.

### App icon + splash — ⚠️ placeholder, real brand assets needed
There are **no brand icon/splash image assets** in the repo (`store-assets/` holds only a README).
`<MobileSplashGate>` currently uses a text-only `CbSplash`. Before the store build, add real
`resources/icon.png` (1024×1024) + `resources/splash.png` (2732×2732) and generate with
`npx @capacitor/assets generate`.

See `android/README.md` for the Android push + deep-link steps.
