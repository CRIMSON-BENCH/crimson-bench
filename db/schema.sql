-- The Crimson Bench V2 — operational schema v2 for the SHARED Supabase project
-- (crimson-bench-portfolio, ref cgdzcmehbqlngrqcorxg, us-east-1).
--
-- ONE project serves all 7 apps; every row is app_id-scoped. These 6 tables are written and
-- read ONLY by server-side API routes (src/app/api/*) using the SERVICE ROLE key. RLS is
-- enabled with NO public policies, so the anon key has no access. Set SUPABASE_SERVICE_ROLE_KEY
-- in each app's Vercel env (the anon key alone cannot read/write these tables).
--
-- App-specific light tables (none for The Crimson Bench today) live in the `cb` schema,
-- separate from these shared operational tables in `public`.
create schema if not exists cb;

-- 1. legal_consents — versioned, timestamped consent (§3.6). kind: signup | parental (minors)
create table if not exists public.legal_consents (
  id          bigint generated always as identity primary key,
  user_id     text not null,
  app_id      text not null,
  kind        text not null default 'signup' check (kind in ('signup', 'parental', 'purchase')),
  version     text not null,
  accepted_at timestamptz not null default now(),
  ref         text,  -- for kind 'purchase': the order/clickwrap reference the acceptance is tied to
  ip          text,
  user_agent  text,
  created_at  timestamptz not null default now()
);
create index if not exists legal_consents_user_app_idx on public.legal_consents (user_id, app_id);

-- 2. entitlements — per-user, per-app plan / Pro state + subscription period (Stripe webhook)
create table if not exists public.entitlements (
  user_id              text not null,
  app_id               text not null,
  pro                  boolean not null default false,
  plan                 text not null default 'free',
  current_period_end   timestamptz,
  cancel_at_period_end boolean not null default false,
  updated_at           timestamptz not null default now(),
  primary key (user_id, app_id)
);

-- 3. app_flags — ai_paused = the Command Center paid-AI kill-switch (§3.3)
create table if not exists public.app_flags (
  app_id     text primary key,
  ai_paused  boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 4. api_keys — HASH-based public API / MCP auth (§3.9). The raw key is NEVER stored; we keep
--    only its SHA-256 hash (lookup) and a short display prefix.
create table if not exists public.api_keys (
  key_hash     text primary key,
  key_prefix   text,
  name         text,
  user_id      text not null,
  app_id       text,
  active       boolean not null default true,
  last_used_at timestamptz,
  created_at   timestamptz not null default now()
);
create index if not exists api_keys_user_idx on public.api_keys (user_id);

-- 5. purchases — one-time paid-asset entitlements that gate signed downloads (§3.5).
--    stripe_session_id is unique for webhook idempotency.
create table if not exists public.purchases (
  user_id           text not null,
  product_id        text not null,   -- {appId}_{family}_{slug}, globally unique
  app_id            text not null,
  stripe_session_id text unique,
  created_at        timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- 6. leads — contact + newsletter capture (first-party /api/contact)
create table if not exists public.leads (
  id         bigint generated always as identity primary key,
  first_name text,
  last_name  text,
  email      text not null,
  company    text,
  message    text,
  source     text,
  subscribe  boolean not null default false,
  app_id     text not null,
  created_at timestamptz not null default now()
);
create index if not exists leads_email_idx on public.leads (email);
create index if not exists leads_app_idx   on public.leads (app_id);

-- 7. referrals — portfolio-wide referral attribution (§3.10). A purchase carrying a referral
--    code (any app) records one row; code = the referrer's CB-XXXXXX. stripe_session_id is
--    unique for webhook idempotency. The referrer is resolved from the code at payout time.
create table if not exists public.referrals (
  id                bigint generated always as identity primary key,
  referred_user_id  text not null,
  code              text not null,            -- referrer's portfolio code (CB-XXXXXX)
  app_id            text not null,            -- app where the purchase happened
  stripe_session_id text unique,
  created_at        timestamptz not null default now()
);
create index if not exists referrals_code_idx on public.referrals (code);

-- Lock the tables down: server-only via the service role (which bypasses RLS).
alter table public.legal_consents enable row level security;
alter table public.entitlements   enable row level security;
alter table public.app_flags      enable row level security;
alter table public.api_keys       enable row level security;
alter table public.purchases      enable row level security;
alter table public.leads          enable row level security;
alter table public.referrals      enable row level security;
-- No policies on purpose: anon/authenticated get no access; the service role bypasses RLS.

-- ---------------------------------------------------------------------------
-- ai_usage: cross-app metered-AI spend ledger. One row per paid AI call, from
-- any of the seven apps, keyed by (user_id, app_id). The mothership wallet reads
-- it back as the portfolio-wide burn dashboard. Service-role writes only.
-- ---------------------------------------------------------------------------
create table if not exists public.ai_usage (
  id         uuid primary key default gen_random_uuid(),
  app_id     text not null,
  user_id    text not null,
  feature    text not null,
  model      text,
  tokens     integer not null default 0,
  ref        text,
  created_at timestamptz not null default now()
);
create index if not exists ai_usage_user_time_idx on public.ai_usage (user_id, created_at desc);
create index if not exists ai_usage_app_idx on public.ai_usage (app_id);
alter table public.ai_usage enable row level security;
-- No public policy: reachable only via the service role (server-side), like the rest of the schema.

-- ---------------------------------------------------------------------------
-- generations: the user's saved AI outputs (the Workspace, surfaced at /workspace and on the
-- /dashboard command center). One row per saved answer. Written at generation time by the hub's
-- metered AI routes (service-role), read back for the signed-in user, and deleted on request or
-- on account deletion. app_id-scoped, RLS on, service-role only — same posture as ai_usage.
-- ---------------------------------------------------------------------------
create table if not exists public.generations (
  id         uuid primary key default gen_random_uuid(),
  app_id     text not null,
  user_id    text not null,
  feature    text not null,            -- e.g. concierge:agent, concierge:company
  title      text not null,            -- short label (the prompt, trimmed)
  input      text,
  output     text not null,
  model      text,
  created_at timestamptz not null default now()
);
create index if not exists generations_user_time_idx on public.generations (user_id, app_id, created_at desc);
alter table public.generations enable row level security;
-- No public policy: reachable only via the service role (server-side), like the rest of the schema.
