import { clerkClient } from '@clerk/nextjs/server'

import { route } from '@/lib/http'
import { admin, requireUser } from '@/lib/server'

/** DELETE /api/account — removes all user data (cascade) and the Clerk user. Required by Apple. */
export const DELETE = route(async () => {
  const userId = await requireUser()

  const { error } = await admin().from('profiles').delete().eq('id', userId)
  if (error) throw error

  const clerk = await clerkClient()
  await clerk.users.deleteUser(userId)

  return new Response(null, { status: 204 })
})
