---
summary: "Defines how secrets, keys, tokens and personal data are handled: which keys may exist where, RLS as the security boundary, analytics restrictions and account deletion. Binding for any change touching env vars, auth, data access, logging or analytics."
type: rules
scope: repo-wide
has_rules: true
read_when: "Adding or changing environment variables or keys; touching Clerk or Supabase auth setup, service-role usage, RLS, logging, error reporting or analytics events; storing anything on the device (SecureStore/AsyncStorage); implementing export or delete-account."
keywords:
  [
    security,
    secrets,
    env,
    service role,
    clerk secret,
    anthropic key,
    expo_public,
    rls,
    privacy,
    gdpr,
    analytics,
    posthog,
    logging,
    pii,
    delete account,
    securestore,
  ]
---

# Security and privacy

## Keys: where they may live

| Key                                   | Mobile app                             | API (server / Vercel)                  |
| ------------------------------------- | -------------------------------------- | -------------------------------------- |
| Clerk publishable key                 | ✅ `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | ✅ `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` |
| Supabase URL + publishable (anon) key | ✅ `EXPO_PUBLIC_SUPABASE_*`            | ✅ `SUPABASE_URL`                      |
| Clerk secret key                      | ❌ never                               | ✅ `CLERK_SECRET_KEY`                  |
| Supabase service-role key             | ❌ never                               | ✅ `SUPABASE_SERVICE_ROLE_KEY`         |
| AI provider key                       | ❌ never                               | ✅ `ANTHROPIC_API_KEY`                 |

Anything bundled into the app is public. **RLS is the security boundary**, not the app code.

## Rules

- Use test/dev instances for Clerk and Supabase during development; production keys only in EAS/Vercel env settings.
- Clerk session token cache uses `expo-secure-store` (via `@clerk/expo/token-cache`). Nothing sensitive in AsyncStorage
  besides the offline expense queue and query cache.
- Logs and error reports never contain tokens, amounts with notes, or full request bodies.
- Analytics (e.g. PostHog): **never send amounts or notes** — only event names and categories (guide §14).
- No bank credentials are ever requested (product principle).
- Account deletion in-app (Apple requirement): `DELETE /api/account` deletes the Clerk user and the profile row
  (cascade removes all user data).
- Supabase project in an EU region (e.g. Frankfurt) — GDPR applies (see `docs/checklists/LAUNCH_CHECKLIST.md`).
