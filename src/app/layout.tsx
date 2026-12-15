import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import Providers from '@/components/Providers'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import ConsentRecorder from '@/components/ConsentRecorder'
import EntitlementSync from '@/components/EntitlementSync'
import SignupTracker from '@/components/SignupTracker'
import MobileShell from '@/components/MobileShell'
import PushBootstrap from '@/components/PushBootstrap'
import { CLERK_ENABLED, SITE_URL } from '@/lib/app'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'The Crimson Bench — Ivy League Executive Deployment',
    template: '%s | The Crimson Bench',
  },
  description:
    'Founded in New York City. 25,000+ Ivy League executives. 150,000+ global consultants — scientists, engineers, and ex-military. C-suite deployed within 48 hours.',
  openGraph: {
    siteName: 'The Crimson Bench',
    type: 'website',
    locale: 'en_US',
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
}

// viewport-fit=cover lets env(safe-area-inset-*) resolve to real values inside the Capacitor
// WebView (and on notched mobile browsers), so the app-shell can reserve the Dynamic Island /
// home-indicator insets. Required by the universal mobile safe-area standard.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

// Apply the saved/preferred theme before first paint so dark/light never flashes.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark');}}catch(e){}})();`

// Free-companion gate (Apple Guideline 3.1.1): tag <html> before first paint so the commerce-
// hiding CSS applies with no flash. The iOS shell appends 'CrimsonBenchiOS' to the WebView UA;
// Android appends 'CrimsonBenchAndroid' (Android keeps full commerce, so it only marks the app).
const COMPANION_SCRIPT = `(function(){try{var ua=navigator.userAgent||'';if(ua.indexOf('CrimsonBenchiOS')>-1){document.documentElement.classList.add('ios-companion');}else if(ua.indexOf('CrimsonBenchAndroid')>-1){document.documentElement.classList.add('android-app');}}catch(e){}})();`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: COMPANION_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col" data-app-shell>
        <Providers>
          {CLERK_ENABLED && <ConsentRecorder />}
          {CLERK_ENABLED && <EntitlementSync />}
          {CLERK_ENABLED && <SignupTracker />}
          {/* Headless push + deep-link registration (native only; inert on web). Needs the Clerk JWT. */}
          {CLERK_ENABLED && <PushBootstrap />}
          {/* Native polish (offline / splash / error / status-bar); all no-op on web. */}
          <MobileShell>
            <SiteHeader />
            <main className="flex-1" data-app-shell>{children}</main>
            <SiteFooter />
          </MobileShell>
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
