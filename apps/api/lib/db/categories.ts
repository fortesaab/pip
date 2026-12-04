import 'server-only'

import type { UserCategory } from '@pip/shared'

import { query } from './client'

export const listActiveCategories = (userId: string) =>
  query<UserCategory>(
    `select id, library_id, label, icon, default_amount, sort, active
       from user_categories where user_id = $1 and active order by sort, created_at`,
    [userId],
  )
