import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { APP_ID } from '@/lib/app'

// Persisted AI outputs — the user's Workspace (flagship: the hub becomes a stateful operating
// console, not a stateless site). Every metered AI answer the user runs through the hub is saved
// here so it can be revisited, copied, and continued. Service-role only (RLS on, no public
// policy), app_id-scoped. No-ops when Supabase isn't wired, so the Dashboard and Workspace render
// (empty) with zero secrets — identical posture to the ai_usage ledger.

function admin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
}

export interface SavedGeneration {
  id: string
  feature: string
  title: string
  input: string | null
  output: string
  model: string | null
  created_at: string
}

/** Save one AI output. Best-effort: never throws, never blocks the caller (like logAiUsage). */
export async function saveGeneration(g: {
  userId: string
  feature: string
  title?: string | null
  input?: string | null
  output: string
  model?: string | null
}): Promise<void> {
  try {
    const db = admin()
    if (!db) return
    const output = String(g.output || '').trim()
    if (!output) return
    const title = String(g.title || g.input || g.feature || 'Untitled').trim().slice(0, 140)
    await db.from('generations').insert({
      app_id: APP_ID,
      user_id: g.userId,
      feature: g.feature,
      title,
      input: g.input ? String(g.input).slice(0, 4000) : null,
      output: output.slice(0, 20000),
      model: g.model ?? null,
    })
  } catch {
    /* best-effort */
  }
}

/** The user's saved outputs for this app, newest first. `configured:false` when the table/DB
 *  isn't wired yet, so the UI can show a graceful "coming online" state instead of an error. */
export async function listGenerations(
  userId: string,
  limit = 50
): Promise<{ configured: boolean; items: SavedGeneration[] }> {
  const db = admin()
  if (!db) return { configured: false, items: [] }
  try {
    const { data, error } = await db
      .from('generations')
      .select('id,feature,title,input,output,model,created_at')
      .eq('user_id', userId)
      .eq('app_id', APP_ID)
      .order('created_at', { ascending: false })
      .limit(limit)
    if (error) return { configured: false, items: [] }
    return { configured: true, items: (data ?? []) as SavedGeneration[] }
  } catch {
    return { configured: false, items: [] }
  }
}

/** Delete one saved output the user owns. Returns true on success. */
export async function deleteGeneration(userId: string, id: string): Promise<boolean> {
  const db = admin()
  if (!db) return false
  try {
    const { error } = await db
      .from('generations')
      .delete()
      .eq('user_id', userId)
      .eq('app_id', APP_ID)
      .eq('id', id)
    return !error
  } catch {
    return false
  }
}
