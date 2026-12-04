import { useEffect } from 'react'
import { type DimensionValue, StyleSheet } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'

import { colors } from '@/lib/theme'

/** Placeholder block while data loads (guardrail 1). Pulses unless Reduce Motion is on. */
export function Skeleton({
  height,
  width = '100%',
  radius = 18,
}: {
  height: number
  width?: DimensionValue
  radius?: number
}) {
  const reduce = useReducedMotion()
  const opacity = useSharedValue(1)
  useEffect(() => {
    if (!reduce) opacity.value = withRepeat(withTiming(0.5, { duration: 700 }), -1, true)
  }, [reduce, opacity])
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }))
  return <Animated.View style={[styles.base, { height, width, borderRadius: radius }, style]} />
}

const styles = StyleSheet.create({ base: { backgroundColor: colors.beige } })
