import { CreateExpenseBody, DAY_RE } from '@pip/shared'

import { requireUser } from '@/lib/auth'
import { createExpense, listExpenses } from '@/lib/db'
import { fail, route } from '@/lib/http'

/** GET /api/expenses?day=YYYY-MM-DD — the day's expenses, newest first. */
export const GET = route(async (req: Request) => {
  const userId = await requireUser()
  const day = new URL(req.url).searchParams.get('day') ?? ''
  if (!DAY_RE.test(day)) throw fail(422, 'bad_day')
  return Response.json({ expenses: await listExpenses(userId, day) })
})

/** POST /api/expenses — idempotent on the phone-made id (guardrail 19). */
export const POST = route(async (req: Request) => {
  const userId = await requireUser()
  const body = CreateExpenseBody.parse(await req.json())
  const expense = await createExpense(userId, body)
  if (!expense) throw fail(404, 'not_found') // category isn't the user's
  return Response.json({ expense }, { status: 201 })
})
