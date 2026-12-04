import 'server-only'

import type { CreateExpenseBody, Expense } from '@pip/shared'

import { maybeOne, query } from './client'

const COLUMNS = 'id, category_id, amount, note, spent_at, day, client_id'

export const listExpenses = (userId: string, day: string) =>
  query<Expense>(
    `select ${COLUMNS} from expenses
      where user_id = $1 and day = $2 and deleted_at is null
      order by spent_at desc`,
    [userId, day],
  )

/**
 * Insert an expense made on the phone. Idempotent on (user_id, client_id): a retry returns the saved row.
 * The category must belong to the same user — otherwise nothing is inserted and null is returned.
 */
export async function createExpense(userId: string, e: CreateExpenseBody): Promise<Expense | null> {
  const inserted = await maybeOne<Expense>(
    `insert into expenses (id, user_id, category_id, amount, note, day, spent_at, client_id)
     select $2, $1, c.id, $4, $5, $6, $7, $2::text
       from user_categories c where c.id = $3 and c.user_id = $1
     on conflict (user_id, client_id) do nothing
     returning ${COLUMNS}`,
    [userId, e.id, e.category_id, e.amount, e.note ?? null, e.day, e.spent_at],
  )
  if (inserted) return inserted
  return maybeOne<Expense>(
    `select ${COLUMNS} from expenses where user_id = $1 and client_id = $2`,
    [userId, e.id],
  )
}

/** Soft delete (deleted = true) or undo it. Returns false if the expense isn't the user's. */
export async function setExpenseDeleted(
  userId: string,
  id: string,
  deleted: boolean,
): Promise<boolean> {
  const rows = await query(
    `update expenses set deleted_at = case when $3 then coalesce(deleted_at, now()) else null end
      where id = $2 and user_id = $1 returning id`,
    [userId, id, deleted],
  )
  return rows.length > 0
}
