# Crimson Bench Android — push + deep links (App Links)

The web + TS wiring is identical to iOS (`@crimson-bench/core/mobile-push`, `PushBootstrap` in the
shell); only the native `android/` project differs. `android/` is git-ignored (generated with
`npx cap add android` on the build machine), so these steps are applied there.

## Push (FCM)
1. Add `@capacitor/push-notifications` (already declared in `package.json`) and `npx cap sync android`.
2. Put the Firebase **`google-services.json`** in `android/app/`.
3. Apply the Google-services Gradle plugin (per the `@capacitor/push-notifications` Android docs):
   `com.google.gms.google-services` in `android/app/build.gradle`, classpath in `android/build.gradle`.
4. FCM server credentials live server-side only (the shared wallet's send path) — never in the app.

## Deep links (Android App Links → `https://www.crimsonbench.com`)
1. Add an `intent-filter` with `android:autoVerify="true"` for the `https` host to the main activity
   in `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <intent-filter android:autoVerify="true">
     <action android:name="android.intent.action.VIEW" />
     <category android:name="android.intent.category.DEFAULT" />
     <category android:name="android.intent.category.BROWSABLE" />
     <data android:scheme="https" android:host="www.crimsonbench.com" />
   </intent-filter>
   ```
   `@capacitor/app`'s `appUrlOpen` (wired by `useDeepLinks`) then routes the opened URL into the
   Next router — same convention as iOS.
2. **Digital Asset Links** — serve `https://www.crimsonbench.com/.well-known/assetlinks.json` with the
   app's package name + the **signing-cert SHA-256 fingerprint**. ⚠️ That fingerprint is NOT available
   in this session (it comes from the release/upload signing key on the build machine). Generate and
   place `assetlinks.json` there, e.g.:
   ```json
   [{
     "relation": ["delegate_permission/common.handle_all_urls"],
     "target": {
       "namespace": "android_app",
       "package_name": "com.crimsonbench.app",
       "sha256_cert_fingerprints": ["<RELEASE_SIGNING_SHA256>"]
     }
   }]
   ```

## Note
Android keeps full in-app commerce (the free-companion gate keys off the iOS UA only). Push + deep
links behave the same on web/Android-without-plugin: `supported:false` → no-op.
