import type { UserCategory } from '@pip/shared'
import { useQuery } from '@tanstack/react-query'

import { useApi } from '@/lib/api'
import { keys } from '@/lib/query'

/** The user's active tiles, in their order. */
export function useCategories() {
  const api = useApi()
  return useQuery({
    queryKey: keys.categories,
    queryFn: async () => (await api<{ categories: UserCategory[] }>('/api/categories')).categories,
  })
}
