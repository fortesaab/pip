import { useState } from 'react'
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native'

import { colors, fonts, radius } from '@/lib/theme'

import { AppText } from './AppText'

interface Props extends TextInputProps {
  label: string
  error?: string
  /** Money input: tabular numbers and a decimal keypad */
  amount?: boolean
}

/** Field from the design system: label above, focus ring, error border + helper text. */
export function TextField({ label, error, amount, style, onFocus, onBlur, ...rest }: Props) {
  const [focused, setFocused] = useState(false)
  return (
    <View style={styles.wrap}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        keyboardType={amount ? 'decimal-pad' : rest.keyboardType}
        maxFontSizeMultiplier={1.3}
        onFocus={(e) => {
          setFocused(true)
          onFocus?.(e)
        }}
        onBlur={(e) => {
          setFocused(false)
          onBlur?.(e)
        }}
        style={[
          styles.input,
          amount && styles.amount,
          focused && styles.focused,
          !!error && styles.error,
          style,
        ]}
        {...rest}
      />
      {error ? (
        <AppText variant="muted" style={styles.errorText} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  input: {
    minHeight: 54,
    paddingHorizontal: 16,
    borderRadius: radius.field,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: colors.lineStrong,
    backgroundColor: colors.card,
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.ink,
  },
  amount: { fontFamily: fonts.bold, fontSize: 20, fontVariant: ['tabular-nums'] },
  focused: { borderColor: colors.ink, boxShadow: '0 0 0 4px rgba(31,27,24,0.08)' },
  error: { borderColor: colors.error },
  errorText: { color: colors.error },
})
