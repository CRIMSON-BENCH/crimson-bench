import { NextResponse } from 'next/server'
import { isClaudeConfigured } from '@crimson-bench/core/ai'
import { meteredRun } from '@/lib/metered'
import { InsufficientTokensError } from '@crimson-bench/core/wallet'
import { resolveApiKeyUser } from '@/lib/api-auth'
import { aiPausedForApp } from '@/lib/ai-guard'
import { toolCatalog, getToolSystem } from '@/lib/api-tools'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// MCP server (BUILD-SPEC §3.9): JSON-RPC 2.0 over HTTP exposing every Crimson Bench agent +
// the Company-in-a-Box / Instant-Company / fractional-scope generators as tools. tools/call
// runs metered Claude against the Bearer API key's owning user (same wallet as the app). Tools
// and their system prompts come from the shared registry (@/lib/tools), the same source the
// REST /api/v1/tools surface uses — so MCP and REST never drift.

const PROTOCOL = '2024-11-05'

function tools() {
  return toolCatalog().map((t) => ({
    name: t.name,
    description: t.description,
    inputSchema: {
      type: 'object',
      properties: { input: { type: 'string', description: t.inputLabel } },
      required: ['input'],
    },
  }))
}

const rpc = (id: unknown, result: unknown) => ({ jsonrpc: '2.0', id: id ?? null, result })
const rpcErr = (id: unknown, code: number, message: string) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } })

export async function POST(req: Request) {
  const msg = (await req.json().catch(() => null)) as { jsonrpc?: string; id?: unknown; method?: string; params?: { name?: string; arguments?: { input?: unknown } } } | null
  if (!msg || msg.jsonrpc !== '2.0' || !msg.method) {
    return NextResponse.json(rpcErr(null, -32600, 'Invalid Request'), { status: 400 })
  }
  const { id, method, params } = msg

  if (method === 'initialize') {
    return NextResponse.json(rpc(id, { protocolVersion: PROTOCOL, capabilities: { tools: {} }, serverInfo: { name: 'the-crimson-bench', version: '1.0.0' } }))
  }
  if (method === 'ping') return NextResponse.json(rpc(id, {}))
  if (method === 'notifications/initialized') return new NextResponse(null, { status: 202 })
  if (method === 'tools/list') return NextResponse.json(rpc(id, { tools: tools() }))

  if (method === 'tools/call') {
    const userId = await resolveApiKeyUser(req)
    if (!userId) return NextResponse.json(rpcErr(id, -32001, 'Unauthorized: provide a Bearer API key'), { status: 401 })
    const name = params?.name || ''
    const input = (params?.arguments?.input ?? '').toString().trim()
    const system = getToolSystem(name)
    if (!system) return NextResponse.json(rpcErr(id, -32602, 'Unknown tool'))
    if (!input) return NextResponse.json(rpcErr(id, -32602, 'Missing required argument: input'))
    if (await aiPausedForApp()) return NextResponse.json(rpcErr(id, -32000, 'AI is paused for this app'))
    if (!isClaudeConfigured()) return NextResponse.json(rpcErr(id, -32000, 'AI is not configured'))
    try {
      const out = await meteredRun({ tier: 'standard', userId, feature: `mcp:${name}`, system, prompt: input, maxTokens: 900 })
      return NextResponse.json(rpc(id, { content: [{ type: 'text', text: out.text }] }))
    } catch (e) {
      if (e instanceof InsufficientTokensError) return NextResponse.json(rpcErr(id, -32002, 'Insufficient tokens'))
      return NextResponse.json(rpcErr(id, -32603, 'Tool run failed'))
    }
  }

  return NextResponse.json(rpcErr(id, -32601, 'Method not found'))
}

/** Discovery for humans/clients hitting the endpoint with GET. */
export async function GET() {
  return NextResponse.json({ name: 'The Crimson Bench MCP', protocol: PROTOCOL, transport: 'http-jsonrpc', endpoint: '/api/mcp', auth: 'Bearer API key', tools: tools().map((t) => t.name) })
}
