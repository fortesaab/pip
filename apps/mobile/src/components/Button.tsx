import type { ReactNode } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, View, type ViewStyle } from 'react-native'

import { haptics } from '@/lib/haptics'
import { colors, fonts, minTouch, radius } from '@/lib/theme'

import { AppText } from './AppText'

type Variant = 'primary' | 'secondary' | 'apple'

interface Props {
  label: string
  onPress: () => void
  variant?: Variant
  disabled?: boolean
  loading?: boolean
  icon?: ReactNode
  style?: ViewStyle
  accessibilityHint?: string
}

const look: Record<Variant, { bg: string; pressed: string; text: string; border?: string }> = {
  primary: { bg: colors.primary, pressed: colors.primaryPressed, text: '#FFFFFF' },
  secondary: {
    bg: colors.card,
    pressed: colors.beige,
    text: colors.ink,
    border: colors.lineStrong,
  },
  apple: { bg: '#000000', pressed: '#1F1B18', text: '#FFFFFF' },
}

/** Buttons from the design system: one green action color; disabled states explain themselves via the label. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  icon,
  style,
  accessibilityHint,
}: Props) {
  const l = look[variant]
  const inactive = disabled || loading
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={() => {
        haptics.tap()
        onPress()
      }}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: inactive ? colors.disabled : pressed ? l.pressed : l.bg },
        l.border && !inactive ? { borderWidth: 1, borderColor: l.border } : null,
        variant === 'primary' && !inactive ? styles.primaryShadow : null,
        pressed && !inactive ? styles.pressed : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={inactive ? colors.muted : l.text} />
      ) : (
        <View style={styles.row}>
          {icon}
          <AppText style={[styles.label, { color: inactive ? colors.muted : l.text }]}>
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    minWidth: minTouch,
    borderRadius: radius.button,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  label: { fontFamily: fonts.bold, fontSize: 16 },
  pressed: { transform: [{ scale: 0.97 }] },
  primaryShadow: {
    shadowColor: colors.primary,
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
})
