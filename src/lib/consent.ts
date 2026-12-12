import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { buildConsentRecord, CLICKWRAP_VERSION } from '@crimson-bench/core/legal'
import { APP_ID } from '@/lib/app'

export { CLICKWRAP_VERSION }

// Per-purchase clickwrap acceptance (CB-EMAIL-CATALOG / BUILD-SPEC §3.6). Recorded to
// legal_consents with kind 'purchase', versioned via @crimson-bench/core/legal, and tied to the
// order ref so acceptance of a specific Terms version is auditable per purchase. Best-effort:
// never throws, returns whether it persisted.
export async function recordPurchaseConsent(args: {
  userId: string
  ref: string
  ip?: string
  userAgent?: string
}): Promise<boolean> {
  const record = buildConsentRecord({
    userId: args.userId,
    appId: APP_ID,
    context: 'purchase',
    ref: args.ref,
    ip: args.ip,
    userAgent: args.userAgent,
  })
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) return false
    const sb = createClient(url, key, { auth: { persistSession: false } })
    const { error } = await sb.from('legal_consents').insert({
      user_id: record.userId,
      app_id: record.appId ?? APP_ID,
      kind: 'purchase',
      version: record.version,
      accepted_at: record.acceptedAt,
      ref: record.ref ?? null,
      ip: record.ip ?? null,
      user_agent: record.userAgent ?? null,
    })
    return !error
  } catch {
    return false
  }
}
