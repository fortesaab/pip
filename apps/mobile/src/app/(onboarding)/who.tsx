import { PERSONAS, type Persona } from '@pip/shared'
import { router } from 'expo-router'
import { ScrollView, StyleSheet, View } from 'react-native'

import { Button } from '@/components/Button'
import { CategoryIcon } from '@/components/CategoryIcon'
import { OptionCard } from '@/components/OptionCard'
import { Screen } from '@/components/Screen'
import { StepHeader } from '@/components/StepHeader'
import { useT, type MessageKey } from '@/lib/i18n'
import { useOnboarding } from '@/lib/onboarding'
import { accents } from '@/lib/theme'

/** Step 1 of 3 — guide §4.2. */
export default function Who() {
  const { t } = useT()
  const { draft, setPersona } = useOnboarding()

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <StepHeader
          step={1}
          total={3}
          title={t('onboarding.who.title')}
          subtitle={t('onboarding.who.subtitle')}
        />
        <View style={styles.list} accessibilityRole="radiogroup">
          {PERSONAS.map((p: Persona) => (
            <OptionCard
              key={p}
              title={t(`persona.${p}` as MessageKey)}
              subtitle={t(`persona.${p}.hint` as MessageKey)}
              icon={<CategoryIcon name={p} size={48} background={accents[p].soft} />}
              selected={draft.persona === p}
              accent={{ line: accents[p].accent, soft: accents[p].soft }}
              onPress={() => setPersona(p)}
            />
          ))}
        </View>
      </ScrollView>
      <Button
        style={styles.cta}
        label={draft.persona ? t('common.continue') : t('onboarding.who.pick')}
        disabled={!draft.persona}
        onPress={() => router.push('/budget')}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { paddingBottom: 24 },
  list: { gap: 12 },
  cta: { marginBottom: 12 },
})
