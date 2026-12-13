// Shared token-wallet storefront (§3.3). Token packs are one-time purchases that credit
// the user's shared wallet (CB_TOKEN_WALLET_URL) — the balance spends on any app's metered
// AI. Family `token` in the Stripe catalog ({appId}_token_{slug}).

import { catalogId } from '@crimson-bench/core/stripe'
import { APP_ID } from '@/lib/app'

export interface TokenPack {
  id: string
  name: string
  tokens: number
  priceUsd: number
  /** Marketing line — what this pack buys in practice. */
  blurb: string
  bestValue?: boolean
}

// Declining $/M as packs grow (volume reward), so larger buyers get a better rate.
export const TOKEN_PACKS: TokenPack[] = [
  { id: 'spark', name: 'Spark', tokens: 100_000, priceUsd: 10, blurb: 'A handful of live agent runs to try the paid tools.' },
  { id: 'builder', name: 'Builder', tokens: 500_000, priceUsd: 40, blurb: 'A week of steady building across the bench.', bestValue: true },
  { id: 'operator', name: 'Operator', tokens: 2_000_000, priceUsd: 140, blurb: 'Run the whole operator stack, every day.' },
  { id: 'scale', name: 'Scale', tokens: 10_000_000, priceUsd: 600, blurb: 'Team-scale usage across all seven apps.' },
]

export function getTokenPack(id: string): TokenPack | undefined {
  return TOKEN_PACKS.find((p) => p.id === id)
}

/** Canonical Stripe product id for a token pack, e.g. `cb_token_builder`. */
export function tokenPackCatalogId(packId: string): string {
  return catalogId({ appId: APP_ID, family: 'token', slug: packId })
}

/** Resolve a token pack from its catalog id (used by the Stripe webhook to credit). */
export function tokenPackByCatalogId(productId: string): TokenPack | undefined {
  return TOKEN_PACKS.find((p) => tokenPackCatalogId(p.id) === productId)
}

/** Implied dollars per million tokens, for the pack card. */
export function dollarsPerMillion(p: TokenPack): number {
  return Math.round((p.priceUsd / (p.tokens / 1_000_000)) * 100) / 100
}
