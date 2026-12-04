---
summary: "Defines the Neon Postgres data model, how the API scopes every query to the signed-in user, soft delete, local-day and idempotency rules, the server-side reward functions and how migrations are written and applied. Binding for every schema, query or migration change."
type: rules
scope: db
has_rules: true
read_when: "Writing or changing a SQL migration, table, column, index, trigger or function in db/migrations; writing or changing a query in apps/api/lib/db; handling money amounts, dates/days, soft delete or client_id; touching xp, coins, streak or goals.saved; running npm run db:migrate."
keywords:
  [
    neon,
    postgres,
    schema,
    migration,
    db:migrate,
    pg,
    query scoping,
    user_id,
    triggers,
    award,
    close_day,
    complete_onboarding,
    soft delete,
    deleted_at,
    client_id,
    day,
    timezone,
    numeric,
  ]
---

# Database

Neon serverless Postgres. **`db/migrations/` is the source of truth** for the schema; this doc describes the rules
it must keep.

## Who can reach the database

**Only `apps/api`.** The mobile app never holds a database URL or key (docs/engineering/SECURITY_AND_PRIVACY.md).
There is no Row Level Security layer because no client connects directly — the security boundary is the API, so:

1. **Every query function in `apps/api/lib/db/` takes the verified Clerk user id as its first argument** and filters
   by `user_id = $1` (or `id = $1` for `profiles`). A query without that filter on user data is a bug.
2. Writes that reference another row check ownership in the same statement (e.g. `createExpense` inserts only if the
   category belongs to the user).
3. Always use parameters (`$1`, `$2`…), never string concatenation, for anything that comes from a request.
4. Route handlers never write SQL; they call `lib/db` functions.

## Tables

| Table                | Purpose                                    | Key columns                                                                                                                                             |
| -------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `profiles`           | One row per user; settings and scores      | `id` (Clerk id), `persona`, `daily_budget`, `budget_source`, `xp`, `coins`, `streak`, `last_closed_on`, `timezone`, `language`, `hints`, `onboarded_at` |
| `category_library`   | 26 ready-made categories (reference data)  | `id`, `label`, `icon`, `default_amount`, `keywords` (EN + SQ)                                                                                           |
| `user_categories`    | A user's active tiles (library or custom)  | `library_id` (null = custom), `label`, `icon`, `default_amount`, `sort`, `active`                                                                       |
| `expenses`           | Every logged expense                       | `category_id`, `amount`, `note` (≤60), `spent_at`, `day`, `deleted_at`, `client_id`                                                                     |
| `goals`              | The active goal (max one active per user)  | `label`, `icon`, `target`, `saved`, `status`                                                                                                            |
| `goal_contributions` | Money moved to the goal                    | `goal_id`, `amount`, `source` (`manual`/`leftover`), `day`                                                                                              |
| `daily_reviews`      | Tonight's cards and decisions              | `day`, `facts`, `cards`, `decisions`, `source` (`ai`/`rules`), `closed_at`                                                                              |
| `xp_events`          | Ledger of every reward                     | `source`, `xp`, `coins`, `ref_id`                                                                                                                       |
| `schema_migrations`  | Applied migrations (managed by the runner) | `name`, `checksum`, `applied_at`                                                                                                                        |

## Binding rules

1. **Scores change only through `award()`** (called by triggers and functions), so every change lands in
   `xp_events`. No API code updates `xp`, `coins`, `streak` or `goals.saved` directly.
2. **Multi-step business operations are one Postgres function**, so they are atomic and idempotent:
   `complete_onboarding()`, `close_day()`. Don't rebuild them as several queries in TypeScript.
3. **Local day.** `day` is the user's **local** date sent by the app (`localDay()`). Never derive a user's day from
   UTC (`current_date`, `now()::date`). In SQL use `local_today(user)`.
4. **Soft delete.** Deleting an expense sets `deleted_at`; Undo sets it back to `null`. Every read filters
   `deleted_at is null`.
5. **Idempotency.** The phone generates each expense id; it is also `client_id`, and `unique (user_id, client_id)`
   makes retries safe (guardrail 19).
6. **Types across the wire.** `apps/api/lib/db/client.ts` parses `numeric` → number and `date` → `'YYYY-MM-DD'`
   string. Keep money at 2 decimals (`round2`) in TypeScript.

## Server functions

| Function                                         | Purpose                                                                                                                               |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `award(user, source, xp, coins, ref)`            | Ledger + score update; the only way scores change                                                                                     |
| `complete_onboarding(user, profile, goal, cats)` | Creates profile, tiles and goal and awards +50 XP once; a second call returns `{ xp: 0 }`                                             |
| `close_day(user, day, decisions)`                | Claims the review (`closed_at is null`), moves the leftover, awards XP/coins, updates streak. Returns `{error}` or the reward summary |
| `local_today(user)`                              | The user's local date from `profiles.timezone`                                                                                        |

Reward caps: 20 rewarded logs and 3 rewarded manual goal contributions per rolling 24 h.

## Migrations

- Add a new file `db/migrations/NNNN_snake_case_name.sql` (next number). One logical change per file.
- Apply with `npm run db:migrate` (root). It uses `DATABASE_URL_UNPOOLED` from `apps/api/.env.local`, runs each file in
  a transaction and records it in `schema_migrations`.
- **Never edit a migration that has been applied** — the runner refuses changed files. Add a new one.
- Reference data needed in production (the category library) is a migration, not a seed.
- Test new SQL against a local Postgres or a Neon branch before applying it to the main branch.

## Connections

- Runtime: `DATABASE_URL` = Neon **pooled** connection string (host contains `-pooler`).
- Migrations: `DATABASE_URL_UNPOOLED` = **direct** connection string.
- Region: EU (Frankfurt) for GDPR.
