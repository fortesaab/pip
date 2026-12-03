import { QueryClient } from '@tanstack/react-query'

import { ApiError } from './api'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Don't retry what can't succeed by retrying (auth, validation, missing rows).
      retry: (count, error) =>
        !(error instanceof ApiError && error.status >= 400 && error.status < 500) && count < 2,
    },
  },
})

/** Query keys in one place so invalidation stays consistent. */
export const keys = {
  profile: ['profile'] as const,
  categories: ['categories'] as const,
  library: ['library'] as const,
  expenses: (day: string) => ['expenses', day] as const,
  goal: ['goal'] as const,
  review: (day: string) => ['review', day] as const,
}
