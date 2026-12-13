import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { requireUser } from '@crimson-bench/core/auth'
import { OWNER_USER_IDS } from '@/lib/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Owner-only. Pauses/resumes paid AI for an app (the economics guardrail, §3.3). Persists
 *  the flag to Supabase `app_flags`; AI routes read it before any token-metered Claude call. */
export async function POST(req: Request) {
  let userId: string
  try {
    userId = await requireUser()
  } catch {
    return NextResponse.json({ ok: false, error: 'not_authenticated' }, { status: 401 })
  }
  // Fail-closed, matching the Command Center page layer: when CB_OWNER_USER_IDS is unset the
  // kill-switch is locked for everyone (an empty owner list authorizes no one), never open.
  if (OWNER_USER_IDS.length === 0 || !OWNER_USER_IDS.includes(userId)) {
    return NextResponse.json({ ok: false, error: 'not_authorized' }, { status: 403 })
  }

  const body = (await req.json().catch(() => null)) as { appId?: string; paused?: boolean } | null
  if (!body || typeof body.appId !== 'string' || typeof body.paused !== 'boolean') {
    return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 })
  }

  let persisted = false
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (url && key) {
      const sb = createClient(url, key, { auth: { persistSession: false } })
      const { error } = await sb
        .from('app_flags')
        .upsert(
          { app_id: body.appId, ai_paused: body.paused, updated_at: new Date().toISOString() },
          { onConflict: 'app_id' }
        )
      persisted = !error
    }
  } catch {
    /* table may not exist yet */
  }

  return NextResponse.json({ ok: true, appId: body.appId, paused: body.paused, persisted })
}
