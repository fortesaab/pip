import type { Persona } from './persona'

/** Reward table — docs/product/GAMIFICATION.md. The server is the only place rewards are applied. */
export const XP = {
  onboarding: { xp: 50, coins: 10 },
  log: { xp: 10, coins: 1 },
  category: { xp: 5, coins: 0 },
  goal: { xp: 5, coins: 0 },
  close: { xp: 30, coins: 5 },
  cardDo: { xp: 20, coins: 2 },
} as const

export const levelFromXp = (xp: number): number => Math.floor(Math.max(0, xp) / 100) + 1

const TITLES: Record<Persona, readonly string[]> = {
  worker: ['Apprentice', 'Builder', 'Foreman', 'Site boss'],
  student: ['Freshman', 'Scholar', "Dean's list", 'Graduate'],
  family: ['Planner', 'Home hero', 'Family CFO', 'Captain'],
  freelance: ['Starter', 'Pro', 'Studio boss', 'Icon'],
}

export const levelTitle = (persona: Persona, level: number): string =>
  TITLES[persona][level - 1] ?? 'Legend'
