# The Crimson Bench — Best-in-Class Improvement Plan

The Crimson Bench is the mothership: the shared sign-in root (Clerk `clerk.crimsonbench.com`), the shared
token wallet, and the front door for the whole 8-app suite. It is live at crimsonbench.com. This plan
raises it from "deep and complete" to "the true suite hub" — the one place a member sees, launches, and
pays for every app, and the rail outside builders plug into.

**Owner mandate (2026-12-18):** integration of all the other apps into Crimson Bench is this session's
extra responsibility. Everything below is organized around that.

Guardrails held throughout: keep every real testimonial/metric/track-record; keep token-gating on every
paid AI feature; confident plain voice, no hedge copy; never touch the live Clerk SSO root, Stripe, or the
Apple-review demo account wiring. No fabricated records.

---

## Where it stands (audited current state)

- Full V2 is merged to `main` (through PR #34, live). cb-core pinned `^0.6.0`.
- Customer suite hub exists: `/suite`, `/all-access`, `/stacks`, `/wallet`, `/concierge`, `/workflows`,
  `/company-in-a-box`, `/account`, `/network`, `/refer`.
- Member hub `/dashboard` already exists and is titled "Command Center" — plan chip, **live token balance**
  (`TokenBalance` → `/api/wallet/balance`), monthly grant, QuickAsk, launch tiles, recent work, owned apps.
- Owner-only ops dashboard `/command` (revenue / signups / paid-AI kill-switch) is separate and fail-closed.
- Native shell is wired: `MobileShell` uses `@crimson-bench/core/mobile-ui` (error boundary, offline guard,
  splash gate, status-bar). Capacitor iOS/Android configured. One purchase-tap haptic in `checkout.ts`.

## The core problem: the app registry is fragmented and a full app short

The hub's reason to exist is cross-app integration, and its app list is wrong in three places at once:

1. `src/lib/app.ts` → `PORTFOLIO_APPS` lists **7** apps. **Scoville Splice is missing entirely.**
2. `src/lib/ecosystem.ts` → `ECOSYSTEM` lists only **5**, with a **"RFPScript" typo** (should be RFPScribe),
   stale display names/URLs, and no SyllioAI or Scoville Splice. These render customer-facing cross-sell cards.
3. Copy across 10+ files hard-codes **"seven apps" / "One bench, seven apps, one wallet."**

The canonical set is **8**:

| id  | App                 | URL                      | One-liner |
|-----|---------------------|--------------------------|-----------|
| cb  | The Crimson Bench   | www.crimsonbench.com     | The suite hub + business-building platform |
| 3db | 3DBuildBot          | 3dbuildbot.com           | Parametric 3D + print |
| poly| PolySim OS          | polysimos.com            | The browser MATLAB |
| rfp | RFPScribe           | rfpscribe.com            | Grants & RFP drafting |
| syl | SyllioAI            | syllioai.com             | Student & teacher OS |
| pit | PitchReadyAI        | pitchreadyai.com         | Creator pitch decks |
| dis | AI Dispute Engine   | aidisputeengine.com      | Legal self-help |
| scv | Scoville Splice     | scovillesplice.farm      | Collaborative product-build platform *(one-liner to confirm with the scoville session)* |

---

## FLAGSHIP (primary) — The Crimson Bench Command Center: the true suite hub

One canonical registry, one launcher, one wallet — all 8 apps, one front door.

**1. Single source of truth: `src/lib/suite-apps.ts`.** The canonical 8-app registry (id, name, url, one-liner,
category, launch path). `PORTFOLIO_APPS`, `ecosystem.ts`, the suite/dashboard/footer/network surfaces, and
the ecosystem bar all read from it. Deletes the fragmentation, fixes the RFPScribe typo, adds Scoville Splice.

**2. Elevate `/dashboard` into the real Command Center.** A prominent **8-app launcher grid** at the top:
each tile shows the app, its one-liner, owned/available state (from `unlockedAppIdsForPlan`), and a one-tap
**SSO launch** (`crossAppUrl` with the shared Clerk session + UTM). The live shared-wallet balance and plan
stay in the header. "Jump in" internal-feature tiles move below the app launcher. This is the one screen that
proves the suite is one product.

**3. All-Access membership as the spine.** `/all-access` and `/dashboard` present the same registry: tier →
which of the 8 apps unlock + the monthly shared-token grant + the live "save ~N% vs buying apart". No pricing
or entitlement-logic changes — this is presentation + the registry wire-up. Token-gating untouched.

**4. "Powered by Crimson Bench" front door.** Tighten `/network` and the suite powered-by strip into a real
partner story: the 8 apps already run on this rail (SSO + shared wallet + billing + distribution); outside
AI-SaaS builders join the same rail. Registry-driven proof, waitlist capture kept.

**5. Keep `/command` (owner ops) untouched and un-collided.** Member hub = `/dashboard`; owner hub = `/command`.

## Platform polish (secondary, from the brief)

- **Native mobile feel.** Add `@crimson-bench/core/mobile-ui` haptics to the launcher taps and primary CTAs,
  and native page transitions/gestures where the package exposes them. No-op on web; real on the Capacitor shell.
- **macOS (Tauri) build.** Verify/prepare the Tauri v2 `desktop/` target so a `.dmg` can be produced (toolchain
  build itself is CI/owner-run); fix config drift if any.

## Weak-area cleanups

- Fix "seven apps" → "eight" everywhere; unify display names (e.g. "AI Dispute Engine", "PolySim OS").
- Reconcile `ecosystem.ts` cross-sell cards to the canonical registry (remove typo + stale URLs; keep the
  real cross-promo coupon model).
- Keep all existing SEO pages, testimonials, metrics, legal, and the fractional-exec business intact.

---

## Verify → deploy (critical path)

1. `tsc --noEmit` green + `next build` green (local install needs the GitHub Packages token for cb-core; the
   authoritative build runs on Vercel, which has it).
2. Push branch → **Vercel preview**. Smoke-test: home loads, `/sign-in` works with the Apple-review demo login,
   `/dashboard` + `/suite` render, no 500s.
3. **Only if all pass:** merge to `main` (triggers production) → confirm crimsonbench.com live. Any failure →
   do not merge; report to the mother (who watches every deploy and rolls back failures).

## Out of scope / owner-gated (unchanged)

Vercel env + Clerk org provisioning, Stripe live catalog seeding, wallet service `/credit`, Resend keys,
native toolchain builds/submission, SEO cluster approvals. The code degrades gracefully without each.
