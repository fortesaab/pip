import { StyleSheet } from 'react-native'

import { useT } from '@/lib/i18n'

import { AppText } from './AppText'
import { Button } from './Button'
import { Screen } from './Screen'

interface Props {
  onRetry: () => void
  /** Offer a way out when retrying can't help (e.g. wrong account, server unreachable). */
  onSignOut?: () => void
  message?: string
}

/** Full-screen error that is never a dead end (guide §4.12). */
export function ErrorState({ onRetry, onSignOut, message }: Props) {
  const { t } = useT()
  return (
    <Screen style={styles.center}>
      <AppText variant="heading">{message ?? t('common.error')}</AppText>
      <AppText variant="muted">{t('common.errorHint')}</AppText>
      <Button label={t('common.retry')} onPress={onRetry} />
      {onSignOut && (
        <Button label={t('settings.signOut')} onPress={onSignOut} variant="secondary" />
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({ center: { justifyContent: 'center', gap: 16 } })
