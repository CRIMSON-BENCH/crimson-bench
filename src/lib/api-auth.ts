import 'server-only'
import { createHash } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

// Public API / MCP auth (BUILD-SPEC §3.9): a Bearer API key resolves to the Clerk user id
// that owns it. Keys are HASH-based — we store only the SHA-256 hash (never the raw key), so
// a DB leak never exposes usable keys. Usage meters against that user's token wallet.

export async function resolveApiKeyUser(req: Request): Promise<string | null> {
  const auth = req.headers.get('authorization') || ''
  const m = auth.match(/^Bearer\s+(.+)$/i)
  if (!m) return null
  const raw = m[1].trim()
  if (!raw) return null
  const keyHash = createHash('sha256').update(raw).digest('hex')
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const skey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !skey) return null
    const sb = createClient(url, skey, { auth: { persistSession: false } })
    const { data } = await sb.from('api_keys').select('user_id, active').eq('key_hash', keyHash).maybeSingle()
    if (data && data.active !== false && data.user_id) {
      // Best-effort usage timestamp (fire-and-forget; never blocks the request).
      sb.from('api_keys').update({ last_used_at: new Date().toISOString() }).eq('key_hash', keyHash).then(
        () => {},
        () => {}
      )
      return data.user_id as string
    }
    return null
  } catch {
    return null
  }
}
