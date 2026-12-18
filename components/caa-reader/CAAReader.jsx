'use client'

import { useAuth } from '@clerk/nextjs'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import ReaderTools, { Icon, MarkOptions } from './ReaderTools'
import Ink from './Ink'
import Visual from './Visual'
import { reveal } from './ranges'
import { copy } from './copy'
import css from './reader.module.css'

function Editor({ draft, t, cancel, save, busy, error, reload, chapter, beginEdit }) {
  const { mark, rect } = draft
  const [style,setStyle] = useState(mark.style)
  const [color,setColor] = useState(mark.color)
  const [note,setNote] = useState(mark.note)
  const [writing,setWriting] = useState(!!mark.note || draft.noteOnly)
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
      if (note===mark.note) cancel()
    }
    document.addEventListener('keydown',escape)
    document.addEventListener('pointerdown',outside,true)
    return () => {
      document.removeEventListener('keydown',escape)
      document.removeEventListener('pointerdown',outside,true)
    }
  },[cancel,busy,note,mark,error])
  const startWriting = () => {
    setWriting(true)
    requestAnimationFrame(()=>input.current?.focus())
  }
  if (draft.reading) return <div ref={box} data-annotation-editor="" role="dialog" aria-label={t.personal}
    className={css.editor+' '+css.noteCard} data-color={color} data-print-exclude="">
    <div className={css.noteHead}>
      <i><Icon name="note"/></i>
      <div><strong>{t.personal}</strong><small>{[chapter,mark.anchors[0].heading].filter(Boolean).join(' · ')}</small></div>
      <button title={t.close} aria-label={t.close} onClick={cancel}><Icon name="close"/></button>
    </div>
    <div className={css.paperNote} dir="auto">{mark.note}</div>
    <div className={css.tools}>
      <small><Icon name="lock"/>{t.private}</small>
      <button className={css.apply} onClick={beginEdit}><Icon name="pen"/>{t.edit}</button>
    </div>
  </div>
  const submit = () => save({...mark,style,color,note:note.trim()},deleting)
  return <div ref={box} data-annotation-editor="" role="dialog" aria-label={t.edit} className={css.editor} data-color={color} data-print-exclude="">
    <div className={css.editorOptions}>
      <button className={css.closeEditor} title={t.cancel} aria-label={t.cancel} onClick={cancel} disabled={busy}><Icon name="close"/></button>
      {draft.noteOnly ? <strong>{t.personal}</strong> : <MarkOptions {...{color,style,t,setColor,setStyle}} />}
    </div>
    {writing && <label className={css.notepad}>
      <span><Icon name="note"/>{draft.noteOnly ? chapter : t.personal}<small dir="ltr">{note.length} / 1500</small></span>
      <textarea ref={input} autoFocus={draft.focusNote} dir="auto" aria-label={t.personal} placeholder={t.placeholder} value={note}
      maxLength={1500} rows="4" onChange={e=>setNote(e.target.value)}
      onKeyDown={e=>{ if ((e.ctrlKey || e.metaKey) && e.key==='Enter' && !busy && !mark.pending && !deleting) submit() }} />
    </label>}
    {error && <div role="alert">{error} {error===t.stale && <button onClick={reload}>{t.retry}</button>}</div>}
    <div className={css.tools}>
      {mark.id && !mark.pending && <button aria-label={deleting?t.cancel:t.remove} title={deleting?t.cancel:t.remove} disabled={busy}
        onClick={()=>setDeleting(!deleting)}><Icon name={deleting?'close':'bin'}/></button>}
      {!deleting && (writing ? <small><Icon name="lock"/>{t.private}</small> :
        <button onClick={startWriting}><Icon name="note"/>{t.add}</button>)}
      <button className={deleting?css.danger:css.apply} disabled={busy || !!mark.pending || error===t.stale} onClick={submit}>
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
                <button disabled={!!m.pending} onClick={event=>edit(m,event.currentTarget.getBoundingClientRect())}><Icon name="pen"/>{t.edit}</button>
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

