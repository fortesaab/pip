import type { Profile } from '@pip/shared'
import { useQuery } from '@tanstack/react-query'

import { useApi } from '@/lib/api'
import { keys } from '@/lib/query'

/** The signed-in user's profile, or null before onboarding created it. */
export function useProfile(enabled = true) {
  const api = useApi()
  return useQuery({
    queryKey: keys.profile,
    enabled,
    queryFn: async () => (await api<{ profile: Profile | null }>('/api/me')).profile,
  })
}
