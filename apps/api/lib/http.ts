import type { ApiErrorCode } from '@pip/shared'
import { ZodError } from 'zod'

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
  ) {
    super(code)
  }
}

export const fail = (status: number, code: ApiErrorCode) => new HttpError(status, code)

/** Wrap a route handler: maps known errors to `{ error }` JSON (docs/architecture/API_CONTRACTS.md). */
export function route<A extends unknown[]>(handler: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await handler(...args)
    } catch (e) {
      if (e instanceof HttpError) return Response.json({ error: e.code }, { status: e.status })
      if (e instanceof ZodError || e instanceof SyntaxError) {
        return Response.json({ error: 'invalid' satisfies ApiErrorCode }, { status: 422 })
      }
      // Never leak details to the client; log without request bodies (docs/engineering/SECURITY_AND_PRIVACY.md).
      console.error('[api] unhandled error', e instanceof Error ? e.message : e)
      return Response.json({ error: 'internal' satisfies ApiErrorCode }, { status: 500 })
    }
  }
}
