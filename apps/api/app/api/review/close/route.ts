import { CloseBody, type CloseResponse } from '@pip/shared'

import { fail, route } from '@/lib/http'
import { admin, requireUser } from '@/lib/server'

/** POST /api/review/close — atomic and idempotent via the close_day() database function. */
export const POST = route(async (req: Request) => {
  const userId = await requireUser()
  const body = CloseBody.parse(await req.json())

  const { data, error } = await admin().rpc('close_day', {
    p_user: userId,
    p_day: body.day,
    p_decisions: body.decisions,
  })
  if (error) throw error

  const result = data as CloseResponse | { error: 'already_closed' | 'no_review' }
  if ('error' in result) {
    throw result.error === 'already_closed' ? fail(409, 'already_closed') : fail(404, 'no_review')
  }
  return Response.json({ ...result, moved: Number(result.moved) } satisfies CloseResponse)
})
