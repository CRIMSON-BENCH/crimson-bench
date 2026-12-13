# Desktop (Tauri v2)

The Crimson Bench desktop app, a **Tauri v2** shell (replicated from the portfolio desktop
setup, same pattern as 3DBuildBot's `scoville-splice-desktop`). The window loads the live
site, so the desktop app stays in sync with web without re-bundling for content changes.

## Build (needs Rust + the Tauri prerequisites — run on the owner's machine or CI)

```
cd desktop
npm install
npm run dev     # run the desktop app locally
npm run build   # produce .dmg (macOS), .msi/.exe (Windows), .AppImage/.deb (Linux)
```

Identifier: `com.crimsonbench.desktop`. Add icons under `src-tauri/icons/` (`tauri icon logo.png`).
Store assets: see `../store-assets/README.md`. Do not distribute signed builds without owner sign-off.
