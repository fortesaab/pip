import { z } from 'zod'

import { Day } from './review'

// Request bodies for the data endpoints (docs/architecture/API_CONTRACTS.md).
// The app and the API both import these, so they can't drift apart.

export const CreateExpenseBody = z.object({
  /** Made on the phone; doubles as the idempotency key (client_id). */
  id: z.uuid(),
  category_id: z.uuid(),
  amount: z.number().positive().max(100000),
  note: z.string().max(60).nullable().optional(),
  day: Day,
  spent_at: z.iso.datetime({ offset: true }),
})
export type CreateExpenseBody = z.infer<typeof CreateExpenseBody>

export const UpdateExpenseBody = z.object({
  /** true = soft delete, false = undo the delete */
  deleted: z.boolean(),
})
export type UpdateExpenseBody = z.infer<typeof UpdateExpenseBody>
