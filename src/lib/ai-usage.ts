import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { APP_ID } from '@/lib/app'

// Cross-app AI usage ledger. Every metered spend (any of the seven apps, when they log to the
// shared Supabase) writes one row here; the mothership wallet reads it back as the portfolio-wide
// burn dashboard. Service-role only (RLS on, no public policy). No-ops when unconfigured so the
// AI paths and the storefront keep working with zero secrets.

function admin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
}

export interface UsageEvent {
  userId: string
  feature: string
  tokens: number
  model?: string | null
  ref?: string | null
  appId?: string
}

/** Record one metered spend. Best-effort: never throws, never blocks the caller. */
export async function logAiUsage(e: UsageEvent): Promise<void> {
  try {
    const db = admin()
    if (!db) return
    await db.from('ai_usage').insert({
      app_id: e.appId ?? APP_ID,
      user_id: e.userId,
      feature: e.feature,
      tokens: Math.max(0, Math.round(e.tokens || 0)),
      model: e.model ?? null,
      ref: e.ref ?? null,
    })
  } catch {
    /* best-effort */
  }
}

export interface UsageSummary {
  configured: boolean
  last7dTokens: number
  last30dTokens: number
  byApp: { appId: string; tokens: number }[]
  byFeature: { feature: string; tokens: number }[]
  daily: { date: string; tokens: number }[]
  recent: { feature: string; appId: string; tokens: number; model: string | null; at: string }[]
}

const EMPTY: UsageSummary = {
  configured: false,
  last7dTokens: 0,
  last30dTokens: 0,
  byApp: [],
  byFeature: [],
  daily: [],
  recent: [],
}

interface Row {
  app_id: string
  feature: string
  tokens: number
  model: string | null
  created_at: string
}

/** 30-day cross-app usage summary for one user, aggregated for the burn dashboard. */
export async function getUsageSummary(userId: string): Promise<UsageSummary> {
  const db = admin()
  if (!db) return EMPTY
  const since = new Date(Date.now() - 30 * 86400_000)
  const { data, error } = await db
    .from('ai_usage')
    .select('app_id,feature,tokens,model,created_at')
    .eq('user_id', userId)
    .gte('created_at', since.toISOString())
    .order('created_at', { ascending: false })
    .limit(2000)
  if (error) return EMPTY
  const rows = (data ?? []) as Row[]

  const now = Date.now()
  const sevenAgo = now - 7 * 86400_000
  let last7 = 0
  let last30 = 0
  const byApp = new Map<string, number>()
  const byFeature = new Map<string, number>()
  const byDay = new Map<string, number>()

  for (const r of rows) {
    const t = Math.max(0, r.tokens || 0)
    const ts = new Date(r.created_at).getTime()
    last30 += t
    if (ts >= sevenAgo) last7 += t
    byApp.set(r.app_id, (byApp.get(r.app_id) || 0) + t)
    byFeature.set(r.feature, (byFeature.get(r.feature) || 0) + t)
    const day = r.created_at.slice(0, 10)
    byDay.set(day, (byDay.get(day) || 0) + t)
  }

  // Fill a continuous 30-day daily series (oldest → newest) so the chart has no gaps.
  const daily: { date: string; tokens: number }[] = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now - i * 86400_000).toISOString().slice(0, 10)
    daily.push({ date: d, tokens: byDay.get(d) || 0 })
  }

  const topByApp = [...byApp.entries()]
    .map(([appId, tokens]) => ({ appId, tokens }))
    .sort((a, b) => b.tokens - a.tokens)
  const topByFeature = [...byFeature.entries()]
    .map(([feature, tokens]) => ({ feature, tokens }))
    .sort((a, b) => b.tokens - a.tokens)
    .slice(0, 6)
  const recent = rows.slice(0, 8).map((r) => ({
    feature: r.feature,
    appId: r.app_id,
    tokens: Math.max(0, r.tokens || 0),
    model: r.model,
    at: r.created_at,
  }))

  return {
    configured: true,
    last7dTokens: last7,
    last30dTokens: last30,
    byApp: topByApp,
    byFeature: topByFeature,
    daily,
    recent,
  }
}
