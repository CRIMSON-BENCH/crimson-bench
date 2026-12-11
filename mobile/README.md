# Mobile (Capacitor) — iOS + Android

The Crimson Bench ships to iOS and Android via **Capacitor** (BUILD-SPEC §1). The app is
server-rendered, so the native shell loads the live site (`server.url` in `capacitor.config.json`);
this keeps one codebase and instant updates without re-submitting binaries for content changes.

## Build the targets (needs Xcode / Android SDK — run on the owner's machine or CI)

```
npm i -D @capacitor/cli @capacitor/core
npm i @capacitor/ios @capacitor/android
npx cap add ios
npx cap add android
npx cap sync
npx cap open ios       # build/run in Xcode
npx cap open android   # build/run in Android Studio
```

`appId` is `com.crimsonbench.app`. Store assets: see `../store-assets/README.md`.
Do not submit to the App Store / Play without owner sign-off.
