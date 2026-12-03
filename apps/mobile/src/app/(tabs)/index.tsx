import { useAuth } from '@clerk/expo'

import { AppText } from '@/components/AppText'
import { Button } from '@/components/Button'
import { Screen } from '@/components/Screen'
import { useT } from '@/lib/i18n'

// Placeholder — Today (guide §4.3) is built after onboarding.
export default function Today() {
  const { t } = useT()
  const { signOut } = useAuth()
  return (
    <Screen style={{ justifyContent: 'center', gap: 16 }}>
      <AppText variant="title">{t('tabs.today')}</AppText>
      <Button variant="secondary" label={t('settings.signOut')} onPress={() => signOut()} />
    </Screen>
  )
}
