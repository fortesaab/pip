import { money, PRESETS } from '@pip/shared'
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native'

import { AppText } from '@/components/AppText'
import { Button } from '@/components/Button'
import { CategoryIcon } from '@/components/CategoryIcon'
import { OptionCard } from '@/components/OptionCard'
import { Screen } from '@/components/Screen'
import { StepHeader } from '@/components/StepHeader'
import { TextField } from '@/components/TextField'
import { useCompleteOnboarding } from '@/hooks/useCompleteOnboarding'
import { haptics } from '@/lib/haptics'
import { useT, type MessageKey } from '@/lib/i18n'
import { useOnboarding } from '@/lib/onboarding'
import { accents, colors } from '@/lib/theme'

const CUSTOM = 'custom'

/** Step 3 of 3 — pick a goal, then create everything with one API call. */
export default function Goal() {
  const { t, lang } = useT()
  const { draft, update } = useOnboarding()
  const complete = useCompleteOnboarding()
  const persona = draft.persona ?? 'worker'
  const accent = accents[persona]
  // Preset goals are saved in the user's language — it's their goal, not ours.
  const presets = PRESETS[persona].goals.map((g) => ({
    ...g,
    label: t(`goal.preset.${g.label.toLowerCase().replace(/[^a-z]+/g, '-')}` as MessageKey),
  }))

  const [choice, setChoice] = useState<string | null>(draft.goal?.label ?? null)
  const [label, setLabel] = useState('')
  const [target, setTarget] = useState('')
  const targetValue = Number(target.replace(',', '.'))

  const goal =
    choice === CUSTOM
      ? label.trim() && targetValue > 0
        ? { label: label.trim().slice(0, 40), icon: 'shield', target: targetValue }
        : null
      : (presets.find((g) => g.label === choice) ?? null)

  const finish = () => {
    if (!goal) return
    update({ goal })
    complete.mutate(
      { ...draft, goal },
      { onSuccess: () => haptics.success(), onError: () => haptics.warn() },
    )
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <StepHeader
            step={3}
            total={3}
            title={t('onboarding.goal.title')}
            subtitle={t('onboarding.goal.subtitle')}
          />
          <View style={styles.list} accessibilityRole="radiogroup">
            {presets.map((g) => (
              <OptionCard
                key={g.label}
                title={g.label}
                subtitle={money(g.target, 'EUR', lang)}
                icon={<CategoryIcon name={g.icon} size={44} background={accent.soft} />}
                selected={choice === g.label}
                accent={{ line: accent.accent, soft: accent.soft }}
                onPress={() => setChoice(g.label)}
              />
            ))}
            <OptionCard
              title={t('onboarding.goal.custom')}
              icon={<CategoryIcon name="tag" size={44} background={colors.beige} />}
              selected={choice === CUSTOM}
              accent={{ line: accent.accent, soft: accent.soft }}
              onPress={() => setChoice(CUSTOM)}
            />
          </View>

          {choice === CUSTOM && (
            <View style={styles.custom}>
              <TextField
                label={t('onboarding.goal.name')}
                value={label}
                onChangeText={setLabel}
                maxLength={40}
                autoFocus
              />
              <TextField
                label={t('onboarding.goal.target')}
                amount
                value={target}
                onChangeText={setTarget}
                placeholder="€"
              />
            </View>
          )}
        </ScrollView>

        {complete.isError && (
          <AppText variant="muted" style={styles.error} accessibilityLiveRegion="polite">
            {t('onboarding.failed')}
          </AppText>
        )}
        <Button
          style={styles.cta}
          label={goal ? t('onboarding.goal.start') : t('onboarding.goal.pick')}
          disabled={!goal}
          loading={complete.isPending}
          onPress={finish}
        />
      </KeyboardAvoidingView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: 24, gap: 16 },
  list: { gap: 12 },
  custom: { gap: 14 },
  error: { textAlign: 'center', color: colors.error, marginBottom: 8 },
  cta: { marginBottom: 12 },
})
