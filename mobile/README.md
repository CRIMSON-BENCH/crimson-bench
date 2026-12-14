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

## Free-companion gate (Apple Guideline 3.1.1) — iOS only

The iOS WebView appends `CrimsonBenchiOS` to its user agent (`ios.appendUserAgent`); Android
appends `CrimsonBenchAndroid`. On the iOS marker the site runs as a **free companion**: every
commerce surface (all-access membership, token wallet storefront, token buys, pricing, checkout)
is hidden and the purchase API hard-403s, so a reviewer never sees a non-IAP purchase path.

Three layers, single source of truth in `src/lib/companion.ts`:

1. **Pre-paint class** (`layout.tsx`) — adds `.ios-companion` to `<html>` before first paint.
2. **Route gate** (`middleware.ts`) — on the iOS UA, redirects the storefront pages
   (`/all-access`, `/wallet`, `/plans`, `/pricing`, `/bundles`, `/stacks`) to `/companion` and
   returns **403** from `/api/stripe/checkout` (the single route for subscriptions, bundles and
   token-pack payments).
3. **CSS** (`globals.css`) — `.ios-companion [data-commerce] { display:none }` hides commerce
   controls (shared `BuyButton`, plans table, wallet UI) and links to the gated pages that appear
   on content pages / the footer, and shows the `[data-companion-only]` "manage on the web" notice.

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
