import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { haptics } from '@/lib/haptics'
import { colors, radius } from '@/lib/theme'

import { AppText } from './AppText'

interface Props {
  title: string
  subtitle?: string
  icon?: ReactNode
  selected: boolean
  onPress: () => void
  /** Border/fill when selected (profile accent) */
  accent?: { line: string; soft: string }
}

/** A large selectable row/card (onboarding choices, goals). */
export function OptionCard({ title, subtitle, icon, selected, onPress, accent }: Props) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      onPress={() => {
        haptics.select()
        onPress()
      }}
      style={({ pressed }) => [
        styles.card,
        selected && {
          borderColor: accent?.line ?? colors.ink,
          backgroundColor: accent?.soft ?? colors.card,
          borderWidth: 2,
        },
        pressed && styles.pressed,
      ]}
    >
      {icon}
      <View style={styles.text}>
        <AppText variant="label" style={styles.title}>
          {title}
        </AppText>
        {subtitle ? <AppText variant="muted">{subtitle}</AppText> : null}
      </View>
      <View style={[styles.radio, selected && styles.radioOn]}>
        {selected ? <View style={styles.dot} /> : null}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 72,
    padding: 14,
    borderRadius: radius.tile,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  pressed: { transform: [{ scale: 0.98 }] },
  text: { flex: 1, gap: 2 },
  title: { fontSize: 16 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.ink },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.ink },
})
