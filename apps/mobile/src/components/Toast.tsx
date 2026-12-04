import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  FadeInDown,
  FadeOutDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { haptics } from '@/lib/haptics'
import { useT } from '@/lib/i18n'
import { colors, fonts, radius } from '@/lib/theme'

import { AppText } from './AppText'

const DURATION = 3200

interface ToastInput {
  message: string
  tone?: 'default' | 'danger'
  onUndo?: () => void
}
interface ToastState extends ToastInput {
  id: number
}

const ToastContext = createContext<(t: ToastInput) => void>(() => {})

/** One toast at a time, above the tab bar, never blocking input (guardrails 8, 11). */
export function ToastProvider({
  children,
  bottomOffset = 96,
}: {
  children: ReactNode
  bottomOffset?: number
}) {
  const [toast, setToast] = useState<ToastState | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const insets = useSafeAreaInsets()

  const show = useCallback((t: ToastInput) => {
    clearTimeout(timer.current)
    const id = Date.now()
    setToast({ ...t, id })
    timer.current = setTimeout(() => setToast((cur) => (cur?.id === id ? null : cur)), DURATION)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <View
        pointerEvents="box-none"
        style={[StyleSheet.absoluteFill, styles.layer, { bottom: insets.bottom + bottomOffset }]}
      >
        {toast && <ToastView key={toast.id} toast={toast} onClose={() => setToast(null)} />}
      </View>
    </ToastContext.Provider>
  )
}

function ToastView({ toast, onClose }: { toast: ToastState; onClose: () => void }) {
  const { t } = useT()
  const progress = useSharedValue(1)
  useEffect(() => {
    progress.value = withTiming(0, { duration: DURATION, easing: Easing.linear })
  }, [progress])
  const bar = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.value }] }))

  return (
    <Animated.View
      entering={FadeInDown.duration(300)}
      exiting={FadeOutDown.duration(200)}
      style={styles.toast}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <View
        style={[
          styles.dot,
          { backgroundColor: toast.tone === 'danger' ? colors.danger : colors.sprout },
        ]}
      />
      <AppText style={styles.message} numberOfLines={2}>
        {toast.message}
      </AppText>
      {toast.onUndo && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('toast.undo')}
          hitSlop={10}
          onPress={() => {
            haptics.tap()
            toast.onUndo?.()
            onClose()
          }}
        >
          <AppText style={styles.undo}>{t('toast.undo')}</AppText>
        </Pressable>
      )}
      <Animated.View style={[styles.bar, bar]} />
    </Animated.View>
  )
}

export const useToast = () => useContext(ToastContext)

const styles = StyleSheet.create({
  layer: { top: undefined, justifyContent: 'flex-end', paddingHorizontal: 18, zIndex: 40 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.button,
    borderCurve: 'continuous',
    backgroundColor: colors.ink,
    overflow: 'hidden',
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  message: { flex: 1, color: '#FFFFFF', fontFamily: fonts.semibold },
  undo: { color: colors.sprout, fontFamily: fonts.bold, fontSize: 15 },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.35)',
    transformOrigin: 'left',
  },
})
