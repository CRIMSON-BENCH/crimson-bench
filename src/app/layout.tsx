import type { Metadata } from 'next'
import './globals.css'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import Providers from '@/components/Providers'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import ConsentRecorder from '@/components/ConsentRecorder'
import EntitlementSync from '@/components/EntitlementSync'
import { CLERK_ENABLED } from '@/lib/app'

export const metadata: Metadata = {
  metadataBase: new URL('https://www.crimsonbench.com'),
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

// Apply the saved/preferred theme before first paint so dark/light never flashes.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark');}}catch(e){}})();`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col">
        <Providers>
          {CLERK_ENABLED && <ConsentRecorder />}
          {CLERK_ENABLED && <EntitlementSync />}
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
