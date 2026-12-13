import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { requireUser } from '@crimson-bench/core/auth'
import { buildConsentRecord, LEGAL_VERSION } from '@crimson-bench/core/legal'
import { APP_ID } from '@/lib/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Records a versioned, timestamped legal-consent row for the signed-in user (BUILD-SPEC
 *  §3.6). Idempotent-ish: callers post once per user per LEGAL_VERSION. Persists to
 *  Supabase (DB) when configured; otherwise returns the record without failing. */
export async function POST(req: Request) {
  let userId: string
  try {
    userId = await requireUser()
  } catch {
    return NextResponse.json({ ok: false, error: 'not_authenticated' }, { status: 401 })
  }

  const userAgent = req.headers.get('user-agent') || undefined
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || undefined
  const record = buildConsentRecord({ userId, ip, userAgent, appId: APP_ID })

  let persisted = false
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (url && key) {
      const sb = createClient(url, key, { auth: { persistSession: false } })
      const { error } = await sb.from('legal_consents').insert({
        user_id: record.userId,
        app_id: record.appId ?? APP_ID,
        kind: 'signup',
        version: record.version,
        accepted_at: record.acceptedAt,
        ip: record.ip ?? null,
        user_agent: record.userAgent ?? null,
      })
      persisted = !error
    }
  } catch {
    /* table may not exist yet; the consent is still acknowledged */
  }

  return NextResponse.json({ ok: true, version: LEGAL_VERSION, persisted })
}
