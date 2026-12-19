'use client'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { translations } from '@/data/translations'

const SUPPORTED_LANGS = ['de', 'en', 'fa']
const STORAGE_KEY = 'radyar-language'
const CALCULATOR_PATHS = ['/fleischner', '/kaiser-score', '/node-rads']

const LanguageContext = createContext({
  lang: 'de',
  texts: translations.de,
  setLang: () => {},
})

function normalizeLang(value) {
  if (!value) return null
  const short = String(value).toLowerCase().slice(0, 2)
  return SUPPORTED_LANGS.includes(short) ? short : null
}

function isCalculatorPath(pathname) {
  return CALCULATOR_PATHS.some(path => pathname === path || pathname.startsWith(`${path}/`))
    || pathname === '/rechner'
    || pathname.includes('/rechner/')
}

export function getCalculatorDefaultLang(location = window.location, storage = window.localStorage) {
  const urlLang = normalizeLang(new URLSearchParams(location.search).get('lang'))
  const savedLang = normalizeLang(storage.getItem(STORAGE_KEY))
  return urlLang || savedLang || 'en'
}

function getInitialBrowserLang() {
  if (typeof window === 'undefined') return 'de'

  const urlLang = normalizeLang(new URLSearchParams(window.location.search).get('lang'))
  if (urlLang) return urlLang

  const savedLang = normalizeLang(window.localStorage.getItem(STORAGE_KEY))
  if (savedLang) return savedLang

  return isCalculatorPath(window.location.pathname) ? 'en' : 'de'
}

export function LanguageProvider({ children, initialLang }) {
  // Server und erster Client-Render müssen identisch sein. Die gewünschte
  // Sprache wird direkt nach dem Mount aus URL beziehungsweise Storage gesetzt.
  const [lang, setLangState] = useState(initialLang || 'de')

  useEffect(() => {
    const resolved = initialLang || getInitialBrowserLang()
    if (resolved !== lang) setLangState(resolved)
  }, [initialLang])

  const setLang = (nextLang) => {
    const safeLang = normalizeLang(nextLang) || 'de'
    setLangState(safeLang)

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, safeLang)

      const url = new URL(window.location.href)
      if (safeLang === 'de') {
        url.searchParams.delete('lang')
      } else {
        url.searchParams.set('lang', safeLang)
      }
      window.history.replaceState(null, '', url.toString())
    }
  }

  const texts = translations[lang] || translations.de
  const value = useMemo(() => ({ lang, texts, setLang }), [lang, texts])

  return (
    <LanguageContext.Provider value={value}>
      <div dir={texts.dir} lang={lang} style={{ minHeight: '100vh' }}>
        {children}
      </div>
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
