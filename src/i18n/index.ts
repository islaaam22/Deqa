import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ar from './ar.json'
import en from './en.json'

export type Lang = 'ar' | 'en'
const KEY = 'de_lang'

function stored(): Lang {
  try { const v = localStorage.getItem(KEY); if (v === 'ar' || v === 'en') return v } catch { /* storage unavailable */ }
  return 'ar'
}

export function applyDocumentLang(lang: Lang) {
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
}

i18n.use(initReactI18next).init({
  resources: { ar: { translation: ar }, en: { translation: en } },
  lng: stored(),
  fallbackLng: 'ar',
  interpolation: { escapeValue: false },
})
applyDocumentLang(i18n.language as Lang)

export function setLanguage(lang: Lang) {
  i18n.changeLanguage(lang)
  applyDocumentLang(lang)
  try { localStorage.setItem(KEY, lang) } catch { /* ignore */ }
}
export default i18n
