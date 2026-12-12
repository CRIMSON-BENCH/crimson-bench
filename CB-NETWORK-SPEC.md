# CB NETWORK — SPEC

**Opening the Crimson Bench platform to third-party SaaS builders, and earning from them.**

This is a design + research document, not a build order. It specifies what CB Network is, how it makes money, what it costs to stand up, and the decisions the owner needs to make. It changes none of the 7 V2 apps and none of the V2 build; CB Network is built **after** the 7 apps are live (§7). It reads `BUILD-SPEC.md` as its ground truth and reuses the primitives defined there — it invents no new stack.

Companion canon: `BUILD-SPEC.md` (the stack and shared contracts), `CB-PORTFOLIO-BUILD-TRACKER.html` (the live checklist). Where this document says "§3.x" it means that section of `BUILD-SPEC.md`.

---

## 1. CONCEPT & POSITIONING

### 1.1 What CB Network is

CB Network turns the platform Crimson Bench already built for its own 7 apps into a product that outside AI-SaaS builders rent. A third-party builder applies, joins the network, and plugs into some or all of the same primitives the 7 apps run on:

- **Shared Clerk SSO** (one org, §3.2) — "Sign in with Crimson Bench" works in the partner app; a CB user is known there on day one.
- **The universal token wallet** (§3.3) — the partner's AI features meter against the *same* wallet the user already funded across the 7 CB apps. One balance, spent everywhere.
- **Stripe catalog + checkout + Connect** (§3.4) — the partner transacts through CB's billing rail; CB takes a platform fee on each sale.
- **`@cb/core`** (§3.1) — the design system, auth wrappers, wallet client, Stripe helpers, and legal clickwrap, consumed as a package instead of rebuilt.
- **Shared Supabase, the Command Center, signed-Blob IP protection, the API/MCP/Claude-plugin convention, and the cross-app funnels** (§3.5, §3.9, §3.10, §7).

A partner picks a depth (§4), from a plain directory listing up to full "transact-through-CB." CB earns four ways, and the ways stack (§3): a take rate on transactions, a listing/partner subscription, affiliate commissions in both directions, and a margin on every metered-AI token spent inside partner apps.

**One sentence:** CB Network is the business-OS rail for indie AI SaaS — login, metered-AI billing, payments, design, and legal clickwrap — sold to the builders who would otherwise rebuild all of it, with distribution into CB's traffic as the hook.

### 1.2 Why Crimson Bench is uniquely positioned

CB didn't theorize this platform; it shipped it. Seven live apps run the exact primitives above, on one stack, under one LLC. That is the moat:

- **It is dogfooded.** The SSO org, the wallet's `wallet.debit → run → wallet.settle` loop, the `{appId}_{family}_{slug}` catalog convention, the versioned `<LegalConsent/>` — all are in production, not on a slide. A partner inherits a proven rail.
- **The wallet is a primitive no comparable sells.** Shopify sells distribution, Stripe sells payments, AWS sells billing-through-us. None sells *metered-AI billing* where a user funds one balance and spends it across every app in the network. That is CB's wedge (§3.3, §3d), and it is the hardest thing for an indie builder to build alone.
- **CB already runs the two hardest cost centers for an AI SaaS:** a metered Claude budget with a spend-vs-revenue kill-switch, and a signed-URL IP-protection layer. A partner rents both.
- **Distribution is real.** The portfolio carries ~16K indexed SEO pages plus cross-app funnels, a live referral system (`/refer`), and a live cross-promo (CRIMSON15). CB Network formalizes traffic the ecosystem already moves.
- **The legal architecture is locked.** Crimson Bench LLC, Delaware, a master legal layer + per-app riders, clickwrap consent to a shared `legal_consents` table. Adding a partner tier is a rider, not a rebuild.

### 1.3 Who the ideal partner apps are

Ranked by fit:

1. **Indie / solo AI-SaaS builders and teams of 1–10** shipping a vertical AI tool on Next.js + Vercel, who do not want to build auth, metered billing, a wallet, a design system, or a legal clickwrap. They are the volume of the network.
2. **Builders adjacent to CB's verticals** — legal self-help, education, creative/pitch, engineering & simulation, 3D/fabrication, proposals/grants, business formation — where a cross-sell is natural and the funnel is warm. A contract-redline tool next to AI Dispute Engine; a cohort-analytics tool next to SyllioAI.
3. **Claude-first builders** shipping an MCP server or a Claude plugin (CB is Claude-first, §3.9). CB offers them metered Claude, distribution into the Claude ecosystem listings, and the wallet.
4. **Tool-makers who want an audience, not a company** — a single-purpose app that earns five ways on `@cb/core` (the CB App Store model, §7) but is run by an outside builder.

Explicitly **not** the ideal partner: anything regulated as money transmission, anything in a prohibited vertical (§5.6), or a thin/low-quality app that fails the §3.7 content bar. The network's value is the quality of the company it keeps; a bad partner taints the brand, and in the legal and minors verticals it taints it dangerously (§5.5).

---

## 2. COMPETITIVE & COMPARABLE RESEARCH

Seven platforms, each a model CB can borrow from or avoid. Rates are current as of research (Dec 2026); the pattern matters more than the decimal.

