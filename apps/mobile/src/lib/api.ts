import { useAuth } from '@clerk/expo'
import type { ApiErrorCode } from '@pip/shared'
import { useCallback } from 'react'

import { env } from './env'

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode | 'network',
  ) {
    super(code)
  }
}

/** The only way the app talks to apps/api (docs/architecture/API_CONTRACTS.md). */
export function useApi() {
  const { getToken } = useAuth()

  return useCallback(
    async <T>(
      path: string,
      init: { method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'; body?: unknown } = {},
    ): Promise<T> => {
      const token = await getToken()
      let res: Response
      try {
        res = await fetch(`${env.apiUrl}${path}`, {
          method: init.method ?? 'GET',
          headers: {
            Authorization: `Bearer ${token ?? ''}`,
            ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
          },
          body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
        })
      } catch {
        throw new ApiError(0, 'network')
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: ApiErrorCode }
        throw new ApiError(res.status, data.error ?? 'internal')
      }
      return (res.status === 204 ? undefined : await res.json()) as T
    },
    [getToken],
  )
}
