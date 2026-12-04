---
summary: "Step-by-step procedure to set up a development machine (Windows-friendly), the external accounts, environment files and the commands to run the API and mobile app locally."
type: runbook
scope: repo-wide
has_rules: false
read_when: "Setting up the project on a new machine; onboarding a collaborator; creating or updating .env / .env.example files; running the API or Expo app locally; troubleshooting Expo Go connecting to the local API."
keywords:
  [
    setup,
    install,
    node,
    git,
    vscode,
    windows,
    env,
    .env.example,
    expo go,
    npm run dev,
    expo start,
    LAN IP,
    accounts,
    clerk,
    neon,
    db:migrate,
    vercel,
  ]
---

# Local setup

## Tools

- Git (on Windows: `git config --global core.autocrlf false` and `git config --global core.longpaths true`)
- Node.js LTS (version in `.nvmrc`) and npm
- VS Code with the recommended extensions (`.vscode/extensions.json` — VS Code prompts on open)
- Expo Go on your phone (same Wi-Fi as the computer)
- Keep the repo **outside** OneDrive/Desktop sync folders and in a path without spaces (e.g. `C:\Users\<you>\repos\pip`).

## Accounts

| Service                              | For                                      | When  |
| ------------------------------------ | ---------------------------------------- | ----- |
| GitHub                               | Repository                               | Day 1 |
| Clerk                                | Sign-in (Apple, Google, phone)           | Day 1 |
| Neon                                 | Postgres database (EU region, Frankfurt) | Day 1 |
| Vercel                               | Host the API                             | Day 1 |
| AI provider                          | Nightly cards                            | M2    |
| Expo (EAS)                           | Builds                                   | M3    |
| Apple Developer, Google Play Console | Store release                            | M4    |

## Environment files

`apps/mobile/.env` (public values only — anyone can read what's in the app):

```
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
EXPO_PUBLIC_API_URL=http://<your-LAN-IP>:3000
```

`apps/api/.env.local` (server only):

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
DATABASE_URL=postgresql://…-pooler…/neondb?sslmode=require
DATABASE_URL_UNPOOLED=postgresql://…/neondb?sslmode=require
ANTHROPIC_API_KEY=...
AI_MODEL=...
```

Copy from each app's `.env.example`. Find your LAN IP on Windows with `ipconfig` (IPv4 address), or read it from Expo's
`Metro: exp://<ip>:8081` line.

## Database

```
npm run db:migrate          # applies db/migrations/*.sql to the Neon database in apps/api/.env.local
```

## Run

```
npm install                 # from repo root, installs all workspaces
npm run dev -w apps/api     # http://localhost:3000
npm run start -w apps/mobile  # scan QR with Expo Go
```

If the phone can't reach the API: same Wi-Fi, LAN IP (not `localhost`) in `EXPO_PUBLIC_API_URL`, Windows Firewall allows
Node on private networks.
