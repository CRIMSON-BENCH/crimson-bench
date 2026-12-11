import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { requireUser } from '@crimson-bench/core/auth'
import { resolveAssetDownloadUrl, blobConfigured } from '@/lib/blob'
import { APP_ID } from '@/lib/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Paid-asset delivery (BUILD-SPEC §3.5): NEVER anonymous. A download is issued only after a
// Clerk sign-in AND a Stripe entitlement check, then served via a short-lived signed Vercel
// Blob URL. Fails closed (401/402/404) — a missing table or asset never leaks a file.

async function isEntitled(userId: string, slug: string): Promise<boolean> {
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) return false
    const sb = createClient(url, key, { auth: { persistSession: false } })
    // Pro/Business+ unlocks the vault of downloadable toolkits.
    const { data: ent } = await sb.from('entitlements').select('pro').eq('user_id', userId).eq('app_id', APP_ID).maybeSingle()
    if (ent?.pro) return true
    // Otherwise require an explicit one-time purchase of this product.
    const { data: purchase } = await sb.from('purchases').select('product_id').eq('user_id', userId).eq('product_id', slug).maybeSingle()
    return !!purchase
  } catch {
    return false
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!/^[a-z0-9-]+$/i.test(slug)) return NextResponse.json({ error: 'bad_slug' }, { status: 400 })

  let userId: string
  try {
    userId = await requireUser()
  } catch {
    return NextResponse.json({ error: 'sign_in' }, { status: 401 })
  }

  if (!(await isEntitled(userId, slug))) {
    return NextResponse.json({ error: 'not_entitled' }, { status: 402 })
  }
  if (!blobConfigured()) return NextResponse.json({ error: 'download_unconfigured' }, { status: 503 })

  const signed = await resolveAssetDownloadUrl(`products/${slug}.zip`)
  if (!signed) return NextResponse.json({ error: 'asset_missing' }, { status: 404 })
  // Redirect to the short-lived signed URL (never returns a permanent public link).
  return NextResponse.redirect(signed)
}
