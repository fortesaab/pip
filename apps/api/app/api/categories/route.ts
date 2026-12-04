import { requireUser } from '@/lib/auth'
import { listActiveCategories } from '@/lib/db'
import { route } from '@/lib/http'

/** GET /api/categories — the user's active tiles, in order. */
export const GET = route(async () => {
  const userId = await requireUser()
  return Response.json({ categories: await listActiveCategories(userId) })
})
