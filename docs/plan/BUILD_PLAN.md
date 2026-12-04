---
summary: "The milestone plan M0–M4 (setup, habit loop, AI brain, polish, launch) with tickable tasks and a 'done when' test for each. Plan and progress tracker, not a binding contract."
type: plan
scope: repo-wide
has_rules: false
read_when: "Deciding what to build next; checking whether a feature belongs to the current milestone; ticking off completed work; planning a sprint or splitting work between collaborators."
keywords:
  [plan, milestones, roadmap, M0, M1, M2, M3, M4, setup, habit, brain, polish, launch, progress]
---

# Build plan

About six weeks for two people part-time. Natural split: one owns mobile UI and animation, the other owns database,
API and AI; meet at the hooks.

## M0 · Setup (2–3 days)

- [ ] Git repository + foundation files (AGENTS.md, docs/, configs) pushed to GitHub
- [ ] Root `package.json` with npm workspaces
- [ ] Accounts: Clerk, Supabase (EU region), Vercel
- [ ] `apps/mobile` created (Expo, TypeScript, Expo Router) and runs in Expo Go
- [ ] `apps/api` created (Next.js App Router, TypeScript) and runs locally
- [ ] `packages/shared` created and imported by both apps
- [ ] Prettier, ESLint, TypeScript strict, Husky + commitlint + lint-staged
- [ ] Supabase CLI linked; schema migration + seed applied; Clerk ↔ Supabase third-party auth connected
- [ ] Fonts, theme tokens, icons imported
- **Done when:** a signed-in user sees an empty Today and their profile row exists with their Clerk id.

## M1 · The habit (1.5–2 weeks)

- [ ] Sign-in (Apple, Google, phone)
- [ ] Onboarding 3 steps + `POST /api/onboarding`
- [ ] Today: wallet card, tiles, timeline (today + yesterday)
- [ ] One-tap log, toast with Undo, +XP float, haptics
- [ ] Add sheet (chips, keypad, note) and glass + button
- [ ] Swipe-to-delete with Undo (soft delete)
- [ ] Category library (search EN/SQ, add, remove, − / +, custom)
- **Done when:** you use Pip for real for a week; logging takes under 5 seconds.

## M2 · The brain (1 week)

- [ ] `facts.ts` + shared `ruleCards()`
- [ ] `GET /api/review` with AI + validation + fallback
- [ ] Swipe deck with teaching demo, stamps, buttons, heartbeat
- [ ] `POST /api/review/close` (streak, XP, coins, leftover → goal)
- [ ] Day complete screen
- [ ] Local 21:00 reminder
- **Done when:** closing a day takes ~30 s; removing the AI key still produces cards.

## M3 · Polish (1 week)

- [ ] Week tab · Goal tab (ring, +€5/10/20, level ladder, badges, invite)
- [ ] Levels and titles in header and Goal
- [ ] All motion from the design system + Reduce Motion
- [ ] Offline queue, persisted cache
- [ ] Settings (incl. delete account), Albanian strings
- **Done when:** airplane-mode test passes; animations match the prototype.

## M4 · Launch (1 week)

- [ ] EAS builds, TestFlight + Play internal testing
- [ ] QA checklist on 2 iPhones + 2 Androids
- [ ] Analytics events
- [ ] Store listing, screenshots, privacy policy, terms
- [ ] Production keys
- **Done when:** approved by Apple and Google; 10 friends using it daily.
