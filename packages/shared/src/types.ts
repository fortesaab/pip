import type { Persona } from './persona'

export type BudgetSource = 'me' | 'company'
export type Language = 'en' | 'sq'

/** Row shapes as the app reads them (numeric columns arrive as numbers after `Number()`). */
export interface Profile {
  id: string
  display_name: string | null
  persona: Persona
  currency: string
  language: Language
  timezone: string
  daily_budget: number
  budget_source: BudgetSource
  xp: number
  coins: number
  streak: number
  last_closed_on: string | null
  onboarded_at: string | null
  hints: Record<string, boolean>
}

export interface LibraryItem {
  id: string
  label: string
  icon: string
  default_amount: number
  keywords: string
  sort: number
}

export interface UserCategory {
  id: string
  library_id: string | null
  label: string
  icon: string
  default_amount: number
  sort: number
  active: boolean
}

export interface Expense {
  id: string
  category_id: string
  amount: number
  note: string | null
  spent_at: string
  day: string
  client_id: string | null
}

export interface Goal {
  id: string
  label: string
  icon: string
  target: number
  saved: number
  status: 'active' | 'done' | 'archived'
}
