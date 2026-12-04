import type { Expense } from '@pip/shared'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { randomUUID } from 'expo-crypto'
import { useCallback } from 'react'

import { useToast } from '@/components/Toast'
import { haptics } from '@/lib/haptics'
import { useT } from '@/lib/i18n'
import { keys } from '@/lib/query'
import { useSupabase } from '@/lib/supabase'

/**
 * All expense writes share one mutation scope, so they run in order: an Undo tapped before the insert
 * reached the server waits for it instead of updating a row that doesn't exist yet.
 */
const EXPENSE_WRITES = { id: 'expense-writes' }

/** Non-deleted expenses of one local day, newest first. */
export function useExpenses(day: string) {
  const db = useSupabase()
  return useQuery({
    queryKey: keys.expenses(day),
    queryFn: async (): Promise<Expense[]> => {
      const { data, error } = await db
        .from('expenses')
        .select('id, category_id, amount, note, spent_at, day, client_id')
        .eq('day', day)
        .is('deleted_at', null)
        .order('spent_at', { ascending: false })
      if (error) throw error
      return data.map((e) => ({ ...e, amount: Number(e.amount) }))
    },
  })
}

/**
 * Soft delete (deleted = true) or restore (false) an expense, optimistically.
 * The database trigger moves the XP back and forth (docs/product/GAMIFICATION.md).
 */
function useSetDeleted() {
  const db = useSupabase()
  const qc = useQueryClient()
  const toast = useToast()
  const { t } = useT()

  return useMutation({
    scope: EXPENSE_WRITES,
    mutationFn: async ({ expense, deleted }: { expense: Expense; deleted: boolean }) => {
      const { error } = await db
        .from('expenses')
        .update({ deleted_at: deleted ? new Date().toISOString() : null })
        .eq('id', expense.id)
      if (error) throw error
    },
    onMutate: async ({ expense, deleted }) => {
      const key = keys.expenses(expense.day)
      await qc.cancelQueries({ queryKey: key })
      const previous = qc.getQueryData<Expense[]>(key)
      qc.setQueryData<Expense[]>(key, (list = []) =>
        deleted
          ? list.filter((e) => e.id !== expense.id)
          : [expense, ...list.filter((e) => e.id !== expense.id)].sort((a, b) =>
              b.spent_at.localeCompare(a.spent_at),
            ),
      )
      return { previous }
    },
    onError: (_err, { expense }, ctx) => {
      qc.setQueryData(keys.expenses(expense.day), ctx?.previous)
      haptics.warn()
      toast({ message: t('toast.saveFailed'), tone: 'danger' })
    },
    onSettled: (_d, _e, { expense }) => {
      qc.invalidateQueries({ queryKey: keys.expenses(expense.day) })
      qc.invalidateQueries({ queryKey: keys.profile })
    },
  })
}

interface LogInput {
  categoryId: string
  amount: number
  label: string
  day: string
  note?: string
}

/**
 * Log an expense optimistically (guardrail 2) and offer Undo (guardrail 8).
 * The phone generates the id, which is also the idempotency key (`client_id`): retries never create
 * duplicates (guardrail 19) and Undo works even before the server has answered.
 */
export function useLogExpense() {
  const db = useSupabase()
  const qc = useQueryClient()
  const toast = useToast()
  const { t } = useT()
  const setDeleted = useSetDeleted()

  const insert = useMutation({
    scope: EXPENSE_WRITES,
    mutationFn: async (e: Expense) => {
      const { error } = await db.from('expenses').insert({
        id: e.id,
        client_id: e.client_id,
        category_id: e.category_id,
        amount: e.amount,
        note: e.note,
        day: e.day,
        spent_at: e.spent_at,
      })
      // 23505 = unique violation: an earlier attempt already saved this exact entry.
      if (error && error.code !== '23505') throw error
    },
    onMutate: async (e: Expense) => {
      await qc.cancelQueries({ queryKey: keys.expenses(e.day) })
      const previous = qc.getQueryData<Expense[]>(keys.expenses(e.day))
      qc.setQueryData<Expense[]>(keys.expenses(e.day), (list = []) => [e, ...list])
      return { previous }
    },
    onError: (_err, e, ctx) => {
      qc.setQueryData(keys.expenses(e.day), ctx?.previous)
      haptics.warn()
      toast({ message: t('toast.saveFailed'), tone: 'danger' })
    },
    onSettled: (_d, _e, e) => {
      qc.invalidateQueries({ queryKey: keys.expenses(e.day) })
      qc.invalidateQueries({ queryKey: keys.profile })
    },
  })

  const { mutate } = insert
  const { mutate: undo } = setDeleted

  return useCallback(
    (input: LogInput) => {
      const id = randomUUID()
      const expense: Expense = {
        id,
        client_id: id,
        category_id: input.categoryId,
        amount: input.amount,
        note: input.note ?? null,
        day: input.day,
        spent_at: new Date().toISOString(),
      }
      haptics.tap()
      mutate(expense)
      toast({
        message: t('toast.logged', { label: input.label }),
        onUndo: () => undo({ expense, deleted: true }),
      })
    },
    [mutate, undo, toast, t],
  )
}

/** Delete with Undo. */
export function useDeleteExpense() {
  const toast = useToast()
  const { t } = useT()
  const { mutate } = useSetDeleted()

  return useCallback(
    (expense: Expense, label: string) => {
      haptics.warn()
      mutate({ expense, deleted: true })
      toast({
        message: t('toast.deleted', { label }),
        tone: 'danger',
        onUndo: () => mutate({ expense, deleted: false }),
      })
    },
    [mutate, toast, t],
  )
}
