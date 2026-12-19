# Store assets — The Crimson Bench (DO NOT SUBMIT without owner sign-off)

Prepared from the live brand + the real app UI. iOS assets are built and committed; see the docs.

## In this folder
- `icon/icon-1024.png` — master 1024×1024 app icon (crimson `#B01C24`, flattened, **no alpha**).
- `ios/screenshots/6.9/` — five 1320×2868 iPhone 6.9″ screenshots (real app-in-use, 2.3.3).
- `ios/screenshots/6.5/` — the same five at 1242×2688 (iPhone 6.5″).
- `LISTING.md` — App Store + Play listing copy (name, subtitle, keywords, description, promo).
- `APPLE-IAP-PRODUCTS.md` — the exact StoreKit product IDs, prices, and token grants.
- `SUBMISSION-READINESS.md` — per-requirement status, decisions, owner-gated steps.

## Apple App Store (iOS)
- [x] Icon 1024×1024 → `icon/icon-1024.png`
- [x] Screenshots 6.9″ + 6.5″ → `ios/screenshots/` (Command Center, All-Access IAP, Wallet IAP, Ask Crimson, Company-in-a-Box)
- [x] Name / subtitle / description / keywords / promo → `LISTING.md`
- [x] In-app purchases documented → `APPLE-IAP-PRODUCTS.md`
- [ ] *(owner)* 12.9″ iPad screenshots — only if an iPad build is submitted
- Privacy policy URL: https://www.crimsonbench.com/legal/privacy
- *(owner)* App privacy ("data collected") questionnaire in ASC

## Generate the full icon set (build machine)
From the master icon: `npx @capacitor/assets generate` (iOS/Android) and
`npx @tauri-apps/cli icon store-assets/icon/icon-1024.png` (desktop).

## Google Play (Android) — TODO (Android keeps full in-app commerce)
- [ ] Icon 512×512; feature graphic 1024×500 (derive from the master icon)
- [ ] Phone + tablet screenshots (reuse the iOS screens, Android frame)
- [x] Short (80) + full (4000) description → `LISTING.md`
- [ ] Data safety form; privacy policy URL (as above)

## Desktop (macOS / Windows / Linux) — owner-gated
- [ ] macOS: notarization (Apple Developer ID), `.dmg`
- [ ] Windows: code-signing cert, `.msi`
- [ ] Linux: `.AppImage` / `.deb`

## Voice
Confident, plain, specific — no "revolutionary / seamless" filler, no hedge disclaimers.
