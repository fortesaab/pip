---
summary: "Defines the Next.js API endpoints, request/response shapes, auth, error codes, idempotency and rate limits. These contracts are binding for apps/api route handlers and for the mobile code that calls them."
type: rules
scope: apps/api
has_rules: true
read_when: "Adding or changing a route handler in apps/api/app/api/**; changing request/response shapes for /api/onboarding, /api/review, /api/review/close or /api/account; changing apps/mobile/lib/api.ts or any hook that calls the API; touching proxy.ts/middleware, Clerk server auth, rate limiting or error handling."
keywords:
  [
    api,
    next.js,
    route handler,
    endpoint,
    onboarding,
    review,
    close,
    account,
    clerk,
    bearer token,
    zod,
    401,
    409,
    422,
    rate limit,
    idempotency,
  ]
---

# API contracts

Base URL: `EXPO_PUBLIC_API_URL`. The app sends `Authorization: Bearer <Clerk session token>` (from `getToken()`).
`proxy.ts` runs `clerkMiddleware()` for `/api/(.*)`; handlers call `requireUser()` and use the service-role Supabase
client from `lib/server.ts`.

## Endpoints

| Endpoint                         | Request                                                                                                                               | Response                                                                                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/onboarding`           | `{ persona, daily_budget, budget_source, currency, language, timezone, goal: { label, icon, target }, categories: [{ id, amount }] }` | `{ ok: true, xp: 50, coins: 10 }` — idempotent: does nothing if already onboarded                                                           |
| `GET /api/review?day=YYYY-MM-DD` | —                                                                                                                                     | `{ day, source: "ai"\|"rules", closed, totals: { daily, spent, left }, cards: [{ id, slot, tag, icon, title, body, impact, amount? }] ×3 }` |
| `POST /api/review/close`         | `{ day, decisions: [{ id, decision: "do"\|"skip" }] (max 3) }`                                                                        | `{ streak, xp, coins, moved, level }` · `409` if already closed                                                                             |
| `DELETE /api/account`            | —                                                                                                                                     | `204` — deletes Clerk user and profile row (cascade)                                                                                        |

## Binding rules

- **Every body and query is validated with zod**; shared request schemas live in `packages/shared/src/review.ts`
  (`OnboardingBody`, `CloseBody`) so the app and the API use the same contract.
- Handlers are wrapped in `route()` from `apps/api/lib/http.ts`, which maps `HttpError`, `ZodError` and unknown errors
  to the error format below. `GET /api/health` is public (excluded from the Clerk proxy).
- **Errors** are JSON `{ error: "<snake_case_code>" }` with: `401 unauthorized` · `404 not_found`/`no_review` ·
  `409 already_closed` · `422 invalid`/`bad_day` · `429 rate_limited` · `500 internal` (never leak stack traces).
- **The server recomputes everything it rewards.** Never trust client-sent amounts, XP or streak values.
- **Idempotency** (guardrail 19): onboarding is idempotent by `onboarded_at`; review is cached per `(user, day)`;
  close must be safe against double submission — see `docs/status/OPEN_QUESTIONS.md` Q2.
- **Rate limit** `GET /api/review`: 5 calls per user per day.
- **Day format** `YYYY-MM-DD` validated by regex; it is the user's local day.
- Response types shared with the app live in `packages/shared`.

## Client side

- `apps/mobile/lib/api.ts` exposes one `useApi()` fetch wrapper that adds the token and throws `{ status }` on non-2xx.
- Never call `fetch` to the API directly from a component.
