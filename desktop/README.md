# Desktop (Tauri v2)

The Crimson Bench desktop app, a **Tauri v2** shell (replicated from the portfolio desktop
setup, same pattern as 3DBuildBot's `scoville-splice-desktop`). The window loads the live
site, so the desktop app stays in sync with web without re-bundling for content changes.

The window opens directly on `https://www.crimsonbench.com` (see `src-tauri/tauri.conf.json`), so a
shipped `.dmg` always tracks the live site — no re-bundle for content changes, and the shared Clerk
SSO, token wallet, and the Command Center all work inside the desktop window as they do on the web.

## Build (needs Rust + the Tauri prerequisites — run on the owner's machine or CI)

```
cd desktop
npm install

# 1. Generate the app icons ONCE (required — tauri.conf.json references the full icon set).
#    Point at any square ≥512px brand PNG; this writes src-tauri/icons/* in every needed format.
npx tauri icon ../../crimson-bench-brand/logo.png

# 2. Run or build.
npm run dev     # run the desktop app locally
npm run build   # produce .dmg (macOS), .msi/.exe (Windows), .AppImage/.deb (Linux)
```

Identifier: `com.crimsonbench.desktop`. The icon step is the only prerequisite before the first
build — the config, window, and bundle targets are set. Store assets: see `../store-assets/README.md`.
Do not distribute signed builds without owner sign-off.
