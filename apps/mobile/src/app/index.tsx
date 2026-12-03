import { levelFromXp, localDay, money } from '@pip/shared'
import { StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { amountText, colors, fonts, radius, screenPadding } from '@/lib/theme'

// Temporary foundation check: proves fonts, theme tokens and @pip/shared all work.
// Replaced by the sign-in / Today flow in M1.
export default function FoundationCheck() {
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.wordmark}>pip</Text>
      <View style={styles.card}>
        <Text style={styles.caption}>LEFT TODAY</Text>
        <Text style={styles.amount}>{money(27)}</Text>
        <Text style={styles.muted}>
          {localDay()} · Lv {levelFromXp(0)}
        </Text>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.linen,
    padding: screenPadding,
    justifyContent: 'center',
    gap: 24,
  },
  wordmark: { fontFamily: fonts.extrabold, fontSize: 64, color: colors.ink, textAlign: 'center' },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 20,
    gap: 6,
  },
  caption: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 1.2, color: colors.muted },
  amount: { fontFamily: fonts.bold, fontSize: 36, color: colors.ink, ...amountText },
  muted: { fontFamily: fonts.semibold, fontSize: 14, color: colors.muted },
})
