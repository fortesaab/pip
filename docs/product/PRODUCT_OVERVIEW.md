---
summary: "Background on what Pip is, who it is for, its design principles, v1 feature list, user flows and navigation map, with pointers to the guide sections and prototype for each screen. Reference only, not a binding contract."
type: reference
scope: repo-wide
has_rules: false
read_when: "Starting work on a new screen or flow (sign-in, onboarding, Today, Add sheet, swipe delete, category library, Tonight deck, Day complete, Week, Goal, settings) and you need the screen spec location, route name, or product intent; deciding whether a feature is in v1 scope."
keywords:
  [
    product,
    overview,
    personas,
    profiles,
    construction,
    student,
    family,
    freelancer,
    features,
    user flows,
    navigation,
    routes,
    screens,
    expo router,
    v1 scope,
  ]
---

# Product overview

Pip is a simple, daily money app. You tap what you spend, Pip keeps a running **"left today"** number, and every
evening it deals three AI cards that tell you what to do next to reach your goal faster.

- **1 tap** to log a usual expense (under 5 seconds).
- **3 taps** to set up: who you are, your daily budget, your goal.
- **3 cards** each night: swipe right to do it, left to skip (~30 seconds).

## Profiles

| UI name               | DB `persona` | Typical day                                           | Example goals                              |
| --------------------- | ------------ | ----------------------------------------------------- | ------------------------------------------ |
| Construction / trades | `worker`     | Lunch, fuel, coffee, tools; often a company allowance | New truck, send money home, emergency fund |
| Student               | `student`    | Coffee, food, bus, books, going out                   | New laptop, summer trip, safety money      |
| Family                | `family`     | Groceries, kids, fuel, bills, eating out              | Own home, family holiday, emergency fund   |
| Freelancer            | `freelance`  | Coffee, software, transport, gear, client meals       | Gear upgrade, tax pot, quiet-month fund    |

Presets (tiles, budget options, goals): guide Appendix A.1.

## Design principles

Simple first (one number) · Kind, never guilty (over budget never breaks a streak, one reminder a day max) ·
Rewards for good habits · Grown-up look (no mascots) · Private by default (no bank login, works offline) ·
Mistakes are cheap (Undo everywhere).

## v1 features

Clerk sign-in (Apple, Google, phone) · 3-step onboarding · Today (wallet card, one-tap tiles, Tonight card, timeline) ·
Add expense sheet · Category library (26 categories, EN + SQ search, custom) · Swipe-to-delete + Undo ·
Tonight with Pip deck + Day complete · Week · Goal · XP, coins, levels, streak, badges · Settings incl. delete account.

**Out of v1:** bank import, partner shared goal (invite row only), receipt checklist, streak freeze, remote push.

## Navigation map (Expo Router)

| Route                                     | Screen           | Type                 | Spec       |
| ----------------------------------------- | ---------------- | -------------------- | ---------- |
| `/(auth)/sign-in`                         | Sign in          | Stack                | guide §4.1 |
| `/(onboarding)/who` · `/budget` · `/goal` | Onboarding 1–3   | Stack                | §4.2       |
| `/(tabs)` (index)                         | Today            | Custom tab bar       | §4.3       |
| `/(tabs)/week`                            | Week             | Custom tab bar       | §4.9       |
| `/(tabs)/goal`                            | Goal             | Custom tab bar       | §4.10      |
| `/add`                                    | Add expense      | Bottom sheet / modal | §4.4       |
| `/categories`                             | Category library | Bottom sheet / modal | §4.6       |
| `/tonight`                                | Swipe deck       | Full-screen modal    | §4.7       |
| `/day-complete`                           | Celebration      | Full-screen modal    | §4.8       |
| `/settings`                               | Settings         | Stack                | §13.3      |

Cross-cutting UI: swipe-to-delete §4.5, tab bar / glass + / toasts §4.11, empty-loading-error states §4.12.

## Sources of truth

- **Look and motion:** interactive prototype (claude.ai artifact linked on the guide cover).
- **Data, rules and code:** the guide (`docs/source/pip-build-guide.pdf`) as distilled into the `rules` docs in this folder.
- Where the prototype and guide disagree on behaviour, ask (AGENTS.md → Conflict resolution).
