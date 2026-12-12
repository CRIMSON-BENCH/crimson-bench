import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { APP_ID } from '@/lib/app'

// Server-side read of a user's entitlement for this app. The `plan` is a tier id
// (free/starter/…/enterprise) OR a stack id; `unlockedAppIdsForPlan` resolves it to apps.
// Degrades to free when the entitlements table isn't wired. Shared by /account and APIs.
// (Client-side Pro gating lives in '@/lib/entitlement' — useIsPro — kept separate.)

export async function getUserPlan(userId: string): Promise<{ pro: boolean; plan: string }> {
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !key) return { pro: false, plan: 'free' }
    const sb = createClient(url, key, { auth: { persistSession: false } })
    const { data } = await sb
      .from('entitlements')
      .select('pro, plan')
      .eq('user_id', userId)
      .eq('app_id', APP_ID)
      .maybeSingle()
    return { pro: !!data?.pro, plan: (data?.plan as string) || 'free' }
  } catch {
    return { pro: false, plan: 'free' }
  }
}
