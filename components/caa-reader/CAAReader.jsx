'use client'

import { useAuth } from '@clerk/nextjs'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useReducer, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { emptyHistory, historyReducer } from '@/lib/caaHistory.mjs'
import { colors, styles, placeNote } from '@/lib/caaMarks.mjs'
import ReaderTools, { Icon, MarkOptions, Toolbar, HistoryButtons } from './ReaderTools'
import Ink from './Ink'
import useMarkBook from './useMarkBook'
import Outline from './Outline'
import Visual from './Visual'
import { reveal } from './ranges'
import { copy } from './copy'
import css from './reader.module.css'

function Editor({ draft, t, cancel, save, chapter, beginEdit, paper, choosePaper }) {
  const { mark, rect } = draft
  const point = mark.anchors[0].type==='point'
  const drawing = mark.anchors[0].type==='drawing'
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
    function escape(e) { if (e.key==='Escape') cancel() }
    function outside(e) {
      if (box.current?.contains(e.target)) return
      if (!changed) cancel()
    }
    document.addEventListener('keydown',escape)
    document.addEventListener('pointerdown',outside,true)
    return () => {
      document.removeEventListener('keydown',escape)
      document.removeEventListener('pointerdown',outside,true)
    }
  },[cancel,changed])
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
      <button className={css.remove} onClick={()=>save(point?mark:{...mark,note:''},point,true)}><Icon name="bin"/>{t.remove}</button>
      <button className={css.apply} onClick={beginEdit}><Icon name="pen"/>{t.edit}</button>
    </div>
  </div>
  const canSave = (mark.id ? changed && (!point || !!note.trim()) : !!note.trim())
  const submit = () => { if (canSave) save({...mark,style,color,note:note.trim()}) }
  return <div ref={box} data-annotation-editor="" role="dialog" aria-label={draft.noteOnly?t.personal:t.edit} className={css.editor} data-paper={paper} data-color={color} data-print-exclude="">
    <div className={css.editorOptions}>
      <button className={css.closeEditor} title={t.cancel} aria-label={t.cancel} onClick={cancel}><Icon name="close"/></button>
      {draft.noteOnly || point ? <strong>{t.personal}</strong> : <MarkOptions {...{color,style,t,setColor,setStyle}} colorsOnly={drawing} />}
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
    <div className={css.tools}>
      {mark.id && (!draft.noteOnly || point) && <button className={css.remove} aria-label={t.remove} title={t.remove}
        onClick={()=>save(mark,true)}><Icon name="bin"/></button>}
      {drawing ? <small>{t[mark.anchors[0].kind]}</small> : writing ? <small><Icon name="lock"/>{t.private}</small> :
        <button className={css.addNote} onClick={startWriting}><Icon name="note"/>{t.add}</button>}
      <button className={css.apply} disabled={!canSave} onClick={submit}>
        {t.save}</button>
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
    {filter!==2 ? !!visible.length && <Outline {...{lesson,marks:visible,t,jump,edit,editing,lang}} notes={filter===0}/> : sections.map(section=>{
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
                <button disabled={editing} onClick={event=>edit(m,event.currentTarget.getBoundingClientRect())}><Icon name="pen"/>{t.edit}</button>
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

function AccountReader({ lesson, article, slot, sections, lang, renderIcon, review, setReview, showAll, selectView, openChapter, userId }) {
  const t = copy[lang]
  const [draft,setDraft] = useState(null)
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
  const notice = useCallback(text=>setMessage(text),[])
  const cancel = useCallback(()=>{
    setDraft(null)
    window.getSelection()?.removeAllRanges()
  },[])
  const {marks,status,load,commit,paused,pending} = useMarkBook(userId,lang,notice,t,dispatch)
  useEffect(()=>{
    const timer=setTimeout(()=>setMessage(''),3500)
    return ()=>clearTimeout(timer)
  },[message])
  const invalid = useCallback(()=>notice(t.long),[t,notice])
  const edit = useCallback((mark,rect,reading=false,noteOnly=false)=>{
    setDraft({mark, rect, reading, noteOnly, focusNote:noteOnly, key:mark.id})
  },[])

  function apply(mark,rect) {
    if (!enabled || draft) return
    const {color,style,withNote,tool} = defaults
    if (tool==='sample' && mark.id) {
      setDefaults(prev=>({...prev,tool:mark.anchors[0].kind || null,color:mark.color,style:mark.style}))
      notice(t.copied)
      return
    }
    if (withNote) setDefaults(prev=>({...prev,withNote:false}))
    const target = mark.id ? mark : {...mark,color,style,note:''}
    if (mark.id || withNote) edit(target,rect,false,withNote)
    else return save(target)
  }

  function move(mark,placement) {
    if (draft) return
    const item = {...mark,anchors:placeNote(mark.anchors,placement)}
    commit(item)
    dispatch({type:'record',step:{kind:'move',mark:item,before:mark}})
    if (!enabled) setUndoHint({text:t.saved})
  }

  function erase(items) {
    if (!items.length || draft) return
    commit(items,true)
    dispatch({type:'record',step:{kind:'erase',items}})
  }

  function adjust(mark,placement) {
    if (draft) return
    const item = {...mark,anchors:[{...mark.anchors[0],placement}]}
    commit(item)
    dispatch({type:'record',step:{kind:'edit',mark:item,before:mark}})
  }

  function save(mark,remove=false,noteOnly=false) {
    const item = mark.id ? mark : {...mark,id:crypto.randomUUID(),revision:0}
    commit(item,remove)
    dispatch({type:'record',step:{kind:remove?'delete':mark.id?'edit':'add',mark:item,before:draft?.mark || mark}})
    if (!remove && item.note) setFolded(false)
    if (!review && (noteOnly || !enabled)) setUndoHint({text:noteOnly?t.deletedNote:remove?(item.note?t.erasedNote:t.erased):t.saved})
    cancel()
    return item.id
  }

  const travel = useCallback(direction=>{
    const action = history[direction].at(-1)
    if (!action || draft) return
    const {kind,mark,before} = action
    setUndoHint(null)
    if (action.items) {
      commit(action.items,kind==='restore')
      dispatch({type:direction})
      return
    }
    const row = kind==='edit' || kind==='move' ? {...before,id:mark.id} : mark
    commit(row,kind==='add')
    dispatch({type:direction,row})
  },[history,draft,commit])
  const undo = lastAction && !draft ? ()=>travel('undo') : undefined
  const redo = history.redo.length && !draft ? ()=>travel('redo') : undefined

  useEffect(()=>{
    if (draft) return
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
  },[history,draft,travel])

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
  const disabled = !!draft
  const mode = review?'review':focus?'focus':showAll?'all':'single'
  const overlay = <>
    {draft && <Editor key={draft.key + (draft.reading?'read':'edit')}
      beginEdit={()=>setDraft({...draft,reading:false,noteOnly:true,focusNote:true})}
      choosePaper={value=>setDefaults(prev=>({...prev,paper:value}))} paper={paper}
      chapter={sections.find(s=>s.id===draft.mark.chapter)?.label} {...{draft,t,cancel,save}} />}
    {message ? <div className={css.toast} role="status">{message}</div>
      : paused ? <div className={css.toast} role="status">{t.queued}<button type="button" onClick={load}>{t.retry}</button></div>
      : undoHint && undo && <div className={css.toast} role="status">
        {pending && undoHint.text===t.saved?t.local:undoHint.text}<button type="button" onClick={undo}><Icon name="undo"/>{t.undo}</button>
      </div>}
  </>
  return <>
    {slot && createPortal(<ReaderTools {...{t,mode,enabled,changeView,disabled}} count={marks.length} setEnabled={markMode}/>,slot)}
    {review ? <Review {...{lesson,marks,sections,renderIcon,lang,t,edit,jump,status,paper,undo,redo}} editing={disabled}
      close={()=>setReview(false)} reload={load}>{overlay}</Review> : <>
      <Toolbar {...{t,defaults,setDefaults,enabled,undo,redo,focus,disabled,folded,setFolded}}
        empty={!marks.length} hasNotes={marks.some(m=>m.note)} setEnabled={markMode} exitFocus={()=>setFocus(false)}/>
      {slot && root && <Ink {...{enabled,color,marks,edit,move,apply,invalid,erase,adjust,t,focus,paper,folded}} dragHint={t.dragHint} root={root} tool={enabled?(defaults.withNote?'note':defaults.tool):null}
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
  return <AccountReader key={userId+':'+props.lang} userId={userId} {...props} />
}