### 2.1 Shopify App Store
- **Monetization / take rate:** 0% on a developer's **first $1M of lifetime** app revenue, then **15%**. (The old annual-reset exemption was sunset on 1 Jan 2025 — it is now a once-per-lifetime honeymoon.) Large developers (≥$20M/yr app revenue or ≥$100M company revenue) pay 15% on everything. One-time $19 partner registration; 2.9% processing on top.
- **Curation:** open-apply with a mandatory app review, plus a "Built for Shopify" quality tier (performance, UX, and support bar) that earns ranking and badge.
- **Copy:** the honeymoon-then-flat-rate structure is the single most-praised move in the category — it says *we only win when you win*. Copy the quality badge as a trust signal.
- **Avoid:** the **$1M** threshold is right for Shopify's scale and wrong for CB's — at indie GMV a $1M honeymoon means CB earns nothing on take rate for years. CB downscales it to **$100k lifetime** (§3a). Avoid Shopify's slow review backlog.

### 2.2 Stripe Connect
- **Monetization / mechanics:** Stripe Connect is the **engine**, not a rival. CB is the "platform"; each partner is a connected account. CB adds its own fee per charge via `application_fee_amount`, which is separate from and on top of Stripe's processing fee. Account types: **Standard** (partner owns the Stripe relationship, Stripe handles KYC/payouts — lightest for CB), **Express** and **Custom** (CB owns more of the experience and the liability). If CB lets Stripe price the connected accounts, there is **no Connect fee to CB**; if CB sets its own pricing it pays Connect fees (around $2/mo per active account + 0.25% + $0.25, cohort-dependent).
- **Curation:** none — it is infrastructure.
- **Copy:** use `application_fee_amount` for the take rate; onboard partners as **Standard or Express** so Stripe carries KYC, payouts, and most of the payment-facilitator load (§5.2). This is how CB takes a cut *without* becoming a full payment facilitator.
- **Avoid:** Custom accounts and becoming merchant-of-record for partner products — that pulls the full payfac/KYC/chargeback burden onto CB with little upside at this scale.

### 2.3 Vercel Marketplace (native integrations)
- **Monetization:** a partner's product is billed **through Vercel's own billing** — Vercel collects from the customer (invoices move pending → invoiced → paid) and the partner is paid after. The customer sees one bill and one dashboard; Vercel owns the billing relationship (and takes a cut; the public rate is not published).
- **Curation:** a partner/provider program with onboarding review.
- **Copy:** this is the exact shape of CB's deep-integration tier (§3d) — bill the partner's product through CB so CB owns the billing relationship and the data, and can bundle the partner into All-Access. "Integrated billing, one dashboard" is the pitch.
- **Avoid:** building the billing-passthrough before there is partner demand for it; it is the heaviest tier and should be gated (§7, N2).

### 2.4 AWS Marketplace
- **Monetization / take rate:** **3%** listing fee on public SaaS offers (cut from higher in 2024); private/custom offers scale lower by contract value; professional services dropped to 0.5%. Fees are charged only when a transaction settles.
- **Curation:** heavyweight listing and verification, enterprise-oriented.
- **Copy:** a **low flat fee** as the model for a *light* transact tier, and **private/custom offers** as the shape of the Flagship tier (bespoke terms for a marquee partner). "You only pay when you get paid."
- **Avoid:** AWS's enterprise-heavy, slow onboarding — it would kill the indie long tail that is CB Network's volume. Keep the light tiers near-instant.

### 2.5 Atlassian Marketplace
- **Monetization / take rate:** **framework-tiered** — the partner keeps 83% on Forge (deepest native integration), 75% on Connect or Data Center (i.e. Atlassian takes 17% vs 25%). A Forge promo gives the partner 100% up to $1M lifetime Forge revenue.
- **Curation:** a security program (cloud security baseline + bug bounty + security self-assessment + a 24h critical-support SLA). Note: the "Cloud Fortified" brand is being sunset end-2026 and folded into a single certified program — a lesson in itself.
- **Copy:** **tie the take rate to integration depth** — the deeper a partner builds on CB's native primitives (`@cb/core` + wallet + SSO), the better their split. This rewards exactly the behavior CB wants (lock-in, lower support cost). Copy the security self-assessment for deep tiers.
- **Avoid:** running a *separate* security program you later have to sunset and migrate partners off of (the Cloud Fortified churn). Bake security into the one tier ladder from the start.

### 2.6 Salesforce AppExchange
- **Monetization / take rate:** roughly **15%** of net revenue for apps sold through its checkout (reportedly dropping to 10% above $20M; third-party figure). Its Checkout reports partner revenue to Salesforce automatically.
- **Curation:** a **mandatory security review before listing** (≈4–6 weeks, periodic re-reviews, random pen-tests), with submission fees (~$1,998 first, ~$999 per later attempt; waived for free apps).
- **Copy:** mandatory security review **for the deep, money-handling tiers**; automatic revenue reporting through CB's own checkout.
- **Avoid:** review **fees and 4–6-week waits** on the light tiers — that destroys indie momentum. CB keeps Tier 0–1 fast and free; review intensity rises only with integration depth.

