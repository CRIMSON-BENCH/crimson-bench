// Shared client actions for tools: CSV download + AI analysis.
// AI now runs server-side through /api/ai/analyze (metered Claude via @crimson-bench/core/ai).
// Free tools send tier:'free' and get a deterministic template — they NEVER call paid AI (§3.3).

/** Trigger a CSV download of a tool's inputs + results, entirely client-side. */
export function downloadResults(filename: string, rows: [string, string][]) {
  const csv = ['Field,Value', ...rows.map(([k, v]) => `"${k.replace(/"/g, '""')}","${String(v).replace(/"/g, '""')}"`)].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export interface AIPayload {
  tool: string
  inputs: Record<string, number>
  results: Record<string, string>
  question?: string
  /** 'free' → deterministic template (no paid AI). 'pro' → metered Claude. Default 'free'. */
  tier?: 'free' | 'pro'
}

/** POST the scenario to the metered AI route and return its written analysis.
 *  Returns '' when AI isn't provisioned yet or is paused (caller shows a friendly state). */
export async function requestAIAnalysis(payload: AIPayload): Promise<string> {
  const res = await fetch('/api/ai/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (res.status === 401) return 'Sign in to run an AI analysis on your scenario.'
  if (res.status === 402) return 'You’re out of AI tokens — upgrade or top up to run this analysis.'
  if (!res.ok) throw new Error(`AI request failed (${res.status})`)
  const data = await res.json().catch(() => null)
  if (data && data.paused) return 'AI analysis is paused right now — check back shortly.'
  return (data && (data.analysis || data.text)) || ''
}
