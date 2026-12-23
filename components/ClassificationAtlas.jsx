'use client'

import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/providers/LanguageProvider'
import { classificationIcon, searchClassifications, searchCopy } from '@/lib/classificationAtlas'
import { anatomyOrgans, classificationMatchesOrgan } from '@/lib/referenceAnatomy'
import ClassificationMap from './ClassificationMap'
import s from './ClassificationAtlas.module.css'

const labels = {
  de: { ref: 'Referenz', title: 'Klassifikationen & Scores', groups: 'Fachbereiche', all: 'Alle', saved: 'Favoriten', heading: 'Alle Klassifikationen', sort: 'Sortierung', byGroup: 'Fachbereich', reset: 'Alle anzeigen', save: 'Als Favorit speichern', none: 'Mit dem Lesezeichen speicherst du deine Favoriten in deinem Konto.', prompt: 'Registriere dich oder melde dich an, um Favoriten in deinem Konto zu speichern.', join: 'Registrieren', login: 'Anmelden', close: 'Schließen', error: 'Favoriten konnten nicht synchronisiert werden.', retry: 'Erneut versuchen', loading: 'Favoriten werden geladen …' },
  en: { ref: 'Reference', title: 'Classifications & scores', groups: 'Specialties', all: 'All', saved: 'Favourites', heading: 'All classifications', sort: 'Sort', byGroup: 'Specialty', reset: 'Show all', save: 'Save to favourites', none: 'Use the bookmark to save favourites to your account.', prompt: 'Sign up or sign in to save favourites to your account.', join: 'Sign up', login: 'Sign in', close: 'Close', error: 'Could not sync favourites.', retry: 'Try again', loading: 'Loading favourites …' },
  fa: { ref: 'مرجع', title: 'طبقه‌بندی‌ها و امتیازها', groups: 'بخش‌ها', all: 'همه', saved: 'نشان‌شده‌ها', heading: 'همهٔ طبقه‌بندی‌ها', sort: 'مرتب‌سازی', byGroup: 'بخش', reset: 'نمایش همه', save: 'نشان کردن', none: 'با آیکون نشانک، موارد دلخواه را در حساب خود ذخیره کنید.', prompt: 'برای ذخیرهٔ نشانک‌ها در حساب کاربری، ثبت‌نام کنید یا وارد شوید.', join: 'ثبت‌نام', login: 'ورود', close: 'بستن', error: 'همگام‌سازی نشانک‌ها انجام نشد.', retry: 'تلاش دوباره', loading: 'در حال دریافت نشانک‌ها…' },
}

function Icon({ type, filled = false }) {
  const paths = {
    all: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    saved: 'M5 4Q5 2.5 6.5 2.5h11Q19 2.5 19 4v17l-7-4.8L5 21Z',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
    close: 'M5 5l14 14M19 5 5 19',
  }
  return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[type]}/></svg>
}

const breastLabels = {
  'bi-rads': ['BI-RADS', 'Befundkategorien'],
  'mamma-mrt-dichte': ['Mamma-MRT', 'Drüsengewebe und BPE'],
}

function BreastIcon({ id }) {
  return <svg className={s.art} viewBox="0 0 64 64" aria-hidden="true">
    {id === 'bi-rads' ? <g stroke="#ffb5ce" strokeWidth="1.2">
      <rect x="13" y="35" width="9" height="15" rx="2" fill="#b75879"/>
      <rect x="27" y="25" width="9" height="25" rx="2" fill="#da7794"/>
      <rect x="41" y="14" width="9" height="36" rx="2" fill="#f697af"/>
    </g> : <g stroke="#d9c9ee" strokeWidth="1.5">
      <circle cx="34" cy="29" r="20" fill="#88799e"/>
      <circle cx="34" cy="29" r="12" fill="#111832"/>
      <path d="M12 42H42L34 51H6Z" fill="#9788ad"/>
      <path d="M8 41L20 34H45L34 41Z" fill="#e1d3f0"/>
    </g>}
  </svg>
}

const guide = {
  de: ['Organ oder Struktur auswählen', 'Wähle ein Organ auf der Körperkarte oder suche oben nach einer Klassifikation.', 'Für diese Struktur sind noch keine Klassifikationen hinterlegt.'],
  en: ['Choose an organ or structure', 'Choose an organ on the body map or search for a classification above.', 'No classifications have been added for this structure yet.'],
  fa: ['اندام یا ساختار را انتخاب کنید', 'از نقشهٔ بدن یک اندام انتخاب کنید یا در بالا طبقه‌بندی موردنظر را جست‌وجو کنید.', 'برای این ساختار هنوز طبقه‌بندی‌ای اضافه نشده است.'],
}

