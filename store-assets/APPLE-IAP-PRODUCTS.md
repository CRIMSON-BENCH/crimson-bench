# The Crimson Bench — Apple In-App Purchase products

The exact StoreKit 2 products to create in **App Store Connect → Monetization → In-App Purchases**
for `com.crimsonbench.app`. The in-app store (`<MobileTokenStoreCb>` → `@crimson-bench/core/mobile-iap`
→ `POST /api/iap/apple/credit`) auto-discovers these by id and shows the store-localized price.

Product-id convention (shared across all eight apps, BUILD-SPEC §3.4 for IAP):
`com.<bundle>.tokens.{small,medium,large}` (consumables) and `com.<bundle>.sub.{tier}` (auto-renewing).

> **USD prices below are the expected price points** (nearest Apple `.99` tier to the web Stripe
> price). Apple sets the actual localized price from the tier you pick in ASC. The **token grant per
> product** is configured server-side in the shared wallet (`cb-wallet` → `src/lib/iap/config.ts`),
> not in the binary — fill these exact grants there.

## Token packs — Consumable (credit the shared wallet)

| Product ID | Reference name | Price (USD tier) | Wallet grant | Mirrors (web/Stripe) |
|---|---|---|---|---|
| `com.crimsonbench.app.tokens.small`  | Spark Token Pack    | **$9.99**   | 100,000 tokens   | Spark pack |
| `com.crimsonbench.app.tokens.medium` | Builder Token Pack  | **$39.99**  | 500,000 tokens   | Builder pack |
| `com.crimsonbench.app.tokens.large`  | Operator Token Pack | **$139.99** | 2,000,000 tokens | Operator pack |

*The web-only "Scale" pack ($600 / 10,000,000 tokens) stays on Stripe; the IAP convention is the
three-tier small/medium/large. Add a 4th consumable later only if Apple-side demand warrants.*

## All-Access membership — Auto-Renewable Subscription (one subscription group)

Subscription group: **Crimson Bench All-Access**. Monthly auto-renew. Each grants an entitlement +
a monthly shared-token grant. Grants mirror `src/lib/suite.ts` `TIER_TOKENS`; prices mirror
`src/lib/catalog.ts` `TIERS` (Apple price point = nearest `.99`).

| Product ID | Reference name | Price (USD tier) | Monthly token grant | Unlocks (TIER_APPS) |
|---|---|---|---|---|
| `com.crimsonbench.app.sub.starter`  | Starter — All-Access  | **$29.99/mo**  | 50,000 / mo    | Crimson Bench, AI Dispute |
| `com.crimsonbench.app.sub.pro`      | Pro — All-Access      | **$79.99/mo**  | 250,000 / mo   | + PitchReady, 3DBuildBot |
| `com.crimsonbench.app.sub.business` | Business — All-Access | **$199.99/mo** | 1,000,000 / mo | + RFPScribe, PolySim |
| `com.crimsonbench.app.sub.scale`    | Scale — All-Access    | **$499.99/mo** | 5,000,000 / mo | All eight apps + API/MCP |

*Free and Enterprise are not IAP products (Free = no purchase; Enterprise = contact sales). Annual
billing stays on the web/Stripe flow; the IAP subscriptions are monthly auto-renew.*

## Server wiring (owner/mother)

- **Credit endpoint:** `https://cb-wallet-crimson-bench1.vercel.app/api/iap/apple/credit`
  (Clerk session JWT only — the wallet service token never ships in the binary). The client
  `finish()`es a StoreKit transaction only after HTTP 200; `Transaction.updates` + `currentEntitlements`
  drain to the same endpoint, deduped by Apple `transactionId`.
- **App Store Server Notifications V2** (ASC → this app → App Information):
  `https://cb-wallet-crimson-bench1.vercel.app/api/iap/apple/notifications`
  (renewals, refunds, revokes reconcile the wallet balance).
- Fill the exact token grants above into `cb-wallet` `src/lib/iap/config.ts`.
- Set `CB_IAP_APPLE_ENVIRONMENTS=Production` once live (default also accepts Sandbox for testing).

## Native bridge (build machine)

The TS client talks to a Capacitor plugin registered as **`CbStoreKit`**. Its source is tracked at
`mobile/ios/CbStoreKitPlugin.swift` + `.m` — copy both into `ios/App/App/` in the generated Xcode
project and confirm they are members of the **App** target. Add the **In-App Purchase** capability
to the App target (StoreKit 2 needs iOS 15+). See `mobile/ios/README.md`.

## Prerequisites (owner-gated)

- **Paid Applications Agreement** active in App Store Connect (in progress) — IAP cannot be reviewed
  or sold until it is signed and all banking/tax forms are complete.
- The products above exist in ASC in the **"Ready to Submit"** state and are attached to the build's
  first submission (new IAPs are reviewed with the first binary that uses them).
