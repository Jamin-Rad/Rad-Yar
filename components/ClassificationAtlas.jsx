'use client'

import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/providers/LanguageProvider'
import { classificationIcon, logos, searchClassifications, searchCopy } from '@/lib/classificationAtlas'
import { HOME_ANATOMY_SRC } from './rechner/homeArrival'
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
    arrow: 'M3 12h17m-7-7 7 7-7 7',
    close: 'M5 5l14 14M19 5 5 19',
  }
  return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[type]}/></svg>
}

const liver = { id: 'liver', name: { de: 'Leber', en: 'Liver', fa: 'کبد' } }
const liverIds = ['li-rads', 'couinaud', 'aast-ois']

// Coordinates are percentages of the uncropped homepage artwork.
const points = {
  neuro: [49, 10], schilddruese: [49, 17], thorax: [41, 22],
  mamma: [57, 26], wirbelsaeule: [49, 30], liver: [44, 35],
  abdomen: [51, 41], urogenital: [49, 48], msk: [65, 50],
}

function AnatomyMap({ regions, filter, selectGroup, lang }) {
  const active = regions.find(region => region.id === filter && points[filter])
  const position = id => ({ left: points[id][0] + '%', top: points[id][1] + '%' })
  return <div className={s.stage}>
    <div className={s.body}>
      <Image src={HOME_ANATOMY_SRC} alt="" width={842} height={1672} priority unoptimized/>
      {active && <div className={s.lens} style={position(filter)} data-region={filter}>
        <div className={s.glass} style={filter === 'neuro' ? { backgroundImage: `url(${logos.neuro})` } : {
          backgroundImage: 'url(' + HOME_ANATOMY_SRC + ')',
          backgroundPosition: 'calc(50% + ' + (50 - points[filter][0]) * 1.65 + 'cqw) calc(50% + ' + (50 - points[filter][1]) * 1.65 * 1672 / 842 + 'cqw)',
        }}/>
        <strong>{active.name[lang]}</strong>
      </div>}
      {regions.filter(region => points[region.id]).map(({ id, name }) =>
        <button key={id} type="button" className={s.point} style={id === "neuro" ? { left: "49%", top: "6%" } : position(id)}
          title={name[lang]} aria-label={name[lang]} aria-pressed={id === filter}
          onClick={() => selectGroup(id)}>
          <span aria-hidden="true"/>
        </button>)}
    </div>
    <div aria-hidden="true" className={s.scale}/>
  </div>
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
  const regions = [...groups, liver]
  const validGroup = ['all', 'saved'].includes(initialGroup) || regions.some(group => group.id === initialGroup)
  const [filter, setFilter] = useState(validGroup ? initialGroup : 'liver')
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
    window.scrollTo(0, 0)
    const url = new URL(window.location.href)
    if (id === 'liver') url.searchParams.delete('group')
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
  const options = [
    { id: 'all', label: ui.all, count: items.length },
    { id: 'saved', label: ui.saved, count: items.filter(item => saved.includes(item.id)).length },
    ...regions.map(group => ({ id: group.id, label: group.name[lang], count: group.items?.length ?? liverIds.length })),
  ]
  const filtered = items.filter(item =>
    query.trim() || filter === 'all' ||
    (filter === 'saved' ? saved.includes(item.id) :
      filter === 'liver' ? liverIds.includes(item.id) : filter === item.group.id)
  )
  const visible = searchClassifications(filtered, query, lang)
  const compare = new Intl.Collator(lang, { sensitivity: 'base', numeric: true })
  const showLiver = filter === 'liver' && !query.trim()
  visible.sort((a, b) => {
    if (showLiver) return liverIds.indexOf(a.id) - liverIds.indexOf(b.id)
    const nameOrder = compare.compare(a.name[lang], b.name[lang])
    if (sort === 'group') return compare.compare(a.group.name[lang], b.group.name[lang]) || nameOrder
    return sort === 'za' ? -nameOrder : nameOrder
  })
  const heading = filter === 'all' ? ui.heading : options.find(option => option.id === filter).label
  const returnTo = '/klassifikationen?lang=' + lang + '&group=' + filter
  return <main className={s.page}>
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
    <div className={s.layout} data-searching={Boolean(query.trim())}>
      <header className={s.hero}>
        <h1>{ui.title}</h1>
        <div className={s.search}>
          <Icon type="search"/>
          <input ref={input} type="search" aria-label={search.placeholder} placeholder={search.placeholder}
            value={query} onChange={event => setQuery(event.target.value)} maxLength={100}/>
          {query && <button aria-label={search.clear} onClick={() => { setQuery(''); input.current.focus() }}><Icon type="close"/></button>}
        </div>
        <div className={s.controls}>
          <label>
            {ui.groups} ▾
            <select aria-label={ui.groups} value={filter} onChange={event => selectGroup(event.target.value)}>
              {options.map(({ id, label, count }) => <option key={id} value={id}>{label} ({count})</option>)}
            </select>
          </label>
          {showLiver && <><span>/</span><button onClick={() => selectGroup('abdomen')}>{groups.find(g => g.id === 'abdomen').name[lang]}</button></>}
          <button className={s.favourites} onClick={() => selectGroup('saved')} aria-pressed={filter === 'saved'}>
            <Icon type="saved" filled={filter === 'saved'}/>{ui.saved}
          </button>
        </div>
      </header>
      <AnatomyMap regions={regions} filter={query.trim() ? null : filter} selectGroup={selectGroup} lang={lang}/>
      <section className={s.results}>
        <div className={s.toolbar}>
          <h2 className={showLiver ? s.feature : undefined} aria-live="polite">{query.trim() ? search.results : heading}</h2>
          {!showLiver && <select aria-label={ui.sort} value={sort} onChange={event => setSort(event.target.value)}>
            <option value="az">{lang === 'fa' ? 'الف تا ی' : 'A – Z'}</option>
            <option value="za">{lang === 'fa' ? 'ی تا الف' : 'Z – A'}</option>
            <option value="group">{ui.byGroup}</option>
          </select>}
        </div>
        {current?.error && <div role="alert" className={s.empty}>
          <p>{ui.error}</p>
          <button onClick={() => setReload(value => value + 1)}>{ui.retry}</button>
        </div>}
        {!visible.length && !current?.error && <div className={s.empty}>
          <p>{!query.trim() && filter === 'saved' && !saved.length ? (!userId ? ui.prompt : busy ? ui.loading : ui.none) : search.empty}</p>
          <button onClick={() => { setQuery(''); selectGroup('all') }}>{ui.reset}</button>
        </div>}
        <div>
          {visible.map(({ id, name, path, group, subject }) =>
            <article key={id} className={s.card}>
              <Link prefetch={false} href={path + (lang === 'de' ? '' : '?lang=' + lang)}>
                <Image className={s.art} alt="" src={classificationIcon(id)} width={96} height={96} unoptimized/>
                <div>
                  {(filter === 'all' || query.trim()) && <span>{group.name[lang]}</span>}
                  <h3 dir="auto">{name[lang]}</h3>
                  <p>{subject[lang]}</p>
                </div>

              </Link>
              <button disabled={busy || Boolean(current?.error && !current.ids)} aria-label={ui.save + ' · ' + name[lang]} aria-pressed={saved.includes(id)} onClick={() => toggle(id)}>
                <Icon type="saved" filled={saved.includes(id)}/>
              </button>
            </article>)}
        </div>
        {showLiver ? <details className={s.more} onToggle={event => { if (event.currentTarget.open) selectGroup('all') }}>
          <summary>{ui.heading} <Icon type="arrow"/></summary>
          {groups.map(group => <section key={group.id}>
            <h3>{group.name[lang]}</h3>
            {group.items.map(item => <Link key={item.id} prefetch={false}
              href={item.path + (lang === 'de' ? '' : '?lang=' + lang)}>{item.name[lang]}</Link>)}
          </section>)}
        </details> : <button className={s.more} onClick={() => selectGroup(query.trim() || filter !== 'all' ? 'all' : 'liver')}>
          {query.trim() || filter !== 'all' ? ui.heading : liver.name[lang]} <Icon type="arrow"/>
        </button>}
      </section>
    </div>
  </main>
}
