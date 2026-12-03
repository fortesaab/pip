import { z } from 'zod'

import { PERSONAS } from './persona'

export const DAY_RE = /^\d{4}-\d{2}-\d{2}$/
export const Day = z.string().regex(DAY_RE)

export const CARD_SLOTS = ['save', 'reset', 'habit', 'company', 'challenge'] as const
export type CardSlot = (typeof CARD_SLOTS)[number]

export interface Card {
  id: string
  slot: CardSlot
  tag: 'SAVE' | 'RESET' | 'HABIT' | 'COMPANY' | 'CHALLENGE'
  icon: string
  title: string
  body: string
  impact: string
  /** Money moved by "Do it" (SAVE card only). Always computed in code, never by the AI. */
  amount?: number
}

/** Everything the cards are built from — numbers computed in code (docs/product/AI_TONIGHT.md). */
export interface Facts {
  persona: (typeof PERSONAS)[number]
  currency: string
  language: 'en' | 'sq'
  daily_budget: number
  budget_source: 'me' | 'company'
  spent: number
  left: number
  top: { key: string; label: string; icon: string; amount: number } | null
  streak: number
  goal: { label: string; icon: string; target: number; saved: number; eta_months: number } | null
}

// ---- API contracts (docs/architecture/API_CONTRACTS.md) ----

export const OnboardingBody = z.object({
  persona: z.enum(PERSONAS),
  daily_budget: z.number().positive().max(100000),
  budget_source: z.enum(['me', 'company']),
  currency: z.string().length(3),
  language: z.enum(['en', 'sq']),
  timezone: z.string().min(1).max(64),
  goal: z.object({
    label: z.string().min(1).max(40),
    icon: z.string().min(1).max(32),
    target: z.number().positive().max(10_000_000),
  }),
  /** Library categories to switch on, with the usual amount from the persona preset. */
  categories: z
    .array(z.object({ id: z.string().min(1).max(32), amount: z.number().positive().max(100000) }))
    .min(1)
    .max(30),
})
export type OnboardingBody = z.infer<typeof OnboardingBody>

export interface ReviewResponse {
  day: string
  source: 'ai' | 'rules'
  closed: boolean
  totals: { daily: number; spent: number; left: number }
  cards: Card[]
}

export const CloseBody = z.object({
  day: Day,
  decisions: z
    .array(z.object({ id: z.string().min(1).max(32), decision: z.enum(['do', 'skip']) }))
    .max(3),
})
export type CloseBody = z.infer<typeof CloseBody>

export interface CloseResponse {
  streak: number
  xp: number
  coins: number
  moved: number
  level: number
}

export type ApiErrorCode =
  | 'unauthorized'
  | 'not_found'
  | 'no_review'
  | 'already_closed'
  | 'invalid'
  | 'bad_day'
  | 'rate_limited'
  | 'internal'
