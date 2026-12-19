'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useLanguage } from '@/providers/LanguageProvider'
import styles from './ReferenceIndex.module.css'

const normalize = text => text.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '')

export default function ReferenceIndex({ groups, copy, searchable = false }) {
  const { lang } = useLanguage()
  const [query, setQuery] = useState('')
  const term = normalize(query)
  const [title, intro] = copy[lang]
  const Heading = searchable ? 'h1' : 'h2'
  const GroupHeading = searchable ? 'h2' : 'h3'
  const shown = groups.map(group => ({
    ...group,
    items: group.items.filter(item => !term || normalize([
      ...Object.values(item.name), ...Object.values(group.name), item.path, item.description[lang]
    ].join(' ')).includes(term)),
  })).filter(group => group.items.length)
  const label = { de: 'Klassifikation suchen', en: 'Search classifications', fa: 'جست‌وجوی طبقه‌بندی' }[lang]
  return <section className={styles.index}>
    <Heading>{title}</Heading>
    <p>{intro}</p>
    {searchable && <input type="search" aria-label={label} placeholder={label} value={query} onChange={e => setQuery(e.target.value)}/>}
    {!shown.length && <p role="status">{{ de: 'Keine Treffer', en: 'No matches', fa: 'نتیجه‌ای یافت نشد' }[lang]}</p>}
    {shown.map(group => <section key={group.id}>
      <GroupHeading>{group.name[lang]}</GroupHeading>
      <div className={styles.grid}>{group.items.map(item =>
        <Link key={item.path} prefetch={false} href={item.path + (lang === 'de' ? '' : '?lang=' + lang)}>
          <strong>{item.name[lang]}</strong>
          <span>{item.description[lang]}</span>
        </Link>)}</div>
    </section>)}
  </section>
}
