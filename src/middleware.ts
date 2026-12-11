import { NextResponse } from 'next/server'
import { createProtectedMiddleware } from '@crimson-bench/core/auth'

// Clerk is the only auth (BUILD-SPEC §3.2). This app roots the shared org (CB_SSO_ORG_ID).
// When CLERK_SECRET_KEY is unset (e.g. before the owner provisions keys) the middleware
// is a pass-through so the public SEO site still builds and serves — no auth, no error.
const clerkConfigured = !!process.env.CLERK_SECRET_KEY

const protectedRoutes = ['/command(.*)', '/dashboard(.*)', '/admin(.*)', '/account(.*)']

export default clerkConfigured
  ? createProtectedMiddleware(protectedRoutes)
  : function middleware() {
      return NextResponse.next()
    }

// Next requires `config` to be a statically analyzable literal (it cannot read an imported
// binding), so the matcher is inlined here rather than re-exported from cb-core's
// cbMiddlewareConfig. Keep these two in sync.
export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
