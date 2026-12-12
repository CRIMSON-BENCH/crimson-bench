import Stripe from 'stripe'
import { clerkClient } from '@clerk/nextjs/server'
import { createClient } from '@supabase/supabase-js'
import { StatCard, Card } from '@crimson-bench/core/ui'
import { PORTFOLIO_APPS } from '@/lib/app'
import KillSwitch from './KillSwitch'

export const dynamic = 'force-dynamic'

interface Panel {
  configured: boolean
  value: string
  sub?: string
  note?: string
}

async function getRevenue(): Promise<Panel> {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return { configured: false, value: '—', note: 'Connect Stripe (STRIPE_SECRET_KEY).' }
  try {
    const stripe = new Stripe(key)
    const now = new Date()
    const start = Math.floor(new Date(now.getFullYear(), now.getMonth(), 1).getTime() / 1000)
    const charges = await stripe.charges.list({ created: { gte: start }, limit: 100 })
    const gross = charges.data
      .filter((c) => c.paid && c.status === 'succeeded')
      .reduce((s, c) => s + c.amount, 0)
    return {
      configured: true,
      value: `$${(gross / 100).toLocaleString('en-US', { maximumFractionDigits: 0 })}`,
      sub: 'Gross, month-to-date',
    }
  } catch {
    return { configured: false, value: '—', note: 'Stripe error — verify STRIPE_SECRET_KEY.' }
  }
}

async function getSignups(): Promise<Panel> {
  try {
    const client = await clerkClient()
    const count = await client.users.getCount()
    return { configured: true, value: count.toLocaleString('en-US'), sub: 'Total users (shared Clerk SSO)' }
  } catch {
    return { configured: false, value: '—', note: 'Clerk not reachable.' }
  }
}

function getTraffic(): Panel {
  const configured = !!process.env.VERCEL_ANALYTICS_TOKEN
  return configured
    ? { configured: true, value: 'Live', sub: 'Vercel Analytics connected' }
    : { configured: false, value: '—', note: 'Connect the Vercel Analytics API (VERCEL_ANALYTICS_TOKEN).' }
}

function getAiSpend(): Panel {
  const configured = !!process.env.CB_TOKEN_WALLET_URL
  return configured
    ? { configured: true, value: 'Live', sub: 'Token-wallet telemetry connected' }
    : { configured: false, value: '—', note: 'Connect the token wallet (CB_TOKEN_WALLET_URL).' }
}

/** Read the per-app paid-AI pause flags from Supabase (best-effort; all live if unset). */
async function getKillSwitches(): Promise<Record<string, boolean>> {
  const out: Record<string, boolean> = {}
  try {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const skey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (url && skey) {
      const sb = createClient(url, skey, { auth: { persistSession: false } })
      const { data } = await sb.from('app_flags').select('app_id, ai_paused')
      for (const row of data ?? []) out[row.app_id as string] = !!row.ai_paused
    }
  } catch {
    /* table may not exist yet */
  }
  return out
}

function StatPanel({ label, panel }: { label: string; panel: Panel }) {
  if (panel.configured) {
    return <StatCard value={panel.value} label={label} sublabel={panel.sub} />
  }
  return (
    <Card>
      <div className="text-3xl font-semibold tracking-tight text-slate-400 dark:text-slate-600">—</div>
      <div className="text-sm text-slate-700 dark:text-slate-300 mt-1">{label}</div>
      <div className="text-xs text-amber-600 dark:text-amber-400 mt-1">{panel.note}</div>
    </Card>
  )
}

export default async function CommandPage() {
  const [revenue, signups] = await Promise.all([getRevenue(), getSignups()])
  const traffic = getTraffic()
  const aiSpend = getAiSpend()
  const flags = await getKillSwitches()

  return (
    <div className="space-y-10">
      <section>
        <h2 className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-4">
          Portfolio at a glance
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatPanel label="Revenue (MTD)" panel={revenue} />
          <StatPanel label="Signups" panel={signups} />
          <StatPanel label="Traffic" panel={traffic} />
          <StatPanel label="AI spend monitor" panel={aiSpend} />
        </div>
      </section>

      <section>
        <h2 className="font-mono text-xs tracking-widest uppercase text-slate-500 dark:text-slate-400 mb-1">
          Economics guardrail — paid-AI kill-switch
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 max-w-2xl">
          One click pauses paid AI for any app the moment spend outruns revenue. Free, deterministic
          features keep working — only token-metered Claude calls are halted (BUILD-SPEC §3.3).
        </p>
        <KillSwitch apps={PORTFOLIO_APPS.map((a) => ({ id: a.id, name: a.name }))} initial={flags} />
      </section>
    </div>
  )
}
