import { StyleSheet } from 'react-native'

import { useT } from '@/lib/i18n'

import { AppText } from './AppText'
import { Button } from './Button'
import { Screen } from './Screen'

/** Full-screen error with a retry — never a dead end (docs/product guide §4.12). */
export function ErrorState({ onRetry, message }: { onRetry: () => void; message?: string }) {
  const { t } = useT()
  return (
    <Screen style={styles.center}>
      <AppText variant="heading">{message ?? t('common.error')}</AppText>
      <Button label={t('common.retry')} onPress={onRetry} variant="secondary" />
    </Screen>
  )
}

const styles = StyleSheet.create({ center: { justifyContent: 'center', gap: 16 } })
