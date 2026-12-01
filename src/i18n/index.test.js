import { beforeEach, describe, expect, it } from 'vitest'
import dayjs from 'dayjs'
import i18n, { normalizeLocale, setLocale } from './index.js'
import en from './en.json'
import zhCN from './zh-CN.json'

describe('i18n', () => {
  beforeEach(() => setLocale('en'))

  it('normalizes supported system locales', () => {
    expect(normalizeLocale('zh-CN')).toBe('zh-CN')
    expect(normalizeLocale('zh-Hans')).toBe('zh-CN')
    expect(normalizeLocale('en-US')).toBe('en')
    expect(normalizeLocale()).toBe('en')
  })

  it('translates and falls back to English', () => {
    setLocale('zh-CN')
    expect(i18n.global.t('settings.title')).toBe(zhCN.settings.title)
    setLocale('en')
    expect(i18n.global.t('settings.title')).toBe(en.settings.title)
    expect(i18n.global.t('missing.key')).toBe('missing.key')
  })

  it('interpolates and pluralizes complete messages', () => {
    expect(i18n.global.t('common.itemCount', 1)).toBe('1 item')
    expect(i18n.global.t('common.itemCount', 2)).toBe('2 items')
    expect(i18n.global.t('language.label')).toBe('Language')
  })

  it('persists the selected locale', () => {
    setLocale('zh-CN')
    expect(window.localStorage.getItem('kinopio-locale')).toBe('zh-CN')
    expect(document.documentElement.lang).toBe('zh-CN')
  })

  it('localizes dates and relative time', () => {
    setLocale('zh-CN')
    expect(dayjs('2026-12-01').format('ll')).toBe('2026年12月1日')
    setLocale('en')
    expect(dayjs('2026-12-01').format('ll')).toBe('Dec 1, 2026')
  })

  it('keeps locale messages structurally in sync', () => {
    const keys = (object, prefix = '') => Object.entries(object).flatMap(([key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key
      return typeof value === 'object' ? keys(value, path) : [path]
    })
    expect(keys(zhCN).sort()).toEqual(keys(en).sort())
  })
})
