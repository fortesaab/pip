import { round2 } from './money'

export interface DayEntry {
  amount: number
  /** library id, or the label for custom categories */
  key: string
  label: string
  icon: string
}

export interface CategoryTotal {
  key: string
  label: string
  icon: string
  amount: number
}

export interface DaySummary {
  spent: number
  /** budget − spent; negative means over budget */
  left: number
  byCategory: CategoryTotal[]
  top: CategoryTotal | null
}

/** Totals for one day. Used by the wallet card (app) and by buildFacts (API) so both agree. */
export function summarizeDay(entries: DayEntry[], dailyBudget: number): DaySummary {
  const map = new Map<string, CategoryTotal>()
  let spent = 0
  for (const e of entries) {
    spent += e.amount
    const cur = map.get(e.key) ?? { key: e.key, label: e.label, icon: e.icon, amount: 0 }
    cur.amount = round2(cur.amount + e.amount)
    map.set(e.key, cur)
  }
  const byCategory = [...map.values()].sort((a, b) => b.amount - a.amount)
  spent = round2(spent)
  return { spent, left: round2(dailyBudget - spent), byCategory, top: byCategory[0] ?? null }
}
