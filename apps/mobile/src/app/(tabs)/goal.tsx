import { AppText } from '@/components/AppText'
import { Screen } from '@/components/Screen'
import { useT } from '@/lib/i18n'

// Placeholder — built in M3 (docs/plan/BUILD_PLAN.md).
export default function Goal() {
  const { t } = useT()
  return (
    <Screen style={{ justifyContent: 'center' }}>
      <AppText variant="title">{t('tabs.goal')}</AppText>
    </Screen>
  )
}
