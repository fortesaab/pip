# AGENTS.md — Pip

Instructions for every AI coding agent (Claude Code, Cursor, Codex, Copilot, Junie…) working in this repository.
Humans: read this too — it is the short version of how we work.

## What this repo is

**Pip** — a simple daily money app. Tap what you spend, watch one number ("left today"), and every evening swipe
three AI cards that move you closer to your goal.

| Part        | Path              | Stack                                                                             |
| ----------- | ----------------- | --------------------------------------------------------------------------------- |
| Mobile app  | `apps/mobile`     | Expo (React Native) · Expo Router · Reanimated · Gesture Handler · TanStack Query |
| API         | `apps/api`        | Next.js (App Router, route handlers only) · hosted on Vercel                      |
| Shared code | `packages/shared` | Types, XP constants, tip rules (`ruleCards`), money helpers                       |
| Database    | `db/`             | Neon Postgres · SQL migrations (`npm run db:migrate`), reached only by `apps/api` |
| Auth        | —                 | Clerk (Apple, Google, phone); the API verifies the session token                  |

Monorepo with **npm workspaces** (`apps/*`, `packages/*`). Source material: `docs/source/pip-build-guide.pdf`
(product & build guide v1.0) and the interactive prototype (source of truth for look and motion).

---

## 📌 Mandatory first step — Docs routing rule

Applies to **every** task, before any code change, suggestion or implementation:

1. Read [`docs/INDEX.md`](docs/INDEX.md) first.
2. Match the task against each row's **Read when** column.
3. Read **every matching document in full** before changing anything.
4. Rows under **Rules and contracts** are **binding constraints**.
5. If nothing matches, proceed without reading unrelated docs. Never read an unmatched doc end-to-end "for background".
6. For borderline matches, read only that doc's YAML frontmatter (~10 lines) to decide.
7. Each doc's YAML frontmatter is the **summary of record**.

---

## 🧠 How to use documentation

- Matched `docs/**/*.md` beat your assumptions and your defaults.
- If several docs match, combine their guidance; do not drop edge cases or constraints from any of them.
- If something is unclear or missing, **ask before proceeding**.
- If a doc conflicts with these instructions or with another doc, **stop and report the conflict** (see Conflict resolution).

---

## ⚠️ Hard rules (non-negotiable)

- ❌ No change without routing through `docs/INDEX.md` and reading the matched docs.
- ❌ Never put a secret in the mobile app. Anything prefixed `EXPO_PUBLIC_` is public. Database connection strings,
  `CLERK_SECRET_KEY` and the AI key live **only** in `apps/api` (server) and Vercel. The app talks only to `apps/api`.
- ❌ Every database query in `apps/api/lib/db` is scoped to the verified Clerk user id (docs/architecture/DATABASE.md).
- ❌ XP, coins, streak and `goals.saved` are changed **only** by database triggers or the API — never by the app.
- ❌ The AI never produces numbers. **Numbers come from code, words come from the AI.**
- ❌ No new dependency when the platform/framework already does the job. Native packages in `apps/mobile` are installed
  with `npx expo install`, never plain `npm i`.
- ❌ Do not bypass Git hooks (`--no-verify`) unless the developer explicitly asks.
- ❌ Do not silently change architecture, business rules or user-facing behaviour.

---

## 🛑 Change approval requirement

If a feature or fix requires changes that:

- conflict with existing documentation, or
- introduce a new pattern, dependency, folder, naming convention or architectural decision, or
- modify existing rules, structure, database schema, or constraints,

then you MUST:

1. **Pause implementation.**
2. Explain what needs to change, why, and its impact.
3. Present it as a **recommendation** (with alternatives if relevant).
4. **Wait for explicit approval** before implementing.

---

## 🔁 Workflow for every task

1. **Analyze** — understand the request, route through `docs/INDEX.md`, inspect related code, identify applicable
   guardrails from [`docs/ENGINEERING_GUARDRAILS.md`](docs/ENGINEERING_GUARDRAILS.md), note possible regressions.
2. **Plan** — smallest correct approach; list files to touch; flag anything needing approval.
3. **Implement** — reuse existing patterns; no unrelated refactors; apply relevant guardrails.
4. **Validate** — typecheck, lint, run what exists; consider loading / empty / error / success / offline states,
   accessibility, Reduce Motion, small screens.
5. **Report** — what changed, which guardrails applied, what is still missing, known risks, docs updated.

Unrelated problems you notice: **report them separately, do not fix them**.

---

## 🧪 Testing rules

- Do **not** create or modify tests immediately after implementing.
- First wait for the developer to verify manually and confirm it works.
- Only after explicit confirmation: create/update tests, snapshots, mocks.
- If behaviour changes during review, delay test changes until it is final.
- Exception: pure functions in `packages/shared` that encode business rules (XP, streak, rules cards, money) may get
  tests in the same change **if the developer asks**.

---

## ✅ Implementation guidelines

- Follow [`docs/engineering/CONVENTIONS.md`](docs/engineering/CONVENTIONS.md) (naming, folders, imports, TypeScript).
- Reuse before create: before adding a component, hook, util, type, constant, provider, client, store or validator,
  search for an existing one that can be extended. No duplicate abstractions.
- New code should read as if the original authors wrote it.
- Strings shown to users go through i18n (`en` + `sq`), never hard-coded in components.

---

## 🔍 Conflict resolution

On conflicting rules or missing/ambiguous instructions: **stop**, describe the conflict precisely (file + section),
propose a resolution, and wait. Known open questions live in
[`docs/status/OPEN_QUESTIONS.md`](docs/status/OPEN_QUESTIONS.md).

---

## 🌿 Git, commits and hooks

Read [`docs/engineering/GIT_WORKFLOW.md`](docs/engineering/GIT_WORKFLOW.md). In short:

- Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `style:`, `chore:`, `build:`, `ci:`, `perf:`, `revert:`
  with an optional scope: `feat(mobile): …`, `fix(api): …`, `chore(db): …`.
- Before proposing commands, check `package.json`, `.husky/*`, `commitlint.config.*`, `lint-staged` config. Do not
  assume — read the config. Do not bypass hooks.
- Never commit `.env*` files (only `.env.example`).

---

## 📚 Keeping docs alive

- Every new doc gets the required YAML frontmatter **and** a row in `docs/INDEX.md` in the same change.
- When a change affects guardrail compliance, update `docs/ENGINEERING_GUARDRAILS.md` (with evidence).
- When a milestone item is done, tick it in `docs/plan/BUILD_PLAN.md`.

---

## 🧩 Summary

1. Read `docs/INDEX.md`, match **Read when**.
2. Read matched docs fully; **Rules and contracts** are binding.
3. Nothing matched → proceed without reading unmatched docs.
4. Validate the approach against matched docs and guardrails.
5. Needs a new pattern/dependency/rule change → propose and wait.
6. Implement the approved change.
7. Wait for developer confirmation that it works.
8. Only then create/update tests.

Failure to follow this process is incorrect behaviour.
