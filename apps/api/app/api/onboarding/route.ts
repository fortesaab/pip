import { OnboardingBody } from '@pip/shared'

import { requireUser } from '@/lib/auth'
import { completeOnboarding } from '@/lib/db'
import { route } from '@/lib/http'

/** POST /api/onboarding — atomic and idempotent (a second call returns xp: 0). */
export const POST = route(async (req: Request) => {
  const userId = await requireUser()
  const body = OnboardingBody.parse(await req.json())
  const reward = await completeOnboarding(userId, body)
  return Response.json({ ok: true, ...reward })
})
