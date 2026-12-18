'use client'

import { useAuth } from '@clerk/nextjs'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { colors, styles } from '@/lib/caaMarks.mjs'
import Ink from './Ink'
import Visual from './Visual'
import { reveal } from './ranges'
import { copy } from './copy'
import css from './reader.module.css'

function Icon({ name }) {
  const paths = {
    file:'M6 2h8l5 5v15H5V2z M14 2v6h5 M9 12h6 M9 16h4',
    mark:'m14 4 6 6-9 9-6-6z M5 13l-2 5 3 3 5-2 M3 22h17',
    pen:'M4 20h4L21 7l-4-4L4 16z M14 6l4 4',
    note:'M4 3h16v13l-5 5H4z M8 8h8 M8 12h6 M14 21v-6h6',
    close:'m6 6 12 12M18 6 6 18', bin:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
    back:'M20 12H4m7-7-7 7 7 7', check:'m5 12 4 4L19 6',
  }
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

function Editor({ draft, t, cancel, save, busy, error, reload }) {
  const { mark, rect } = draft
  const [style,setStyle] = useState(mark.style)
  const [color,setColor] = useState(mark.color)
  const [note,setNote] = useState(mark.note)
  const [writing,setWriting] = useState(!!mark.note)
  const [deleting,setDeleting] = useState(false)
  const box = useRef(null)
  const input = useRef(null)
  useLayoutEffect(() => {
    const node = box.current
    function position() {
      const viewport = window.visualViewport
      const top = viewport?.offsetTop || 0
      const height = viewport?.height || innerHeight
      node.style.maxHeight = Math.max(130,height-24)+'px'
      const w = node.offsetWidth, h = node.offsetHeight
      const bottom = top+height-h-12
      const above = rect.top-h-14
      node.style.left = Math.max(10, Math.min(innerWidth-w-10,rect.left+rect.width/2-w/2))+'px'
      node.style.top = (innerWidth<=600 ? bottom : Math.max(top+12,Math.min(bottom,above>top+80?above:rect.bottom+14)))+'px'
    }
    const observer = new ResizeObserver(position)
    observer.observe(node)
    position()
    window.visualViewport?.addEventListener('resize',position)
    window.visualViewport?.addEventListener('scroll',position)
    window.addEventListener('resize',position)
    return () => {
      observer.disconnect()
      window.visualViewport?.removeEventListener('resize',position)
      window.visualViewport?.removeEventListener('scroll',position)
      window.removeEventListener('resize',position)
    }
  },[rect])
  useEffect(()=>{
    function escape(e) { if (e.key==='Escape' && !busy) cancel() }
    function outside(e) {
      if (box.current?.contains(e.target) || busy || error) return
      if (e.pointerType==='touch' && !mark.id && !window.getSelection()?.isCollapsed && e.target.closest('[data-lesson-chapter]')) return
      if (note===mark.note) cancel()
    }
    document.addEventListener('keydown',escape)
    document.addEventListener('pointerdown',outside,true)
    return () => {
      document.removeEventListener('keydown',escape)
      document.removeEventListener('pointerdown',outside,true)
    }
  },[cancel,busy,note,mark,error])
  const submit = () => save({...mark,style,color,note:note.trim()},deleting)
  return <div ref={box} data-annotation-editor="" role="dialog" aria-label={t.edit} className={css.editor} data-print-exclude="">
    <div className={css.preview} data-color={color}>
      <span data-style={style}>{mark.anchors.map(a=>a.quote).join(' ')}</span>
      <button title={t.cancel} aria-label={t.cancel} onClick={cancel} disabled={busy}><Icon name="close"/></button>
    </div>
    <div className={css.palette} role="group" aria-label={t.color}>
      {colors.map((c,i)=><button key={c} title={t.colors[i]} aria-label={t.colors[i]} aria-pressed={c===color}
        data-color={c} onClick={()=>setColor(c)}><i>{color===c && <Icon name="check"/>}</i></button>)}
    </div>
    <div className={css.choices} role="group" aria-label={t.line}>
      {styles.map((s,i)=><button key={s} aria-label={t.styles[i]} title={t.styles[i]} aria-pressed={s===style}
        onClick={()=>setStyle(s)}>{i===0 ? <><Icon name="mark"/>{t.styles[i]}</> : <span data-style={s}>A</span>}</button>)}
    </div>
    {writing && <textarea ref={input} dir="auto" aria-label={t.personal} placeholder={t.placeholder} value={note}
      maxLength={1500} rows="3" onChange={e=>setNote(e.target.value)}
      onKeyDown={e=>{ if ((e.ctrlKey || e.metaKey) && e.key==='Enter' && !busy && !deleting) submit() }} />}
    {error && <div role="alert">{error} {error===t.stale && <button onClick={reload}>{t.retry}</button>}</div>}
    <div className={css.tools}>
      {mark.id && <button aria-label={deleting?t.cancel:t.remove} title={deleting?t.cancel:t.remove} disabled={busy}
        onClick={()=>setDeleting(!deleting)}><Icon name={deleting?'close':'bin'}/></button>}
      {!deleting && <button aria-pressed={writing} onClick={()=>{setWriting(true);requestAnimationFrame(()=>input.current?.focus())}}>
        <Icon name="note"/>{t.note}</button>}
      <button className={deleting?css.danger:css.apply} disabled={busy || error===t.stale} onClick={submit}>
        {busy?'…':deleting?t.confirm:t.save}</button>
    </div>
  </div>
}

function Review({ marks, sections, renderIcon, lang, t, close, edit, jump, status, reload }) {
  return <div className={css.review} data-print-exclude="">
    <div className={css.top}>
      <h2><Icon name="file"/>{t.title} <small>{marks.length}</small></h2>
      <button onClick={close}><Icon name="back"/>{t.all}</button>
    </div>
    {status !== 'ready' ? <div className={css.empty}>{t[status]} {status==='offline' && <button onClick={reload}>{t.retry}</button>}</div>
      : !marks.length ? <div className={css.empty}><Icon name="mark"/><h3>{t.empty}</h3><p>{t.hint}</p></div> : null}
    {sections.map(section=>{
      const list = marks.filter(m=>m.chapter===section.id).sort((a,b)=>a.anchors[0].block-b.anchors[0].block || a.anchors[0].offset-b.anchors[0].offset)
      if (!list.length) return null
      const shown = new Set()
      return <section key={section.id} className={css.chapter}>
        <h3>{renderIcon(section.icon)}{section.label}</h3>
        {list.map(m=>{
          const visuals = [...new Set(m.anchors.flatMap(a=>a.visual.split(',')).filter(Boolean))].filter(name=>!shown.has(name))
          visuals.forEach(name=>shown.add(name))
          return <div className={css.entry} key={m.id} data-color={m.color}>
            <div className={css.extract}>
              {m.anchors.map((a,i)=><div key={i}>
                {a.heading && a.heading!==m.anchors[i-1]?.heading && a.heading!==a.quote && <h4>{a.heading}</h4>}
                <p><span data-style={m.style}>{a.quote}</span></p>
              </div>)}
              {m.note && <aside><Icon name="note"/><span dir="auto">{m.note}</span></aside>}
              <div className={css.links}>
                <button onClick={()=>jump(m)}>{t.original}</button>
                <button onClick={event=>edit(m,event.currentTarget.getBoundingClientRect())}><Icon name="pen"/>{t.edit}</button>
              </div>
            </div>
            {!!visuals.length && <div className={css.visual}>{visuals.map(name=><Visual key={name} name={name} lang={lang}/>)}</div>}
          </div>
        })}
      </section>
    })}
  </div>
}

async function request(lang,userId,method='GET',body) {
  const response = await fetch('/api/progress/caa-marks?lang='+lang, {
    method, cache:'no-store', headers:{'X-Radyar-User-Id':userId,'Content-Type':'application/json'},
    body:body && JSON.stringify(body),
  })
  if (!response.ok) throw new Error(String(response.status))
  return response.json()
}

function AccountReader({ article, slot, sections, lang, renderIcon, review, setReview, openChapter, userId }) {
  const t = copy[lang]
  const [marks,setMarks] = useState([])
  const [status,setStatus] = useState('loading')
  const [draft,setDraft] = useState(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [message,setMessage] = useState('')
  const [defaults,setDefaults] = useState({color:'amber',style:'highlight'})
  const sequence = useRef(0)
  const notice = useCallback(text=>setMessage(text),[])
  const cancel = useCallback(()=>{
    setDraft(null)
    setError('')
    window.getSelection()?.removeAllRanges()
  },[])
  const load = useCallback(async()=>{
    const version = ++sequence.current
    try {
      const rows = await request(lang,userId)
      if (version===sequence.current) { setMarks(rows);setStatus('ready') }
    } catch (e) {
      if (version===sequence.current) setStatus(e.message==='401'?'login':'offline')
    }
  },[lang,userId])
  useEffect(()=>{ load(); return ()=>{ sequence.current++ } },[load])
  useEffect(()=>{
    if (busy || draft) return
    window.addEventListener('focus',load)
    return ()=>window.removeEventListener('focus',load)
  },[load,busy,draft])
  useEffect(()=>{
    const timer=setTimeout(()=>setMessage(''),3500)
    return ()=>clearTimeout(timer)
  },[message])
  const invalid = useCallback(()=>notice(t.long),[t,notice])
  const edit = useCallback((mark,rect)=>{
    setError('')
    setDraft({mark:{...defaults,note:'',...mark}, rect})
  },[defaults])
  async function save(mark,remove) {
    if (busy) return
    setBusy(true)
    sequence.current++
    try {
      const item = await request(lang,userId,remove?'DELETE':mark.id?'PATCH':'POST',mark)
      setMarks(prev=>[...prev.filter(m=>m.id!==item.id),...(remove?[]:[item])])
      if (!remove) setDefaults({color:mark.color,style:mark.style})
      setError('')
      cancel()
      notice(remove?t.remove+' ✓':t.saved)
      if (status!=='ready') load()
    } catch (e) {
      setError(e.message==='409'?t.stale:e.message==='401'?t.login:t.fail)
    } finally {setBusy(false)}
  }
  function toggle() {
    if (busy) return
    cancel()
    setReview(!review)
  }
  async function jump(mark) {
    setReview(false)
    openChapter(mark.chapter)
    if (!await reveal(article.current,mark)) notice(t.moved)
  }
  return <>
    {slot && createPortal(<button type="button" aria-label={t.title} aria-pressed={review}
      title={t.title+' · '+t.select} onClick={toggle}>
      <Icon name="file"/><span>{t.title}</span>{marks.length>0 && <b>{marks.length}</b>}
    </button>,slot)}
    {review ? <Review {...{marks,sections,renderIcon,lang,t,edit,jump,status}} close={toggle} reload={load} />
      : slot && article.current && <Ink root={article.current} marks={marks} edit={edit} invalid={invalid} label={t.personal} editing={!!draft} adjusting={!!draft && !draft.mark.id && !busy && !error} />}
    {draft && <Editor key={draft.mark.id || 'new'} {...{draft,t,cancel,save,busy,error}} reload={()=>{cancel();load()}} />}
    {message && <div className={css.toast} role="status">{message}</div>}
  </>
}

export default function CAAReader(props) {
  const { userId, isLoaded } = useAuth()
  const { setReview } = props
  useEffect(() => {
    if (isLoaded && !userId) setReview(false)
  }, [isLoaded,userId,setReview])
  if (!isLoaded || !userId) return null
  return <AccountReader key={userId} userId={userId} {...props} />
}
