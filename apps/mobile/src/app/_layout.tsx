import { ClerkProvider, useAuth } from '@clerk/expo'
import { tokenCache } from '@clerk/expo/token-cache'
import {
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/manrope'
import { QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { ConfigMissing } from '@/components/ConfigMissing'
import { ErrorState } from '@/components/ErrorState'
import { ToastProvider } from '@/components/Toast'
import { useProfile } from '@/hooks/useProfile'
import { env, missingEnv } from '@/lib/env'
import { deviceLanguage, I18nProvider } from '@/lib/i18n'
import { queryClient } from '@/lib/query'
import { colors } from '@/lib/theme'

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  })
  if (!fontsLoaded && !fontError) return null

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        {missingEnv.length > 0 ? (
          <HideSplash>
            <ConfigMissing names={missingEnv} />
          </HideSplash>
        ) : (
          <ClerkProvider publishableKey={env.clerkPublishableKey} tokenCache={tokenCache}>
            <QueryClientProvider client={queryClient}>
              <AppNavigator />
            </QueryClientProvider>
          </ClerkProvider>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

/**
 * Who sees what (Expo Router protected routes):
 * signed out → (auth) · signed in, not onboarded → (onboarding) · onboarded → the app.
 */
function AppNavigator() {
  const { isLoaded, isSignedIn, signOut } = useAuth()
  const profile = useProfile(!!isSignedIn)
  const ready = isLoaded && (!isSignedIn || !profile.isPending)

  if (!ready) return null
  if (isSignedIn && profile.isError) {
    return (
      <HideSplash>
        <ErrorState onRetry={() => profile.refetch()} onSignOut={() => signOut()} />
      </HideSplash>
    )
  }

  const onboarded = !!profile.data?.onboarded_at
  return (
    <HideSplash>
      <I18nProvider lang={profile.data?.language ?? deviceLanguage()}>
        <ToastProvider>
          <Stack
            screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.linen } }}
          >
            <Stack.Protected guard={!isSignedIn}>
              <Stack.Screen name="(auth)" />
            </Stack.Protected>
            <Stack.Protected guard={!!isSignedIn && !onboarded}>
              <Stack.Screen name="(onboarding)" />
            </Stack.Protected>
            <Stack.Protected guard={!!isSignedIn && onboarded}>
              <Stack.Screen name="(tabs)" />
            </Stack.Protected>
          </Stack>
        </ToastProvider>
      </I18nProvider>
    </HideSplash>
  )
}

function HideSplash({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    SplashScreen.hideAsync()
  }, [])
  return children
}
