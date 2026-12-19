# The Crimson Bench — iOS App Store submission readiness

Prepared by the v2 canon-foundation session (started by the mother) for `com.crimsonbench.app`.
**Code → one PR off `main`. Not merged, not deployed, not submitted** — the mother verifies the full
build on Vercel (which has the GitHub Packages token for `@crimson-bench/core@^0.6.0`), builds/signs/
uploads the IPA, and submits via App Store Connect once the Paid Applications Agreement lands.

---

## Status by submission requirement

| Area | State | Notes |
|---|---|---|
| Capacitor iOS shell | ✅ ready | `capacitor.config.json` present (appId `com.crimsonbench.app`); native `ios/` is git-ignored and generated with `npx cap add ios` on the build machine (`mobile/README.md`). |
| Webview target | ✅ `https://www.crimsonbench.com` | Deliberate: `www` is the canonical SSO-cookie host and serves the AASA directly; the apex 308-redirects to it. **See "Decision 2" — kept `www`, not bare apex.** |
| **Full Apple IAP** | ✅ **enabled this PR** | Tokens + all-access now purchasable in-app via StoreKit 2. **See "Decision 1."** Product IDs/prices: `store-assets/APPLE-IAP-PRODUCTS.md`. |
| StoreKit native bridge | ✅ tracked | `mobile/ios/CbStoreKitPlugin.swift` + `.m` → copy into `ios/App/App/` on the build machine; add the In-App Purchase capability. |
| Mobile polish kit | ✅ wired | `MobileShell` → `@crimson-bench/core/mobile-ui` (error boundary, offline guard, splash gate, status bar); purchase-tap haptic in `checkout.ts`. |
| Push + deep links | ✅ wired | `PushBootstrap` → `@crimson-bench/core/mobile-push` (`PushRegistrar`, Clerk JWT, deep links); AASA at `public/.well-known/apple-app-site-association` (appID `JU96628V6R.com.crimsonbench.app`). Capacitor plugins declared in `package.json`. |
| Account deletion (5.1.1(v)) | ✅ present | Real flow shipped earlier (PR #34): `POST /api/account/delete` + `DeleteAccount` component, reachable at Account → Delete Account (matches the App Review note). |
| App icon (1024²) | ✅ built | `store-assets/icon/icon-1024.png` — flattened, **no alpha**, no pre-rounded corners. |
| Screenshots 6.9″ + 6.5″ | ✅ built | `store-assets/ios/screenshots/6.9` (1320×2868) + `/6.5` (1242×2688), 5 each — real app-in-use screens (2.3.3): Command Center, All-Access IAP, Token Wallet IAP, Ask Crimson, Company-in-a-Box. |
| Listing copy | ✅ drafted | `store-assets/LISTING.md` — name, subtitle, keywords, description, promo text. |
| App Review notes | ✅ exist | `../APP-REVIEW-NOTES.md` → "The Crimson Bench" block (demo `hirenodeio+cb@gmail.com`, password in Keychain). |

---

## Decisions made this session (confirm before submitting)

**Decision 1 — Flipped iOS from free-companion v1 to FULL APPLE IAP.**
The merged state had reverted to free-companion v1 (every commerce page redirected to `/companion`;
the StoreKit store was dormant), gated "until the ASC IAP products exist and the owner re-enables it."
Per this task (and the owner completing the Paid Applications Agreement), I re-enabled full IAP via a
single switch — `IOS_IAP_ENABLED = true` in `src/lib/companion.ts`:
- On iOS, `/plans`, `/all-access` and `/wallet` now **render** and show the real StoreKit buy buttons
  (`<MobileTokenStoreCb>`). The Stripe controls on those pages stay hidden (`.ios-companion
  [data-commerce]`) and `/api/stripe/checkout` still 403s — so **Apple IAP is the only purchase path
  a reviewer sees.**
- The no-IAP storefronts (`/suite`, `/pricing`, `/bundles`, `/stacks`, `/digital-products`) still
  redirect to `/companion` (no clean per-item IAP product, or real-world consulting).
- To revert to the safe free-companion fallback, flip the one constant to `false` (and re-add the
  three page selectors to the `globals.css` link-hide block, as commented there).
- **Gate:** do not submit with IAP enabled until the ASC products (`APPLE-IAP-PRODUCTS.md`) exist and
  the Paid Applications Agreement is active — otherwise the in-app store shows no products.

**Decision 2 — Kept the webview at `https://www.crimsonbench.com` (not the bare apex).**
The task said "point at crimsonbench.com." `www` is the documented canonical SSO-cookie host and
serves the AASA without a redirect; the apex 308-redirects to `www`. Pointing at the apex would add a
redirect hop on every launch and risk the AASA-redirect gotcha. If you want the bare apex, change
`server.url` in `capacitor.config.json` and confirm the apex serves `/.well-known/apple-app-site-association`
without a redirect.

---

## Build verification (this web-only worktree)

- `@crimson-bench/core@^0.6.0` (with `/mobile-iap`, `/mobile-ui`, `/mobile-push`) is **not installable
  here** — it needs the private GitHub Packages token. `node_modules` holds a stale `0.3.1`. So local
  `tsc`/`next build` fail **only** on `Cannot find module '@crimson-bench/core/mobile-*'` (expected,
  same as PolySim #24 / CB #29). **The mother verifies the full build on the Vercel preview**, which
  has the token.
- `xcodebuild` cannot run here: the native `ios/` project is generated on the build machine (`cap add
  ios`), not tracked. Build/archive is owner/mother-gated (Apple Distribution signing).
- My changes touch only `src/lib/companion.ts`, `src/app/globals.css`, `src/app/companion/page.tsx`,
  `src/components/SiteFooter.tsx`, `mobile/README.md`, and `store-assets/**` — no new runtime deps,
  no secrets, no env.

## Owner / mother-gated (not done here)

1. **Paid Applications Agreement** + banking/tax in ASC (in progress) — required before IAP sells.
2. Create the IAP products in ASC per `APPLE-IAP-PRODUCTS.md`; fill token grants in `cb-wallet`
   `src/lib/iap/config.ts`; set Server Notifications V2 URL.
3. Generate the native project on the build machine, copy the `CbStoreKit` bridge, add the IAP +
   Push + Associated Domains capabilities, sign (Apple Distribution), build + upload the IPA.
4. Shared demo account + review-token balance; enter the demo password in ASC (Keychain, never chat).
5. Verify the Vercel preview build is green, then the Submit click in ASC.
