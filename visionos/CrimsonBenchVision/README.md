# Crimson Bench — visionOS spatial command center

A **native** Apple Vision Pro app for the Crimson Bench suite. Real SwiftUI with
RealityKit accents — not a Capacitor/webview wrap. The hub itself is the native
spatial piece; each app's own experience opens as a web view in its own window.

- **Bundle id:** `com.crimsonbench.vision`
- **Platform:** visionOS 1.0+ (built and link-verified against the visionOS 26.5 SDK)
- **Language:** Swift 5, SwiftUI app lifecycle, RealityKit, WebKit

---

## Why `com.crimsonbench.vision` (bundle-id choice)

The iOS Capacitor app already owns `com.crimsonbench.app` and is in App Review. This
visionOS app is a **distinct native binary**, so it gets its own record,
`com.crimsonbench.vision`, which:

- keeps the native spatial app from being entangled with the in-review iOS webview
  record (separate review, separate screenshots, separate IAP products);
- stays inside the `com.crimsonbench.*` family for AASA / associated-domains and the
  shared Clerk org;
- matches the suite's IAP product convention — subscriptions `com.crimsonbench.vision.sub.<tier>`,
  consumables `com.crimsonbench.vision.tokens.{small,medium,large}` — which credit the
  **same shared wallet** as the iOS app via the existing `/api/iap/apple/credit` endpoint.

If the owner prefers a single multi-platform App Store record, change
`PRODUCT_BUNDLE_IDENTIFIER` to `com.crimsonbench.app` in both build configs and add a
visionOS binary to that record instead.

---

## Milestones (all four, in code)

1. **Native visionOS project** — hand-written Xcode project (synchronized folders),
   SwiftUI + RealityKit, visionOS 1.0 deployment target, branded app icon + accent.
2. **Flagship spatial command center** — `CommandCenterView`: the shared token-wallet
   balance front and center, the 7 apps as live glass tiles (status dot, token-aware
   quick actions, membership lock), bottom + trailing **ornaments**, a RealityKit
   **accent orb**, and a **volumetric "Orbit"** window (`SpatialOrbitView`) that arranges
   the 7 apps as cards in a ring you grab and spin. Clerk SSO gate on entry.
3. **Deep-link / hand-off** — `crimsonbench://app/<id>` routes into a per-app window
   (`AppDetailWindow`) that loads the app's own web experience (UTM-tagged, carrying a
   `CrimsonBenchVision` user-agent) with a token-aware action rail.
4. **All-access membership + cross-sell** — `MembershipView`: the five tiers
   (Free / $29 / $79 / $199 / $499), token packs, and the guided cross-sell journeys,
   surfaced spatially in their own window.

### Scene graph
`command` (hub) · `appDetail` (per-app web hand-off) · `orbit` (volumetric) ·
`membership` · `ambient` (immersive RealityKit field).

---

## Build & run

**Requires an Apple-Silicon Mac** to run in the visionOS Simulator (the simulator is
Apple-Silicon-only). On such a machine:

```bash
open visionos/CrimsonBenchVision/CrimsonBenchVision.xcodeproj
# pick the "Apple Vision Pro" simulator and press Cmd-R
```

Command line:

```bash
xcodebuild -project CrimsonBenchVision.xcodeproj -scheme CrimsonBenchVision \
  -destination 'platform=visionOS Simulator,name=Apple Vision Pro' build
```

### Verified here (on an Intel build host)
`xcodebuild -sdk xros26.5 … build` → **BUILD SUCCEEDED** (compile + link, zero Swift
errors/warnings). The Intel host cannot (a) boot the visionOS Simulator or (b) run
`actool` asset-catalog thinning for the vision idiom — both need visionOS platform
support that only ships for Apple Silicon. Neither is a code issue; the app icon and
simulator run both resolve on the owner's Apple-Silicon build machine.

---

## Runs now (demo) vs. wired (live)

The app is fully explorable out of the box on a demo data layer, with explicit seams
to the live services:

| Concern | Demo (default) | Wire point |
|---|---|---|
| **Clerk SSO** (`CBSession` / `AuthProvider`) | `DemoAuthProvider` signs in instantly | Drop in a `ClerkAuthProvider` (Clerk Swift SDK) behind the same protocol + publishable key |
| **Token wallet** (`WalletStore`) | Seeded balance + ledger | Set `isWired = true`, attach `session.tokenProvider()`; calls `GET /api/wallet/balance` on `cb-wallet-crimson-bench1.vercel.app` with the Clerk JWT |
| **Membership / token packs** | Apply locally | StoreKit 2 purchase of the product ids → receipt credits the wallet via `/api/iap/apple/credit` |

### What the mother/owner supplies
- Clerk publishable key for the shared org (`CB_SSO_ORG_ID`) + the Clerk Swift SDK.
- Wallet balance read endpoint (or confirm `/api/wallet/balance`) and set `isWired`.
- An App Store Connect record for `com.crimsonbench.vision` + its IAP products
  (subs + consumables, per the convention above); wire the server-notifications URL.
- Associated Domains (`applinks:crimsonbench.com` …) if universal-link hand-off is wanted
  alongside the `crimsonbench://` scheme.
- Build the app icon on Apple Silicon (art is committed in `Assets.xcassets`).

### House rule honored (BUILD-SPEC §3.3)
Free quick actions (`tokenCost == 0`) never touch the wallet; every paid-AI action
carries a token cost and, when the balance is short, routes to the membership upsell
instead of silently spending. There is no free path to paid AI in the hub.

### App Review note (Guideline 3.1.1)
The per-app hand-off web view sends a `CrimsonBenchVision` user-agent. Add that token to
the web **companion gate**'s UA check (alongside `CrimsonBenchiOS`) so suite commerce is
hidden inside the spatial hand-off; membership/top-ups in the hub go through StoreKit IAP.
