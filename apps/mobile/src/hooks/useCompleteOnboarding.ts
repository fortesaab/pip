import { PRESETS, type OnboardingBody } from '@pip/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { useApi } from '@/lib/api'
import { useT } from '@/lib/i18n'
import type { OnboardingDraft } from '@/lib/onboarding'
import { keys } from '@/lib/query'

/** Sends the finished draft; the root layout then switches to the app because the profile is onboarded. */
export function useCompleteOnboarding() {
  const api = useApi()
  const qc = useQueryClient()
  const { lang } = useT()

  return useMutation({
    mutationFn: async (draft: OnboardingDraft) => {
      if (!draft.persona || !draft.dailyBudget || !draft.goal) throw new Error('incomplete')
      const body: OnboardingBody = {
        persona: draft.persona,
        daily_budget: draft.dailyBudget,
        budget_source: draft.budgetSource,
        currency: 'EUR',
        language: lang,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        goal: draft.goal,
        categories: PRESETS[draft.persona].tiles.map((t) => ({
          id: t.libraryId,
          amount: t.amount,
        })),
      }
      return api<{ ok: true; xp: number; coins: number }>('/api/onboarding', {
        method: 'POST',
        body,
      })
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.profile }),
  })
}
