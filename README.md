# Pip

Tap what you spend. Grow your goal every day.

Pip is a simple daily money app: one-tap expense logging, a single "left today" number, and three AI cards every
evening that move you closer to your goal.

## Stack

Expo (React Native) · Next.js API · Clerk · Neon Postgres — npm workspaces monorepo.

```
apps/mobile      Expo app
apps/api         Next.js route handlers (Vercel)
packages/shared  Shared types and business rules
db/              SQL migrations (npm run db:migrate)
docs/            Knowledge base — start at docs/INDEX.md
```

## Getting started

See [docs/runbooks/LOCAL_SETUP.md](docs/runbooks/LOCAL_SETUP.md).

## Working on this repo

- Humans and AI agents follow [AGENTS.md](AGENTS.md).
- Documentation is routed through [docs/INDEX.md](docs/INDEX.md). After adding or editing a doc's frontmatter run
  `npm run docs:index`; `npm run docs:check` verifies it.
- Commits follow Conventional Commits — see [docs/engineering/GIT_WORKFLOW.md](docs/engineering/GIT_WORKFLOW.md).
- Progress: [docs/plan/BUILD_PLAN.md](docs/plan/BUILD_PLAN.md).
