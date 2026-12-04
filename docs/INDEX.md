# Docs index

> Generated from each document's YAML frontmatter by `npm run docs:index`. Do not edit rows by hand.

## How to use it

1. Read `docs/INDEX.md` first.
2. Match the task against each row's **Read when**.
3. Read every matching document in full before changing code.
4. Rows under **Rules and contracts** are binding.
5. If nothing matches, proceed without reading unmatched docs end-to-end. For borderline rows, inspect only that document's frontmatter to decide whether the full document is required.

## Rules and contracts

| Document | Scope | Read when |
| --- | --- | --- |
| [ENGINEERING_GUARDRAILS.md](ENGINEERING_GUARDRAILS.md) | repo-wide | Implementing or reviewing any user-facing feature, screen, mutation or API endpoint; doing a quality audit; marking a feature done; changing loading/optimistic/offline behaviour, gestures, sheets, animations, OTP/phone sign-in, number display or financial mutations (expenses, goal contributions, closing the day). |
| [architecture/API_CONTRACTS.md](architecture/API_CONTRACTS.md) | apps/api | Adding or changing a route handler in apps/api/app/api/**; changing request/response shapes for /api/onboarding, /api/review, /api/review/close or /api/account; changing apps/mobile/lib/api.ts or any hook that calls the API; touching proxy.ts/middleware, Clerk server auth, rate limiting or error handling. |
| [architecture/ARCHITECTURE.md](architecture/ARCHITECTURE.md) | repo-wide | Creating or moving folders/files in apps/, packages/ or db/; deciding whether logic belongs in the Expo app, the Next.js API, a database trigger or packages/shared; adding a new endpoint, service or external integration; anything touching how the app talks to Clerk or the API, or how the API talks to the database. |
| [architecture/DATABASE.md](architecture/DATABASE.md) | db | Writing or changing a SQL migration, table, column, index, trigger or function in db/migrations; writing or changing a query in apps/api/lib/db; handling money amounts, dates/days, soft delete or client_id; touching xp, coins, streak or goals.saved; running npm run db:migrate. |
| [checklists/LAUNCH_CHECKLIST.md](checklists/LAUNCH_CHECKLIST.md) | repo-wide | Preparing a TestFlight/Play/production release; writing the privacy policy, terms or store listing; adding a third-party service that processes user data; implementing data export, retention or account deletion; running the M4 QA pass. |
| [design/DESIGN_SYSTEM.md](design/DESIGN_SYSTEM.md) | apps/mobile | Creating or styling any component or screen in apps/mobile; editing lib/theme.ts or tokens; choosing colors, fonts, sizes, radii, shadows or spacing; adding icons; writing animations with Reanimated or gestures; anything about accessibility labels, contrast, Dynamic Type, haptics or Reduce Motion. |
| [engineering/CONVENTIONS.md](engineering/CONVENTIONS.md) | repo-wide | Writing or reviewing any TypeScript/TSX code; creating a new file, component, hook, util, type or package; adding a dependency; adding an environment variable; adding user-facing text; configuring tsconfig, ESLint or Prettier. |
| [engineering/GIT_WORKFLOW.md](engineering/GIT_WORKFLOW.md) | repo-wide | Creating a branch, writing a commit message, opening or reviewing a pull request; changing .husky/*, commitlint or lint-staged config, .gitignore or .gitattributes; deciding what files may be committed. |
| [engineering/SECURITY_AND_PRIVACY.md](engineering/SECURITY_AND_PRIVACY.md) | repo-wide | Adding or changing environment variables or keys; touching Clerk auth, the API's user scoping, database access, logging, error reporting or analytics events; storing anything on the device (SecureStore/AsyncStorage); implementing export or delete-account. |
| [product/AI_TONIGHT.md](product/AI_TONIGHT.md) | repo-wide | Changing apps/api/lib/ai.ts, lib/facts.ts, packages/shared rules/ruleCards or the habit table; editing the system prompt, model, timeout, zod validation or caching of /api/review; changing card slots, copy or what 'Do it' does; building the swipe deck's data handling or offline fallback. |
| [product/GAMIFICATION.md](product/GAMIFICATION.md) | repo-wide | Changing how or when XP, coins, levels, titles, streak or badges are awarded or displayed; editing award()/triggers, /api/review/close or /api/onboarding reward logic; building the level chip, Goal level card, badges, heartbeat cue or store-review prompt. |

## Reference, status, and runbooks

| Document | Scope | Read when |
| --- | --- | --- |
| [plan/BUILD_PLAN.md](plan/BUILD_PLAN.md) | repo-wide | Deciding what to build next; checking whether a feature belongs to the current milestone; ticking off completed work; planning a sprint or splitting work between collaborators. |
| [product/PRODUCT_OVERVIEW.md](product/PRODUCT_OVERVIEW.md) | repo-wide | Starting work on a new screen or flow (sign-in, onboarding, Today, Add sheet, swipe delete, category library, Tonight deck, Day complete, Week, Goal, settings) and you need the screen spec location, route name, or product intent; deciding whether a feature is in v1 scope. |
| [runbooks/LOCAL_SETUP.md](runbooks/LOCAL_SETUP.md) | repo-wide | Setting up the project on a new machine; onboarding a collaborator; creating or updating .env / .env.example files; running the API or Expo app locally; troubleshooting Expo Go connecting to the local API. |
| [status/OPEN_QUESTIONS.md](status/OPEN_QUESTIONS.md) | repo-wide | Implementing ruleCards/packages/shared, POST /api/review/close, goal_contributions, the persona/profile mapping, proxy.ts vs middleware.ts, or the schema migration; or when you find a conflict between the guide and the docs. |

## Maintaining this file

- Every new documentation file must include the required YAML frontmatter (`summary`, `type`, `scope`, `has_rules`, `read_when`, `keywords`).
- Every new documentation file must receive an INDEX.md row in the same change (run `npm run docs:index`).
- The frontmatter is the source of truth if the index and a document disagree.
- Changes to `read_when`, `scope`, `type` or `has_rules` must be reflected in the index (`npm run docs:check` fails otherwise).
- Allowed scopes: `repo-wide`, `apps/mobile`, `apps/api`, `db`, `infra`, `packages/<name>`.
