import { NextResponse } from 'next/server'
import { requireUser } from '@crimson-bench/core/auth'
import { getUsageSummary } from '@/lib/ai-usage'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Cross-app token-burn summary for the signed-in user (last 30 days). Degrades to a
 *  not-configured payload when the usage ledger isn't wired, so the dashboard still renders. */
export async function GET() {
  let userId: string
  try {
    userId = await requireUser()
  } catch {
    return NextResponse.json({ error: 'not_authenticated' }, { status: 401 })
  }
  const summary = await getUsageSummary(userId)
  return NextResponse.json(summary)
}
