import { createInstance } from 'i18next'

import { en } from '@/locales/en.ts'
import { vi } from '@/locales/vi.ts'

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof en }
  }
}

const resources = {
  en: { translation: en },
  vi: { translation: vi },
}

const STORAGE_KEY = 'livecatch-language'

function isSupported(language: string) {
  return Object.hasOwn(resources, language)
}

// localStorage throws when the browser blocks site data; the language then lasts until a reload.
function readSavedLanguage() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function saveLanguage(language: string) {
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch {
    return
  }
}

function readLanguage() {
  const saved = readSavedLanguage()
  if (saved !== null && isSupported(saved)) return saved
  return navigator.languages.map((tag) => tag.split('-')[0]).find(isSupported) ?? 'en'
}

export const i18n = createInstance()

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
})

void i18n.init({
  resources,
  lng: readLanguage(),
  supportedLngs: Object.keys(resources),
  fallbackLng: 'en',
  // React already escapes what it renders.
  interpolation: { escapeValue: false },
})

// Fires only for changes made in other tabs.
window.addEventListener('storage', ({ key }) => {
  // A null key means the whole storage was cleared.
  if (key === STORAGE_KEY || key === null) void i18n.changeLanguage(readLanguage())
})

export function setLanguage(language: string) {
  saveLanguage(language)
  void i18n.changeLanguage(language)
}
