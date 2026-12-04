import { levelFromXp, levelTitle, type Profile } from '@pip/shared'
import { Flame } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'

import { useT } from '@/lib/i18n'
import { accents, colors, radius } from '@/lib/theme'

import { AppText } from './AppText'

/** Date, level chip and streak (guide §4.3, docs/product/GAMIFICATION.md). */
export function TodayHeader({ profile }: { profile: Profile }) {
  const { t, lang } = useT()
  const level = levelFromXp(profile.xp)
  const accent = accents[profile.persona]
  const date = new Intl.DateTimeFormat(lang, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())

  return (
    <View style={styles.wrap}>
      <View style={styles.text}>
        <AppText variant="muted">{date}</AppText>
        <AppText variant="title" accessibilityRole="header">
          {t('tabs.today')}
        </AppText>
      </View>
      <View style={styles.chips}>
        <View
          style={[styles.chip, { backgroundColor: accent.soft, borderColor: accent.line }]}
          accessible
          accessibilityLabel={t('today.levelA11y', {
            level,
            title: levelTitle(profile.persona, level),
            xp: profile.xp,
          })}
        >
          <AppText variant="label" style={{ color: accent.ink }}>
            Lv {level} · {levelTitle(profile.persona, level)}
          </AppText>
        </View>
        <View
          style={styles.chip}
          accessible
          accessibilityLabel={t('today.streak', { n: profile.streak })}
        >
          <Flame size={16} color={colors.over} />
          <AppText variant="label" style={styles.tabular}>
            {profile.streak}
          </AppText>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 8,
  },
  text: { flex: 1, gap: 2 },
  chips: { alignItems: 'flex-end', gap: 6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  tabular: { fontVariant: ['tabular-nums'] },
})
