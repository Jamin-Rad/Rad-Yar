'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/providers/LanguageProvider'
import { logos, searchClassifications, searchCopy } from '@/lib/classificationAtlas'
import s from './ClassificationAtlas.module.css'

const labels = {
  de: { ref: 'Referenz', title: 'Klassifikationen & Scores', groups: 'Fachbereiche', all: 'Alle', saved: 'Favoriten', heading: 'Alle Klassifikationen', sort: 'Sortierung', byGroup: 'Fachbereich', reset: 'Alle anzeigen', save: 'Als Favorit speichern', none: 'Mit dem Lesezeichen speicherst du deine Favoriten auf diesem Gerät.' },
  en: { ref: 'Reference', title: 'Classifications & scores', groups: 'Specialties', all: 'All', saved: 'Favourites', heading: 'All classifications', sort: 'Sort', byGroup: 'Specialty', reset: 'Show all', save: 'Save to favourites', none: 'Use the bookmark to save favourites on this device.' },
  fa: { ref: 'مرجع', title: 'طبقه‌بندی‌ها و امتیازها', groups: 'بخش‌ها', all: 'همه', saved: 'نشان‌شده‌ها', heading: 'همهٔ طبقه‌بندی‌ها', sort: 'مرتب‌سازی', byGroup: 'بخش', reset: 'نمایش همه', save: 'نشان کردن', none: 'با آیکون نشانک، موارد دلخواه را در این دستگاه ذخیره کنید.' },
}

function Icon({ type, filled = false }) {
  const paths = {
    all: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    saved: 'M5 4Q5 2.5 6.5 2.5h11Q19 2.5 19 4v17l-7-4.8L5 21Z',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
    arrow: 'M3 12h17m-7-7 7 7-7 7',
    close: 'M5 5l14 14M19 5 5 19',
  }
  return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[type]}/></svg>
}

const itemArt = {
  'anderson-dalonzo': '/images/rechner/spine.webp',
  'nierenverletzung': '/images/rechner/urogenital.webp',
  bosniak: '/images/rechner/urogenital.webp',
  'stanford-debakey': '/fach/gefaesse-ir.png',
  'pi-rads': '/images/rechner/pirads-icon.webp',
  'harnstau-grad': '/images/rechner/urogenital.webp',
  pfirrmann: logos.wirbelsaeule,
  genant: logos.wirbelsaeule,
}

const storageKey = 'radyar-classification-favourites'
export default function ClassificationAtlas({ groups, initialGroup }) {
  const { lang } = useLanguage()
  const ui = labels[lang]
  const search = searchCopy[lang]
  const input = useRef(null)
  const [query, setQuery] = useState('')
  const validGroup = initialGroup === 'saved' || groups.some(group => group.id === initialGroup)
  const [filter, setFilter] = useState(validGroup ? initialGroup : 'all')
  const [sort, setSort] = useState('az')
  const [saved, setSaved] = useState([])
  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem(storageKey))
      if (Array.isArray(ids)) setSaved(ids)
    } catch { /* Storage may be disabled. */ }
    const keydown = event => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey ||
          event.target.closest('input,textarea,select,[contenteditable], [role="dialog"]')) return
      event.preventDefault()
      input.current?.focus()
    }
    document.addEventListener('keydown', keydown)
    return () => document.removeEventListener('keydown', keydown)
  }, [])

  function selectGroup(id) {
    setFilter(id)
    const url = new URL(window.location.href)
    if (id === 'all') url.searchParams.delete('group')
    else url.searchParams.set('group', id)
    window.history.replaceState(null, '', url)
  }

  function toggle(id) {
    const next = saved.includes(id) ? saved.filter(key => key !== id) : [...saved, id]
    setSaved(next)
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* Keep in memory. */ }
  }

  const items = groups.flatMap(group => group.items.map(item => ({ ...item, group })))
  const options = [
    { id: 'all', label: ui.all, count: items.length },
    { id: 'saved', label: ui.saved, count: items.filter(item => saved.includes(item.id)).length },
    ...groups.map(group => ({ id: group.id, label: group.name[lang], count: group.items.length })),
  ]
  const filtered = items.filter(item =>
    filter === 'all' || (filter === 'saved' ? saved.includes(item.id) : filter === item.group.id)
  )
  const visible = searchClassifications(filtered, query, lang)
  const compare = new Intl.Collator(lang, { sensitivity: 'base', numeric: true })
  visible.sort((a, b) => {
    const nameOrder = compare.compare(a.name[lang], b.name[lang])
    if (sort === 'group') return compare.compare(a.group.name[lang], b.group.name[lang]) || nameOrder
    return sort === 'za' ? -nameOrder : nameOrder
  })
  const heading = filter === 'all' ? ui.heading : options.find(option => option.id === filter).label
  return <main className={s.page}>
    <header className={s.hero}>
      <div className={s.wrap}>
        <div className={s.kicker}><Link href={'/?lang=' + lang}>RadYar</Link> / {ui.ref}</div>
        <h1>{ui.title}</h1>
        <div className={s.search}>
          <Icon type="search"/>
          <input ref={input} type="search" aria-label={search.placeholder} placeholder={search.placeholder}
            value={query} onChange={event => setQuery(event.target.value)} maxLength={100}/>
          {query ? <button aria-label={search.clear} onClick={() => { setQuery(''); input.current.focus() }}><Icon type="close"/></button> : <kbd>/</kbd>}
        </div>
      </div>
    </header>
    <div className={s.layout}>
      <aside className={s.sidebar}>
        <h2>{ui.groups}</h2>
        <div className={s.filters} role="group" aria-label={ui.groups}>
          {options.map(({ id, label, count }) =>
            <button key={id} aria-pressed={filter === id} onClick={() => selectGroup(id)}>
              {logos[id] ? <Image alt="" src={logos[id]} width={36} height={36}/> : <Icon type={id} filled={filter === id}/>}
              {label}<small>{count}</small>
            </button>)}
        </div>
      </aside>
      <section className={s.results}>
        <div className={s.toolbar}>
          <h2 aria-live="polite">{query.trim() ? search.results : heading} <small>{visible.length}</small></h2>
          <select aria-label={ui.sort} value={sort} onChange={event => setSort(event.target.value)}>
            <option value="az">{lang === 'fa' ? 'الف تا ی' : 'A – Z'}</option>
            <option value="za">{lang === 'fa' ? 'ی تا الف' : 'Z – A'}</option>
            <option value="group">{ui.byGroup}</option>
          </select>
        </div>
        {!visible.length && <div className={s.empty}>
          <p>{filter === 'saved' && !saved.length ? ui.none : search.empty}</p>
          <button onClick={() => { setQuery(''); selectGroup('all') }}>{ui.reset}</button>
        </div>}
        <div className={s.grid}>
          {visible.map(({ id, name, path, group, subject }) =>
            <article key={id} className={s.card}>
              <Link prefetch={false} href={path + (lang === 'de' ? '' : '?lang=' + lang)}>
                <Image className={s.art} alt="" src={itemArt[id] || logos[group.id]} width={96} height={112}/>
                <div>
                  <span>{group.name[lang]}</span>
                  <h3 dir="auto">{name[lang]}</h3>
                  <p>{subject[lang]}</p>
                </div>
                <i><Icon type="arrow"/></i>
              </Link>
              <button aria-label={ui.save + ' · ' + name[lang]} aria-pressed={saved.includes(id)} onClick={() => toggle(id)}>
                <Icon type="saved" filled={saved.includes(id)}/>
              </button>
            </article>)}
        </div>
      </section>
    </div>
  </main>
}
