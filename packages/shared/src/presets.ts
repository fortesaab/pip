import type { Persona } from './persona'
import type { BudgetSource } from './types'

export interface PresetTile {
  libraryId: string
  amount: number
}
export interface PresetGoal {
  label: string
  icon: string
  target: number
}
export interface PersonaPreset {
  tiles: PresetTile[]
  budgetOptions: number[]
  defaultBudget: number
  defaultBudgetSource: BudgetSource
  goals: PresetGoal[]
  /** Illustrated icon on the onboarding "Who are you?" card */
  icon: string
}

/** Guide Appendix A.1. Amounts are in the user's currency. */
export const PRESETS: Record<Persona, PersonaPreset> = {
  worker: {
    icon: 'tools',
    tiles: [
      { libraryId: 'lunch', amount: 8 },
      { libraryId: 'fuel', amount: 18 },
      { libraryId: 'coffee', amount: 2 },
      { libraryId: 'tools', amount: 15 },
      { libraryId: 'snacks', amount: 3 },
      { libraryId: 'ride', amount: 3 },
    ],
    budgetOptions: [25, 35, 50, 70],
    defaultBudget: 35,
    defaultBudgetSource: 'company',
    goals: [
      { label: 'New truck', icon: 'truck', target: 8000 },
      { label: 'Send money home', icon: 'house', target: 2000 },
      { label: 'Emergency fund', icon: 'shield', target: 1500 },
    ],
  },
  student: {
    icon: 'books',
    tiles: [
      { libraryId: 'coffee', amount: 3 },
      { libraryId: 'food', amount: 7 },
      { libraryId: 'ride', amount: 2 },
      { libraryId: 'books', amount: 12 },
      { libraryId: 'fun', amount: 10 },
      { libraryId: 'groceries', amount: 15 },
    ],
    budgetOptions: [10, 15, 20, 30],
    defaultBudget: 15,
    defaultBudgetSource: 'me',
    goals: [
      { label: 'New laptop', icon: 'laptop', target: 1200 },
      { label: 'Summer trip', icon: 'plane', target: 800 },
      { label: 'Safety money', icon: 'shield', target: 500 },
    ],
  },
  family: {
    icon: 'house',
    tiles: [
      { libraryId: 'groceries', amount: 40 },
      { libraryId: 'kids', amount: 10 },
      { libraryId: 'fuel', amount: 30 },
      { libraryId: 'bills', amount: 50 },
      { libraryId: 'food', amount: 25 },
      { libraryId: 'coffee', amount: 3 },
    ],
    budgetOptions: [40, 60, 80, 120],
    defaultBudget: 60,
    defaultBudgetSource: 'me',
    goals: [
      { label: 'Our own home', icon: 'house', target: 10000 },
      { label: 'Family holiday', icon: 'plane', target: 2500 },
      { label: 'Emergency fund', icon: 'shield', target: 3000 },
    ],
  },
  freelance: {
    icon: 'laptop',
    tiles: [
      { libraryId: 'coffee', amount: 3 },
      { libraryId: 'laptop', amount: 20 },
      { libraryId: 'ride', amount: 6 },
      { libraryId: 'lunch', amount: 10 },
      { libraryId: 'gear', amount: 50 },
      { libraryId: 'bag', amount: 15 },
    ],
    budgetOptions: [20, 30, 45, 60],
    defaultBudget: 30,
    defaultBudgetSource: 'me',
    goals: [
      { label: 'Gear upgrade', icon: 'gear', target: 2500 },
      { label: 'Tax pot', icon: 'bills', target: 4000 },
      { label: 'Quiet-month fund', icon: 'shield', target: 3000 },
    ],
  },
}
