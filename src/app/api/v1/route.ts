import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Public API discovery root (BUILD-SPEC §3.9): what's here, how to authenticate, where the
 *  machine-readable specs live. No key needed to read. */
export async function GET() {
  return NextResponse.json({
    name: 'The Crimson Bench API',
    version: '1.0.0',
    auth: 'Bearer API key (cb_...) — mint one in your account; usage meters against your token wallet.',
    endpoints: {
      agents: { list: 'GET /api/v1/agents', run: 'POST /api/v1/agents/run' },
      tools: { list: 'GET /api/v1/tools', run: 'POST /api/v1/tools/run' },
      mcp: 'POST /api/mcp (JSON-RPC 2.0)',
    },
    specs: {
      openapi: '/openapi.json',
      plugin: '/.well-known/ai-plugin.json',
      mcp: '/.well-known/mcp.json',
    },
    docs: '/developers',
  })
}
