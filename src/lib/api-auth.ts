import 'server-only'
import { createClient } from '@supabase/supabase-js'

// Public API / MCP auth (BUILD-SPEC §3.9): a Bearer API key resolves to the Clerk user id
// that owns it, so usage meters against that user's token wallet exactly like in-app AI.
// Keys live in Supabase `api_keys` (key, user_id, active). Graceful when unconfigured.

export async function resolveApiKeyUser(req: Request): Promise<string | null> {
  const auth = req.headers.get('authorization') || ''
  const m = auth.match(/^Bearer\s+(.+)$/i)
  if (!m) return null
  const key = m[1].trim()
  if (!key) return null
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const skey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !skey) return null
    const sb = createClient(url, skey, { auth: { persistSession: false } })
    const { data } = await sb.from('api_keys').select('user_id, active').eq('key', key).maybeSingle()
    if (data && data.active !== false && data.user_id) return data.user_id as string
    return null
  } catch {
    return null
  }
}
