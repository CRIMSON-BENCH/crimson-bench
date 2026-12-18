import { NextResponse } from 'next/server'
import { requireUser } from '@crimson-bench/core/auth'
import { listGenerations, deleteGeneration } from '@/lib/generations'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// The signed-in user's Workspace API. GET lists their saved AI outputs; DELETE removes one.
// Saves happen server-side at generation time (see /api/concierge/run), so there is no public
// write path here. Degrades to { configured:false, items:[] } when the DB isn't wired.

export async function GET() {
  let userId: string
  try {
    userId = await requireUser()
  } catch {
    return NextResponse.json({ error: 'not_authenticated' }, { status: 401 })
  }
  const { configured, items } = await listGenerations(userId)
  return NextResponse.json({ configured, items })
}

export async function DELETE(req: Request) {
  let userId: string
  try {
    userId = await requireUser()
  } catch {
    return NextResponse.json({ error: 'not_authenticated' }, { status: 401 })
  }
  const id = new URL(req.url).searchParams.get('id') || ''
  if (!id) return NextResponse.json({ error: 'missing_id' }, { status: 400 })
  const ok = await deleteGeneration(userId, id)
  return NextResponse.json({ deleted: ok })
}
