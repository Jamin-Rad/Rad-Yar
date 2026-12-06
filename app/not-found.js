'use client'

import Link from 'next/link'
import { useLanguage } from '@/providers/LanguageProvider'
import styles from './not-found.module.css'

export default function NotFound() {
  const { texts } = useLanguage()

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <h1>{texts.notFoundTitle}</h1>
        <p>{texts.notFoundDescription}</p>
        <Link href="/">{texts.notFoundHome}</Link>
      </div>
    </main>
  )
}
