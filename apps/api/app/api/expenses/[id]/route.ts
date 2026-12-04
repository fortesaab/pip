import { UpdateExpenseBody } from '@pip/shared'
import { z } from 'zod'

import { requireUser } from '@/lib/auth'
import { setExpenseDeleted } from '@/lib/db'
import { fail, route } from '@/lib/http'

/** PATCH /api/expenses/:id { deleted } — soft delete or undo. XP follows via the database trigger. */
export const PATCH = route(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const userId = await requireUser()
  const id = z.uuid().parse((await ctx.params).id)
  const { deleted } = UpdateExpenseBody.parse(await req.json())
  if (!(await setExpenseDeleted(userId, id, deleted))) throw fail(404, 'not_found')
  return new Response(null, { status: 204 })
})
