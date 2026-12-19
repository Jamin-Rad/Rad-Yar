'use client'

import { useAuth } from '@clerk/nextjs'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useReducer, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { emptyHistory, historyReducer } from '@/lib/caaHistory.mjs'
import { colors, styles, undoRequest } from '@/lib/caaMarks.mjs'
import ReaderTools, { Icon, MarkOptions, Toolbar, HistoryButtons } from './ReaderTools'
import Ink from './Ink'
import Outline from './Outline'
import Visual from './Visual'
import { reveal } from './ranges'
import { copy } from './copy'
import css from './reader.module.css'

function Editor({ draft, t, cancel, save, busy, error, reload, chapter, beginEdit, paper, choosePaper }) {
  const { mark, rect } = draft
  const point = mark.anchors[0].type==='point'
  const [style,setStyle] = useState(mark.style)
  const [color,setColor] = useState(mark.color)
  const [note,setNote] = useState(mark.note)
  const [writing,setWriting] = useState(!!mark.note || draft.noteOnly)
  const changed = color!==mark.color || style!==mark.style || note.trim()!==mark.note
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
      // Open alongside the preview where there is room to keep its passage visible.
      if (draft.reading && innerWidth>600 && (rect.right+w+30<innerWidth || rect.left>w+30)) {
        node.style.left = (rect.right+w+30<innerWidth ? rect.right+16 : rect.left-w-16)+'px'
        const beside = rect.bottom+12<=bottom ? rect.bottom+12 : above>=top+76 ? above : rect.top
        node.style.top = Math.max(top+12,Math.min(bottom,beside))+'px'
        return
      }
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
  },[rect,draft.reading])
  useEffect(()=>{
    function escape(e) { if (e.key==='Escape' && !busy) cancel() }
    function outside(e) {
      if (box.current?.contains(e.target) || busy || error) return
      if (!changed) cancel()
    }
    document.addEventListener('keydown',escape)
    document.addEventListener('pointerdown',outside,true)
    return () => {
      document.removeEventListener('keydown',escape)
      document.removeEventListener('pointerdown',outside,true)
    }
  },[cancel,busy,changed,error])
  const startWriting = () => {
    setWriting(true)
    requestAnimationFrame(()=>input.current?.focus())
  }
  if (draft.reading) return <div ref={box} data-annotation-editor="" role="dialog" aria-label={t.personal}
    data-paper={paper} className={css.editor+' '+css.noteCard} data-color={color} data-print-exclude="">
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
  const canSave = !busy && !mark.pending && error!==t.stale && (mark.id ? changed && (!point || !!note.trim()) : !!note.trim())
  const submit = () => { if (canSave) save({...mark,style,color,note:note.trim()}) }
  return <div ref={box} data-annotation-editor="" role="dialog" aria-label={draft.noteOnly?t.personal:t.edit} className={css.editor} data-paper={paper} data-color={color} data-print-exclude="">
    <div className={css.editorOptions}>
      <button className={css.closeEditor} title={t.cancel} aria-label={t.cancel} onClick={cancel} disabled={busy}><Icon name="close"/></button>
      {draft.noteOnly || point ? <strong>{t.personal}</strong> : <MarkOptions {...{color,style,t,setColor,setStyle}} />}
    </div>
    {writing && <label className={css.notepad}>
      <span><Icon name="note"/>{draft.noteOnly || point ? chapter : t.personal}<small dir="ltr">{note.length} / 1500</small></span>
      <textarea ref={input} autoFocus={draft.focusNote} dir="auto" aria-label={t.personal} placeholder={t.placeholder} value={note}
      maxLength={1500} rows="4" onChange={e=>setNote(e.target.value)}
      onKeyDown={e=>{ if ((e.ctrlKey || e.metaKey) && e.key==='Enter') submit() }} />
    </label>}
    {writing && <div className={css.paperChoices} role="group" aria-label={t.paper}>
      {t.paper}{t.papers.map((name,i)=><button type="button" key={name} data-paper={i} title={name} aria-label={name}
        aria-pressed={i===paper} onClick={()=>choosePaper(i)}>{i===paper && <Icon name="check"/>}</button>)}
    </div>}
    {error && <div role="alert">{error} {error===t.stale && <button onClick={reload}>{t.retry}</button>}</div>}
    <div className={css.tools}>
      {mark.id && (!draft.noteOnly || point) && <button className={css.remove} aria-label={t.remove} title={t.remove}
        disabled={busy || !!mark.pending || error===t.stale} onClick={()=>save(mark,true)}><Icon name="bin"/></button>}
      {writing ? <small><Icon name="lock"/>{t.private}</small> :
        <button className={css.addNote} onClick={startWriting}><Icon name="note"/>{t.add}</button>}
      <button className={css.apply} disabled={!canSave} onClick={submit}>
        {busy || mark.pending?'…':t.save}</button>
    </div>
  </div>
}

