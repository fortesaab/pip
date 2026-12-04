import { Pressable, StyleSheet } from 'react-native'

import { haptics } from '@/lib/haptics'
import { amountText, colors, fonts, minTouch, radius } from '@/lib/theme'

import { AppText } from './AppText'

/** Small selectable pill (budget options, amount chips). */
export function Chip({
  label,
  selected,
  onPress,
  accessibilityLabel,
}: {
  label: string
  selected: boolean
  onPress: () => void
  accessibilityLabel?: string
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel ?? label}
      hitSlop={6}
      onPress={() => {
        haptics.select()
        onPress()
      }}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}
    >
      <AppText style={[styles.label, selected && styles.labelSelected]}>{label}</AppText>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  chip: {
    minHeight: minTouch,
    minWidth: 72,
    paddingHorizontal: 16,
    borderRadius: radius.chip,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.ink, borderColor: colors.ink },
  pressed: { transform: [{ scale: 0.96 }] },
  label: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink, ...amountText },
  labelSelected: { color: '#FFFFFF' },
})
