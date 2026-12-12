/**
 * Seed the Stripe catalog for The Crimson Bench (BUILD-SPEC §3.4).
 *
 * DRY-RUN by default — prints the catalog manifest and exits (creates nothing):
 *     npx tsx -r tsconfig-paths/register scripts/seed-stripe-catalog.ts
 *
 * Create the live subscription plans (owner action — requires STRIPE_SECRET_KEY):
 *     STRIPE_SECRET_KEY=sk_... npx tsx -r tsconfig-paths/register scripts/seed-stripe-catalog.ts --create
 *
 * Creating live Stripe products is an outward, owner-gated action, so it is never run by a
 * build session. The full ~17K product catalog is generated from the data files as a
 * separate bulk job (Products lane); this script stands up the subscription tiers + manifest.
 */
import Stripe from 'stripe'
import { priceLookupKeys } from '@crimson-bench/core/stripe'
import { TIERS, tierMonthlyCents, tierYearlyCents, planPriceKeys } from '@/lib/catalog'
import { buildFullCatalogManifest } from '@/lib/suite-catalog'
import {
  SUITE_BUNDLES,
  suiteBundleCatalogId,
  bundleMonthlyCents,
  bundleYearlyCents,
} from '@/lib/suite-bundles'
import { TOKEN_PACKS, tokenPackCatalogId } from '@/lib/tokens'
import { APP_ID } from '@/lib/app'

async function main() {
  const manifest = buildFullCatalogManifest()
  const create = process.argv.includes('--create')

  if (!create) {
    console.log(JSON.stringify(manifest, null, 2))
    console.log(`\n[dry-run] ${manifest.length} catalog entries (plans + services + stacks + token packs). Re-run with --create (and STRIPE_SECRET_KEY) to create the subscription tiers, stacks, and token packs.`)
    return
  }

  const key = process.env.STRIPE_SECRET_KEY
  if (!key) {
    console.error('STRIPE_SECRET_KEY is required for --create.')
    process.exit(1)
  }
  const stripe = new Stripe(key)

  for (const t of TIERS) {
    const monthly = tierMonthlyCents(t)
    const yearly = tierYearlyCents(t)
    if (!monthly || !yearly) continue // Free + Enterprise have no self-serve prices
    const product = await stripe.products.create({
      name: `The Crimson Bench — ${t.name}`,
      metadata: { app_id: APP_ID, family: 'plan', slug: t.id },
    })
    const keys = planPriceKeys(t.id)
    await stripe.prices.create({
      product: product.id,
      unit_amount: monthly,
      currency: 'usd',
      recurring: { interval: 'month' },
      lookup_key: keys.monthly,
    })
    await stripe.prices.create({
      product: product.id,
      unit_amount: yearly,
      currency: 'usd',
      recurring: { interval: 'year' },
      lookup_key: keys.yearly,
    })
    console.log(`created plan ${t.id} (${keys.monthly} / ${keys.yearly})`)
  }

  // Cross-app stacks (family `bundle`) — subscription, monthly + annual lookup keys.
  for (const b of SUITE_BUNDLES) {
    const productId = suiteBundleCatalogId(b.id)
    const keys = priceLookupKeys(productId)
    const product = await stripe.products.create({
      name: `Crimson Bench — ${b.name}`,
      metadata: { app_id: APP_ID, family: 'bundle', slug: b.id, apps: b.appIds.join(',') },
    })
    await stripe.prices.create({ product: product.id, unit_amount: bundleMonthlyCents(b), currency: 'usd', recurring: { interval: 'month' }, lookup_key: keys.monthly })
    await stripe.prices.create({ product: product.id, unit_amount: bundleYearlyCents(b), currency: 'usd', recurring: { interval: 'year' }, lookup_key: keys.yearly })
    console.log(`created stack ${b.id} (${keys.monthly} / ${keys.yearly})`)
  }

  // Token packs (family `token`) — one-time.
  for (const p of TOKEN_PACKS) {
    const productId = tokenPackCatalogId(p.id)
    const product = await stripe.products.create({
      name: `Crimson Bench Tokens — ${p.name}`,
      metadata: { app_id: APP_ID, family: 'token', slug: p.id, tokens: String(p.tokens) },
    })
    await stripe.prices.create({ product: product.id, unit_amount: p.priceUsd * 100, currency: 'usd', lookup_key: `${productId}_once` })
    console.log(`created token pack ${p.id} (${productId})`)
  }

  console.log('Done. The ~17K product catalog is seeded by the Products-lane bulk job.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
