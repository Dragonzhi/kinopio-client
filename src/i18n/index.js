import { createI18n } from 'vue-i18n'
import dayjs from 'dayjs'
import localizedFormat from 'dayjs/plugin/localizedFormat'
import 'dayjs/locale/zh-cn'
import en from './en.json'
import zhCN from './zh-CN.json'

dayjs.extend(localizedFormat)

export const fallbackLocale = 'en'
export const availableLocales = ['en', 'zh-CN']
const storageKey = 'kinopio-locale'

export const normalizeLocale = (locale) => {
  const language = String(locale || '').toLowerCase()
  if (language === 'zh' || language === 'zh-cn' || language.startsWith('zh-hans')) { return 'zh-CN' }
  return fallbackLocale
}

const detectLocale = () => {
  if (typeof window === 'undefined') { return fallbackLocale }
  try {
    const savedLocale = window.localStorage.getItem(storageKey)
    if (availableLocales.includes(savedLocale)) { return savedLocale }
  } catch (error) {}
  const locale = window.navigator.languages?.[0] || window.navigator.language
  return normalizeLocale(locale)
}

const i18n = createI18n({
  legacy: false,
  locale: detectLocale(),
  fallbackLocale,
  availableLocales,
  messages: { en, 'zh-CN': zhCN },
  datetimeFormats: {
    en: {
      short: { year: 'numeric', month: 'short', day: 'numeric' },
      long: { year: 'numeric', month: 'long', day: 'numeric' }
    },
    'zh-CN': {
      short: { year: 'numeric', month: 'short', day: 'numeric' },
      long: { year: 'numeric', month: 'long', day: 'numeric' }
    }
  },
  numberFormats: {
    en: { decimal: { maximumFractionDigits: 2 } },
    'zh-CN': { decimal: { maximumFractionDigits: 2 } }
  }
})

export const setLocale = (locale) => {
  const nextLocale = availableLocales.includes(locale) ? locale : fallbackLocale
  dayjs.locale(nextLocale === 'zh-CN' ? 'zh-cn' : 'en')
  i18n.global.locale.value = nextLocale
  if (typeof document !== 'undefined') {
    document.documentElement.lang = nextLocale
    if (window.location.pathname === '/add') {
      document.title = i18n.global.t('add.pageTitle')
    }
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(storageKey, nextLocale)
    } catch (error) {}
  }
}

if (typeof document !== 'undefined') {
  document.documentElement.lang = i18n.global.locale.value
  dayjs.locale(i18n.global.locale.value === 'zh-CN' ? 'zh-cn' : 'en')
}

export default i18n
