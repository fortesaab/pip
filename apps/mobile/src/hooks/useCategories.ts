import type { UserCategory } from '@pip/shared'
import { useQuery } from '@tanstack/react-query'

import { keys } from '@/lib/query'
import { useSupabase } from '@/lib/supabase'

/** The user's active tiles, in their order. */
export function useCategories() {
  const db = useSupabase()
  return useQuery({
    queryKey: keys.categories,
    queryFn: async (): Promise<UserCategory[]> => {
      const { data, error } = await db
        .from('user_categories')
        .select('id, library_id, label, icon, default_amount, sort, active')
        .eq('active', true)
        .order('sort')
      if (error) throw error
      return data.map((c) => ({ ...c, default_amount: Number(c.default_amount) }))
    },
  })
}
