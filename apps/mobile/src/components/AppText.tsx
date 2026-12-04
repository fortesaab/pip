import { StyleSheet, Text, type TextProps } from 'react-native'

import { amountText, colors, fonts } from '@/lib/theme'

const variants = StyleSheet.create({
  display: { fontFamily: fonts.extrabold, fontSize: 60, color: colors.ink, letterSpacing: -1.5 },
  title: { fontFamily: fonts.bold, fontSize: 28, color: colors.ink, letterSpacing: -0.8 },
  heading: { fontFamily: fonts.bold, fontSize: 19, color: colors.ink },
  body: { fontFamily: fonts.semibold, fontSize: 15, color: colors.body, lineHeight: 21 },
  label: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  caption: { fontFamily: fonts.bold, fontSize: 12, color: colors.muted, letterSpacing: 1.2 },
  muted: { fontFamily: fonts.semibold, fontSize: 14, color: colors.muted },
  amount: { fontFamily: fonts.bold, fontSize: 34, color: colors.ink, ...amountText },
})

export type TextVariant = keyof typeof variants

/** All text goes through here so type styles stay consistent (docs/design/DESIGN_SYSTEM.md). */
export function AppText({
  variant = 'body',
  style,
  ...rest
}: TextProps & { variant?: TextVariant }) {
  return <Text maxFontSizeMultiplier={1.3} style={[variants[variant], style]} {...rest} />
}
