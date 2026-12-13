import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { APP_ID } from '@/lib/app'

// Public API / MCP key minting (§3.9). We store ONLY the SHA-256 hash + a short display prefix;
// the raw key is returned once at creation and never persisted. One key authenticates every MCP
// tool and the public REST API, metered to the owner's wallet. Service-role only (RLS, no policy).

function admin() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
}

export function keysConfigured(): boolean {
  return !!((process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL) && process.env.SUPABASE_SERVICE_ROLE_KEY)
}

export interface KeyInfo {
  prefix: string
  name: string | null
  createdAt: string
  lastUsedAt: string | null
  active: boolean
}

/** Mint a new key. Returns the raw key ONCE (caller must show it immediately). */
export async function mintApiKey(userId: string, name?: string): Promise<{ key: string; prefix: string } | null> {
  const db = admin()
  if (!db) return null
  const raw = 'cb_live_' + randomBytes(24).toString('hex')
  const key_hash = createHash('sha256').update(raw).digest('hex')
  const key_prefix = raw.slice(0, 16)
  const { error } = await db.from('api_keys').insert({
    key_hash,
    key_prefix,
    name: name?.slice(0, 60) || 'API key',
    user_id: userId,
    app_id: APP_ID,
    active: true,
  })
  if (error) return null
  return { key: raw, prefix: key_prefix }
}

/** The user's keys (prefixes only — raw keys are never stored). */
export async function listApiKeys(userId: string): Promise<KeyInfo[]> {
  const db = admin()
  if (!db) return []
  const { data } = await db
    .from('api_keys')
    .select('key_prefix,name,created_at,last_used_at,active')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(25)
  return (data ?? []).map((r) => ({
    prefix: r.key_prefix as string,
    name: (r.name as string) ?? null,
    createdAt: r.created_at as string,
    lastUsedAt: (r.last_used_at as string) ?? null,
    active: r.active !== false,
  }))
}
