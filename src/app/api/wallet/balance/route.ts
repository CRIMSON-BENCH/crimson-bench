import { NextResponse } from 'next/server'
import { requireUser } from '@crimson-bench/core/auth'
import { getWallet } from '@crimson-bench/core/wallet'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** The signed-in user's shared-wallet token balance. Degrades to { configured:false } when
 *  the wallet service isn't wired, so the storefront renders without it. */
export async function GET() {
  let userId: string
  try {
    userId = await requireUser()
  } catch {
    return NextResponse.json({ error: 'not_authenticated' }, { status: 401 })
  }

  const wallet = getWallet()
  if (!wallet.configured) return NextResponse.json({ configured: false, balance: 0 })
  try {
    const balance = await wallet.balance(userId)
    return NextResponse.json({ configured: true, balance })
  } catch {
    return NextResponse.json({ configured: false, balance: 0 })
  }
}
