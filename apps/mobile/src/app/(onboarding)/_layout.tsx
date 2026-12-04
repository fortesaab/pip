import { Stack } from 'expo-router'

import { OnboardingProvider } from '@/lib/onboarding'
import { colors } from '@/lib/theme'

export default function OnboardingLayout() {
  return (
    <OnboardingProvider>
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.linen } }}
      />
    </OnboardingProvider>
  )
}
