// Full Stripe catalog manifest including the suite layer (§3.4). Kept separate from
// catalog.ts to avoid an import cycle (catalog ← suite ← suite-bundles). The seed script and
// the Stripe MCP bulk job read this. Families: plan (all-access tiers), service (fractional),
// bundle (cross-app stacks), token (wallet packs).

import { productMetadata } from '@crimson-bench/core/stripe'
import { buildCatalogManifest, type CatalogEntry } from '@/lib/catalog'
import { SUITE_BUNDLES, suiteBundleCatalogId, bundleMonthlyCents } from '@/lib/suite-bundles'
import { TOKEN_PACKS, tokenPackCatalogId } from '@/lib/tokens'
import { APP_ID } from '@/lib/app'

/** Cross-app stack subscription products (family `bundle`). */
export function bundleCatalogManifest(): CatalogEntry[] {
  return SUITE_BUNDLES.map((b) => ({
    productId: suiteBundleCatalogId(b.id),
    name: `Crimson Bench — ${b.name}`,
    mode: 'subscription' as const,
    amountCents: bundleMonthlyCents(b),
    metadata: productMetadata({ appId: APP_ID, family: 'bundle', catalog: 'bundles', seoSlug: `stacks/${b.id}`, license: 'subscription' }),
  }))
}

/** Token-pack one-time products (family `token`). */
export function tokenCatalogManifest(): CatalogEntry[] {
  return TOKEN_PACKS.map((p) => ({
    productId: tokenPackCatalogId(p.id),
    name: `Crimson Bench Tokens — ${p.name} (${p.tokens.toLocaleString()} tokens)`,
    mode: 'payment' as const,
    amountCents: p.priceUsd * 100,
    metadata: productMetadata({ appId: APP_ID, family: 'token', catalog: 'tokens', seoSlug: `wallet#${p.id}`, license: 'one-time' }),
  }))
}

/** Plans + services + stacks + token packs — the complete manifest. */
export function buildFullCatalogManifest(): CatalogEntry[] {
  return [...buildCatalogManifest(), ...bundleCatalogManifest(), ...tokenCatalogManifest()]
}
