#!/usr/bin/env node
// Applies db/migrations/*.sql in order, each in its own transaction, and records them in schema_migrations.
//   npm run db:migrate            (from the repo root; reads apps/api/.env.local)
// Uses DATABASE_URL_UNPOOLED (direct connection) — DDL must not go through the connection pooler.
// A migration that was already applied must never be edited: add a new file instead.

import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import pg from 'pg'

const dir = join(dirname(fileURLToPath(import.meta.url)), '../../../db/migrations')
const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL
if (!url) {
  console.error('Missing DATABASE_URL_UNPOOLED in apps/api/.env.local (see .env.example)')
  process.exit(1)
}

const client = new pg.Client({ connectionString: url })
await client.connect()

try {
  await client.query(`create table if not exists schema_migrations (
    name text primary key,
    checksum text not null,
    applied_at timestamptz not null default now()
  )`)
  const applied = new Map(
    (await client.query('select name, checksum from schema_migrations')).rows.map((r) => [
      r.name,
      r.checksum,
    ]),
  )

  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
  let ran = 0
  for (const file of files) {
    const sql = readFileSync(join(dir, file), 'utf8')
    const checksum = createHash('sha256').update(sql.replace(/\r\n/g, '\n')).digest('hex')
    if (applied.has(file)) {
      if (applied.get(file) !== checksum) {
        throw new Error(`${file} was changed after it was applied. Add a new migration instead.`)
      }
      continue
    }
    process.stdout.write(`→ ${file} … `)
    await client.query('begin')
    try {
      await client.query(sql)
      await client.query('insert into schema_migrations (name, checksum) values ($1, $2)', [
        file,
        checksum,
      ])
      await client.query('commit')
      console.log('done')
      ran++
    } catch (e) {
      await client.query('rollback')
      console.log('failed')
      throw e
    }
  }
  console.log(ran ? `Applied ${ran} migration(s).` : 'Database is up to date.')
} catch (e) {
  console.error(e instanceof Error ? e.message : e)
  process.exitCode = 1
} finally {
  await client.end()
}
