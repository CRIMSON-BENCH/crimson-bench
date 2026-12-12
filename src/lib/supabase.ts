import { createClient } from '@supabase/supabase-js'

// Public, browser-safe values (anon key is meant to be exposed; RLS protects data).
// Override via env if the backend ever moves.
// OWNER FLAG: the hardcoded fallback project ref below (vlnnwejmnmccpqvznsbw) differs from the
// ref named in db/schema.sql (cgdzcmehbqlngrqcorxg). Confirm the canonical shared Supabase
// project and set NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY in each app's env so
// the fallback is never used in production. Server-side clients already read SUPABASE_URL /
// SUPABASE_SERVICE_ROLE_KEY from env only.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://vlnnwejmnmccpqvznsbw.supabase.co'
const anon =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZsbm53ZWptbm1jY3Bxdnpuc2J3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzNDYzNzgsImV4cCI6MjA5NTkyMjM3OH0.Kz_KBrT02YhGJgPQMMYNseeomBG3HaCxwX6H74fzJg8'

export const supabase = createClient(url, anon, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})
