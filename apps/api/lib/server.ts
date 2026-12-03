import 'server-only'

import { auth } from '@clerk/nextjs/server'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { env } from './env'
import { fail } from './http'

let adminClient: SupabaseClient | undefined

/** Supabase client with the service-role key. Bypasses RLS — server only, never expose. */
export function admin(): SupabaseClient {
  adminClient ??= createClient(env().SUPABASE_URL, env().SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return adminClient
}

/** Clerk user id from the `Authorization: Bearer <session token>` header sent by the app. */
export async function requireUser(): Promise<string> {
  const { userId } = await auth()
  if (!userId) throw fail(401, 'unauthorized')
  return userId
}
