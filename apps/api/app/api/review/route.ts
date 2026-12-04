import { DAY_RE, ruleCards, type Card, type ReviewResponse } from '@pip/shared'

import { writeCards } from '@/lib/ai'
import { buildFacts } from '@/lib/facts'
import { fail, route } from '@/lib/http'
import { admin, requireUser } from '@/lib/server'

interface ReviewRow {
  day: string
  source: 'ai' | 'rules'
  closed_at: string | null
  facts: { daily_budget: number; spent: number; left: number }
  cards: Card[]
}

const toClient = (r: ReviewRow): ReviewResponse => ({
  day: r.day,
  source: r.source,
  closed: !!r.closed_at,
  totals: { daily: r.facts.daily_budget, spent: r.facts.spent, left: r.facts.left },
  cards: r.cards,
})

/** GET /api/review?day=YYYY-MM-DD — tonight's three cards, cached per (user, day). */
export const GET = route(async (req: Request) => {
  const userId = await requireUser()
  const day = new URL(req.url).searchParams.get('day') ?? ''
  if (!DAY_RE.test(day)) throw fail(422, 'bad_day')
  const db = admin()

  const saved = await db
    .from('daily_reviews')
    .select('*')
    .eq('user_id', userId)
    .eq('day', day)
    .maybeSingle()
  if (saved.error) throw saved.error
  if (saved.data) return Response.json(toClient(saved.data as ReviewRow))

  const facts = await buildFacts(userId, day)
  let cards = ruleCards(facts)
  let source: 'ai' | 'rules' = 'rules'
  try {
    const words = await writeCards(facts, cards)
    cards = cards.map((c, i) => ({ ...c, ...words[i] }))
    source = 'ai'
  } catch {
    // Keep the rule cards — the user is never blocked by the AI.
  }

  // Concurrent first requests: the unique (user_id, day) keeps one row; everyone reads it back.
  const insert = await db
    .from('daily_reviews')
    .upsert(
      { user_id: userId, day, facts, cards, source },
      { onConflict: 'user_id,day', ignoreDuplicates: true },
    )
  if (insert.error) throw insert.error
  const row = await db
    .from('daily_reviews')
    .select('*')
    .eq('user_id', userId)
    .eq('day', day)
    .single()
  if (row.error) throw row.error
  return Response.json(toClient(row.data as ReviewRow))
})
