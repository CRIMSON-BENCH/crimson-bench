import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { requireUser } from '@crimson-bench/core/auth'
import { APP_ID } from '@/lib/app'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** The signed-in user's entitlement for this app. Drives Pro gating client-side. */
export async function GET() {
  let userId: string
  try {
    userId = await requireUser()
  } catch {
    return NextResponse.json({ error: 'not_authenticated' }, { status: 401 })
  }

  let pro = false
  let plan = 'free'
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (url && key) {
      const sb = createClient(url, key, { auth: { persistSession: false } })
      const { data } = await sb
        .from('entitlements')
        .select('pro, plan')
        .eq('user_id', userId)
        .eq('app_id', APP_ID)
        .maybeSingle()
      if (data) {
        pro = !!data.pro
        plan = (data.plan as string) || 'free'
      }
    }
  } catch {
    /* table may not exist yet → treat as free */
  }

  return NextResponse.json({ pro, plan })
}
