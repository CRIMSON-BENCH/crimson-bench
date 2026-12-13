import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { requireUser } from '@crimson-bench/core/auth'
import { referralCodeFor, referralLink, REFERRAL_REWARD } from '@/lib/referral'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** The signed-in user's portfolio-wide referral code, link, and confirmed-referral count. */
export async function GET(req: Request) {
  let userId: string
  try {
    userId = await requireUser()
  } catch {
    return NextResponse.json({ error: 'not_authenticated' }, { status: 401 })
  }

  const code = referralCodeFor(userId)
  const origin = new URL(req.url).origin
  const link = referralLink(code, origin)

  let referred = 0
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (url && key) {
      const sb = createClient(url, key, { auth: { persistSession: false } })
      const { count } = await sb
        .from('referrals')
        .select('id', { count: 'exact', head: true })
        .eq('code', code)
      referred = count ?? 0
    }
  } catch {
    /* table may not exist yet → 0 */
  }

  return NextResponse.json({ code, link, referred, reward: REFERRAL_REWARD })
}
