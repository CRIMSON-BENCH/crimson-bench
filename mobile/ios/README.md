# Crimson Bench iOS in-app purchases — `CbStoreKit` native plugin

Crimson Bench's web app is a free companion on iOS today (App Store Guideline 3.1.1 —
see the companion gate in `src/lib/companion.ts` + `src/middleware.ts`). This lane turns on
**real in-app purchases** for the all-access membership and the shared token wallet (same
`cb_wallet_ledger` as Stripe) via `@crimson-bench/core/mobile-iap` + a thin StoreKit 2 bridge.

> **Why this lives here and not in `ios/`:** the Capacitor native projects (`/ios`, `/android`,
> `/www`) are **git-ignored** in this repo — they're generated with `npx cap add ios` on the
> build machine (see `../README.md`). So the plugin **source** is tracked here; it must be
> **copied into the generated project** by whoever builds the iOS shell.

## Install (in the generated iOS project)

1. Copy both files into the Capacitor app target:
   ```sh
   cp mobile/ios/CbStoreKitPlugin.swift mobile/ios/CbStoreKitPlugin.m ios/App/App/
   ```
2. In Xcode, confirm both files are members of the **App** target (the Swift plugin + the
   Objective-C `CAP_PLUGIN` registration macro), then `npx cap sync ios` and rebuild.
3. Add the **In-App Purchase** capability to the App target. StoreKit 2 needs iOS 15+.

The TS client (`@crimson-bench/core/mobile-iap`) auto-discovers the plugin by its registered
name **`CbStoreKit`** — no extra JS wiring. It renders real buy buttons only under the Capacitor
iOS shell; web + Android are unchanged.

## App Store Connect products (create with these exact ids)

Product-id convention (shared across all 7 apps): `com.crimsonbench.app.tokens.{small,medium,large}`
(consumables) and `com.crimsonbench.app.sub.{tier}` (auto-renewing subs). Prices are set in ASC
(store-localized); the **token grant per product** is set in the shared wallet config
(`cb-wallet` → `src/lib/iap/config.ts`), mirroring Crimson Bench's current Stripe pricing.

### Token packs (consumables → shared wallet)
| Product id | Mirrors (Stripe) | Price | Wallet grant |
|---|---|---|---|
| `com.crimsonbench.app.tokens.small` | Spark pack | $9.99 | 100,000 tokens |
| `com.crimsonbench.app.tokens.medium` | Builder pack | $39.99 | 500,000 tokens |
| `com.crimsonbench.app.tokens.large` | Operator pack | $139.99 | 2,000,000 tokens |

*(The web "Scale" pack — $600 / 10,000,000 tokens — stays web/Stripe only; the IAP convention
is a three-tier small/medium/large. Add a 4th consumable later if Apple-side demand warrants.)*

### All-access membership (auto-renewing subs → entitlement + monthly token grant)
Monthly tier grants mirror `src/lib/suite.ts` `TIER_TOKENS`; prices mirror `src/lib/catalog.ts`
`TIERS` (Apple price point = the nearest `.99`).
| Product id | Mirrors (Stripe) | Price | Wallet grant |
|---|---|---|---|
| `com.crimsonbench.app.sub.starter` | Starter | $29.99/mo | 50,000 tokens/mo + entitlement |
| `com.crimsonbench.app.sub.pro` | Pro | $79.99/mo | 250,000 tokens/mo + entitlement |
| `com.crimsonbench.app.sub.business` | Business | $199.99/mo | 1,000,000 tokens/mo + entitlement |
| `com.crimsonbench.app.sub.scale` | Scale | $499.99/mo | 5,000,000 tokens/mo + entitlement |

*(Free = no purchase; Enterprise = custom/contact — neither is an IAP product. Annual billing
stays on the web/Stripe flow; the IAP subs are monthly auto-renew. Confirm final amounts + grants
with the owner before creating the ASC products.)*

## Server notifications

Point **App Store Server Notifications V2** (ASC → this app) at the wallet:
`https://cb-wallet-crimson-bench1.vercel.app/api/iap/apple/notifications`
(renewals, refunds, revokes reconcile the wallet balance; see the wallet hand-over).

## Flow (StoreKit 2 → shared wallet)

1. `getProducts({ productIds })` → store-localized prices.
2. `purchase({ productId })` → native sheet → `{ status, productId, jws, transactionId }`
   where `jws = VerificationResult.jwsRepresentation` (the signed representation).
3. Client POSTs `{ appId:"cb", productId, signedTransactionInfo: jws }` with the Clerk user JWT to
   `/api/iap/apple/credit`.
4. `finish({ transactionId })` **only after HTTP 200** — otherwise StoreKit re-delivers.
5. `Transaction.updates` + `currentEntitlements` drain to the same endpoint (dedup by Apple
   `transactionId`). The wallet service token never ships in the binary.
