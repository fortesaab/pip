import type { ReactNode } from 'react'
import { StyleSheet, type ViewStyle } from 'react-native'
import { SafeAreaView, type Edge } from 'react-native-safe-area-context'

import { colors, screenPadding } from '@/lib/theme'

/** Linen background + safe-area padding for every screen (guardrail 14). */
export function Screen({
  children,
  style,
  edges = ['top', 'bottom'],
}: {
  children: ReactNode
  style?: ViewStyle
  edges?: Edge[]
}) {
  return (
    <SafeAreaView edges={edges} style={[styles.screen, style]}>
      {children}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.linen, paddingHorizontal: screenPadding },
})
