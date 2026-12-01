import { defineStore } from 'pinia'
import i18n, { normalizeLocale, setLocale } from '@/i18n'

export const useLocaleStore = defineStore('locale', {
  state: () => ({
    currentLocale: i18n.global.locale.value
  }),
  getters: {
    availableLocales: () => ['en', 'zh-CN']
  },
  actions: {
    initializeLocale () {
      this.currentLocale = normalizeLocale(i18n.global.locale.value)
    },
    updateLocale (locale) {
      const nextLocale = normalizeLocale(locale)
      setLocale(nextLocale)
      this.currentLocale = nextLocale
    }
  }
})
