---
summary: "Defines XP, coins, levels, profile titles, streak, badges, the single heartbeat cue and the rating prompt. These reward rules are binding for database triggers, API close/onboarding logic and any UI that shows scores."
type: rules
scope: repo-wide
has_rules: true
read_when: "Changing how or when XP, coins, levels, titles, streak or badges are awarded or displayed; editing award()/triggers, /api/review/close or /api/onboarding reward logic; building the level chip, Goal level card, badges, heartbeat cue or store-review prompt."
keywords:
  [
    xp,
    coins,
    level,
    titles,
    streak,
    badges,
    rewards,
    gamification,
    heartbeat,
    rating prompt,
    expo-store-review,
    award,
  ]
---

# Gamification

Rewards celebrate good habits and **never punish a bad day**. All XP and coins are awarded on the server (triggers or
API) so nobody can edit their score.

## Reward table

| Action                                             | XP        | Coins   | Awarded by                                      |
| -------------------------------------------------- | --------- | ------- | ----------------------------------------------- |
| Finish onboarding                                  | +50       | +10     | API (once)                                      |
| Log an expense (tile or sheet)                     | +10       | +1      | DB trigger on insert (max 20 rewarded logs/day) |
| Delete / undo-delete an expense logged today       | −10 / +10 | −1 / +1 | DB trigger on `deleted_at` change               |
| Add a category from the library (after onboarding) | +5        | 0       | DB trigger (first time per category)            |
| Add money to the goal manually                     | +5        | 0       | DB trigger on contribution                      |
| Close the day (finish the 3 cards)                 | +30       | +5      | `POST /api/review/close`                        |
| Each card answered "Do it"                         | +20       | +2      | `POST /api/review/close`                        |

XP and coins never go below 0.

## Levels and titles

`level = floor(xp / 100) + 1` — implement once in `packages/shared` and reuse.

| Lv  | Construction (`worker`) | Student     | Family     | Freelancer (`freelance`) |
| --- | ----------------------- | ----------- | ---------- | ------------------------ |
| 1   | Apprentice              | Freshman    | Planner    | Starter                  |
| 2   | Builder                 | Scholar     | Home hero  | Pro                      |
| 3   | Foreman                 | Dean's list | Family CFO | Studio boss              |
| 4   | Site boss               | Graduate    | Captain    | Icon                     |
| 5+  | Legend                  | Legend      | Legend     | Legend                   |

## Streak

- +1 when the day is closed (all cards answered). **Going over budget never breaks it.**
- On close: `last_closed_on = yesterday` → `streak + 1`; `= today` → no change; otherwise `streak = 1`.
- Later: "streak freeze" for 50 coins covers one missed day.

## Badges (v1)

7-day streak · First €100 saved · 10 days closed. Locked badges: lock icon + dashed border.

## Guidance cue ("what to do next")

Exactly **one** element heartbeats at a time — the next step: onboarding Continue; the Add button once an amount is
typed; the + button when nothing is logged today; the Tonight arrow when the day isn't closed; "Do it" in the deck.
Stops when the step is done; disabled under Reduce Motion.

## Rating prompt

`expo-store-review` only after the **7th** closed day, right after Day complete, once per install.
