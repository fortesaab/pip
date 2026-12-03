import 'server-only'

import { round2, summarizeDay, type Facts } from '@pip/shared'

import { admin } from './server'

interface ExpenseRow {
  amount: number | string
  user_categories: { label: string; icon: string; library_id: string | null } | null
}

/** All numbers the nightly cards use, computed in code (docs/product/AI_TONIGHT.md). */
export async function buildFacts(userId: string, day: string): Promise<Facts> {
  const db = admin()
  const [profile, expenses, goal] = await Promise.all([
    db.from('profiles').select('*').eq('id', userId).single(),
    db
      .from('expenses')
      .select('amount, user_categories(label, icon, library_id)')
      .eq('user_id', userId)
      .eq('day', day)
      .is('deleted_at', null),
    db.from('goals').select('*').eq('user_id', userId).eq('status', 'active').maybeSingle(),
  ])
  if (profile.error) throw profile.error
  if (expenses.error) throw expenses.error
  if (goal.error) throw goal.error

  const p = profile.data
  const daily = Number(p.daily_budget)
  const rows = (expenses.data ?? []) as unknown as ExpenseRow[]
  const summary = summarizeDay(
    rows.map((e) => ({
      amount: Number(e.amount),
      key: e.user_categories?.library_id ?? e.user_categories?.label ?? 'other',
      label: e.user_categories?.label ?? 'Other',
      icon: e.user_categories?.icon ?? 'tag',
    })),
    daily,
  )

  // TODO(M3): use the 14-day average of leftovers moved to the goal; fallback is 25 % of the daily budget.
  const perDay = Math.max(1, Math.round(daily * 0.25))
  const g = goal.data
  const etaMonths = g
    ? Math.max(1, Math.ceil((Number(g.target) - Number(g.saved)) / (perDay * 30)))
    : null

  return {
    persona: p.persona,
    currency: p.currency,
    language: p.language,
    daily_budget: daily,
    budget_source: p.budget_source,
    spent: summary.spent,
    left: summary.left,
    top: summary.top,
    streak: p.streak,
    goal:
      g && etaMonths !== null
        ? {
            label: g.label,
            icon: g.icon,
            target: round2(Number(g.target)),
            saved: round2(Number(g.saved)),
            eta_months: etaMonths,
          }
        : null,
  }
}
