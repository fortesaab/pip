import { router } from 'expo-router'
import { ChevronLeft } from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'

import { useT } from '@/lib/i18n'
import { colors } from '@/lib/theme'

import { AppText } from './AppText'

/** Back arrow + progress dots + title for multi-step flows. */
export function StepHeader({
  step,
  total,
  title,
  subtitle,
}: {
  step: number
  total: number
  title: string
  subtitle?: string
}) {
  const { t } = useT()
  return (
    <View style={styles.wrap}>
      <View style={styles.top}>
        {step > 1 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            hitSlop={12}
            onPress={() => router.back()}
          >
            <ChevronLeft size={26} color={colors.ink} />
          </Pressable>
        ) : (
          <View style={styles.spacer} />
        )}
        <View style={styles.dots} accessibilityLabel={t('onboarding.step', { step, total })}>
          {Array.from({ length: total }, (_, i) => (
            <View key={i} style={[styles.dot, i < step && styles.dotOn]} />
          ))}
        </View>
        <View style={styles.spacer} />
      </View>
      <AppText variant="title" accessibilityRole="header">
        {title}
      </AppText>
      {subtitle ? <AppText>{subtitle}</AppText> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { gap: 10, paddingTop: 8, paddingBottom: 18 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 44 },
  spacer: { width: 26 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 22, height: 5, borderRadius: 3, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.ink },
})
