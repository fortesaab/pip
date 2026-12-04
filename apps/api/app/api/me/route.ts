import { requireUser } from '@/lib/auth'
import { getProfile } from '@/lib/db'
import { route } from '@/lib/http'

/** GET /api/me — the signed-in user's profile, or null before onboarding. */
export const GET = route(async () => {
  const userId = await requireUser()
  return Response.json({ profile: await getProfile(userId) })
})
