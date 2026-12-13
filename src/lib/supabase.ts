import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Canonical shared project: crimson-bench-portfolio (ref cgdzcmehbqlngrqcorxg, us-east-1) —
// the one named in db/schema.sql. The previous drifting hardcoded fallback project ref and its
// matching anon JWT are removed so production can never silently point at the wrong project.
// The anon key is browser-safe (RLS protects data) but is no longer
// hardcoded — set NEXT_PUBLIC_SUPABASE_ANON_KEY in each app's env. Clerk is the only auth
// (BUILD-SPEC §3.2), so this browser client is for RLS-guarded reads only; server code reads
// SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY from env.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://cgdzcmehbqlngrqcorxg.supabase.co'
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

/** The browser Supabase client, or null until NEXT_PUBLIC_SUPABASE_ANON_KEY is set (no bogus key
 *  is baked in). Callers guard on null rather than ship a client bound to the wrong project. */
export const supabase: SupabaseClient | null = anon
  ? createClient(url, anon, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null
