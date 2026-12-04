import { money, type UserCategory } from '@pip/shared'
import { Pressable, StyleSheet } from 'react-native'

import { useT } from '@/lib/i18n'
import { colors, radius } from '@/lib/theme'

import { AppText } from './AppText'
import { CategoryIcon } from './CategoryIcon'

/** One-tap logging tile: tap = log the usual amount (guide §4.3). */
export function Tile({
  category,
  currency,
  soft,
  onPress,
}: {
  category: UserCategory
  currency: string
  soft: string
  onPress: () => void
}) {
  const { t, lang } = useT()
  const amount = money(category.default_amount, currency, lang)
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('today.log', { label: category.label, amount })}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <CategoryIcon name={category.icon} size={44} background={soft} />
      <AppText variant="label" numberOfLines={1}>
        {category.label}
      </AppText>
      <AppText variant="muted" style={styles.amount}>
        {amount}
      </AppText>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  tile: {
    flexBasis: '30%',
    flexGrow: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: radius.tile,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  pressed: { transform: [{ scale: 0.95 }], backgroundColor: colors.beige },
  amount: { fontVariant: ['tabular-nums'] },
})
