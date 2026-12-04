import { DAY_RE, ruleCards, type ReviewResponse } from '@pip/shared'

import { writeCards } from '@/lib/ai'
import { requireUser } from '@/lib/auth'
import { getReview, saveReview, type ReviewRow } from '@/lib/db'
import { buildFacts } from '@/lib/facts'
import { fail, route } from '@/lib/http'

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

  const saved = await getReview(userId, day)
  if (saved) return Response.json(toClient(saved))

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

  return Response.json(toClient(await saveReview(userId, day, facts, cards, source)))
})
