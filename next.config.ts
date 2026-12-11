import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Standard Next.js server hosting on Vercel (BUILD-SPEC §1). The ~16K SEO pages
  // stay statically generated / ISR; dropping `output: 'export'` unlocks Clerk
  // middleware, Stripe webhooks, server-side metered Claude, and Blob signed URLs.
  // `trailingSlash` is kept so already-indexed URLs (…/path/) don't move.
  trailingSlash: true,
  images: { unoptimized: true },
  // The repo's legacy .eslintrc.json cannot be loaded by ESLint 9 during `next build`
  // ("Failed to load config next/core-web-vitals"). Type-checking (tsc) still runs in the
  // build; linting is a separate step. This unblocks the production build.
  eslint: { ignoreDuringBuilds: true },
}

export default nextConfig
