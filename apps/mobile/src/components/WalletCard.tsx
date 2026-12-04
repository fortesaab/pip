import { money } from '@pip/shared'
import { StyleSheet, View } from 'react-native'

import { useT } from '@/lib/i18n'
import { colors, radius } from '@/lib/theme'

import { AppText } from './AppText'

interface Props {
  budget: number
  spent: number
  currency: string
  accent: string
}

/** The one number that matters: what's left today (guide §4.3). */
export function WalletCard({ budget, spent, currency, accent }: Props) {
  const { t, lang } = useT()
  const left = Math.round((budget - spent) * 100) / 100
  const over = left < 0
  const ratio = Math.min(1, budget > 0 ? spent / budget : 0)
  const m = (n: number) => money(n, currency, lang)

  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={
        over
          ? t('today.a11yOver', { over: m(-left), spent: m(spent) })
          : t('today.a11yLeft', { left: m(left), spent: m(spent) })
      }
    >
      <View style={styles.row}>
        <View style={styles.col}>
          <AppText variant="caption">{over ? t('today.over') : t('today.left')}</AppText>
          <AppText variant="amount" style={[styles.big, over && { color: colors.overText }]}>
            {m(Math.abs(left))}
          </AppText>
        </View>
        <View style={[styles.col, styles.right]}>
          <AppText variant="caption">{t('today.spent')}</AppText>
          <AppText variant="heading" style={styles.tabular}>
            {m(spent)}
          </AppText>
          <AppText variant="muted" style={styles.tabular}>
            {t('today.of', { budget: m(budget) })}
          </AppText>
        </View>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${ratio * 100}%`, backgroundColor: over ? colors.over : accent },
          ]}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    padding: 20,
    gap: 16,
    boxShadow: '0 1px 2px rgba(31,27,24,0.04), 0 10px 24px rgba(31,27,24,0.05)',
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  col: { gap: 4 },
  right: { alignItems: 'flex-end' },
  big: { fontSize: 36 },
  tabular: { fontVariant: ['tabular-nums'] },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.beige, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
})
