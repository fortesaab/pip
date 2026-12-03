import { PRESETS, type BudgetSource, type Persona, type PresetGoal } from '@pip/shared'
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

export interface OnboardingDraft {
  persona: Persona | null
  dailyBudget: number | null
  budgetSource: BudgetSource
  goal: PresetGoal | null
}

interface Ctx {
  draft: OnboardingDraft
  setPersona: (p: Persona) => void
  update: (patch: Partial<OnboardingDraft>) => void
}

const OnboardingContext = createContext<Ctx | null>(null)

/** Draft kept in memory across the 3 onboarding steps; sent once at the end. */
export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<OnboardingDraft>({
    persona: null,
    dailyBudget: null,
    budgetSource: 'me',
    goal: null,
  })

  const value = useMemo<Ctx>(
    () => ({
      draft,
      // Picking a profile pre-fills its preset budget and budget source (guide A.1).
      setPersona: (persona) =>
        setDraft((d) =>
          d.persona === persona
            ? d
            : {
                persona,
                dailyBudget: PRESETS[persona].defaultBudget,
                budgetSource: PRESETS[persona].defaultBudgetSource,
                goal: null,
              },
        ),
      update: (patch) => setDraft((d) => ({ ...d, ...patch })),
    }),
    [draft],
  )
  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext)
  if (!ctx) throw new Error('useOnboarding must be used inside OnboardingProvider')
  return ctx
}
