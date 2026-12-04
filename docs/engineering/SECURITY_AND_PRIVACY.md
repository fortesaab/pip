---
summary: "Defines how secrets, keys, tokens and personal data are handled: what may ship in the mobile app (only public values), the API as the single door to the database, analytics restrictions and account deletion. Binding for any change touching env vars, auth, data access, logging or analytics."
type: rules
scope: repo-wide
has_rules: true
read_when: "Adding or changing environment variables or keys; touching Clerk auth, the API's user scoping, database access, logging, error reporting or analytics events; storing anything on the device (SecureStore/AsyncStorage); implementing export or delete-account."
keywords:
  [
    security,
    secrets,
    env,
    expo_public,
    clerk secret,
    database url,
    neon,
    anthropic key,
    user scoping,
    privacy,
    gdpr,
    analytics,
    logging,
    pii,
    delete account,
    securestore,
  ]
---

# Security and privacy

## The model

```
Expo app ──(Clerk session token)──▶ apps/api ──(DATABASE_URL, secret)──▶ Neon
```

**Anything inside the mobile app can be read by anyone** (decompiling, inspecting traffic on their own phone). So the
app contains only values that are public by design, and **all protection lives on the server**: the API verifies the
Clerk token and every database query is scoped to that user (docs/architecture/DATABASE.md).

## Keys: where they may live

| Key                                        | Mobile app                             | API (server / Vercel)                      |
| ------------------------------------------ | -------------------------------------- | ------------------------------------------ |
| Clerk publishable key (`pk_`)              | ✅ `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | ✅ `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`     |
| API URL                                    | ✅ `EXPO_PUBLIC_API_URL`               | —                                          |
| Clerk secret key (`sk_`)                   | ❌ never                               | ✅ `CLERK_SECRET_KEY`                      |
| Neon connection strings (contain password) | ❌ never                               | ✅ `DATABASE_URL`, `DATABASE_URL_UNPOOLED` |
| AI provider key                            | ❌ never                               | ✅ `ANTHROPIC_API_KEY`                     |

## Rules

- A new `EXPO_PUBLIC_*` variable needs approval and must be public by nature. Never a URL with a password, never a secret.
- Real `.env`/`.env.local` files are never committed; each app has a `.env.example` with placeholders.
- Development uses Clerk dev keys and a Neon dev branch; production keys only in EAS/Vercel environment settings.
- Clerk session tokens are cached with `expo-secure-store` (`@clerk/expo/token-cache`). Nothing sensitive in
  AsyncStorage besides the offline expense queue and query cache.
- Logs and error reports never contain tokens, connection strings, amounts with notes, or full request bodies.
- Analytics (e.g. PostHog): **never send amounts or notes** — only event names and categories (guide §14).
- No bank credentials are ever requested (product principle).
- Account deletion in-app (Apple requirement): `DELETE /api/account` deletes the profile (cascade removes all user
  data) and the Clerk user.
- Database in an EU region (Neon Frankfurt) — GDPR applies (see `docs/checklists/LAUNCH_CHECKLIST.md`).