function Review({ lesson, marks, sections, renderIcon, lang, t, close, edit, jump, status, reload, paper, undo, redo, children, editing }) {
  const [filter,setFilter] = useState(0)
  const book = useRef(null)
  const visible = useMemo(()=>filter===2 ? marks.filter(m=>m.note)
    : filter===1 ? marks.filter(m=>m.anchors[0].type!=='point') : marks,[marks,filter])
  useLayoutEffect(()=>{
    const node = book.current
    const mobile = matchMedia('(max-width:700px)')
    function open() {
      if (node.open) node.close()
      if (mobile.matches) node.showModal()
      else node.show()
    }
    open()
    mobile.addEventListener('change',open)
    return ()=>{ mobile.removeEventListener('change',open);node.close() }
  },[])
  return <dialog ref={book} className={css.review} data-paper={paper} data-print-exclude=""
    aria-label={t.title} onCancel={e=>{e.preventDefault();if (!editing) close()}}>
    <div className={css.bookHeader}>
      <div className={css.top}>
        <h2><Icon name="book"/>{t.title} <small>{visible.length}</small></h2>
        <button onClick={close} disabled={editing}><Icon name="back"/>{t.all}</button>
      </div>
      <div className={css.bookTools}>
        <div className={css.filters} role="group" aria-label={t.title}>
          {t.filters.map((name,i)=><button key={i} aria-pressed={filter===i} disabled={editing}
            onClick={()=>{setFilter(i);book.current.scrollTop=0}}>
            <Icon name={['stack','mark','note'][i]}/>{name}</button>)}
        </div>
        <HistoryButtons {...{t,undo,redo}}/>
      </div>
    </div>
    {status !== 'ready' ? <div className={css.empty}>{t[status]} {status==='offline' && <button onClick={reload}>{t.retry}</button>}</div>
      : !visible.length ? <div className={css.empty}><Icon name="mark"/><h3>{filter===2?t.noNotes:t.empty}</h3><p>{t.hint}</p></div> : null}
    {filter!==2 ? <Outline {...{lesson,marks:visible,t,jump,edit,editing}} notes={filter===0}/> : sections.map(section=>{
      const list = visible.filter(m=>m.chapter===section.id).sort((a,b)=>a.anchors[0].block-b.anchors[0].block || a.anchors[0].offset-b.anchors[0].offset)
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
                {a.quote && <p><span data-style={m.style}>{a.quote}</span></p>}
              </div>)}
              {filter!==1 && m.note && <aside><Icon name="note"/><span dir="auto">{m.note}</span></aside>}
              <div className={css.links}>
                <button disabled={editing} onClick={()=>jump(m)}>{t.original}</button>
                <button disabled={editing || !!m.pending} onClick={event=>edit(m,event.currentTarget.getBoundingClientRect())}><Icon name="pen"/>{t.edit}</button>
              </div>
            </div>
            {!!visuals.length && <div className={css.visual}>{visuals.map(name=><Visual key={name} name={name} lang={lang}/>)}</div>}
          </div>
        })}
      </section>
    })}
    {children}
  </dialog>
}

function readPreferences(userId) {
  let prefs
  try { prefs = JSON.parse(localStorage.getItem('caa-tools:'+userId)) } catch {}
  return {
    color:colors.includes(prefs?.color)?prefs.color:'amber',
    style:styles.includes(prefs?.style)?prefs.style:'highlight',
    paper:[0,1,2].includes(prefs?.paper)?prefs.paper:0,
    withNote:false,
  }
}

async function request(lang,userId,method='GET',body) {
  const response = await fetch('/api/progress/caa-marks?lang='+lang, {
    method, cache:'no-store', headers:{'X-Radyar-User-Id':userId,'Content-Type':'application/json'},
    body:body && JSON.stringify(body),
  })
  if (!response.ok) throw new Error(String(response.status))
  return response.json()
}