function AccountReader({ article, slot, sections, lang, renderIcon, review, setReview, showAll, selectView, openChapter, userId }) {
  const t = copy[lang]
  const [marks,setMarks] = useState([])
  const [status,setStatus] = useState('loading')
  const [draft,setDraft] = useState(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [message,setMessage] = useState('')
  const [removed,setRemoved] = useState(null)
  const pendingWrites = useRef(0)
  const refreshNeeded = useRef(false)
  const [enabled,setEnabled] = useState(false)
  const [defaults,setDefaults] = useState({color:'amber',style:'highlight',withNote:false})
  useLayoutEffect(()=>{
    const root = article.current
    if (!root || !enabled || review) return
    root.setAttribute('data-marking','')
    return () => {
      root.removeAttribute('data-marking')
      const selection = window.getSelection()
      if (root.contains(selection?.anchorNode)) selection.removeAllRanges()
    }
  },[article,slot,enabled,review])
  const sequence = useRef(0)
  const notice = useCallback(text=>setMessage(text),[])
  const cancel = useCallback(()=>{
    setDraft(null)
    setError('')
    window.getSelection()?.removeAllRanges()
  },[])
  const load = useCallback(async()=>{
    if (pendingWrites.current) {
      refreshNeeded.current = true
      return
    }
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
  useEffect(()=>{
    if (!removed) return
    const timer=setTimeout(()=>setRemoved(null),8000)
    return ()=>clearTimeout(timer)
  },[removed])
  const invalid = useCallback(()=>notice(t.long),[t,notice])
  const edit = useCallback((mark,rect,reading=false,noteOnly=false)=>{
    setError('')
    setDraft({mark, rect, reading, noteOnly, focusNote:noteOnly, key:mark.id})
  },[])

  function finishWrite() {
    pendingWrites.current--
    if (!pendingWrites.current && (refreshNeeded.current || status!=='ready')) {
      refreshNeeded.current = false
      load()
    }
  }

  // Draw immediately. Replacing a temporary row must not resurrect it if the
  // reader has already selected it again while the POST was in flight.
  function add(mark, noteRect, restoring=false) {
    const id = 'pending-' + ++sequence.current
    pendingWrites.current++
    const pending = request(lang,userId,'POST',mark)
    const optimistic = {...mark,id,pending}
    setMarks(rows=>[...rows,optimistic])
    if (noteRect) edit(optimistic,noteRect,false,true)
    pending.then(item=>{
      setMarks(rows=>rows.map(row=>row.id===id?item:row))
      setDraft(d=>d?.mark.id===id?{...d,mark:item}:d)
    },e=>{
      setMarks(rows=>rows.filter(row=>row.id!==id))
      setDraft(d=>d?.mark.id===id?{...d,mark}:d)
      if (restoring) setRemoved(mark)
      notice(e.message==='401'?t.login:t.fail)
    }).finally(finishWrite)
  }

  async function erase(mark) {
    const version = ++sequence.current
    pendingWrites.current++
    setMarks(rows=>rows.filter(row=>row.id!==mark.id))
    let saved
    try {
      saved = mark.pending ? await mark.pending : mark
      await request(lang,userId,'DELETE',{id:saved.id,revision:saved.revision})
      if (version===sequence.current) setRemoved(saved)
    } catch (e) {
      if (saved) setMarks(rows=>[...rows,saved])
      refreshNeeded.current = true
      notice(e.message==='409'?t.stale:e.message==='401'?t.login:t.fail)
    } finally { finishWrite() }
  }

  function apply(mark,rect) {
    if (!enabled || draft) return
    const {color,style,withNote} = defaults
    setRemoved(null)
    if (withNote) setDefaults(prev=>({...prev,withNote:false}))
    if (!mark.id) add({...mark,color,style,note:''},withNote?rect:null)
    else if (withNote) edit(mark,rect,false,true)
    else erase(mark)
  }

  function undo() {
    const {chapter,anchors,color,style,note} = removed
    setRemoved(null)
    add({chapter,anchors,color,style,note},null,true)
  }

  async function save(mark,remove) {
    if (busy || mark.pending) return
    setBusy(true)
    pendingWrites.current++
    sequence.current++
    try {
      const item = await request(lang,userId,remove?'DELETE':mark.id?'PATCH':'POST',mark)
      setMarks(prev=>[...prev.filter(m=>m.id!==item.id),...(remove?[]:[item])])
      setError('')
      cancel()
      if (!remove && item.note && !review) edit(item,draft.rect,true)
      else notice(remove?t.remove+' ✓':t.saved)
    } catch (e) {
      setError(e.message==='409'?t.stale:e.message==='401'?t.login:t.fail)
    } finally {setBusy(false);finishWrite()}
  }
  function changeView(mode) {
    cancel()
    if (mode==='review') setEnabled(false)
    selectView(mode)
  }
  function markMode(active) {
    if (active && review) setReview(false)
    setEnabled(active)
  }
  async function jump(mark) {
    setReview(false)
    openChapter(mark.chapter)
    if (!await reveal(article.current,mark)) notice(t.moved)
  }
  return <>
    {slot && createPortal(<ReaderTools t={t} mode={review?'review':showAll?'all':'single'} count={marks.length}
      enabled={enabled} setEnabled={markMode} defaults={defaults} setDefaults={setDefaults}
      changeView={changeView} disabled={busy || (!!draft && !draft.reading)}/>,slot)}
    {review ? <Review {...{marks,sections,renderIcon,lang,t,edit,jump,status}} close={()=>setReview(false)} reload={load} />
      : slot && article.current && <Ink enabled={enabled} root={article.current} marks={marks} edit={edit} apply={apply} invalid={invalid} label={t.personal} editing={!!draft} />}
    {draft && <Editor key={draft.key + (draft.reading?'read':'edit')}
      beginEdit={()=>setDraft({...draft,reading:false,focusNote:true})}
      chapter={sections.find(s=>s.id===draft.mark.chapter)?.label} {...{draft,t,cancel,save,busy,error}} reload={()=>{cancel();load()}} />}
    {message ? <div className={css.toast} role="status">{message}</div> :
      removed && !draft && <div className={css.toast} role="status">
        {removed.note?t.erasedNote:t.erased}
        <button type="button" onClick={undo}>{t.undo}</button>
      </div>}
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
