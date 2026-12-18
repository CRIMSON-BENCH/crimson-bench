import { NextResponse } from 'next/server'
import { requireUser } from '@crimson-bench/core/auth'
import { clerkClient } from '@clerk/nextjs/server'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/account/delete — permanent, in-app account deletion (Apple App Store Guideline
// 5.1.1(v): any app with account creation must offer in-app account deletion). This is the
// authoritative server action behind the Account → Delete Account button, and it runs inside the
// iOS WebView (plain fetch; no native bridge). The App Review notes point reviewers here.
//
// Clerk is the shared SSO identity for the whole suite (BUILD-SPEC §3.2), so deleting the Clerk
// user removes the account everywhere. We ALSO erase this user's rows from the shared operational
// Postgres schema (db/schema.sql), keyed by user_id across every app_id — the data belongs to the
// identity that is being erased, not to one app.
//
// Order is privacy-first: (1) best-effort erase of the data rows via the service role, then
// (2) the authoritative Clerk identity delete. Each DB delete is wrapped so a table that isn't
// provisioned yet never blocks the account deletion, and everything degrades gracefully when the
// service role / Clerk secret aren't wired (same posture as the rest of the API layer).

/** The service-role Supabase client (bypasses RLS), or null until it's wired. */
function serviceClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
}

export async function POST(req: Request) {
  let userId: string
  try {
    userId = await requireUser()
  } catch {
    return NextResponse.json({ error: 'not_authenticated' }, { status: 401 })
  }

  // Confirmation guard (defense-in-depth; the UI also requires the user to type DELETE). A bare
  // POST without an explicit confirm never deletes an account.
  let confirm = false
  try {
    const body = (await req.json()) as { confirm?: boolean }
    confirm = body?.confirm === true
  } catch {
    confirm = false
  }
  if (!confirm) {
    return NextResponse.json({ error: 'confirmation_required' }, { status: 400 })
  }

  const clerk = await clerkClient().catch(() => null)

  // Capture the verified primary email first (best-effort) so we can also clear email-keyed
  // marketing rows (`leads`) that aren't tied to a user_id.
  let email = ''
  try {
    if (clerk) {
      const u = await clerk.users.getUser(userId)
      email =
        u.emailAddresses.find((e) => e.id === u.primaryEmailAddressId)?.emailAddress ||
        u.emailAddresses[0]?.emailAddress ||
        ''
    }
  } catch {
    /* ignore — email cleanup is best-effort */
  }

  // 1) Erase this user's rows from the shared operational schema. user_id-keyed tables are cleared
  //    across all app_ids (the Clerk identity spans the suite); referrals use referred_user_id;
  //    leads are email-keyed. Best-effort: a missing table must not block the deletion.
  const sb = serviceClient()
  if (sb) {
    const deletions = [
      sb.from('entitlements').delete().eq('user_id', userId),
      sb.from('purchases').delete().eq('user_id', userId),
      sb.from('api_keys').delete().eq('user_id', userId),
      sb.from('legal_consents').delete().eq('user_id', userId),
      sb.from('ai_usage').delete().eq('user_id', userId),
      sb.from('generations').delete().eq('user_id', userId),
      sb.from('referrals').delete().eq('referred_user_id', userId),
    ]
    if (email) deletions.push(sb.from('leads').delete().eq('email', email))
    await Promise.allSettled(deletions.map((q) => Promise.resolve(q)))
  }

  // 2) Delete the Clerk identity — the authoritative step. The shared token wallet is a separate
  //    service with no per-user purge API; any residual balance for a now-deleted id is inert.
  if (!clerk) {
    return NextResponse.json(
      { error: 'not_configured', message: 'Account service is unavailable right now. Please try again shortly.' },
      { status: 503 }
    )
  }
  try {
    await clerk.users.deleteUser(userId)
  } catch {
    return NextResponse.json(
      { error: 'delete_failed', message: 'We could not finish deleting your account. Please try again.' },
      { status: 500 }
    )
  }

  return NextResponse.json({ deleted: true })
}
