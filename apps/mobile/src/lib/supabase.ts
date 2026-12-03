import { useAuth } from '@clerk/expo'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { useMemo } from 'react'

import { env } from './env'

/**
 * Supabase client that sends the Clerk session token. RLS uses its `sub` claim as the user id
 * (docs/architecture/DATABASE.md). One client per signed-in session.
 */
export function useSupabase(): SupabaseClient {
  const { getToken } = useAuth()
  return useMemo(
    () =>
      createClient(env.supabaseUrl, env.supabaseKey, {
        accessToken: async () => (await getToken()) ?? null,
      }),
    [getToken],
  )
}
