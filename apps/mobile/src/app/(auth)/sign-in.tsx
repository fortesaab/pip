import { useSSO } from '@clerk/expo'
import * as AuthSession from 'expo-auth-session'
import * as WebBrowser from 'expo-web-browser'
import { useEffect, useState } from 'react'
import { Platform, StyleSheet, View } from 'react-native'

import { AppText } from '@/components/AppText'
import { Button } from '@/components/Button'
import { Screen } from '@/components/Screen'
import { haptics } from '@/lib/haptics'
import { useT } from '@/lib/i18n'
import { colors } from '@/lib/theme'

WebBrowser.maybeCompleteAuthSession()

type Provider = 'oauth_apple' | 'oauth_google'

/** Guide §4.1. Phone sign-in follows once Clerk keys are set up and tested. */
export default function SignIn() {
  const { t } = useT()
  const { startSSOFlow } = useSSO()
  const [busy, setBusy] = useState<Provider | null>(null)
  const [failed, setFailed] = useState(false)

  // Android: warm up the browser so the sign-in sheet opens fast.
  useEffect(() => {
    if (Platform.OS !== 'android') return
    void WebBrowser.warmUpAsync()
    return () => {
      void WebBrowser.coolDownAsync()
    }
  }, [])

  const signIn = async (strategy: Provider) => {
    setBusy(strategy)
    setFailed(false)
    try {
      const { createdSessionId, setActive } = await startSSOFlow({
        strategy,
        redirectUrl: AuthSession.makeRedirectUri(),
      })
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId })
        haptics.success()
      }
      // No session = the user closed the sheet: stay here quietly.
    } catch {
      setFailed(true)
    } finally {
      setBusy(null)
    }
  }

  return (
    <Screen style={styles.screen}>
      <View style={styles.hero}>
        <AppText variant="display" accessibilityRole="header">
          pip
        </AppText>
        <AppText variant="body" style={styles.tagline}>
          {t('signin.tagline')}
        </AppText>
      </View>

      <View style={styles.actions}>
        {failed && (
          <AppText variant="muted" style={styles.error} accessibilityLiveRegion="polite">
            {t('signin.failed')}
          </AppText>
        )}
        {Platform.OS === 'ios' && (
          <Button
            variant="apple"
            label={t('signin.apple')}
            loading={busy === 'oauth_apple'}
            disabled={!!busy}
            onPress={() => signIn('oauth_apple')}
          />
        )}
        <Button
          variant="secondary"
          label={t('signin.google')}
          loading={busy === 'oauth_google'}
          disabled={!!busy}
          onPress={() => signIn('oauth_google')}
        />
        <AppText variant="muted" style={styles.terms}>
          {t('signin.terms')}
        </AppText>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  screen: { justifyContent: 'space-between', paddingVertical: 24 },
  hero: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  tagline: { textAlign: 'center', fontSize: 17, lineHeight: 24 },
  actions: { gap: 12 },
  error: { textAlign: 'center', color: colors.error },
  terms: { textAlign: 'center', fontSize: 12 },
})
