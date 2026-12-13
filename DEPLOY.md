# Deploying The Crimson Bench (v2)

The Crimson Bench is a standard **Next.js (App Router)** app on **Vercel** — the canonical
Crimson Bench V2 stack (BUILD-SPEC §1). It is the portfolio **mothership** and the shared
**Clerk SSO root** (`CB_SSO_ORG_ID`), so it deploys before the other six apps go live.
There is **no external backend dependency** — auth (Clerk), payments (Stripe), AI (Claude via
`@crimson-bench/core/ai`), storage (Vercel Blob) and the DB (Supabase) are all first-party.

The app builds and serves with none of the env vars set (auth/AI/checkout degrade to graceful
"coming soon" / `/contact` fallbacks). Each subsystem turns on as its keys are added.

## Build

- Framework: Next.js (server runtime; SEO pages are SSG/ISR). Build: `npm run build`.
- `@crimson-bench/core` installs from **GitHub Packages** — Vercel needs `GITHUB_TOKEN` with
  `read:packages` (see `.npmrc`). Node 20+.

## App id

`NEXT_PUBLIC_APP_ID=cb`

## Vercel environment variables

### App identity
- `NEXT_PUBLIC_APP_ID=cb`

### Clerk — auth + shared SSO org (this app roots it)
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `CB_SSO_ORG_ID` — the ONE shared Clerk org the other six apps federate into
- `CB_OWNER_USER_IDS` — comma-separated Clerk user ids allowed into `/command`

### Stripe — payments (§3.4 catalog, monthly + annual −20%)
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

### AI — Claude, metered (§3.3)
- `ANTHROPIC_API_KEY`
- `CB_TOKEN_WALLET_URL`
- `CB_WALLET_SERVICE_TOKEN`

### Storage — Vercel Blob (signed paid-asset downloads, §3.5)
- `BLOB_READ_WRITE_TOKEN`

### Database — Supabase (DB only; auth is Clerk)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `DATABASE_URL` (pooled), `DIRECT_URL` (migrations)

### Packages / CI
- `GITHUB_TOKEN` — `read:packages`, so Vercel installs `@crimson-bench/core`

### Optional
- `VERCEL_ANALYTICS_TOKEN` — Command Center traffic panel
- `NEXT_PUBLIC_HERO_VIDEO_URL`, `NEXT_PUBLIC_HERO_POSTER_URL` — hero film
- `NEXT_PUBLIC_CONTACT_ENDPOINT` / `NEXT_PUBLIC_SUBSCRIBE_ENDPOINT` — override the first-party `/api/contact`

## Supabase tables (shared project `cgdzcmehbqlngrqcorxg`)

The 6 operational tables — `legal_consents`, `entitlements`, `app_flags`, `api_keys`
(hash-based), `purchases`, `leads` — are defined in **`db/schema.sql`** (app_id-scoped, RLS on,
server-only via the service role). Apply that file to the shared project. Requires
`SUPABASE_SERVICE_ROLE_KEY`; the anon key cannot read/write these tables. Routes fail closed
until the tables exist.

## Catalog

Run `npx tsx -r tsconfig-paths/register scripts/seed-stripe-catalog.ts` (dry-run) to preview the
manifest; `--create` (with `STRIPE_SECRET_KEY`) stands up the subscription tiers. The ~17K bulk
product catalog is a separate owner-run job gated on SEO cluster approval.

## Native / desktop targets

- Mobile: `capacitor.config.json` — `npx cap add ios`, `npx cap add android`, `npx cap sync`.
- Desktop: `desktop/` is a Tauri v2 project — `cd desktop && npm run tauri build`.
Store assets: see `store-assets/README.md`. Do not submit without owner sign-off.
