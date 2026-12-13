import { NextResponse } from 'next/server'
import { AGENTS } from '@/lib/agents'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Public REST API (§3.9): list the available agents. No key needed to browse; running costs tokens. */
export async function GET() {
  return NextResponse.json({
    agents: AGENTS.map((a) => ({
      slug: a.slug,
      name: a.name,
      category: a.category,
      tagline: a.tagline,
      inputLabel: a.inputLabel,
      run: '/api/v1/agents/run',
    })),
  })
}
