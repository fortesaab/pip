import { CATEGORY_LIBRARY, OnboardingBody, XP } from '@pip/shared'

import { route } from '@/lib/http'
import { admin, requireUser } from '@/lib/server'

/** POST /api/onboarding — idempotent: does nothing if the user is already onboarded. */
export const POST = route(async (req: Request) => {
  const userId = await requireUser()
  const body = OnboardingBody.parse(await req.json())
  const db = admin()

  const existing = await db.from('profiles').select('onboarded_at').eq('id', userId).maybeSingle()
  if (existing.error) throw existing.error
  if (existing.data?.onboarded_at) return Response.json({ ok: true, xp: 0, coins: 0 })

  const profile = await db.from('profiles').upsert({
    id: userId,
    persona: body.persona,
    daily_budget: body.daily_budget,
    budget_source: body.budget_source,
    currency: body.currency,
    language: body.language,
    timezone: body.timezone,
  })
  if (profile.error) throw profile.error

  const library = new Map(CATEGORY_LIBRARY.map((l) => [l.id, l]))
  const categories = body.categories
    .filter((c) => library.has(c.id))
    .map((c, i) => {
      const l = library.get(c.id)!
      return {
        user_id: userId,
        library_id: l.id,
        label: l.label,
        icon: l.icon,
        default_amount: c.amount,
        sort: i,
      }
    })
  const cats = await db
    .from('user_categories')
    .upsert(categories, { onConflict: 'user_id,library_id' })
  if (cats.error) throw cats.error

  const activeGoal = await db
    .from('goals')
    .select('id')
    .eq('user_id', userId)
    .eq('status', 'active')
    .maybeSingle()
  if (activeGoal.error) throw activeGoal.error
  if (!activeGoal.data) {
    const goal = await db.from('goals').insert({ user_id: userId, ...body.goal })
    if (goal.error) throw goal.error
  }

  // Claim onboarding atomically: only the request that flips onboarded_at gets the reward (guardrail 19).
  const claimed = await db
    .from('profiles')
    .update({ onboarded_at: new Date().toISOString() })
    .eq('id', userId)
    .is('onboarded_at', null)
    .select('id')
  if (claimed.error) throw claimed.error
  if (!claimed.data?.length) return Response.json({ ok: true, xp: 0, coins: 0 })

  const award = await db.rpc('award', {
    p_user: userId,
    p_source: 'onboarding',
    p_xp: XP.onboarding.xp,
    p_coins: XP.onboarding.coins,
    p_ref: null,
  })
  if (award.error) throw award.error

  return Response.json({ ok: true, xp: XP.onboarding.xp, coins: XP.onboarding.coins })
})
