-- The Crimson Bench V2 — operational schema for the SHARED Supabase project
-- (crimson-bench-portfolio, ref cgdzcmehbqlngrqcorxg, us-east-1).
--
-- ONE project serves all 7 apps; every row is app_id-scoped. These 6 tables are written and
-- read ONLY by server-side API routes (src/app/api/*) using the SERVICE ROLE key. RLS is
-- enabled with NO public policies, so the anon key has no access. Each app's Vercel env must
-- set SUPABASE_SERVICE_ROLE_KEY (the anon key alone cannot read/write these tables).
--
-- Columns match exactly how the code queries them:
--   legal_consents  ← POST /api/legal/consent        (insert user_id, version, accepted_at, ip, user_agent, app_id)
--   entitlements    ← Stripe webhook / /api/entitlement / download gate  (upsert on (user_id, app_id))
--   app_flags       ← /api/command/kill-switch, read by every AI route   (upsert on app_id; ai_paused)
--   api_keys        ← /api/v1/* + /api/mcp auth       (select user_id, active WHERE key)
--   purchases       ← /api/download/[slug] gate        (select WHERE user_id + product_id)
--   leads           ← POST /api/contact               (insert contact / newsletter capture)

-- 1. legal_consents — versioned, timestamped signup consent (BUILD-SPEC §3.6)
create table if not exists public.legal_consents (
  id          bigint generated always as identity primary key,
  user_id     text not null,
  app_id      text not null,
  version     text not null,
  accepted_at timestamptz not null default now(),
  ip          text,
  user_agent  text,
  created_at  timestamptz not null default now()
);
create index if not exists legal_consents_user_app_idx on public.legal_consents (user_id, app_id);

-- 2. entitlements — per-user, per-app plan / Pro state (set by the Stripe webhook)
create table if not exists public.entitlements (
  user_id    text not null,
  app_id     text not null,
  pro        boolean not null default false,
  plan       text not null default 'free',
  updated_at timestamptz not null default now(),
  primary key (user_id, app_id)   -- app-scoped: one user can hold entitlements in several apps
);

-- 3. app_flags — per-app operational flags; ai_paused = the Command Center kill-switch (§3.3)
create table if not exists public.app_flags (
  app_id     text primary key,
  ai_paused  boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 4. api_keys — public REST API / MCP auth; a Bearer key maps to its owning user (§3.9)
create table if not exists public.api_keys (
  key        text primary key,
  user_id    text not null,
  app_id     text,
  active     boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists api_keys_user_idx on public.api_keys (user_id);

-- 5. purchases — one-time paid-asset entitlements that gate signed downloads (§3.5)
create table if not exists public.purchases (
  user_id    text not null,
  product_id text not null,        -- {appId}_{family}_{slug}, globally unique across the portfolio
  app_id     text not null,
  created_at timestamptz not null default now(),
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

-- Lock the tables down: server-only via the service role (which bypasses RLS).
alter table public.legal_consents enable row level security;
alter table public.entitlements   enable row level security;
alter table public.app_flags      enable row level security;
alter table public.api_keys       enable row level security;
alter table public.purchases      enable row level security;
alter table public.leads          enable row level security;
-- No policies are defined on purpose: the anon/authenticated roles get NO access, and the
-- SERVICE ROLE key used by the API routes bypasses RLS. Do NOT add permissive anon policies.
