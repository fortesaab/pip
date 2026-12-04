import 'server-only'

import type { OnboardingBody, Profile } from '@pip/shared'

import { maybeOne, query } from './client'

const PROFILE_COLUMNS = `id, display_name, persona, currency, language, timezone, daily_budget, budget_source,
  xp, coins, streak, last_closed_on::text, onboarded_at, hints`

export const getProfile = (userId: string) =>
  maybeOne<Profile>(`select ${PROFILE_COLUMNS} from profiles where id = $1`, [userId])

/** Atomic and idempotent — see complete_onboarding() in db/migrations. */
export async function completeOnboarding(userId: string, body: OnboardingBody) {
  const { goal, categories, ...profile } = body
  const row = await maybeOne<{ result: { xp: number; coins: number } }>(
    'select complete_onboarding($1, $2, $3, $4) as result',
    [userId, profile, goal, JSON.stringify(categories)],
  )
  return row!.result
}

/** Deletes the profile; ON DELETE CASCADE removes every row the user owns. */
export async function deleteUserData(userId: string) {
  await query('delete from profiles where id = $1', [userId])
}
