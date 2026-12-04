import 'server-only'

import { auth } from '@clerk/nextjs/server'

import { fail } from './http'

/** Clerk user id from the `Authorization: Bearer <session token>` header sent by the app. */
export async function requireUser(): Promise<string> {
  const { userId } = await auth()
  if (!userId) throw fail(401, 'unauthorized')
  return userId
}
