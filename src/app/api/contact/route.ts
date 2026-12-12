import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { APP_ID } from '@/lib/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// First-party contact + lead-capture endpoint (canon; no external dependency).
// Stores to Supabase `leads` when configured; always returns ok so the form confirms.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as
    | { firstName?: string; lastName?: string; email?: string; company?: string; message?: string; source?: string; subscribe?: boolean; website?: string }
    | null
  if (!body || !body.email) return NextResponse.json({ ok: false, error: 'email_required' }, { status: 400 })
  // Honeypot: bots fill the hidden `website` field — accept silently, store nothing.
  if (body.website) return NextResponse.json({ ok: true })

  let stored = false
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (url && key) {
      const sb = createClient(url, key, { auth: { persistSession: false } })
      const { error } = await sb.from('leads').insert({
        first_name: body.firstName ?? null,
        last_name: body.lastName ?? null,
        email: body.email,
        company: body.company ?? null,
        message: body.message ?? null,
        source: body.source ?? 'contact',
        subscribe: !!body.subscribe,
        app_id: APP_ID,
        created_at: new Date().toISOString(),
      })
      stored = !error
    }
  } catch {
    /* table may not exist yet; inquiry is still acknowledged */
  }
  return NextResponse.json({ ok: true, stored })
}
