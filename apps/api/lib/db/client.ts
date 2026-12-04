import 'server-only'

import pg from 'pg'

import { env } from '../env'

// numeric → number (money fits safely in a double at 2 decimals); date → 'YYYY-MM-DD' string, never a JS Date,
// so a user's local day can't shift with the server's time zone.
pg.types.setTypeParser(pg.types.builtins.NUMERIC, (v) => Number(v))
pg.types.setTypeParser(pg.types.builtins.DATE, (v) => v)

let pool: pg.Pool | undefined

/** One small pool per server instance, on Neon's pooled connection string. */
function db(): pg.Pool {
  pool ??= new pg.Pool({ connectionString: env().DATABASE_URL, max: 5, idleTimeoutMillis: 10_000 })
  return pool
}

export async function query<T extends pg.QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const { rows } = await db().query<T>(text, params)
  return rows
}

export async function maybeOne<T extends pg.QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T | null> {
  return (await query<T>(text, params))[0] ?? null
}
