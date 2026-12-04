import { CloseBody, type CloseResponse } from '@pip/shared'

import { requireUser } from '@/lib/auth'
import { closeDay } from '@/lib/db'
import { fail, route } from '@/lib/http'

/** POST /api/review/close — atomic and idempotent via close_day(). */
export const POST = route(async (req: Request) => {
  const userId = await requireUser()
  const result = await closeDay(userId, CloseBody.parse(await req.json()))
  if ('error' in result) {
    throw result.error === 'already_closed' ? fail(409, 'already_closed') : fail(404, 'no_review')
  }
  return Response.json(result satisfies CloseResponse)
})
