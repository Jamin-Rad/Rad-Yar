'use client'

import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/providers/LanguageProvider'
import { anatomyOrgans, measurementOrgan } from '@/lib/referenceAnatomy'
import ReferenceAnatomyPicker from './ReferenceAnatomyPicker'
import s from './MeasurementDesk.module.css'

const guide = {
  de: ['Organ oder Struktur auswählen', 'Wähle ein Organ auf der Körperkarte oder suche oben nach einem Messwert.', 'Für diese Struktur sind noch keine Messwerte hinterlegt.', 'Alle Messwerte'],
  en: ['Choose an organ or structure', 'Choose an organ on the body map or search for a measurement above.', 'No measurements have been added for this structure yet.', 'All measurements'],
  fa: ['اندام یا ساختار را انتخاب کنید', 'از نقشهٔ بدن یک اندام انتخاب کنید یا در بالا مقدار موردنظر را جست‌وجو کنید.', 'برای این ساختار هنوز مقداری اضافه نشده است.', 'همهٔ اندازه‌ها'],
}

const assets = '/referenzen/messwerte/'
const endpoint = '/api/account/measurement-favourites'
const shortcuts = [
  ['aa3a25b8b8f6c7','liver','Leberlänge','Liver length','طول کبد'],
  ['178ad9f383dca7','left','Linker Leberlappen','Left liver lobe','لوب چپ کبد'],
  ['aa263630abbbf0','spleen','Milzlänge','Spleen length','طول طحال'],
  ['1578b15c7d1a4a','portal','Pfortader','Portal vein','ورید پورت'],
  ['19d47c94422e06','duct','Ductus choledochus','Bile duct','مجرای صفراوی مشترک'],
  ['2b5674e48ce729','pancreas','Pankreasgang','Pancreatic duct','مجرای پانکراس'],
]
const labels = {
  de: ['Größen & Messwerte','Messwert oder Struktur suchen …','Alle Bereiche','Favoriten','Orientierungswert','So messen','Koronare Ebene wählen','Medioklavikularlinie aufsuchen','Vom Leberdom bis zum Unterrand messen','KI-Illustration · CT koronar','Messlinie','Im klinischen Kontext beurteilen.','Hinweise','Keine Einträge','Anmelden oder registrieren, um Favoriten zu speichern.','Anmelden','Registrieren','Schließen','Vollbild','Zoom','Favoriten konnten nicht geladen oder gespeichert werden.','Zurück','Weiter','Quelle'],
  en: ['Sizes & measurements','Search measurements or structures …','All regions','Favourites','Reference value','How to measure','Select the coronal plane','Locate the midclavicular line','Measure from the liver dome to the inferior edge','AI illustration · Coronal CT','Measurement line','Interpret in clinical context.','Notes','No entries','Sign in or register to save favourites.','Sign in','Register','Close','Full screen','Zoom','Could not load or save favourites.','Previous','Next','Source'],
  fa: ['اندازه‌ها و مقادیر','جست‌وجوی اندازه یا ساختار …','همهٔ نواحی','نشان‌شده‌ها','مقدار مرجع','روش اندازه‌گیری','نمای کرونال را انتخاب کنید','خط میدکلاویکولار را پیدا کنید','از گنبد کبد تا لبهٔ تحتانی اندازه بگیرید','تصویر هوش مصنوعی · سی‌تی کرونال','خط اندازه‌گیری','در زمینهٔ بالینی تفسیر شود.','نکات','موردی پیدا نشد','برای ذخیرهٔ نشانک‌ها وارد شوید یا ثبت‌نام کنید.','ورود','ثبت‌نام','بستن','تمام‌صفحه','بزرگ‌نمایی','دریافت یا ذخیرهٔ نشانک‌ها انجام نشد.','قبلی','بعدی','منبع'],
}
function Icon({ name, filled }) {
  const paths = {
    star:'M6 3H18V21L12 17 6 21Z', search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM16 16l6 6',
    full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
    zoom:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM16 16l6 6M6 10h8M10 6v8',
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  }
  return <svg width="21" height="21" viewBox="0 0 24 24" fill={filled?'currentColor':'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={paths[name]}/></svg>
}

function Viewer({ item, demo, t, tr }) {
  const [line, setLine] = useState(true)
  const [zoom, setZoom] = useState(false)
  const [full, setFull] = useState(false)
  const dialog = useRef(null)
  const image = item.group.image
  const label = demo ? t[9] : tr(image.alt)
  const content = <>
    <div className={s.canvas} data-zoom={zoom}>
      {demo ? <svg viewBox="0 0 1536 1024" role="img" aria-label={label}>
        <image href={assets+'liver-demo.webp'} width="1536" height="1024"/>
        {line && <g stroke="#00f6ed" strokeWidth="6" fill="#041515">
          <path d="M445 159V697"/><circle cx="445" cy="159" r="10"/><circle cx="445" cy="697" r="10"/>
        </g>}
      </svg> : <Image src={image.src} alt={label} width={image.width || 1448} height={image.height || 1086} unoptimized/>}
    </div>
    <div className={s.tools}>
      <button aria-label={t[19]} aria-pressed={zoom} onClick={()=>setZoom(!zoom)}><Icon name="zoom"/></button>
      <button aria-label={full?t[17]:t[18]} onClick={()=>{ if(full) dialog.current.close(); else { setFull(true); dialog.current.showModal() } }}>{full?'✕':<Icon name="full"/>}</button>
    </div>
    <div className={s.caption}><span>{label}</span>{demo && <button aria-pressed={line} onClick={()=>setLine(!line)}>{t[10]}<i/></button>}</div>
  </>
  return <div className={s.viewer} data-no-zoom>
    {!full && content}
    <dialog ref={dialog} onClose={()=>setFull(false)}>{full && content}</dialog>
  </div>
}

async function favourites(owner, change) {
  const res = await fetch(endpoint, change ? {method:'PATCH', headers:{'Content-Type':'application/json'},body:JSON.stringify({userId:owner,...change})} : {cache:'no-store'})
  if (!res.ok) throw new Error('Sync failed')
  const result = await res.json()
  if (result.userId !== owner) throw new Error('Session changed')
  return result
}

export default function MeasurementDesk({ items, initial }) {
  const { lang } = useLanguage()
  const t = labels[lang]
  const tr = value => typeof value === 'string' ? value : value?.[lang] ?? value?.en ?? value?.de ?? ''
  const short = row => row[{de:2,en:3,fa:4}[lang]]
  const { userId } = useAuth()
  const [account,setAccount] = useState(null)
  const [reload,retry] = useState(0)
  const firstItem = items.find(x => x.id === initial)
  const [selected, setSelected] = useState(firstItem?.id)
  const [organId, setOrgan] = useState(firstItem ? measurementOrgan(firstItem) : '')
  const resultsRef = useRef(null)
  const detailRef = useRef(null)
  const [mode,setMode] = useState('')
  const [query,setQuery] = useState('')
  const popup = useRef(null)
  const input = useRef(null)
  const current = account?.userId === userId ? account : null
  const saved = current?.ids || []
  const item = items.find(x => x.id === selected)
  const organ = anatomyOrgans.find(o => o.id === organId)
  const byOrgan = (id) => items.filter(x => measurementOrgan(x) === id)
  const counts = Object.fromEntries(anatomyOrgans.map(o => [o.id, byOrgan(o.id).length]))
  const organItems = organ ? byOrgan(organ.id) : []
  const demo = item?.id === shortcuts[0][0]
  const note = tr(item?.h)
  const value = tr(item?.v)
  useEffect(()=>{
    let active = true
    setAccount(null)
    if(userId) favourites(userId).then(data=>{if(active)setAccount(data)}).catch(()=>{if(active)setAccount({userId,error:true})})
    return ()=>{active=false}
  },[userId,reload])
  useEffect(()=>{
    function key(e) {
      if(e.key==='/' && !e.ctrlKey && !e.altKey && !e.metaKey && !document.querySelector('dialog[open]') && !e.target.closest('input,textarea,select,[contenteditable]')){
        e.preventDefault()
        open('search')
      }
    }
    document.addEventListener('keydown',key)
    return ()=>document.removeEventListener('keydown',key)
  },[])
  function open(type) {
    setQuery('')
    setMode(type==='saved' && !userId ? 'guest' : type)
    popup.current.showModal()
    requestAnimationFrame(()=>input.current?.focus())
  }
  function selectItem(id) {
    setSelected(id)
    const url = new URL(location.href)
    if (id) url.searchParams.set('item',id)
    else url.searchParams.delete('item')
    history.replaceState(null,'',url)
  }
  function choose(id, scroll = true) {
    const next = items.find(x => x.id === id)
    if (!next) return
    setOrgan(measurementOrgan(next))
    selectItem(id)
    if (popup.current.open) popup.current.close()
    if (scroll) requestAnimationFrame(() => detailRef.current?.scrollIntoView({ block: 'start' }))
  }
  function chooseOrgan(id) {
    setOrgan(id)
    selectItem(null)
    if (window.matchMedia('(max-width: 850px)').matches) {
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: 'start' }))
    }
  }
  async function toggle() {
    if(!userId) return open('guest')
    if(!current?.ids || current.pending) return
    const pending = {userId,ids:saved,pending:true}
    setAccount(pending)
    try {
      const data = await favourites(userId,{id:item.id,saved:!saved.includes(item.id)})
      setAccount(prev=>prev===pending?data:prev)
    } catch { setAccount(prev=>prev===pending?{userId,ids:saved,error:true}:prev) }
  }
  const normalize = str=>str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک')
  const hits = items.filter(x=>{
    if(mode==='saved' && !saved.includes(x.id))return false
    const haystack=normalize([x.area,x.group.name,x.s,x.v,anatomyOrgans.find(o => o.id === measurementOrgan(x))?.name ?? ''].flatMap(f=>typeof f==='string'?[f]:Object.values(f)).join(' '))
    return normalize(query).trim().split(/\s+/).every(word=>haystack.includes(word))
  })
  const prompt = mode==='guest'||(mode==='saved'&&!userId)
  return <main className={s.desk} dir={lang==='fa'?'rtl':'ltr'}>
    <header><h1>{t[0]}</h1><button className={s.search} onClick={()=>open('search')}><Icon name="search"/>{t[1]}<kbd>/</kbd></button></header>
    <nav>
      <button onClick={()=>open('all')}><Icon name="grid"/>{guide[lang][3]}</button>
      <button onClick={()=>open('saved')}><Icon name="star"/>{t[3]}</button>
    </nav>
    {current?.error && <button role="alert" onClick={()=>retry(reload+1)}>{t[20]} ↻</button>}
    <div className={s.overview}>
      <ReferenceAnatomyPicker lang={lang} value={organId} counts={counts} onSelect={chooseOrgan}/>
      <section ref={resultsRef} className={s.organResults}>
        <h2 aria-live="polite">{organ?.name[lang] || guide[lang][0]}</h2>
        {!organItems.length && <p>{guide[lang][organ ? 2 : 1]}</p>}
        <div className={s.list}>
          {organItems.map(x => <button key={x.id} aria-pressed={x.id === selected} onClick={() => choose(x.id)}>
            <span><small>{tr(x.group.name)}</small>{tr(x.s)}</span><b dir="auto">{tr(x.v)}</b>
          </button>)}
        </div>
      </section>
    </div>
    {item && <>
    <div ref={detailRef} className={s.workspace}>
      {demo || item.group.image ? <Viewer key={item.id} item={item} demo={demo} t={t} tr={tr}/> :
        <section className={s.table}>
          <h2>{tr(item.group.name)}</h2>
          {organItems.map(x=><button key={x.id} aria-pressed={x.id===item.id} onClick={()=>choose(x.id)}>
            <span><small>{tr(x.group.name)}</small>{tr(x.s)}</span><b dir="auto">{tr(x.v)}</b>
          </button>)}
        </section>}
      <section className={s.info}>
        <button className={s.save} aria-label={t[3]} aria-pressed={saved.includes(item.id)} disabled={!!userId && (!current?.ids || current.pending)} onClick={toggle}><Icon name="star" filled={saved.includes(item.id)}/></button>
        <h2>{demo?short(shortcuts[0]):tr(item.s)}</h2>
        <p>{demo?['Kraniokaudal · MCL','Craniocaudal · MCL','کرانیوکودال · MCL'][['de','en','fa'].indexOf(lang)]:tr(item.group.name)}</p>
        <h3>{t[4]}</h3>
        <strong dir="auto" className={value.length>19?s.long:''}>{value}</strong>
        {demo && <><h4>{t[5]}</h4><ol>{t.slice(6,9).map(step=><li key={step}>{step}</li>)}</ol></>}
        {note && <>{!demo && <h4>{t[12]}</h4>}{Array.isArray(note)?<ul>{note.map(line=><li key={line}>{line}</li>)}</ul>:<p>{note}</p>}</>}
        {item.group.note && <p>{tr(item.group.note)}</p>}
        {item.group.source && <a href={item.group.source.url} target="_blank" rel="noreferrer">{t[23]} · {tr(item.group.source.label)}</a>}
        <footer>{t[11]}</footer>
      </section>
    </div>
    <div className={s.strip} data-no-zoom>
      {organItems.map(x=>{
        const row = shortcuts.find(r=>r[0]===x.id)
        return <button key={x.id} aria-pressed={item.id===x.id} onClick={()=>choose(x.id, false)}>
          {row && <Image src={assets+row[1]+'.webp'} width={100} height={100} alt="" unoptimized/>}
          {row ? short(row) : tr(x.s)}
        </button>
      })}
    </div>
    </>}
    <dialog className={s.picker} ref={popup} onClick={e=>{if(e.target===popup.current)popup.current.close()}}>
      <div>
        <button className={s.close} aria-label={t[17]} onClick={()=>popup.current.close()}>✕</button>
        <h2>{prompt||mode==='saved'?t[3]:guide[lang][3]}</h2>
        {prompt ? <><p>{t[14]}</p><Link href={'/sign-in?redirect_url='+encodeURIComponent('/messwerte?lang='+lang+(item ? '&item='+item.id : ''))}>{t[15]}</Link><Link href="/sign-up">{t[16]}</Link></> :
          <><input ref={input} type="search" aria-label={t[1]} placeholder={t[1]} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&hits.length)choose(hits[0].id)}}/>
          <div className={s.list}>
          {hits.map(x=><button key={x.id} onClick={()=>choose(x.id)}>
              <span><small>{tr(x.area)} / {tr(x.group.name)}</small>{tr(x.s)}</span><b dir="auto">{tr(x.v)}</b>
            </button>)}
          {!hits.length && <p>{t[13]}</p>}
          </div></>}
      </div>
    </dialog>
  </main>
}
