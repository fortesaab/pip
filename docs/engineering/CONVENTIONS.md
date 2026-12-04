---
summary: "Defines code conventions: TypeScript strictness, file and symbol naming, folder responsibilities, import order and aliases, state/data-fetching patterns, i18n, env variables and dependency rules. Binding for all code in the repo."
type: rules
scope: repo-wide
has_rules: true
read_when: "Writing or reviewing any TypeScript/TSX code; creating a new file, component, hook, util, type or package; adding a dependency; adding an environment variable; adding user-facing text; configuring tsconfig, ESLint or Prettier."
keywords:
  [
    conventions,
    typescript,
    strict,
    naming,
    PascalCase,
    camelCase,
    kebab-case,
    imports,
    alias,
    eslint,
    prettier,
    tanstack query,
    zod,
    i18n,
    env,
    dependencies,
    expo install,
  ]
---

# Conventions

## TypeScript

- `strict: true` everywhere; no `any` in new code (use `unknown` + narrowing or zod). `// @ts-expect-error` only with a reason.
- Validate every external input (API body, query, AI output, AsyncStorage payload) with **zod**; infer types from schemas.
- Shared domain types live in `packages/shared` and are imported as `@pip/shared`.

## Naming

| Thing                              | Style                     | Example                                    |
| ---------------------------------- | ------------------------- | ------------------------------------------ |
| React component file + export      | PascalCase                | `components/WalletCard.tsx` → `WalletCard` |
| Hook                               | camelCase, `use` prefix   | `hooks/useExpenses.ts`                     |
| Util / lib module                  | camelCase                 | `lib/money.ts`                             |
| Expo Router route file             | kebab-case (URL)          | `app/day-complete.tsx`                     |
| Constants                          | SCREAMING_SNAKE_CASE      | `XP_PER_LOG`                               |
| DB tables/columns, API error codes | snake_case                | `daily_reviews`, `already_closed`          |
| Types / interfaces                 | PascalCase, no `I` prefix | `Expense`, `Card`                          |
| i18n keys                          | dot.case by area          | `home.left`, `toast.logged`                |

Use the product's domain words consistently: _expense, category, tile, goal, contribution, review, card, slot, streak,
day_. Do not introduce synonyms (e.g. "transaction", "budget item").

## Folders (mobile, all under `apps/mobile/src/`)

`app/` routes (thin) · `components/` presentational + interactive UI · `hooks/` data and behaviour · `lib/` clients and
pure helpers · `icons/` SVGs · `locales/` strings. One component per file. Co-locate a component's styles in the same file
(`StyleSheet.create`) using tokens from `src/lib/theme.ts`.

## Imports

Order: 1) react / react-native 2) third-party 3) `@pip/shared` 4) `@/` app aliases 5) relative. Use the `@/` alias inside
each app instead of deep relative paths (`../../..`).

## Data and state

- Server state: **TanStack Query** (query keys as arrays: `['expenses', day]`). No global store for server data.
- Mutations that the user expects instantly use optimistic updates with rollback/queue (guardrail 2).
- Local UI state: `useState`/`useReducer`; context only for truly global UI (toast, theme accent).

## Text and i18n

All user-facing strings go through i18n: `useT()` from `src/lib/i18n.tsx` with flat keys in `src/locales/en.json` and
`src/locales/sq.json` (same keys in both; `{name}` placeholders). No i18n library — add one only if plurals/ICU are needed. Albanian copy must be reviewed by a
native speaker before launch. Money formatted with `Intl.NumberFormat` via the shared `money()` helper.

## Environment variables

- Mobile: only `EXPO_PUBLIC_*` (public by definition). API: server-only names (no `NEXT_PUBLIC_` unless truly public).
- Every variable is listed in the app's `.env.example` with a comment. Real `.env*` files are never committed.

## Dependencies

- Prefer platform/framework capability before adding a package; a new dependency requires approval (AGENTS.md).
- Mobile native packages: `npx expo install <pkg>` so versions match the Expo SDK.
- Install from the repo root with workspaces: `npm i <pkg> -w apps/api`.
- **One React version in the whole repo.** The Expo SDK decides it; `apps/api` uses the same exact version and the root
  `package.json` pins it with `overrides`. When upgrading the Expo SDK, update `react`/`react-dom` in both apps and in
  `overrides` together, then run `npx expo-doctor` in `apps/mobile`.

## Formatting and linting

Prettier (config at root) + ESLint per app. Format on save in VS Code. Code must pass `npm run lint` and
`npm run typecheck` before commit (enforced by Husky once set up).
