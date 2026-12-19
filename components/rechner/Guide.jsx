'use client'

import { useLanguage } from '@/providers/LanguageProvider'
import { TOOLS } from './catalog'
import { guides } from '@/data/calculatorGuides'
import styles from '../ReferenceIndex.module.css'

export default function Guide({ id, children }) {
  const { lang } = useLanguage()
  const tool = TOOLS.find(t => t.id === id)
  const guide = guides[id]
  const bilingual = ['node-rads', 'fleischner', 'kaiser-score', 'khk-vortestwahrscheinlichkeit'].includes(id)
  const intro = lang === 'fa' && bilingual
  const heading = { de: 'Anwendung', en: 'How to use', fa: 'راهنمای استفاده از' }[lang]
  const section = <section className={styles.guide}>
    <h2>{heading} · {tool.name[lang]}</h2>
    <p>{guide[lang]}</p>
    <small dir="auto">{guide.source}</small>
    {intro && <p>فرم زیر به آلمانی است. <a href={tool.href + '?lang=en'}>باز کردن فرم انگلیسی</a></p>}
    <a href={lang === 'de' ? '/rechner' : '/rechner?lang=' + lang}>
      {{ de: 'Alle Rechner', en: 'All calculators', fa: 'همهٔ ماشین‌حساب‌ها' }[lang]}
    </a>
  </section>
  return <>{intro && section}{children}{!intro && section}</>
}
