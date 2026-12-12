import { NextResponse } from 'next/server'
import { requireUser } from '@crimson-bench/core/auth'
import { getUserPlan } from '@/lib/entitlement-server'
import { unlockedAppIdsForPlan } from '@/lib/suite-bundles'
import { recommendForOwned } from '@/lib/cross-sell'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Personalized cross-sell for the signed-in user: the apps that pair with what they own,
 *  the stack they're partway into, and the all-access upgrade when it beats buying apart. */
export async function GET() {
  let userId: string
  try {
    userId = await requireUser()
  } catch {
    return NextResponse.json({ error: 'not_authenticated' }, { status: 401 })
  }
  const { plan } = await getUserPlan(userId)
  const ownedIds = unlockedAppIdsForPlan(plan)
  return NextResponse.json({ plan, ...recommendForOwned(ownedIds) })
}
