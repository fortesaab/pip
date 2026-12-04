import 'server-only'

import type { Card, CloseBody, CloseResponse, Facts } from '@pip/shared'

import { maybeOne, query } from './client'

export interface ReviewRow {
  day: string
  source: 'ai' | 'rules'
  closed_at: string | null
  facts: Facts
  cards: Card[]
}

export const getReview = (userId: string, day: string) =>
  maybeOne<ReviewRow>(
    'select day::text, source, closed_at, facts, cards from daily_reviews where user_id = $1 and day = $2',
    [userId, day],
  )

/** Save once per (user, day); a concurrent first request keeps the row that won. */
export async function saveReview(
  userId: string,
  day: string,
  facts: Facts,
  cards: Card[],
  source: 'ai' | 'rules',
) {
  await query(
    `insert into daily_reviews (user_id, day, facts, cards, source) values ($1, $2, $3, $4, $5)
     on conflict (user_id, day) do nothing`,
    [userId, day, facts, JSON.stringify(cards), source],
  )
  return (await getReview(userId, day))!
}

/** Atomic and idempotent — see close_day() in db/migrations. */
export async function closeDay(userId: string, body: CloseBody) {
  const row = await maybeOne<{ result: CloseResponse | { error: 'already_closed' | 'no_review' } }>(
    'select close_day($1, $2, $3) as result',
    [userId, body.day, JSON.stringify(body.decisions)],
  )
  return row!.result
}

interface FactsRow {
  persona: Facts['persona']
  currency: string
  language: Facts['language']
  daily_budget: number
  budget_source: Facts['budget_source']
  streak: number
}

/** Raw inputs for buildFacts(): the profile, the day's expenses with their category, and the active goal. */
export async function loadFactsInputs(userId: string, day: string) {
  const [profile, expenses, goal] = await Promise.all([
    maybeOne<FactsRow>(
      'select persona, currency, language, daily_budget, budget_source, streak from profiles where id = $1',
      [userId],
    ),
    query<{ amount: number; key: string; label: string; icon: string }>(
      `select e.amount, coalesce(c.library_id, c.label) as key, c.label, c.icon
         from expenses e join user_categories c on c.id = e.category_id
        where e.user_id = $1 and e.day = $2 and e.deleted_at is null`,
      [userId, day],
    ),
    maybeOne<{ label: string; icon: string; target: number; saved: number }>(
      "select label, icon, target, saved from goals where user_id = $1 and status = 'active'",
      [userId],
    ),
  ])
  return { profile, expenses, goal }
}
