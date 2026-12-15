'use client'

import { useEffect } from 'react'
import {
  MobileErrorBoundary,
  OfflineGuard,
  MobileSplashGate,
  setupMobileChrome,
} from '@crimson-bench/core/mobile-ui'
import CbSplash from '@/components/CbSplash'

/**
 * App-shell native polish (Column 2) from `@crimson-bench/core/mobile-ui`. Every path is a no-op on
 * web: the error boundary is an ordinary React boundary, the offline guard and splash gate render
 * children straight through, and `setupMobileChrome` only touches the native status bar.
 *
 * On the Capacitor iOS shell it adds: an offline screen that auto-recovers on reconnect, the branded
 * splash hand-off (keeps the native splash up until the overlay has painted → no white flash), a
 * native error screen, and the dark status-bar style. It reuses the suite safe-area vars
 * (`--sat/--sab/--sal/--sar`) and passes no `overlay`, so it does NOT fight the existing shell
 * config (capacitor.config StatusBar `overlaysWebView:true`).
 *
 * Requires `capacitor.config` → `plugins.SplashScreen.launchAutoHide = false` (set) so the splash
 * gate controls the hand-off.
 */
export default function MobileShell({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // style:"dark" = light icons for the dark header. Call again on a theme toggle to re-style.
    void setupMobileChrome({ style: 'dark' })
  }, [])
  return (
    <MobileErrorBoundary>
      <OfflineGuard>
        <MobileSplashGate splash={<CbSplash />}>{children}</MobileSplashGate>
      </OfflineGuard>
    </MobileErrorBoundary>
  )
}
