import 'server-only'

import { round2, summarizeDay, type Facts } from '@pip/shared'

import { loadFactsInputs } from './db'
import { fail } from './http'

/** All numbers the nightly cards use, computed in code (docs/product/AI_TONIGHT.md). */
export async function buildFacts(userId: string, day: string): Promise<Facts> {
  const { profile, expenses, goal } = await loadFactsInputs(userId, day)
  if (!profile) throw fail(404, 'not_found')

  const summary = summarizeDay(expenses, profile.daily_budget)

  // TODO(M3): use the 14-day average of leftovers moved to the goal; fallback is 25 % of the daily budget.
  const perDay = Math.max(1, Math.round(profile.daily_budget * 0.25))

  return {
    persona: profile.persona,
    currency: profile.currency,
    language: profile.language,
    daily_budget: profile.daily_budget,
    budget_source: profile.budget_source,
    spent: summary.spent,
    left: summary.left,
    top: summary.top,
    streak: profile.streak,
    goal: goal
      ? {
          label: goal.label,
          icon: goal.icon,
          target: round2(goal.target),
          saved: round2(goal.saved),
          eta_months: Math.max(1, Math.ceil((goal.target - goal.saved) / (perDay * 30))),
        }
      : null,
  }
}
