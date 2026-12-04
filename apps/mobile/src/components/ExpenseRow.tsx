import { money, type Expense } from '@pip/shared'
import { Trash2 } from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'

import { useT } from '@/lib/i18n'
import { colors, minTouch, radius } from '@/lib/theme'

import { AppText } from './AppText'
import { CategoryIcon } from './CategoryIcon'

interface Props {
  expense: Expense
  label: string
  icon: string
  currency: string
  onDelete: () => void
}

/** Timeline row. The visible delete button is the accessible alternative to swipe-to-delete (coming next). */
export function ExpenseRow({ expense, label, icon, currency, onDelete }: Props) {
  const { t, lang } = useT()
  const amount = money(expense.amount, currency, lang)
  const time = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' }).format(
    new Date(expense.spent_at),
  )
  return (
    <View style={styles.row}>
      <CategoryIcon name={icon} size={40} />
      <View style={styles.text}>
        <AppText variant="label" numberOfLines={1}>
          {label}
        </AppText>
        <AppText variant="muted" numberOfLines={1}>
          {expense.note ? `${time} · ${expense.note}` : time}
        </AppText>
      </View>
      <AppText variant="label" style={styles.amount}>
        {amount}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('today.delete', { label, amount })}
        hitSlop={8}
        onPress={onDelete}
        style={({ pressed }) => [styles.delete, pressed && { backgroundColor: colors.beige }]}
      >
        <Trash2 size={18} color={colors.muted} />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingLeft: 12,
    paddingRight: 4,
    borderRadius: radius.tile,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  text: { flex: 1, gap: 2 },
  amount: { fontVariant: ['tabular-nums'], fontSize: 16 },
  delete: {
    width: minTouch,
    height: minTouch,
    borderRadius: minTouch / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
