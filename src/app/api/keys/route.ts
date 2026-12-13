import { NextResponse } from 'next/server'
import { requireUser } from '@crimson-bench/core/auth'
import { mintApiKey, listApiKeys, keysConfigured } from '@/lib/api-keys'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** List the signed-in user's API keys (prefixes only). */
export async function GET() {
  let userId: string
  try {
    userId = await requireUser()
  } catch {
    return NextResponse.json({ error: 'not_authenticated' }, { status: 401 })
  }
  return NextResponse.json({ configured: keysConfigured(), keys: await listApiKeys(userId) })
}

/** Mint a new API key — the raw key is returned once and never stored. */
export async function POST(req: Request) {
  let userId: string
  try {
    userId = await requireUser()
  } catch {
    return NextResponse.json({ error: 'not_authenticated' }, { status: 401 })
  }
  const body = (await req.json().catch(() => null)) as { name?: string } | null
  const minted = await mintApiKey(userId, body?.name)
  if (!minted) return NextResponse.json({ error: 'unconfigured' }, { status: 503 })
  return NextResponse.json({ key: minted.key, prefix: minted.prefix })
}
