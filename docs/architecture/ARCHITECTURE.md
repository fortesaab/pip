---
summary: "Defines Pip's system architecture: monorepo layout, which piece owns which responsibility, trust boundaries and the main data flows. These rules are binding for any change that moves logic between app, API, database or shared package."
type: rules
scope: repo-wide
has_rules: true
read_when: "Creating or moving folders/files in apps/, packages/ or supabase/; deciding whether logic belongs in the Expo app, the Next.js API, a database trigger or packages/shared; adding a new endpoint, service or external integration; anything touching how the app talks to Supabase, Clerk or the API."
keywords:
  [
    architecture,
    monorepo,
    npm workspaces,
    apps/mobile,
    apps/api,
    packages/shared,
    supabase,
    clerk,
    trust boundary,
    data flow,
    service role,
  ]
---

# Architecture

## Big picture

The phone talks to **Supabase directly** for everyday data (protected by Row Level Security), and to a **small
Next.js API** for anything that needs secrets or trusted logic: the AI and closing the day.

```
Expo app ──(Clerk session token)──▶ Supabase (Postgres + RLS + triggers)
    │                                       ▲
    └──(Bearer Clerk token)──▶ Next.js API ─┘ (service-role key, server only)
                                   │
                                   └──▶ AI model (only ever called from the API)
```

## Who does what (binding)

| Piece                | Owns                                                                                                                                                                                            | Must never                                                                         |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `apps/mobile` (Expo) | All UI and animation; reads/writes the user's own rows (expenses, user categories, goal contributions, goal edits); optimistic updates; offline queue; local notifications.                     | Hold a secret; write `xp`, `coins`, `streak`, `goals.saved`; call the AI directly. |
| Clerk                | Sign-in, sessions, user ids (`user_…`). Its session token goes to Supabase and the API.                                                                                                         | —                                                                                  |
| Supabase             | Data, RLS by `auth.jwt()->>'sub'`, triggers that award XP for logs and keep `goals.saved` in sync, category library seed.                                                                       | —                                                                                  |
| `apps/api` (Next.js) | Verify Clerk token; compute facts; call AI; validate; write `daily_reviews`; close the day (streak, XP, coins, leftover contribution); onboarding; account deletion. Uses the service-role key. | Trust numbers sent by the client for rewards; expose the service-role key.         |
| `packages/shared`    | Pure, platform-agnostic code used by both app and API: types, XP/level constants, `ruleCards()` and habit table, money/day helpers.                                                             | Import React, React Native, Next.js, or any SDK client. No side effects.           |

## Repository layout

```
pip/
├─ apps/
│  ├─ mobile/                  # Expo app (Expo Router, `src/` layout from the Expo template)
│  │  ├─ src/
│  │  │  ├─ app/               # routes only — thin screens
│  │  │  │  ├─ _layout.tsx     # fonts, Clerk, QueryClient, i18n; Stack.Protected decides auth → onboarding → app
│  │  │  │  ├─ (auth)/sign-in.tsx
│  │  │  │  ├─ (onboarding)/who.tsx · budget.tsx · goal.tsx
│  │  │  │  ├─ (tabs)/_layout.tsx · index.tsx (Today) · week.tsx · goal.tsx
│  │  │  │  └─ add.tsx · categories.tsx · tonight.tsx · day-complete.tsx
│  │  │  ├─ components/        # UI building blocks (WalletCard, Tile, SwipeRow, Toast, Sheet, SwipeDeck…)
│  │  │  ├─ icons/             # 31 illustrated category SVGs
│  │  │  ├─ hooks/             # data hooks (useProfile, useExpenses, useCategories, useGoal…)
│  │  │  ├─ lib/               # env, theme, supabase (Clerk token), api (useApi), query (keys), i18n, haptics
│  │  │  └─ locales/           # en.json, sq.json
│  │  ├─ assets/               # app icon, splash, fonts
│  │  └─ app.json              # Expo config (name, scheme, bundle ids, plugins)
│  └─ api/                     # Next.js App Router, route handlers only (no pages/UI)
│     ├─ app/layout.tsx          # minimal, no UI
│     ├─ app/api/health/route.ts
│     ├─ app/api/onboarding/route.ts
│     ├─ app/api/review/route.ts · review/close/route.ts
│     ├─ app/api/account/route.ts
│     ├─ lib/                  # server.ts, facts.ts, ai.ts
│     └─ proxy.ts              # clerkMiddleware() (middleware.ts on Next.js 15)
├─ packages/
│  └─ shared/                  # @pip/shared — types, xp, rules, money
├─ supabase/
│  ├─ migrations/              # timestamped SQL migrations (schema lives here)
│  └─ seed.sql                 # category library
└─ docs/                       # routable knowledge base (start at docs/INDEX.md)
```

Rules:

- Mobile import alias `@/` → `apps/mobile/src/`; API alias `@/` → `apps/api/`.
- Screen access is decided in one place: `src/app/_layout.tsx` with `Stack.Protected` (signed out → `(auth)`,
  not onboarded → `(onboarding)`, onboarded → `(tabs)`). Screens never redirect on their own.
- `src/app/` route files stay thin: compose components and hooks; no data-access code inline.
- Data access in the mobile app lives in `src/hooks/` (TanStack Query) using clients from `lib/`.
- `ruleCards()` lives in **`packages/shared`** (not `apps/api/lib/rules.ts`) because the app needs it offline. See
  `docs/status/OPEN_QUESTIONS.md` Q1.
- A new top-level folder, app or package requires approval (AGENTS.md → Change approval).

## Data flows

**Log an expense:** tap tile → UI updates instantly (optimistic) → insert into `expenses` (RLS) → trigger +10 XP, +1 coin
→ app refetches profile.

**Delete + Undo:** swipe → `deleted_at = now()` → trigger −10 XP → Undo: `deleted_at = null` → trigger +10 XP.

**Close the day:** `GET /api/review?day=` → 3 cards → swipe ×3 → `POST /api/review/close {decisions}` → streak, XP,
coins, leftover contribution → Day complete.

## Rendering / platform notes

- v1 runs entirely in **Expo Go**. A development build is needed later only for remote push, Clerk native UI
  components and native Google sign-in.
- API is deployed to Vercel with root directory `apps/api`.
