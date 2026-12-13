# Store assets — prep checklist (DO NOT SUBMIT without owner sign-off)

Everything a store listing needs, prepared from the live brand. Generate the images from the
app once it's deployed; copy is drafted from the site.

## App icon
- [ ] Master 1024×1024 PNG (crimson `#B01C24` mark) → run `npx @tauri-apps/cli icon logo.png`
      for desktop; `npx @capacitor/assets generate` for iOS/Android.

## Apple App Store (iOS)
- [ ] Icon 1024×1024
- [ ] Screenshots: 6.7" + 6.5" iPhone, 12.9" iPad (home, Start a Company, an agent, plans)
- [ ] Name: "The Crimson Bench"; subtitle (30 chars): "Build your company with AI"
- [ ] Description, keywords, promotional text
- [ ] Privacy policy URL: https://www.crimsonbench.com/legal/privacy
- [ ] App privacy ("data collected") questionnaire

## Google Play (Android)
- [ ] Icon 512×512; feature graphic 1024×500
- [ ] Phone + tablet screenshots (same screens)
- [ ] Short (80) + full (4000) description
- [ ] Data safety form; privacy policy URL (as above)

## Desktop (macOS / Windows / Linux)
- [ ] macOS: notarization (Apple Developer ID), `.dmg`
- [ ] Windows: code-signing cert, `.msi`
- [ ] Linux: `.AppImage` / `.deb`

## Copy source
Pull headlines from `/`, `/start-a-company`, `/agents`, `/plans`. Keep the editorial voice:
confident, plain, specific — no "revolutionary / seamless" filler.
