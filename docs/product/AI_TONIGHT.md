---
summary: "Defines the 'Tonight with Pip' nightly cards: facts computed in code, card slots, AI prompt and output contract, validation, rules fallback, safety wording and cost limits. These rules are binding for any AI or review-card change."
type: rules
scope: repo-wide
has_rules: true
read_when: "Changing apps/api/lib/ai.ts, lib/facts.ts, packages/shared rules/ruleCards or the habit table; editing the system prompt, model, timeout, zod validation or caching of /api/review; changing card slots, copy or what 'Do it' does; building the swipe deck's data handling or offline fallback."
keywords:
  [
    ai,
    tonight with pip,
    cards,
    review,
    facts,
    ruleCards,
    habits,
    prompt,
    anthropic,
    zod,
    fallback,
    slots,
    save,
    reset,
    habit,
    company,
    challenge,
    cost,
    rate limit,
  ]
---

# AI: Tonight with Pip

**The rule that keeps it trustworthy: numbers come from code, words come from the AI. The model never invents an amount.**

## When it runs

- App opens Tonight (or the 21:00 reminder) → `GET /api/review?day=YYYY-MM-DD`.
- API: compute facts → build rule cards → ask model to reword → validate → save in `daily_reviews` → return.
- Same day again → return saved cards, **no second AI call**.
- Timeout 6 s. Any error or invalid output → rule cards. Show a skeleton deck; the user never waits on a spinner > ~1 s.

## Facts (computed in code)

`daily_budget`, `budget_source` (profile) · `spent`, `left = budget − spent` (non-deleted expenses of that day) ·
`by_category`, `top` · `week` (last 7 totals, days under) · `goal` (`label`, `target`, `saved`,
`eta_months = ceil((target − saved) / (avg_daily_saving × 30))`, fallback `avg_daily_saving` = 25 % of daily budget) ·
`streak`, `persona`, `currency`, `language`.

## Card slots (in this order)

| #   | Slot        | When                                                 | "Do it"                                                |
| --- | ----------- | ---------------------------------------------------- | ------------------------------------------------------ |
| 1   | `save`      | `left > 0` — "Move €7 to New truck"                  | Insert goal contribution of `left` (source `leftover`) |
| 1   | `reset`     | `left ≤ 0` — "Tomorrow: stay under €35"              | Save as tomorrow's focus                               |
| 2   | `habit`     | always — from top category (habit table, guide §6.5) | Save as weekly challenge                               |
| 3   | `company`   | `budget_source = company` — "Snap today's receipts"  | Receipt checklist (v2)                                 |
| 3   | `challenge` | otherwise — "Try a no-spend Sunday"                  | Save as challenge                                      |

## Output contract

- Model returns only JSON: `{ "cards": [ { "slot", "title" ≤40, "body" ≤140, "impact" ≤36 } ×3 ] }`.
- Validate with zod: exactly 3 cards, slots in the given order, length limits, and **every number in the text must
  appear in the facts** (digit regex). Any failure → rules.
- The AI only rewrites `title/body/impact`; `id`, `slot`, `tag`, `icon`, `amount` always come from `ruleCards()`.
- Tone: warm, calm, adult, never shaming, no emojis, no exclamation marks. Written in the user's language (`en`/`sq`).

## Safety

- Cards are guidance, not financial advice ("Guidance, not financial advice" in settings and store listing).
- Never mention debt products, investments or loans. Cigarette/drink cards stay neutral and money-focused.

## Cost control

One call per user per day (~400 in / ~250 out tokens), small fast model via `AI_MODEL` env var, cached by
`(user, day)`, endpoint rate-limited to 5 calls/user/day. The app must work with the AI key removed.
