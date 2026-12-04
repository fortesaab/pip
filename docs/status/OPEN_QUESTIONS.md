---
summary: "Decision log for inconsistencies and risks found in the build guide (rules location, atomic day close, UTC day default, persona naming, XP caps, proxy.ts, rate limit, bundle id, Neon instead of Supabase): what was decided and what is still open."
type: status
scope: repo-wide
has_rules: false
read_when: "Implementing ruleCards/packages/shared, POST /api/review/close, goal_contributions, the persona/profile mapping, proxy.ts vs middleware.ts, or the schema migration; or when you find a conflict between the guide and the docs."
keywords:
  [
    open questions,
    decisions,
    risks,
    inconsistencies,
    idempotency,
    transaction,
    close day,
    utc,
    current_date,
    persona,
    worker,
    freelance,
    goal contributions,
    xp abuse,
    proxy.ts,
    middleware.ts,
  ]
---

# Open questions

Each item: what the guide says → the risk → recommended resolution. Status changes to **DECIDED** with the decision once
the developer approves; then the relevant `rules` doc is updated.

## Q1 · Where do rule cards live? — DECIDED: `packages/shared`

Guide shows `apps/api/lib/rules.ts` "shared with the app", but the layout puts tip rules in `packages/shared`.
**Recommendation:** `ruleCards()` + habit table live in `packages/shared` only; API and app both import it.

## Q2 · Closing the day is not atomic — DECIDED: `close_day()` Postgres function (guardrail 19)

`POST /api/review/close` does 4–5 separate writes and only sets `closed_at` at the end. Two quick requests can both pass
the `closed_at` check → double XP, double contribution.
**Recommendation:** move the close logic into one Postgres function `close_day(p_user, p_day, p_decisions)` called via
`rpc`, which first does `update daily_reviews set closed_at = now() where … and closed_at is null returning *` (the
row lock makes it idempotent) and then awards, updates streak and inserts the contribution in the same transaction.

## Q3 · `goal_contributions.day` defaults to `current_date` (UTC) — DECIDED: no default

Conflicts with the local-day rule. **Recommendation:** remove the default; app/API always send `day`.

## Q4 · Manual contributions can farm XP — DECIDED (default, revisit if needed): max 3 rewarded per rolling 24 h

Users may insert unlimited manual contributions (+5 XP each), and there's no real money behind them.
**Recommendation:** cap rewarded manual contributions per local day (e.g. 3), like the 20-logs cap.

## Q5 · Log XP cap uses a rolling 24 h window — LOW

Trigger counts `created_at > now() - 24h`, not the user's local day. Acceptable for v1; note it.

## Q6 · Persona naming — DECIDED: DB values kept, mapping in `packages/shared`

DB enum: `worker | student | family | freelance`; UI: Construction / Student / Family / Freelancer.
**Recommendation:** keep DB values; single mapping (labels, titles, accents, presets) in `packages/shared`.

## Q7 · `proxy.ts` vs `middleware.ts` — DECIDED: Next.js 16.5 installed → `proxy.ts`

Next.js 16+ uses `proxy.ts`; 15 uses `middleware.ts`. **Decide when `apps/api` is created** based on the installed version.

## Q8 · Library versions moved since the guide

Guide is dated Nov 2026. Check current docs for `@clerk/expo`, Expo SDK and Reanimated before copying recipes
(guide §12 says so too).

## Q9 · Rate limit for `GET /api/review`

Guide asks for 5 calls/user/day. Serverless memory can't hold counters reliably. The `(user, day)` cache already limits
AI calls to one per user per day. **Decision for v1:** rely on the cache; add a DB- or Upstash-based limiter if abuse
appears.

## Q10 · Bundle identifier

`app.json` uses `com.fortesa.pip` for iOS and Android. It can't be changed after the first store release —
**confirm before M4**.

## Q11 · Database provider and access model — DECIDED: Neon, API-only access

Supabase's free tier was not available. Moved to **Neon Postgres** with **only `apps/api` connecting to the
database**; the app calls API endpoints for every read and write. Chosen over Neon's Data API (direct access from the
app with RLS) because a missing or wrong policy there exposes data to anyone holding the endpoint URL, and because the
app then ships no database credentials at all. Consequences: RLS removed; every query in `apps/api/lib/db` is scoped
by user id; onboarding is a single `complete_onboarding()` function.
