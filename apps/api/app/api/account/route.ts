import { clerkClient } from '@clerk/nextjs/server'

import { requireUser } from '@/lib/auth'
import { deleteUserData } from '@/lib/db'
import { route } from '@/lib/http'

/** DELETE /api/account — removes all user data (cascade) and the Clerk user. Required by Apple. */
export const DELETE = route(async () => {
  const userId = await requireUser()
  await deleteUserData(userId)
  const clerk = await clerkClient()
  await clerk.users.deleteUser(userId)
  return new Response(null, { status: 204 })
})
