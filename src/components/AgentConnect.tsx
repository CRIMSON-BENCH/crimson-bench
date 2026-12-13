'use client'

import { useEffect, useState } from 'react'

interface KeyInfo {
  prefix: string
  name: string | null
  createdAt: string
  active: boolean
}

function Copy({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setDone(true)
          setTimeout(() => setDone(false), 1500)
        } catch {
          /* clipboard unavailable */
        }
      }}
      className="text-[11px] font-mono border border-slate-300 dark:border-slate-700 rounded px-2 py-0.5 text-slate-600 dark:text-slate-300 hover:border-[#B01C24]"
    >
      {done ? 'Copied' : label}
    </button>
  )
}

export default function AgentConnect({
  agentName,
  toolName,
  mcp,
  plugin,
}: {
  agentName: string
  toolName: string
  mcp: boolean
  plugin: boolean
}) {
  const [origin, setOrigin] = useState('https://crimsonbench.com')
  const [keys, setKeys] = useState<KeyInfo[] | null>(null)
  const [auth, setAuth] = useState<'unknown' | 'anon' | 'ok'>('unknown')
  const [configured, setConfigured] = useState(true)
  const [minting, setMinting] = useState(false)
  const [fresh, setFresh] = useState<string | null>(null)

  useEffect(() => {
    setOrigin(window.location.origin)
    fetch('/api/keys')
      .then(async (r) => (r.status === 401 ? { anon: true } : r.json()))
      .then((d) => {
        if (d?.anon) return setAuth('anon')
        setAuth('ok')
        setConfigured(d?.configured !== false)
        setKeys(d?.keys ?? [])
      })
      .catch(() => setAuth('anon'))
  }, [])

  const endpoint = `${origin}/api/mcp`
  const mcpConfig = `{
  "mcpServers": {
    "crimson-bench": {
      "url": "${endpoint}",
      "headers": { "Authorization": "Bearer YOUR_KEY" }
    }
  }
}`
  const curl = `curl -s ${endpoint} \\
  -H "Authorization: Bearer YOUR_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"${toolName}","arguments":{"input":"..."}}}'`

  async function mint() {
    if (minting) return
    setMinting(true)
    setFresh(null)
    try {
      const r = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: `${agentName} — MCP` }),
      })
      const d = (await r.json().catch(() => null)) as { key?: string; prefix?: string; error?: string } | null
      if (d?.key) {
        setFresh(d.key)
        setKeys((prev) => [{ prefix: d.prefix || d.key!.slice(0, 16), name: `${agentName} — MCP`, createdAt: new Date().toISOString(), active: true }, ...(prev ?? [])])
      } else if (d?.error === 'unconfigured') {
        setConfigured(false)
      }
    } catch {
      /* ignore */
    } finally {
      setMinting(false)
    }
  }

  if (!mcp && !plugin) return null

  return (
    <section className="mb-12 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-950 p-6">
      <h2 className="font-mono text-xs tracking-widest uppercase text-[#B01C24] mb-1">Use it anywhere</h2>
      <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
        Run <span className="font-medium text-slate-900 dark:text-white">{agentName}</span> in your browser above, or call it
        {mcp ? ' as an MCP tool' : ''}{mcp && plugin ? ' and' : ''}{plugin ? ' as a Claude plugin' : ''} from your own stack.
        One API key works for every agent; runs meter against your shared wallet.
      </p>

      {/* API key */}
      <div className="mb-6">
        <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">Your API key</p>
        {auth === 'anon' && (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            <a href="/sign-in" className="text-[#B01C24] underline">Sign in</a> to generate a key.
          </p>
        )}
        {auth === 'ok' && !configured && (
          <p className="text-sm text-slate-500 dark:text-slate-400">Key provisioning lights up once the backend is wired.</p>
        )}
        {auth === 'ok' && configured && (
          <div className="space-y-3">
            <button onClick={mint} disabled={minting} className="btn-crimson py-2 px-4 text-sm disabled:opacity-50">
              {minting ? 'Generating…' : 'Generate API key'}
            </button>
            {fresh && (
              <div className="rounded border border-[#B01C24]/40 bg-[#B01C24]/5 dark:bg-[#B01C24]/10 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-1">Copy it now — it&apos;s shown once and never stored.</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 min-w-0 truncate font-mono text-xs text-slate-900 dark:text-white">{fresh}</code>
                  <Copy text={fresh} label="Copy key" />
                </div>
              </div>
            )}
            {keys && keys.length > 0 && (
              <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                {keys.slice(0, 4).map((k, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <code className="font-mono">{k.prefix}…</code>
                    <span>· {k.name || 'API key'}</span>
                    {!k.active && <span className="text-slate-400">(revoked)</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* MCP config */}
      {mcp && (
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">MCP server · tool <code className="font-mono text-[#B01C24]">{toolName}</code></p>
            <Copy text={mcpConfig} label="Copy config" />
          </div>
          <pre className="overflow-x-auto rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 text-[11px] leading-relaxed text-slate-800 dark:text-slate-200"><code>{mcpConfig}</code></pre>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Endpoint: <code className="font-mono">{endpoint}</code> · JSON-RPC 2.0 · Bearer key.</p>
        </div>
      )}

      {/* Direct call */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Call it directly</p>
          <Copy text={curl} label="Copy curl" />
        </div>
        <pre className="overflow-x-auto rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 text-[11px] leading-relaxed text-slate-800 dark:text-slate-200"><code>{curl}</code></pre>
      </div>
    </section>
  )
}