### 2.7 GitHub Marketplace
- **Monetization / take rate:** the developer keeps **95%** (GitHub's cut is a **5%** transaction fee).
- **Curation:** paid plans require a **verified publisher** plus minimum adoption (100 app installs / 200 OAuth users).
- **Copy:** keep the developer's cut high to win mindshare, and gate *paid* listings behind verification + a small adoption threshold so the paid tier isn't full of abandoned apps.
- **Avoid:** copying GitHub's **5%** take as CB's number. GitHub gives a payment rail and a listing; CB gives SSO, the wallet, metered Claude, the design system, legal clickwrap, and traffic. CB's 15% is justified by *how much more* it provides — positioned as an all-in platform, not a payment rail.

### 2.8 What CB takes from all of them
Shopify's honeymoon (downscaled), Stripe's `application_fee` engine with KYC pushed to Stripe, Vercel's bill-through-us integration, AWS's low flat light-tier fee + private Flagship offers, Atlassian's depth-tiered split + security self-assessment, Salesforce's mandatory review for deep tiers, GitHub's high-cut mindshare framing for the entry tier. The one thing none of them has — and CB does — is the **shared token wallet**. That is the product.

---

## 3. THE FOUR MONETIZATION MODELS (designed to stack)

The four are not alternatives; a single Flagship partner pays all four at once (§3.5 below). Each is specified with how it works, realistic pricing, the integration depth it requires (mapped to §4), and projected revenue.

### 3a. Revenue share / take rate (Stripe Connect platform fee)

**How it works.** When a partner sells through CB's billing rail, CB is the Stripe Connect **platform** and the partner is a **connected account** (Standard or Express). CB adds a platform fee on every charge with `application_fee_amount`; Stripe routes the rest to the partner and carries KYC, payouts, and the bulk of the payment-facilitator load (§5.2).

**Pricing (recommended).** **15% standard take rate**, with **0% on the partner's first $100k of lifetime GMV through CB** (the downscaled Shopify honeymoon), then 15%. Deep-integration partners (§3d) who also pay a platform subscription and the wallet margin get a **reduced 10%** — this is the Atlassian depth-tier move, and it makes the deepest integration the best deal, which is what CB wants.

**Integration depth required.** The deepest — **Tier 3** (§4). Partner checkout runs through CB's Stripe Connect; requires Connect onboarding, the catalog convention (§3.4), webhooks, and the heaviest legal surface (§5).

**Projected revenue.** See the model in §3.5. Take rate is the largest line at scale but is **suppressed in a partner's first year or two** by the honeymoon — it is a *maturity* revenue stream, not a launch one.

### 3b. Listing / partner subscription tiers

**How it works.** A recurring fee to be in the network, independent of transactions. Four tiers (annual −20%, per the portfolio pricing convention):

| Tier | Price/mo | What it unlocks |
|---|---|---|
| **Listed** | $0 | Directory listing (an SEO product page, §3.7) + affiliate link + optional "Sign in with Crimson Bench". The land-grab tier. |
| **Partner** | $99 | Featured-placement eligibility, partner analytics, `@cb/core` design system + components, cross-app funnel placement, 1 co-marketing slot / quarter. |
| **Integrated** | $499 | Deep integration (SSO + wallet + transact-through-CB), priority directory placement, the certified **"Powered by Crimson Bench"** badge, co-marketing, dedicated onboarding. |
| **Flagship** | $2,000 (or custom) | Above-the-fold featured placement, eligibility for bundling into CB **All-Access**, joint launch, roadmap input. **Capped slots** for scarcity. |

**Integration depth required.** Spans all tiers — Listed needs **Tier 0**; Partner needs **Tier 1**; Integrated/Flagship need **Tier 2–3** (§4). The subscription and the integration depth rise together.

**Projected revenue.** The most *predictable* line — recurring, low-legal-surface, live from day one. See §3.5.

### 3c. Affiliate, both directions

**How it works.** CB already ships the plumbing: `/refer` → one code → cookie → Stripe metadata → `referrals` table, plus the live CRIMSON15 cross-promo. CB Network extends it across partners.

- **CB → partner:** CB refers its users into a partner app; the partner pays CB a referral commission. Recommended: **20% of the referred user's first-year revenue**, or a fixed bounty per converted signup for one-off products.
- **Partner → CB:** a partner refers users into CB's apps and, crucially, into the **token wallet**; CB pays the partner **20–30% of referred first-year CB revenue** plus a cut of wallet top-ups driven. This turns every partner into a CB sales channel.

**Integration depth required.** The **lightest — Tier 0**. A tracked link and a cookie; no payment plumbing, minimal legal surface. This is why it ships in the MVP.

**Projected revenue.** Modest as a direct line, but its real value is **indirect** — cheaper customer acquisition for the 7 CB apps and for the wallet. Treat the direct commission as a bonus and the funnel as the point.

### 3d. Deep-integration "Powered by Crimson Bench" premium

**How it works — the crown jewel.** The partner embeds CB's primitives and runs on CB's rail:

- **SSO** through the shared Clerk org — "Sign in with Crimson Bench"; a CB user is instantly a partner user.
- **The token wallet** — the partner's AI features meter against the same balance the user funded across the 7 CB apps, via `meteredGenerate` against `CB_TOKEN_WALLET_URL`. **A user's tokens work in the partner app.** This is the lock-in and the highest-margin line.
- **`@cb/core`** — design system, auth, Stripe helpers, legal clickwrap, signed-Blob IP protection — consumed, not forked.
- **Command-Center analytics** and the per-app paid-AI **kill-switch** extended to the partner.

**Monetization — three overlapping streams from this one tier:**
1. The platform subscription (Integrated $499 / Flagship $2,000, from §3b).
2. **The wallet margin** — CB marks up the metered Claude tokens spent inside the partner app. Recommended: partner pays **cost + 25%**, or equivalently CB keeps **~20–25% of token revenue** the partner's AI features generate. This is recurring, usage-based, and scales with the partner's success at zero incremental CB sales effort.
3. The reduced 10% Stripe take rate (§3a) when they transact through CB.

**Integration depth required.** **Tier 2** (wallet-metered AI) and **Tier 3** (transact-through-CB) — the deepest (§4).

**Projected revenue.** The wallet margin is the **structural moat**: it is the one line a competitor cannot copy without first building a cross-app metered-AI wallet, and it is the stickiest (a partner who meters against CB's wallet cannot leave without re-pricing and re-plumbing its entire AI layer). See §3.5.

### 3.5 How the four stack, and projected revenue

**The stack, on one partner.** A Flagship deep-integration partner pays, simultaneously: **(b)** $2,000/mo subscription + **(a)** 10% on transactions through CB + **(d)** ~25% margin on every AI token spent in their app + **(c)** affiliate flows both directions. A Listed (free) partner pays nothing but still feeds **(c)** affiliate and the SEO/funnel. Every partner sits somewhere on that ramp, and CB's revenue per partner rises with integration depth — the ladder is designed so the deepest, stickiest integration is also the best deal for the partner (reduced take rate) and the richest for CB (four overlapping lines).

**Projection (annual, steady-state).** Three partner-count scenarios. Assumptions are stated so the owner can argue with them, not just the totals.

*Tier mix and per-partner assumptions:*

| | Low (25 partners) | Med (150) | High (600) |
|---|---|---|---|
| Listed (free) | 18 | 95 | 380 |
| Partner ($99) | 5 | 40 | 160 |
| Integrated ($499) | 2 | 13 | 50 |
| Flagship ($2,000) | 0 | 2 | 10 |
| Avg GMV through CB — Integrated | $4k/mo | $4k/mo | $4k/mo |
| Avg GMV through CB — Flagship | — | $20k/mo | $20k/mo |
| Avg AI-token revenue in app — Integrated | $800/mo | $800/mo | $800/mo |
| Avg AI-token revenue in app — Flagship | — | $5k/mo | $5k/mo |

*Revenue by model (annual, steady-state — see note on year-1 below):*

| Model | Low | Med | High |
|---|---|---|---|
| **(b)** Subscriptions | $18k | $173k | $729k |
| **(a)** Take rate (15% std / 10% Flagship) | ~$14k | ~$142k | ~$600k |
| **(d)** Wallet margin (~25%) | ~$5k | ~$61k | ~$270k |
| **(c)** Affiliate (direct, net) | ~$5k | ~$40k | ~$180k |
| **Total (direct)** | **~$42k/yr** | **~$416k/yr** | **~$1.78M/yr** |

*Honest caveats:*
- **Year-1 take rate is near zero** for most partners — the $100k honeymoon (§3a) suppresses it until a partner matures. The Low scenario is essentially a **subscription + affiliate + a little wallet** business (~$30–40k) until partners cross the honeymoon. Take rate is a year-2+ line.
- **(c) affiliate's real value is indirect** — cheaper CAC for the 7 apps and wallet top-ups booked to CB's own P&L, not the Network line. The direct figure above is deliberately conservative.
- **The wallet margin (d) compounds** — it rises with every partner's usage at no incremental CB sales cost, and it is the hardest line for a partner to leave. At High scale it is a quarter-million-dollar recurring line that a competitor structurally cannot match.

**The recommended model, in one line:** *lead with subscriptions (b) + affiliate (c) from day one (predictable, low legal surface, built almost entirely from existing primitives); make the wallet margin (d) the structural moat; and gate the Stripe-Connect take rate (a) behind the vetted deep tier because it carries the payment-facilitator legal load (§5).*

---

## 4. INTEGRATION TIERS

Four depths, lightest to deepest. Each maps to the monetization it unlocks and states its technical and compliance cost. A partner can climb; most start at Tier 0 or 1.

### Tier 0 — Directory Listing (lightest)
- **What:** an SEO product page in the CB Network directory (`/network`, meeting §3.7/§3.8), an affiliate link, and an optional "Sign in with Crimson Bench" button that only reads identity.
- **Unlocks:** (b) Listed/Partner subscription, (c) affiliate both directions.
- **Technical cost:** trivial — a `partners` row, a generated directory page, a tracked link. No money flows through CB.
- **Compliance cost:** minimal — the Partner Agreement + content/brand terms (§5.3). Partner warrants its content; CB is a pure referrer.

### Tier 1 — SSO + Design System
- **What:** the partner adopts the shared Clerk SSO org and consumes `@cb/core` (design tokens, components, nav/footer, legal clickwrap), and is placed in the cross-app funnels.
- **Unlocks:** (b) Partner tier, deeper (c) funnels, the `@cb/core` + "Powered by Crimson Bench" brand surface.
- **Technical cost:** low-medium — provision a Clerk application inside the org, issue a scoped `@cb/core` access token, wire the funnels.
- **Compliance cost:** data-processing terms (CB processes the partner's user authentication → CB is a **processor** for that data, partner is the **controller**, §5.4) and a revocable brand/`@cb/core` license (§5.3).

### Tier 2 — Wallet-Metered AI
- **What:** the partner routes its AI features through the shared token wallet (`meteredGenerate` → `wallet.debit → run → wallet.settle`), so a user's existing CB balance pays for the partner's AI.
- **Unlocks:** (d) the wallet margin, (b) the Integrated tier.
- **Technical cost:** medium — issue a wallet service token, wire `meteredGenerate`, add the partner to the Command-Center spend monitor + kill-switch, enforce abuse caps and BotID on the partner's AI routes.
- **Compliance cost:** AI-usage terms, the **house guardrails extended to partners** — *free features never call paid AI* (§3.3), hard per-user/per-app token ceilings, rate limits, and the signed-URL asset rule (§3.5) if the partner serves paid downloads through Blob.

### Tier 3 — Transact through CB (deepest)
- **What:** the partner's checkout runs through CB as the Stripe Connect platform (Standard/Express connected account); CB takes `application_fee`; the catalog follows `{appId}_{family}_{slug}`.
- **Unlocks:** (a) take rate, and the full (d) stack (reduced 10% take + wallet margin).
- **Technical cost:** high — Stripe Connect platform setup, connected-account onboarding, `application_fee` logic, webhooks, payout + reserve handling, Stripe Tax wiring, the TPSO/1099-K reporting path (§5.2).
- **Compliance cost:** **heaviest** — this is the moment CB becomes a marketplace / payment facilitator. KYC/CIP onboarding (pushed to Stripe via Standard/Express), TPSO 1099-K reporting, sales-tax/VAT via Stripe Tax, chargeback and refund liability, partner payout terms, and the full Partner Agreement payfac clauses (§5). Mandatory security self-assessment + review (§6). Prohibited-vertical gate is strictest here.

**The ladder's logic:** monetization and both costs rise together, so CB never carries payfac risk for a partner that isn't also paying the take rate and the subscription that fund the risk. The light tiers (0–1) are near-instant and near-free to onboard, which is what makes the long tail viable; the deep tiers (2–3) are gated, reviewed, and richly monetized.

---

## 5. THE LEGAL & COMPLIANCE SURFACE

This is the biggest risk in CB Network, and it is treated as such. The operative terms below are the governing layer; they sit on top of the locked CB legal architecture (Crimson Bench LLC, Delaware law, master legal layer + per-app riders, clickwrap to the `legal_consents` table, §3.6).

### 5.1 The threshold event: money flowing through CB
At Tiers 0–2 CB is a **referrer and an infrastructure provider** — low legal surface. The moment a partner transacts through CB (**Tier 3**), CB is operating a **marketplace** and acting as a **payment facilitator**, and four obligations attach at once:

1. **KYC / customer identification.** Every connected account must be identity-verified before it can be paid. **CB onboards partners as Stripe Connect Standard or Express accounts so Stripe performs KYC/CIP and owns the regulated identity verification.** CB does not collect or hold raw identity documents. This is the single most important structural decision in the whole design — it keeps CB a *platform*, not a licensed money transmitter.

2. **Tax reporting (TPSO / 1099-K).** As the entity settling funds to partners, CB is a third-party settlement organization and is responsible for 1099-K reporting on partner gross. The federal threshold (>$20,000 **and** >200 transactions) is reinstated, several states set lower thresholds, and a TPSO may elect to report earlier. **CB elects the conservative path — report at the lowest applicable state threshold for every partner — and relies on Stripe Connect's 1099-K issuance to execute it.** Sales tax and VAT are collected and remitted through **Stripe Tax**, enabled on every Tier-3 transaction.

3. **Partner (product) liability.** The partner is the **merchant and author** of its product; CB is the platform and a limited collection agent. Liability for the partner's product, content, claims, and conduct rests with the partner. CB is a conduit, and the Partner Agreement says so in operative terms (§5.3).

4. **Association / reputational risk.** A partner's failure is CB's reputation. This is acute in two verticals CB already operates: anything resembling **legal self-help** carries unauthorized-practice-of-law exposure (the AI Dispute Engine rider), and anything touching **minors** carries COPPA/FERPA exposure (the SyllioAI rider). CB's defense is the vetting gate (§6), the prohibited/restricted list (§5.6), and the right to suspend (§5.3).

### 5.2 How the structure contains the payfac risk
- **Stripe Connect Standard/Express, never Custom/MoR for partner products.** KYC, payouts, and most settlement liability sit with Stripe. CB adds a platform fee; it does not become the money transmitter.
- **Stripe Tax on every Tier-3 charge.** Sales-tax/VAT determination and remittance are Stripe's engine, not CB's spreadsheet.
- **Stripe-issued 1099-Ks**, with CB electing the conservative threshold.
- **Reserves and set-off** (§5.3) protect CB from partner chargebacks.
- **The kill-switch** (Command Center, §7) can suspend a partner's paid AI and transactions in one click, mirroring the per-app guardrail already built.

### 5.3 The CB Network Partner Agreement (operative terms)
Every partner clickwraps this at onboarding, versioned and timestamped in `legal_consents` exactly like `<LegalConsent/>`. Governing law: Delaware. The agreement establishes:

- **Relationship.** The partner and Crimson Bench LLC are independent contractors. The partner is the merchant of record and author of its product. For transactions processed through CB's Stripe Connect platform, CB acts solely as the partner's limited agent for the collection and remittance of payments. No partnership, joint venture, agency beyond payment collection, or employment is created.
- **License grants.** CB grants the partner a limited, non-exclusive, **revocable** license to use `@cb/core`, the shared SSO, the token wallet, and the "Powered by Crimson Bench" marks, solely while the partner is in good standing and solely as integrated. The partner grants CB a non-exclusive license to display its listing content, name, and marks in the directory, in marketing, and in cross-app funnels. All licenses terminate on delisting.
- **Payment terms.** CB deducts its platform fee (§3a) via Stripe `application_fee` before remittance. Payouts follow Stripe's schedule. CB may hold a **reserve** against a partner's balance sized to the partner's chargeback and refund exposure, and may **set off** chargebacks, refunds, fees, and claims against amounts owed to the partner.
- **Partner obligations.** The partner (i) keeps its product lawful, non-infringing, and free of restricted content (§5.6); (ii) completes KYC through Stripe and keeps tax information current; (iii) meets the security baseline for its tier (§6); (iv) honors the token-wallet guardrails — **free features call no paid AI**, abuse caps and rate limits stay enabled, paid downloadable assets are served only via signed, short-lived URLs after an entitlement check (§3.3, §3.5); (v) publishes its own `/terms /privacy /cookies /acceptable-use /refunds /dmca` and any vertical rider CB requires (§5.5).
- **Representations & warranties.** The partner warrants it has the right to sell its product, that the product and its content do not infringe third-party IP or violate law, and that it will not use the network for a prohibited purpose (§5.6).
- **Indemnification.** The partner indemnifies and holds harmless Crimson Bench LLC, its members, and affiliates against all claims, damages, and costs arising from the partner's product, content, conduct, data handling, tax position, or breach of this agreement. CB and the partner each indemnify the other for their own infringement of the other's IP.
- **Limitation of liability.** CB's aggregate liability to the partner is capped at the fees the partner paid CB in the trailing 12 months. Neither party is liable for indirect, incidental, consequential, special, or punitive damages. CB provides the platform "as is" to the extent permitted by law.
- **Suspension & termination.** CB may suspend or terminate a partner — including by the one-click kill-switch — immediately for a breach, a legal or security risk, a prohibited-use violation, or a threat to the ecosystem's integrity, and on notice for convenience. On termination: the partner is delisted, licenses end, held funds are released net of reserves and set-offs after the chargeback window, and each party returns or deletes the other's confidential data.
- **Changes.** CB may amend the platform terms on notice; continued use is acceptance. Fee changes do not apply retroactively to transactions already settled.

### 5.4 Data roles
- For **SSO and wallet telemetry**, CB is a **data processor** acting on the partner's instructions for the partner's end users; the partner is the **controller**. A data-processing addendum is part of the Partner Agreement for Tier 1+.
- For the partner's **own product data**, the partner is the controller and sole custodian; CB neither holds nor processes it.
- The `legal_consents` record proves the partner's acceptance; standard consent + privacy terms cover the partner's own users on CB-provided surfaces.

### 5.5 Riders (mandatory for high-risk verticals)
A partner in a regulated vertical ships the matching CB rider and clears the strictest vetting, or does not join Tier 3:
- **Legal self-help (UPL):** "not a law firm / not legal advice," per-state notices, attorney-review framing, the disclaimer on every content page and tool output — the AI Dispute Engine rider, applied to the partner.
- **Minors (COPPA/FERPA):** parental-consent gate for under-18, school-data terms — the SyllioAI rider.
- **Financial / investment:** no advice, no guarantee-of-outcome language.
CB may refuse any partner in these verticals from the money-handling tiers outright.

### 5.6 Prohibited & restricted partners
**Prohibited (never admitted):** anything requiring a money-transmitter or lending license, anything illegal, adult/exploitative content, weapons manufacture beyond CB's existing policy, malware or surveillance tooling, and anything that reproduces or resells CB's own catalog. **Restricted (Tier-3-gated, heavy rider, manual review):** legal self-help, anything touching minors, health/medical, and financial/investment tooling.

---

## 6. CURATION & APPLICATION FLOW

**Model: vetted open-apply.** Anyone can apply. The light tiers (0–1) are near-automatic; everything that touches **money, the wallet, or SSO** passes a human review whose intensity scales with the tier. This copies Shopify's quality bar and Salesforce/Atlassian's security review for the deep tiers, and deliberately avoids AWS's heavyweight gate on the long tail (§2).

**The pipeline:**
1. **Apply.** A form → a `partners` row (status `applied`). Captures app URL, stack, vertical, requested tier, and the builder's identity.
2. **Automated checks.** Domain + stack-fit heuristics, a prohibited-vertical screen (§5.6), and a §3.7/§3.8 content-quality scan of the applicant's site. Tier-0 applicants that pass clear automatically.
3. **Human review (Tier 1+).** The §3.7 content bar (real product, no thin pages, legal pages present), a **security self-assessment** for Tier 2+ (the Atlassian model), and **KYC initiation through Stripe** for Tier 3.
4. **Onboarding.** Provision the Clerk application in the org, issue the scoped `@cb/core` access token and (Tier 2+) the wallet service token, run **Stripe Connect onboarding** (Tier 3), and capture the clickwrapped **Partner Agreement** into `legal_consents`.
5. **Listed.** Status `active`; the directory page goes live; funnels and badges switch on per tier.
6. **Ongoing.** Periodic re-review (quality + security for deep tiers), the support SLA, the spend-vs-revenue monitor, and the standing right to suspend via the kill-switch (§5.3).

**The quality bar (non-negotiable):** a genuine product, not a landing page; §3.7/§3.8 compliant pages; its own legal pages + any required rider; for Tier 2+ a passed security self-assessment; for Tier 3 completed KYC. Claude-first builders (MCP/plugin) get priority review — they fit the ecosystem and the wallet best.

---

## 7. BUILD PLAN & PHASING

**Precondition (explicit): CB Network is built *after* the 7 V2 apps are live.** It depends on a mature, in-production `@cb/core`, SSO org, wallet, Stripe catalog, and Command Center. Building it earlier would fork effort away from the apps that prove the primitives.

### 7.1 What it reuses vs. what is new

**Reuses (already built — the reason this is cheap):**
- Shared Clerk SSO org (§3.2) — already roots on the mothership.
- Token wallet + `meteredGenerate` (§3.3) — the metering loop, abuse caps, kill-switch.
- Stripe catalog convention + checkout/webhook/entitlement (§3.4).
- The referral system — `/refer`, the cookie → Stripe metadata → `referrals` table, and the live CRIMSON15 cross-promo (powers §3c with almost no new code).
- The `/ecosystem` hub and cross-app funnels (§3.10) — the directory precedent.
- Legal clickwrap + `legal_consents` (§3.6) — the Partner Agreement rides this.
- Signed-Blob IP protection (§3.5), the API/MCP/plugin convention (§3.9), and the Command Center (§7 of BUILD-SPEC) — extended to partners.

**New (what CB Network actually adds):**
- A `partners` table + a **partner console** (apply, manage listing, see analytics, manage payouts).
- Partner **Clerk sub-applications** in the org + scoped `@cb/core` access tokens.
- **Stripe Connect platform** setup — the single biggest new piece: connected-account onboarding, `application_fee` logic, payout + reserve handling, Stripe Tax, and the TPSO/1099-K path (§5.2).
- **Wallet cross-app margin accounting** for external partners (metering is built; attributing + marking up partner token spend is new).
- The **directory / marketplace** pages (`/network`, per-partner §3.7 pages, SEO).
- The KYC/onboarding flow and the **Partner Agreement + Platform Terms** (new operative legal, §5).
- Partner analytics in the Command Center.

### 7.2 Phasing (MVP = lightest tier first)

- **Phase N0 — Directory + Affiliate (MVP).** `partners` table, `/network` directory with per-partner §3.7 pages, the apply form + light review, "Sign in with Crimson Bench", and affiliate tracking (extend `/refer`). **Monetization live:** (b) Listed/Partner subscriptions + (c) affiliate. **Legal surface:** low. Built almost entirely from existing primitives. **Effort: ~2–3 build sessions.** Ships the funnel and the recurring subscription line first, at minimal risk.

- **Phase N1 — SSO + Design + Wallet-metered AI.** Partner Clerk sub-apps, scoped `@cb/core`, wallet metering for partners + the margin-accounting layer, the partner console, the Integrated tier. **Monetization adds:** (d) wallet margin + the Integrated subscription. **Legal surface:** medium (data-processing + AI-usage terms). **Effort: ~3–4 build sessions.**

- **Phase N2 — Transact through CB (Stripe Connect).** The heavy lift: Connect onboarding, `application_fee`, KYC through Stripe, Stripe Tax, TPSO/1099-K, reserves/payouts, the full payfac Partner Agreement, mandatory security review, and the Flagship tier. **Monetization adds:** (a) take rate + the full (d) stack. **Legal + ops surface:** heaviest — gate it behind demand proven in N0–N1. **Effort: ~6–8 build sessions + Stripe Connect platform approval + legal + ongoing ops.**

**Total effort:** roughly **one focused quarter of build after V2 is live**, front-loaded so N0 earns (subscriptions + affiliate) while N2's risk is still being underwritten. The value ramps: predictable subscription revenue in N0, the sticky wallet margin in N1, the big-but-honeymoon-suppressed take rate in N2.

### 7.3 Illustrative schema & types (not wired — reference only)

```sql
-- partners: the network's core record (extends the shared Supabase project)
create type partner_tier   as enum ('listed','partner','integrated','flagship');
create type partner_status as enum ('applied','in_review','active','suspended','terminated');

create table partners (
  id             uuid primary key default gen_random_uuid(),
  app_id         text unique not null,            -- joins the {appId}_{family}_{slug} catalog convention
  name           text not null,
  vertical       text not null,
  tier           partner_tier   not null default 'listed',
  status         partner_status not null default 'applied',
  clerk_app_id   text,                            -- sub-application inside CB_SSO_ORG_ID
  stripe_connect_account_id text,                 -- Standard/Express connected account (Tier 3)
  wallet_margin_bps integer not null default 2500,-- CB margin on partner token spend (25.00%)
  take_rate_bps     integer not null default 1500,-- 15.00% std; 1000 for deep-integration
  honeymoon_gmv_cents bigint not null default 10000000, -- $100k lifetime at 0% take
  lifetime_gmv_cents  bigint not null default 0,
  created_at     timestamptz not null default now()
);

-- reuses the existing referrals table; adds a partner dimension for §3c (both directions)
alter table referrals add column partner_id uuid references partners(id);
alter table referrals add column direction  text check (direction in ('cb_to_partner','partner_to_cb'));
```

```ts
// The platform fee, applied on a Tier-3 charge through Stripe Connect (§3a).
// Honeymoon: 0% until the partner crosses $100k lifetime GMV, then the tier's take rate.
function platformFeeCents(p: Partner, amountCents: number): number {
  if (p.lifetime_gmv_cents < p.honeymoon_gmv_cents) return 0;
  return Math.round((amountCents * p.take_rate_bps) / 10_000);
}

// Illustrative Connect charge: CB is the platform, partner is the connected account.
// stripe.paymentIntents.create({
//   amount, currency: 'usd',
//   application_fee_amount: platformFeeCents(partner, amount),
//   transfer_data: { destination: partner.stripe_connect_account_id },
// });
```

---

## 8. OPEN DECISIONS FOR THE OWNER

The decisions only you can make, framed as multiple-choice, in sets of four.

### SET A — The take rate (§3a)
1. **15% standard, 10% for deep-integration partners, 0% on first $100k lifetime GMV** *(recommended — generous honeymoon scaled to CB's size, rewards depth).*
2. Flat 15% with no honeymoon *(earns sooner, weaker "we win when you win" story).*
3. 10% flat, no honeymoon *(undercut everyone, lower margin).*
4. 20% standard / 12% deep, 0% on first $50k *(higher margin, harder sell).*

### SET B — The subscription ladder (§3b)
1. **Listed $0 / Partner $99 / Integrated $499 / Flagship $2,000, annual −20%** *(recommended — matches the portfolio pricing convention).*
2. Same tiers, lower: $0 / $49 / $299 / $1,000 *(faster adoption, less revenue per partner).*
3. Same tiers, higher: $0 / $149 / $799 / $3,000 *(premium positioning).*
4. No free tier — paid listing only, from $49 *(fewer, more committed partners; smaller funnel).*

### SET C — Curation stance (§6)
1. **Vetted open-apply: light tiers near-automatic, money/wallet/SSO reviewed** *(recommended — long-tail volume + safe deep tiers).*
2. Fully open, no review *(maximum volume, maximum brand + legal risk).*
3. Invite-only / fully vetted every tier *(highest quality, slowest growth).*
4. Open directory, invite-only for Tier 3 *(open funnel, tightly controlled money).*

### SET D — Build timing & scope of the MVP (§7)
1. **Build N0 (Directory + Affiliate) first, after the 7 apps are live; gate N2 behind proven demand** *(recommended — earns early at low risk).*
2. Build N0 + N1 together as the first release *(wallet margin sooner, more up-front build).*
3. Hold CB Network entirely until the 7 apps are mature and generating revenue *(no distraction, later upside).*
4. Go straight to N2 for a few hand-picked Flagship partners, skip the long tail for now *(fastest big-revenue test, heaviest legal lift first).*

### SET E — The payment-facilitator posture (§5)
1. **Stripe Connect Standard/Express only — Stripe carries KYC, payouts, tax, most liability** *(recommended — keeps CB a platform, not a money transmitter).*
2. Stripe Connect Custom — CB owns more of the experience and the liability *(more control, much more compliance).*
3. No money through CB at all — affiliate + subscriptions + wallet only, never a take rate *(zero payfac risk, forgoes the largest mature line).*
4. Decide per partner — Standard for the long tail, Custom for Flagship *(flexible, more to administer).*

---

*CB Network is the Crimson Bench platform, sold. The four models stack on one rail the ecosystem already runs; the wallet is the part no competitor can copy; the legal risk is real and is contained by keeping Stripe the money transmitter and CB the platform. Build the light tier first, earn from it, and underwrite the deep tier before you open it.*
