import { money, PRESETS } from '@pip/shared'
import { router } from 'expo-router'
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, View } from 'react-native'

import { AppText } from '@/components/AppText'
import { Button } from '@/components/Button'
import { Chip } from '@/components/Chip'
import { Screen } from '@/components/Screen'
import { StepHeader } from '@/components/StepHeader'
import { TextField } from '@/components/TextField'
import { useT } from '@/lib/i18n'
import { useOnboarding } from '@/lib/onboarding'
import { colors, radius } from '@/lib/theme'

const parseAmount = (s: string) => Number(s.replace(',', '.'))

/** Step 2 of 3 — daily budget and whether a company pays it. */
export default function Budget() {
  const { t, lang } = useT()
  const { draft, update } = useOnboarding()
  const preset = PRESETS[draft.persona ?? 'worker']
  const isPreset = draft.dailyBudget !== null && preset.budgetOptions.includes(draft.dailyBudget)
  const [custom, setCustom] = useState(
    isPreset || draft.dailyBudget === null ? '' : String(draft.dailyBudget),
  )
  const customValue = parseAmount(custom)
  const customError =
    custom && !(customValue > 0 && customValue <= 10000)
      ? t('onboarding.budget.invalid')
      : undefined
  const valid = !!draft.dailyBudget && draft.dailyBudget > 0 && !customError

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <StepHeader
            step={2}
            total={3}
            title={t('onboarding.budget.title')}
            subtitle={t('onboarding.budget.subtitle')}
          />

          <View style={styles.chips} accessibilityRole="radiogroup">
            {preset.budgetOptions.map((amount) => (
              <Chip
                key={amount}
                label={money(amount, 'EUR', lang)}
                selected={draft.dailyBudget === amount && !custom}
                onPress={() => {
                  setCustom('')
                  update({ dailyBudget: amount })
                }}
              />
            ))}
          </View>

          <TextField
            label={t('onboarding.budget.custom')}
            placeholder="€"
            amount
            value={custom}
            error={customError}
            onChangeText={(s) => {
              setCustom(s)
              const v = parseAmount(s)
              update({ dailyBudget: v > 0 ? v : null })
            }}
          />

          <View style={styles.company}>
            <View style={styles.companyText}>
              <AppText variant="label">{t('onboarding.budget.company')}</AppText>
              <AppText variant="muted">{t('onboarding.budget.companyHint')}</AppText>
            </View>
            <Switch
              accessibilityLabel={t('onboarding.budget.company')}
              value={draft.budgetSource === 'company'}
              onValueChange={(on) => update({ budgetSource: on ? 'company' : 'me' })}
              trackColor={{ true: colors.primary, false: colors.lineStrong }}
            />
          </View>
        </ScrollView>
        <Button
          style={styles.cta}
          label={valid ? t('common.continue') : t('onboarding.budget.pick')}
          disabled={!valid}
          onPress={() => router.push('/goal')}
        />
      </KeyboardAvoidingView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { gap: 18, paddingBottom: 24 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  company: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: radius.tile,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  companyText: { flex: 1, gap: 2 },
  cta: { marginBottom: 12 },
})
