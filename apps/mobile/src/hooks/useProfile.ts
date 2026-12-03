import type { Profile } from '@pip/shared'
import { useQuery } from '@tanstack/react-query'

import { keys } from '@/lib/query'
import { useSupabase } from '@/lib/supabase'

/** The signed-in user's profile, or null before onboarding created it. */
export function useProfile(enabled = true) {
  const db = useSupabase()
  return useQuery({
    queryKey: keys.profile,
    enabled,
    queryFn: async (): Promise<Profile | null> => {
      const { data, error } = await db.from('profiles').select('*').maybeSingle()
      if (error) throw error
      return data ? { ...data, daily_budget: Number(data.daily_budget) } : null
    },
  })
}
