import { beforeEach, describe, expect, it, vi } from 'vitest'
import dayjs from 'dayjs'
import fs from 'node:fs'
import path from 'node:path'
import { createPinia, setActivePinia } from 'pinia'
import { useGlobalStore } from '@/stores/useGlobalStore'
import i18n, { normalizeLocale, setLocale } from './index.js'
import en from './en.json'
import zhCN from './zh-CN.json'

describe('localized notifications', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('deduplicates identical messages without merging different parameters', () => {
    const globalStore = useGlobalStore()
    globalStore.addNotification({ message: 'notifications.removedUserFromSpace', params: { name: 'Alice' } })
    globalStore.addNotification({ message: 'notifications.removedUserFromSpace', params: { name: 'Alice' } })
    globalStore.addNotification({ message: 'notifications.removedUserFromSpace', params: { name: 'Bob' } })
    expect(globalStore.notifications).toHaveLength(2)
    globalStore.removeNotificationByMessage('notifications.removedUserFromSpace')
    expect(globalStore.notifications).toHaveLength(0)
  })
})

describe('i18n', () => {
  beforeEach(() => setLocale('en'))

  it('normalizes supported system locales', () => {
    expect(normalizeLocale('zh-CN')).toBe('zh-CN')
    expect(normalizeLocale('zh-Hans')).toBe('zh-CN')
    expect(normalizeLocale('zh-TW')).toBe('en')
    expect(normalizeLocale('en-US')).toBe('en')
    expect(normalizeLocale()).toBe('en')
  })

  it('translates and falls back to English', () => {
    setLocale('zh-CN')
    expect(i18n.global.t('settings.title')).toBe(zhCN.settings.title)
    setLocale('en')
    expect(i18n.global.t('settings.title')).toBe(en.settings.title)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(i18n.global.t('missing.key')).toBe('missing.key')
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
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

  it('pluralizes dynamic item messages in both locales', () => {
    setLocale('en')
    expect(i18n.global.t('selection.itemsCopiedToSpace', { count: 1, name: 'Space A' })).toBe('1 item copied to Space A')
    expect(i18n.global.t('selection.itemsCopiedToSpace', { count: 2, name: 'Space A' })).toBe('2 items copied to Space A')
    setLocale('zh-CN')
    expect(i18n.global.t('selection.itemsCopiedToSpace', { count: 2, name: '空间 A' })).toBe('2 个项目已复制到 空间 A')
  })

  it('defines every static translation key used by source files', () => {
    const files = []
    const walk = (directory) => {
      fs.readdirSync(directory, { withFileTypes: true }).forEach(entry => {
        const filePath = path.join(directory, entry.name)
        if (entry.isDirectory()) {
          walk(filePath)
        } else if (/\.(vue|js)$/.test(entry.name) && !entry.name.endsWith('.test.js')) {
          files.push(filePath)
        }
      })
    }
    walk('src')
    const missing = new Set()
    files.forEach(filePath => {
      const source = fs.readFileSync(filePath, 'utf8')
      for (const match of source.matchAll(/\bt\(\s*['"]([^'"]+)['"]/g)) {
        let value = en
        for (const part of match[1].split('.')) {
          value = value?.[part]
        }
        if (value === undefined) { missing.add(match[1]) }
      }
      for (const match of source.matchAll(/message:\s*['"]([^'"]+)['"]/g)) {
        if (!/^(notifications|auth|space|errors|canvas|selection|notificationSettings)\./.test(match[1])) { continue }
        let value = en
        for (const part of match[1].split('.')) {
          value = value?.[part]
        }
        if (value === undefined) { missing.add(match[1]) }
      }
    })
    expect([...missing]).toEqual([])
  })

  it('keeps locale messages structurally in sync', () => {
    const keys = (object, prefix = '') => Object.entries(object).flatMap(([key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key
      return typeof value === 'object' ? keys(value, path) : [path]
    })
    expect(keys(zhCN).sort()).toEqual(keys(en).sort())
  })
})
