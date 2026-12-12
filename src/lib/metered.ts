import 'server-only'
import { meteredGenerate } from '@crimson-bench/core/ai'
import { logAiUsage } from '@/lib/ai-usage'

type MeteredOpts = Parameters<typeof meteredGenerate>[0]

/**
 * Thin wrapper over cb-core `meteredGenerate`. On every successful metered call it records a
 * usage-ledger row (best-effort) so the shared wallet's cross-app burn dashboard has real data.
 * Logging never blocks or fails the AI response. Free/unconfigured paths never reach here, so
 * only genuine paid spend is logged. Single choke point for metering → also the place Lane 8
 * can hang additional economics guards.
 */
export async function meteredRun<T = unknown>(opts: MeteredOpts) {
  const out = await meteredGenerate<T>(opts)
  void logAiUsage({
    userId: opts.userId,
    feature: opts.feature,
    tokens: out.tokensCharged,
    model: out.model,
    ref: out.ref,
  })
  return out
}
