import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Language } from '@/types'
import { translations } from '@/i18n/translations'

interface LanguageStore {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
  isRTL: boolean
}

export const useLanguage = create<LanguageStore>()(
  persist(
    (set, get) => ({
      language: 'fr' as Language,
      isRTL: false,
      setLanguage: (lang: Language) => {
        set({ language: lang, isRTL: lang === 'ar' })
        if (typeof document !== 'undefined') {
          document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
          document.documentElement.lang = lang
        }
      },
      t: (key: string): string => {
        const lang = get().language
        return (translations[lang] as Record<string, string>)[key] ?? key
      },
    }),
    { name: 'stockhub-language' }
  )
)
