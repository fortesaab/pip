import { useAuth } from '@clerk/expo'

import { AppText } from '@/components/AppText'
import { Button } from '@/components/Button'
import { Screen } from '@/components/Screen'
import { useT } from '@/lib/i18n'

// Placeholder — the 3-step onboarding (guide §4.2) is built in the next commit.
export default function Who() {
  const { t } = useT()
  const { signOut } = useAuth()
  return (
    <Screen style={{ justifyContent: 'center', gap: 16 }}>
      <AppText variant="title">Onboarding</AppText>
      <Button variant="secondary" label={t('settings.signOut')} onPress={() => signOut()} />
    </Screen>
  )
}
