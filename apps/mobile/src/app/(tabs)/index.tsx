import { useAuth } from '@clerk/expo'
import { summarizeDay } from '@pip/shared'
import { useMemo } from 'react'
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native'

import { AppText } from '@/components/AppText'
import { Button } from '@/components/Button'
import { ExpenseRow } from '@/components/ExpenseRow'
import { Screen } from '@/components/Screen'
import { Skeleton } from '@/components/Skeleton'
import { Tile } from '@/components/Tile'
import { TodayHeader } from '@/components/TodayHeader'
import { WalletCard } from '@/components/WalletCard'
import { useCategories } from '@/hooks/useCategories'
import { useDeleteExpense, useExpenses, useLogExpense } from '@/hooks/useExpenses'
import { useProfile } from '@/hooks/useProfile'
import { useToday } from '@/lib/day'
import { useT } from '@/lib/i18n'
import { accents } from '@/lib/theme'

/** Today — wallet card, one-tap tiles, today's timeline (guide §4.3). */
export default function Today() {
  const { t } = useT()
  const { signOut } = useAuth()
  const day = useToday()
  const profile = useProfile()
  const categories = useCategories()
  const expenses = useExpenses(day)
  const log = useLogExpense()
  const remove = useDeleteExpense()

  const byId = useMemo(
    () => new Map((categories.data ?? []).map((c) => [c.id, c])),
    [categories.data],
  )
  const summary = useMemo(
    () =>
      summarizeDay(
        (expenses.data ?? []).map((e) => {
          const c = byId.get(e.category_id)
          return {
            amount: e.amount,
            key: c?.library_id ?? c?.label ?? 'other',
            label: c?.label ?? '',
            icon: c?.icon ?? 'tag',
          }
        }),
        profile.data?.daily_budget ?? 0,
      ),
    [expenses.data, byId, profile.data?.daily_budget],
  )

  const p = profile.data
  const loading = !p || categories.isPending || expenses.isPending
  const accent = accents[p?.persona ?? 'worker']

  return (
    <Screen edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={expenses.isRefetching}
            onRefresh={() => {
              void profile.refetch()
              void categories.refetch()
              void expenses.refetch()
            }}
          />
        }
      >
        {loading ? (
          <TodaySkeleton />
        ) : (
          <>
            <TodayHeader profile={p} />
            <WalletCard
              budget={p.daily_budget}
              spent={summary.spent}
              currency={p.currency}
              accent={accent.accent}
            />

            <View style={styles.grid}>
              {(categories.data ?? []).map((c) => (
                <Tile
                  key={c.id}
                  category={c}
                  currency={p.currency}
                  soft={accent.soft}
                  onPress={() =>
                    log({ categoryId: c.id, amount: c.default_amount, label: c.label, day })
                  }
                />
              ))}
            </View>

            <View style={styles.section}>
              <AppText variant="heading">{t('today.timeline')}</AppText>
              {expenses.data?.length ? (
                expenses.data.map((e) => {
                  const c = byId.get(e.category_id)
                  const label = c?.label ?? ''
                  return (
                    <ExpenseRow
                      key={e.id}
                      expense={e}
                      label={label}
                      icon={c?.icon ?? 'tag'}
                      currency={p.currency}
                      onDelete={() => remove(e, label)}
                    />
                  )
                })
              ) : (
                <AppText variant="muted">{t('today.empty')}</AppText>
              )}
            </View>

            {/* Temporary until Settings exists (guide §13.3). */}
            <Button variant="secondary" label={t('settings.signOut')} onPress={() => signOut()} />
          </>
        )}
      </ScrollView>
    </Screen>
  )
}

function TodaySkeleton() {
  return (
    <View style={styles.content} accessibilityLabel="Loading">
      <Skeleton height={56} width="60%" />
      <Skeleton height={140} radius={22} />
      <View style={styles.grid}>
        {Array.from({ length: 6 }, (_, i) => (
          <View key={i} style={styles.skeletonTile}>
            <Skeleton height={104} />
          </View>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  content: { gap: 18, paddingBottom: 140 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  section: { gap: 10 },
  skeletonTile: { flexBasis: '30%', flexGrow: 1 },
})
