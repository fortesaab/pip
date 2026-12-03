import { StyleSheet, View } from 'react-native'

import { AppText } from './AppText'
import { Screen } from './Screen'

/** Shown instead of crashing when apps/mobile/.env is incomplete (development aid). */
export function ConfigMissing({ names }: { names: string[] }) {
  return (
    <Screen style={styles.center}>
      <AppText variant="title">Setup needed</AppText>
      <AppText>Add these values to apps/mobile/.env (see .env.example) and restart Expo:</AppText>
      <View style={styles.list}>
        {names.map((n) => (
          <AppText key={n} variant="label">
            • {n}
          </AppText>
        ))}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  center: { justifyContent: 'center', gap: 12 },
  list: { gap: 6, marginTop: 8 },
})
