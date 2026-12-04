---
summary: "Defines the Supabase data model, Row Level Security, column grants, soft delete, local-day and offline de-duplication rules, and how migrations are written. These rules are binding for every schema, query or migration change."
type: rules
scope: supabase
has_rules: true
read_when: "Writing or changing a SQL migration, table, column, index, RLS policy, grant, trigger or seed in supabase/; writing Supabase queries in apps/mobile hooks or apps/api; handling money amounts, dates/days, soft delete or client_id; touching xp, coins, streak or goals.saved."
keywords:
  [
    supabase,
    postgres,
    schema,
    migration,
    RLS,
    row level security,
    grants,
    trigger,
    soft delete,
    deleted_at,
    client_id,
    day,
    timezone,
    numeric,
    xp_events,
    daily_reviews,
  ]
---

# Database

Source schema: guide §10 (`schema.sql`). Once migrated, **`supabase/migrations/` is the source of truth**; this doc
describes the rules the schema must keep.

## Tables

| Table                | Purpose                                   | Key columns                                                                                                                                             |
| -------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `profiles`           | One row per user; settings and scores     | `id` (Clerk id), `persona`, `daily_budget`, `budget_source`, `xp`, `coins`, `streak`, `last_closed_on`, `timezone`, `language`, `hints`, `onboarded_at` |
| `category_library`   | 26 ready-made categories (seed)           | `id`, `label`, `icon`, `default_amount`, `keywords` (EN + SQ)                                                                                           |
| `user_categories`    | A user's active tiles (library or custom) | `library_id` (null = custom), `label`, `icon`, `default_amount`, `sort`, `active`                                                                       |
| `expenses`           | Every logged expense                      | `category_id`, `amount`, `note` (≤60), `spent_at`, `day`, `deleted_at`, `client_id`                                                                     |
| `goals`              | The active goal (max one active per user) | `label`, `icon`, `target`, `saved`, `status`                                                                                                            |
| `goal_contributions` | Money moved to the goal                   | `goal_id`, `amount`, `source` (`manual`/`leftover`), `day`                                                                                              |
| `daily_reviews`      | Tonight's cards and decisions             | `day`, `facts`, `cards`, `decisions`, `source` (`ai`/`rules`), `closed_at`                                                                              |
| `xp_events`          | Ledger of every reward                    | `source`, `xp`, `coins`, `ref_id`                                                                                                                       |

## Binding rules

1. **Identity.** The user id is the Clerk id, read in SQL via `public.uid()` = `auth.jwt()->>'sub'` (text, `user_…`).
   Clerk is configured as a Supabase **third-party auth provider** — never the deprecated JWT-template method.
2. **RLS on every table.** Users see and modify only their own rows. `category_library` is read-only for authenticated
   users. `daily_reviews` and `xp_events` are read-only for users (written by the API with the service role).
3. **Scores are server-only.** Column-level grants prevent users writing `xp`, `coins`, `streak`, `last_closed_on`,
   `onboarded_at` and `goals.saved`. Any new score-like column must be excluded from user grants too.
4. **Rewards** go through `public.award()` (security definer, executable by `service_role` only) so every change lands
   in `xp_events`. Never update `profiles.xp`/`coins` directly elsewhere.
5. **Local day.** `day` is the user's **local** date, sent by the app (`localDay()` helper). Never derive a user's day
   from UTC (`current_date`, `now()::date`) in app-facing logic. Server-side, use `public.local_today(user)`.
6. **Soft delete.** Deleting an expense sets `deleted_at`; Undo sets it back to `null`. Every read of expenses filters
   `deleted_at is null`.
7. **Offline de-duplication.** Each expense carries a phone-generated `client_id` (UUID); the unique
   `(user_id, client_id)` index makes retries safe. Inserts must always send a `client_id`.
8. **Money** is `numeric(10,2)` (`numeric(12,2)` for goals). In TypeScript keep amounts as numbers rounded to 2
   decimals (`round2`) and format with `Intl.NumberFormat`. Never use floats for comparisons without rounding.
9. **Policies** use `(select public.uid())` (wrapped in `select`) so Postgres evaluates it once per query.

## Server functions (service role only)

| Function                              | Purpose                                                                                                                                                                                                              |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `award(user, source, xp, coins, ref)` | Ledger + score update; the only way scores change                                                                                                                                                                    |
| `close_day(user, day, decisions)`     | Atomic, idempotent day close: claims the review (`closed_at is null`), moves the leftover, awards XP/coins, updates streak. Returns `{error}` (`already_closed`, `no_review`) or `{streak, xp, coins, moved, level}` |
| `local_today(user)`                   | The user's local date from `profiles.timezone`                                                                                                                                                                       |

Reward caps: 20 rewarded logs and 3 rewarded manual goal contributions per rolling 24 h.

## Migrations

- Use the Supabase CLI: `npx supabase migration new <snake_case_name>` → edit the generated timestamped file.
- One logical change per migration. Never edit a migration that has been applied to a shared/remote database —
  add a new one.
- Every new table: enable RLS, add policies and grants **in the same migration**.
- **Reference data needed in production (the category library) lives in a migration**
  (`20261203000100_category_library.sql`, idempotent upsert). `supabase/seed.sql` runs only on local resets and is for
  dev test data.
- After a schema change, regenerate types: `npx supabase gen types typescript --linked > packages/shared/src/database.types.ts`.

## Verification

- RLS test with two accounts: user B cannot read or write user A's rows.
- Attempt `update profiles set xp = 9999` as an authenticated user → must fail.