function AccountReader({ lesson, article, slot, sections, lang, renderIcon, review, setReview, showAll, selectView, openChapter, userId }) {
  const t = copy[lang]
  const [marks,setMarks] = useState([])
  const [status,setStatus] = useState('loading')
  const [draft,setDraft] = useState(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [message,setMessage] = useState('')
  const [history,dispatch] = useReducer(historyReducer,emptyHistory)
  const lastAction = history.undo.at(-1)
  const [undoHint,setUndoHint] = useState(null)
  useEffect(()=>{
    if (!undoHint) return
    const timer=setTimeout(()=>setUndoHint(null),8000)
    return ()=>clearTimeout(timer)
  },[undoHint])
  const [focus,setFocus] = useState(false)
  const [folded,setFolded] = useState(false)
  const pendingWrites = useRef(0)
  const refreshNeeded = useRef(false)
  const [enabled,setEnabled] = useState(false)
  const [defaults,setDefaults] = useState(()=>readPreferences(userId))
  const {color,style,paper} = defaults
  useEffect(()=>{
    try { localStorage.setItem('caa-tools:'+userId,JSON.stringify({color,style,paper})) } catch {}
  },[userId,color,style,paper])
  useEffect(()=>{ if (!showAll) setFocus(false) },[showAll])
  // The article is a sibling rendered after the reader. Its ref is assigned
  // after layout effects when returning from the notebook.
  const [root,setRoot] = useState(null)
  useEffect(()=>{setRoot(review ? null : article.current)},[article,review,slot])
  useLayoutEffect(()=>{
    if (!root || !enabled || review) return
    root.setAttribute('data-marking','')
    return () => {
      root.removeAttribute('data-marking')
      const selection = window.getSelection()
      if (root.contains(selection?.anchorNode)) selection.removeAllRanges()
    }
  },[root,enabled,review])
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
  const invalid = useCallback(()=>notice(t.long),[t,notice])
  const edit = useCallback((mark,rect,reading=false,noteOnly=false)=>{
    setError('')
    setDraft({mark, rect, reading, noteOnly, focusNote:noteOnly, key:mark.id})
  },[])

  const finishWrite = useCallback(()=>{
    pendingWrites.current--
    if (!pendingWrites.current && (refreshNeeded.current || status!=='ready')) {
      refreshNeeded.current = false
      load()
    }
  },[load,status])

  // The pending request belongs to this particular gesture, even if a later
  // selection is saved first or the reader immediately undoes this one.
  function add(mark) {
    const id = 'pending-' + ++sequence.current
    pendingWrites.current++
    const pending = request(lang,userId,'POST',mark)
    const optimistic = {...mark,id,pending}
    setMarks(rows=>[...rows,optimistic])
    dispatch({type:'record',step:{kind:'add',mark:optimistic}})
    pending.then(item=>{
      setMarks(rows=>rows.map(row=>row.id===id?item:row))
      dispatch({type:'resolve',id,row:item})
      setDraft(d=>d?.mark.id===id?{...d,mark:item}:d)
    },e=>{
      setMarks(rows=>rows.filter(row=>row.id!==id))
      setDraft(d=>d?.mark.id===id?{...d,mark}:d)
      dispatch({type:'resolve',id,row:null})
      notice(e.message==='401'?t.login:t.fail)
    }).finally(finishWrite)
  }

  function apply(mark,rect) {
    if (!enabled || draft || busy) return
    const {color,style,withNote,tool} = defaults
    if (tool==='sample' && mark.id) {
      setDefaults(prev=>({...prev,tool:null,color:mark.color,style:mark.style}))
      notice(t.copied)
      return
    }
    if (tool==='erase' && mark.id && !mark.note) {
      save(mark,true)
      return
    }
    if (withNote) setDefaults(prev=>({...prev,withNote:false}))
    const target = mark.id ? mark : {...mark,color,style,note:''}
    if (mark.id || withNote) edit(target,rect,false,withNote)
    else add(target)
  }

  async function save(mark,remove=false) {
    if (busy || mark.pending) return
    setBusy(true)
    pendingWrites.current++
    sequence.current++
    try {
      const item = await request(lang,userId,remove?'DELETE':mark.id?'PATCH':'POST',mark)
      setMarks(prev=>[...prev.filter(m=>m.id!==item.id),...(remove?[]:[item])])
      dispatch({type:'record',step:{kind:remove?'delete':mark.id?'edit':'add',mark:item,before:draft?.mark || mark}})
      if (!remove && item.note) setFolded(false)
      if (!enabled && !review) setUndoHint({text:remove?(item.note?t.erasedNote:t.erased):t.saved})
      cancel()
    } catch (e) {
      setError(e.message==='409'?t.stale:e.message==='401'?t.login:t.fail)
    } finally {setBusy(false);finishWrite()}
  }

  const travel = useCallback(async direction=>{
    const action = history[direction].at(-1)
    if (!action || busy || draft) return
    const {kind,mark,before} = action
    const remove = kind==='add'
    setUndoHint(null)
    setBusy(true)
    pendingWrites.current++
    sequence.current++
    if (remove) setMarks(rows=>rows.filter(row=>row.id!==mark.id))
    let saved
    try {
      saved = mark.pending ? await mark.pending : mark
      const {method,body} = undoRequest(kind,saved,before)
      const item = await request(lang,userId,method,body)
      setMarks(rows=>[...rows.filter(row=>row.id!==item.id),...(remove?[]:[item])])
      dispatch({type:direction,row:item})
    } catch (e) {
      if (saved && remove) setMarks(rows=>[...rows.filter(row=>row.id!==saved.id),saved])
      if (e.message==='409' || kind==='delete') dispatch({type:'clear'})
      refreshNeeded.current = true
      notice(e.message==='409'?t.stale:e.message==='401'?t.login:t.fail)
    } finally {setBusy(false);finishWrite()}
  },[history,busy,draft,lang,userId,notice,t,finishWrite])
  const undo = lastAction && !busy && !draft ? ()=>travel('undo') : undefined
  const redo = history.redo.length && !busy && !draft ? ()=>travel('redo') : undefined

  useEffect(()=>{
    if (busy || draft) return
    function shortcut(event) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.defaultPrevented ||
        event.target.closest('input,textarea,select,[contenteditable]')) return
      const key = event.key.toLowerCase()
      if (key!=='z' && key!=='y') return
      const direction = key==='y' || event.shiftKey ? 'redo' : 'undo'
      if (!history[direction].length) return
      event.preventDefault()
      if (!event.repeat) travel(direction)
    }
    document.addEventListener('keydown',shortcut)
    return ()=>document.removeEventListener('keydown',shortcut)
  },[history,busy,draft,travel])

  function changeView(mode) {
    cancel()
    setUndoHint(null)
    if (mode==='review') markMode(false)
    if (mode!=='review') setFocus(mode==='focus')
    selectView(mode==='focus'?'all':mode)
  }
  function markMode(active) {
    setUndoHint(null)
    if (active && review) setReview(false)
    setEnabled(active)
    if (!active) setDefaults(prev=>({...prev,withNote:false,tool:null}))
  }
  async function jump(mark) {
    setFocus(false)
    setReview(false)
    openChapter(mark.chapter)
    if (!await reveal(article,mark)) notice(t.moved)
  }
  const disabled = busy || !!draft
  const mode = review?'review':focus?'focus':showAll?'all':'single'
  const overlay = <>
    {draft && <Editor key={draft.key + (draft.reading?'read':'edit')}
      beginEdit={()=>setDraft({...draft,reading:false,noteOnly:true,focusNote:true})}
      choosePaper={value=>setDefaults(prev=>({...prev,paper:value}))} paper={paper}
      chapter={sections.find(s=>s.id===draft.mark.chapter)?.label} {...{draft,t,cancel,save,busy,error}} reload={()=>{cancel();load()}} />}
    {message ? <div className={css.toast} role="status">{message}</div>
      : undoHint && undo && <div className={css.toast} role="status">
        {undoHint.text}<button type="button" onClick={undo}><Icon name="undo"/>{t.undo}</button>
      </div>}
  </>
  return <>
    {slot && createPortal(<ReaderTools {...{t,mode,enabled,changeView,disabled}} count={marks.length} setEnabled={markMode}/>,slot)}
    {review ? <Review {...{lesson,marks,sections,renderIcon,lang,t,edit,jump,status,paper,undo,redo}} editing={disabled}
      close={()=>setReview(false)} reload={load}>{overlay}</Review> : <>
      <Toolbar {...{t,defaults,setDefaults,enabled,undo,redo,focus,disabled,folded,setFolded}}
        empty={!marks.length} hasNotes={marks.some(m=>m.note)} setEnabled={markMode} exitFocus={()=>setFocus(false)}/>
      {slot && root && <Ink {...{enabled,marks,edit,apply,invalid,focus,paper,folded}} root={root} tool={enabled?(defaults.withNote?'note':defaults.tool):null}
        label={t.personal} editing={disabled} activeNote={draft?.mark.id}/>}
      {overlay}
    </>}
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
