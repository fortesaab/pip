import { Tabs } from 'expo-router'

import { useT } from '@/lib/i18n'
import { colors, fonts } from '@/lib/theme'

// Temporary standard tab bar — replaced by the custom bar with the glass + button (guide §4.11).
export default function TabsLayout() {
  const { t } = useT()
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 12 },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.line },
        sceneStyle: { backgroundColor: colors.linen },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.today') }} />
      <Tabs.Screen name="week" options={{ title: t('tabs.week') }} />
      <Tabs.Screen name="goal" options={{ title: t('tabs.goal') }} />
    </Tabs>
  )
}
