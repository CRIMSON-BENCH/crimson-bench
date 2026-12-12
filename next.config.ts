import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Standard Next.js server hosting on Vercel (BUILD-SPEC §1). The ~16K SEO pages
  // stay statically generated / ISR; dropping `output: 'export'` unlocks Clerk
  // middleware, Stripe webhooks, server-side metered Claude, and Blob signed URLs.
  // `trailingSlash` is kept so already-indexed URLs (…/path/) don't move.
  trailingSlash: true,
  images: { unoptimized: true },
  // ESLint 9 flat config (eslint.config.mjs, FlatCompat → next/core-web-vitals) restores the
  // lint gate: `next build` lints and fails on errors. The codebase is clean (187 files, 0
  // problems); the multi-MB generated data modules are ignored in the ESLint config.
  eslint: { ignoreDuringBuilds: false },
}

export default nextConfig
