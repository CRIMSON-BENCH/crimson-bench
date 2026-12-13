import { NextResponse } from 'next/server'
import { toolCatalog } from '@/lib/api-tools'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Public REST API (BUILD-SPEC §3.9): list every runnable tool — the catalog agents plus the
 *  Company-in-a-Box / Instant-Company / fractional-scope generators — so REST exposes exactly
 *  what the MCP server does. Browsing is free; running a tool costs tokens. */
export async function GET() {
  return NextResponse.json({
    tools: toolCatalog().map((t) => ({
      name: t.name,
      label: t.label,
      kind: t.kind,
      description: t.description,
      inputLabel: t.inputLabel,
      run: '/api/v1/tools/run',
    })),
  })
}
