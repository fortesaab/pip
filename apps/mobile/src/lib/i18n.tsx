import type { Language } from '@pip/shared'
import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'

import en from '@/locales/en.json'
import sq from '@/locales/sq.json'

export type MessageKey = keyof typeof en
const messages: Record<Language, Record<MessageKey, string>> = { en, sq }

/** Device language as a starting point before the profile is loaded. */
export const deviceLanguage = (): Language =>
  Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith('sq') ? 'sq' : 'en'

type Translate = (key: MessageKey, vars?: Record<string, string | number>) => string

const I18nContext = createContext<{ lang: Language; t: Translate }>({
  lang: 'en',
  t: (key) => en[key],
})

/** Tiny i18n: flat keys, `{name}` placeholders, English fallback. No dependency needed. */
export function I18nProvider({ lang, children }: { lang: Language; children: ReactNode }) {
  const t = useCallback<Translate>(
    (key, vars) => {
      const text = messages[lang][key] ?? en[key] ?? key
      return vars ? text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`)) : text
    },
    [lang],
  )
  const value = useMemo(() => ({ lang, t }), [lang, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export const useT = () => useContext(I18nContext)
