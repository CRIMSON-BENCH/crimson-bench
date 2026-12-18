import { NextResponse, type NextRequest, type NextFetchEvent, type NextMiddleware } from 'next/server'
import { createProtectedMiddleware } from '@crimson-bench/core/auth'
import { isIosCompanion, isCommercePage, isCommerceApi } from '@/lib/companion'

// Clerk is the only auth (BUILD-SPEC §3.2). This app roots the shared org (CB_SSO_ORG_ID).
// When CLERK_SECRET_KEY is unset (e.g. before the owner provisions keys) the auth layer is a
// pass-through so the public SEO site still builds and serves — no auth, no error.
const clerkConfigured = !!process.env.CLERK_SECRET_KEY

const protectedRoutes = ['/command(.*)', '/dashboard(.*)', '/admin(.*)', '/account(.*)', '/workspace(.*)']

const auth: NextMiddleware | null = clerkConfigured ? createProtectedMiddleware(protectedRoutes) : null

// Free-companion gate (Apple Guideline 3.1.1): on the iOS WebView UA, redirect the dedicated
// commerce/storefront pages to /companion and hard-403 the purchase APIs, BEFORE auth runs.
// Android and the normal web fall straight through to the auth layer with full commerce.
export default function middleware(req: NextRequest, event: NextFetchEvent) {
  if (isIosCompanion(req.headers.get('user-agent'))) {
    const { pathname } = req.nextUrl
    if (isCommerceApi(pathname)) {
      return NextResponse.json(
        { error: 'unavailable_in_app', message: 'Purchases are managed on the web at crimsonbench.com.' },
        { status: 403 }
      )
    }
    if (isCommercePage(pathname)) {
      const url = req.nextUrl.clone()
      url.pathname = '/companion'
      url.search = ''
      return NextResponse.redirect(url)
    }
  }
  return auth ? auth(req, event) : NextResponse.next()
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
