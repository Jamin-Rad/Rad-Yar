'use client'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import RadYarIcon from './RadYarIcon'
import { useEffect, useState } from 'react'
import { useLanguage } from '@/providers/LanguageProvider'
import { useTheme } from '@/providers/ThemeProvider'
import ClerkNavActions from './ClerkNavActions'
import AdminHeaderLinks from './AdminHeaderLinks'
import styles from './Navbar.module.css'
import { translations } from '@/data/translations'

const SearchBar = dynamic(() => import('./SearchBar'))

function HexLogo({ size = 32 }) {
  return <RadYarIcon size={size} />
}

export default function Navbar({ onHomeClick, children } = {}) {
  const { lang, setLang } = useLanguage()
  const [lastControlsLang, setLastControlsLang] = useState('de')
  const controlsLang = lang === 'fa' ? lastControlsLang : lang
  useEffect(() => {
    if (lang !== 'fa') setLastControlsLang(lang)
  }, [lang])
  const texts = translations[controlsLang]
  const { theme, toggleTheme } = useTheme()
  const [search, setSearch] = useState(false)
  const [authReady, setAuthReady] = useState(false)
  const signInLabel = controlsLang === 'en' ? 'Sign in' : 'Anmelden'

  const themeLabel = theme === 'dark'
    ? (controlsLang === 'en' ? 'Light theme' : 'Helles Theme')
    : (controlsLang === 'en' ? 'Dark theme' : 'Dunkles Theme')


  return (
    <>
      <nav className={styles.nav} dir="ltr" lang={controlsLang} data-radyar-navbar data-print-exclude data-inline-search={children ? true : undefined}>
        <div className={styles.brandGroup} dir="ltr">
          <Link href="/" onClick={onHomeClick} className={styles.brand} dir="ltr">
            <HexLogo size={28} />
            <span className={styles.wordmark} dir="ltr">
              <span className={styles.rad}>RAD</span>
              <span className={styles.yar}>YAR</span>
            </span>
          </Link>
          <AdminHeaderLinks />
        </div>

        {children}
        <div className={styles.right} data-lang={lang}>
          <div className={styles.authSlot}>
            {!authReady && <Link href="/sign-in" className={styles.signInBtn}>{signInLabel}</Link>}
            <ClerkNavActions lang={lang} controlsLang={controlsLang} onReady={() => setAuthReady(true)} />
          </div>

          <div className={styles.langToggle} dir="ltr">
            <button className={`${styles.langBtn} ${lang==='de'?styles.langOn:''}`} onClick={() => setLang('de')}>DE</button>
            <span className={styles.langSep}>·</span>
            <button className={`${styles.langBtn} ${lang==='en'?styles.langOn:''}`} onClick={() => setLang('en')}>EN</button>
            <span className={styles.langSep}>·</span>
            <button className={`${styles.langBtn} ${lang==='fa'?styles.langOn:''}`} onClick={() => setLang('fa')}>FA</button>
          </div>

          <button type="button" className={styles.themeBtn}
            onClick={toggleTheme} aria-label={themeLabel} title={themeLabel}>
            <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
          </button>

          <button className={styles.iconBtn} onClick={() => setSearch(true)}
            aria-label={texts?.searchPlaceholder ?? 'Suchen'}>
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
              <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.6"/>
              <line x1="11" y1="11" x2="15" y2="15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </nav>
      {search && <SearchBar onClose={() => setSearch(false)} />}
    </>
  )
}