const endpoint = '/api/account/classification-favourites'

async function requestFavourites(userId, change) {
  const response = await fetch(endpoint, change ? {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, ...change }),
  } : { cache: 'no-store' })
  if (!response.ok) throw new Error('Favourites request failed')
  const data = await response.json()
  if (data.userId !== userId) throw new Error('Account changed')
  return data.ids
}

export default function ClassificationAtlas({ groups, initialGroup }) {
  const { lang } = useLanguage()
  const ui = labels[lang]
  const search = searchCopy[lang]
  const input = useRef(null)
  const [query, setQuery] = useState('')
  const validGroup = anatomyOrgans.some(organ => organ.id === initialGroup && organ.id !== 'ct-density') || ['all', 'saved'].includes(initialGroup) || groups.some(group => group.id === initialGroup)
  const [filter, setFilter] = useState(validGroup ? initialGroup : 'breast')
  const resultsRef = useRef(null)
  const [sort, setSort] = useState('az')
  const { userId } = useAuth()
  const dialog = useRef(null)
  const [account, setAccount] = useState(null)
  const [reload, setReload] = useState(0)
  const current = userId && account?.userId === userId ? account : null
  const saved = current?.ids || []
  const busy = Boolean(userId && (!current || current.pending))
  useEffect(() => {
    setAccount(null)
    if (!userId) {
      if (initialGroup === 'saved' && userId === null) dialog.current.showModal()
      return
    }
    dialog.current.close()
    let active = true
    requestFavourites(userId).then(ids => {
      if (active) setAccount({ userId, ids })
    }).catch(() => {
      if (active) setAccount({ userId, error: true })
    })
    return () => { active = false }
  }, [userId, reload, initialGroup])

  useEffect(() => {
    const keydown = event => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey ||
          event.target.closest('input,textarea,select,dialog,[contenteditable], [role="dialog"]')) return
      event.preventDefault()
      input.current?.focus()
    }
    document.addEventListener('keydown', keydown)
    return () => document.removeEventListener('keydown', keydown)
  }, [])

  function selectGroup(id) {
    if (id === 'saved' && !userId) return dialog.current.showModal()
    setFilter(id)
    setQuery('')
    const url = new URL(window.location.href)
    if (!id) url.searchParams.delete('group')
    else url.searchParams.set('group', id)
    window.history.replaceState(null, '', url)
  }

  async function toggle(id) {
    if (!userId) return dialog.current.showModal()
    if (!current?.ids || busy) return
    const pending = { userId, ids: saved, pending: true }
    setAccount(pending)
    try {
      const ids = await requestFavourites(userId, { id, saved: !saved.includes(id) })
      setAccount(prev => prev === pending ? { userId, ids } : prev)
    } catch {
      setAccount(prev => prev === pending ? { userId, ids: saved, error: true } : prev)
    }
  }

  const items = groups.flatMap(group => group.items.map(item => ({ ...item, group })))
  const organ = anatomyOrgans.find(o => o.id === filter)
  const breast = !query.trim() && organ?.id === 'breast'
  const schema = query.trim() || !organ || organ.id === 'oncology' ? null :
    breast ? '/images/classifications/breast-schema.webp' : '/images/classifications/organs/' + organ.id + '.webp'
  const filtered = items.filter(item => {
    if (query.trim() || filter === 'all') return true
    if (filter === 'saved') return saved.includes(item.id)
    if (organ) return classificationMatchesOrgan(item, organ.id)
    return Boolean(filter && filter === item.group.id)
  })
  const visible = searchClassifications(filtered, query, lang)
  const compare = new Intl.Collator(lang, { sensitivity: 'base', numeric: true })
  visible.sort((a, b) => {
    const nameOrder = compare.compare(a.name[lang], b.name[lang])
    if (breast) return nameOrder
    if (sort === 'group') return compare.compare(a.group.name[lang], b.group.name[lang]) || nameOrder
    return sort === 'za' ? -nameOrder : nameOrder
  })
  const heading = organ?.name[lang] || (filter === 'saved' ? ui.saved : groups.find(g => g.id === filter)?.name[lang]) || (filter === 'all' ? ui.heading : guide[lang][0])
  const returnTo = '/klassifikationen?lang=' + lang + (filter ? '&group=' + filter : '')
  function chooseOrgan(id, { scroll = true } = {}) {
    selectGroup(id)
    if (scroll && (window.matchMedia('(max-width: 850px)').matches || resultsRef.current?.getBoundingClientRect().top < 64)) {
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: 'start' }))
    }
  }
  return <main className={s.page} dir={lang === 'fa' ? 'rtl' : 'ltr'}>
    <dialog ref={dialog} className={s.dialog} aria-labelledby="favourites-title" aria-describedby="favourites-message"
      onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
      <div>
        <button aria-label={ui.close} onClick={() => dialog.current.close()}><Icon type="close"/></button>
        <Icon type="saved" filled/>
        <h2 id="favourites-title">{ui.saved}</h2>
        <p id="favourites-message">{ui.prompt}</p>
        <Link href="/sign-up">{ui.join}</Link>
        <Link href={'/sign-in?redirect_url=' + encodeURIComponent(returnTo)}>{ui.login}</Link>
      </div>
    </dialog>
    <div className={s.layout}>
      <ClassificationMap lang={lang} value={query.trim() ? null : organ?.id} onSelect={chooseOrgan}
        oncologyItems={items.filter(item => classificationMatchesOrgan(item, 'oncology'))}>
        <form className={s.search} role="search" onSubmit={event => {
          event.preventDefault()
          input.current.blur()
          resultsRef.current?.scrollIntoView({ block: 'start' })
        }}>
          <button type="submit" aria-label={search.results}><Icon type="search"/></button>
          <input ref={input} type="search" aria-label={search.placeholder} placeholder={search.placeholder}
            value={query} onChange={event => setQuery(event.target.value)} maxLength={100}/>
          {query && <button type="button" aria-label={search.clear} onClick={() => { setQuery(''); input.current.focus() }}><Icon type="close"/></button>}
        </form>
      </ClassificationMap>
      <section ref={resultsRef} className={s.results}>
        <h1>{ui.title}</h1>
        <div className={s.controls} data-first={visible.length > 4 || undefined}>
          <button onClick={() => chooseOrgan('all')} aria-pressed={filter === 'all'}><Icon type="all"/>{ui.heading}</button>
          <button className={s.favourites} onClick={() => chooseOrgan('saved')} aria-pressed={filter === 'saved'}>
            <Icon type="saved" filled={filter === 'saved'}/>{ui.saved}
          </button>
        </div>
        <div className={s.toolbar}>
          <h2 aria-live="polite">{query.trim() ? search.results : heading}</h2>
          {visible.length > 1 && !breast && <select aria-label={ui.sort} value={sort} onChange={event => setSort(event.target.value)}>
            <option value="az">{lang === 'fa' ? 'الف تا ی' : 'A – Z'}</option>
            <option value="za">{lang === 'fa' ? 'ی تا الف' : 'Z – A'}</option>
            <option value="group">{ui.byGroup}</option>
          </select>}
        </div>
        {schema && <figure className={s.schema}>
          <Image key={schema} src={schema} unoptimized width={breast ? 1100 : 512} height={breast ? 668 : 512} alt={heading}/>
          <figcaption>{{ de:'Schema', en:'Schematic', fa:'تصویر شماتیک' }[lang]}</figcaption>
        </figure>}
        {current?.error && <div role="alert" className={s.empty}>
          <p>{ui.error}</p>
          <button onClick={() => setReload(value => value + 1)}>{ui.retry}</button>
        </div>}
        {!visible.length && !current?.error && <div className={s.empty}>
          <p>{!query.trim() && filter === 'saved' && !saved.length ? (!userId ? ui.prompt : busy ? ui.loading : ui.none) : query.trim() ? search.empty : organ ? guide[lang][2] : guide[lang][1]}</p>
          {(filter || query.trim()) && <button onClick={() => selectGroup('all')}>{ui.reset}</button>}
        </div>}
        <div>
          {visible.map(({ id, name, path, group, subject }) =>
            <article key={id} className={s.card}>
              <Link prefetch={false} href={path + (lang === 'de' ? '' : '?lang=' + lang)}>
                {breast && breastLabels[id] ? <BreastIcon id={id}/> :
                  <Image className={s.art} data-no-zoom="" alt="" src={classificationIcon(id)} width={96} height={96} unoptimized/>}
                <div>
                  {(filter === 'all' || query.trim()) && <span>{group.name[lang]}</span>}
                  <h3 dir="auto">{breast && lang === 'de' && breastLabels[id]?.[0] || name[lang]}</h3>
                  <p>{breast && lang === 'de' && breastLabels[id]?.[1] || subject[lang]}</p>
                </div>
                <b aria-hidden="true">›</b>
              </Link>
              <button disabled={busy || Boolean(current?.error && !current.ids)} aria-label={ui.save + ' · ' + name[lang]} aria-pressed={saved.includes(id)} onClick={() => toggle(id)}>
                <Icon type="saved" filled={saved.includes(id)}/>
              </button>
            </article>)}
        </div>
      </section>
    </div>
  </main>
}
