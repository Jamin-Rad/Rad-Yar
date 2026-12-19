import { useEffect, useRef, useState, useId } from 'react'
import { colors, styles } from '@/lib/caaMarks.mjs'
import { tools } from '@/lib/caaDrawing.mjs'
import css from './reader.module.css'

export function Icon({ name }) {
  const paths = {
    draw:'M3 17q2-9 5-9t-1 8q-2 4 2 3l6-3q3-1 5 2M12 12l1-4 6-6 3 3-6 6-4 1z',
    marker:'M3 21h11M4 17l3-4 4 4-4 2H4zM7 13l9-10 5 5-10 9M13 6l5 5',
    arrow:'M4 20 20 4M8 4h12v12',
    rectangle:'M3 5h18v14H3z',
    circle:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
    cloud:'M5 8C1 5 8 1 10 5Q14 0 17 6Q23 5 21 10Q25 14 20 16Q21 21 15 19Q12 23 9 19Q2 21 4 16Q0 15 3 11Q1 8 5 8Z',
    more:'M5 12h.2M12 12h.2M19 12h.2',
    erase:'M3 13 14 2l8 8-11 11H9l-6-6zM8 8l8 8M9 21h12',
    sample:'m14 6 4 4M12 8l6 6M13 9l-9 9-1 3 3-1 9-9M15 7l4-4a2 2 0 0 1 3 3l-4 4',
    paragraph:'M19 4H5m14 5H5m14 5H5m8 5H5',
    focus:'M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    redo:'m15 5 6 6-6 6M21 11H10a6 6 0 0 0-6 6v2',
    fold:'M3 4h18v16H3z M15 4v16 M7 12h5m-3-3 3 3-3 3',
    down:'m6 9 6 6 6-6', book:'M12 5Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 1z M12 5v15',
    stack:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    saved:'M5 3h14v18l-7-4-7 4z M9 8h6M9 12h5',
    lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    file:'M6 2h8l5 5v15H5V2z M14 2v6h5 M9 12h6 M9 16h4',
    mark:'m14 3 7 7-10 10-7-7z M6 15l-3 4v2h4l2-3 M14 21h7 M10 7l7 7',
    pen:'M4 20h4L21 7l-4-4L4 16z M14 6l4 4',
    note:'M4 3h16v13l-5 5H4z M8 10h8 M12 6v8 M14 21v-6h6',
    close:'m6 6 12 12M18 6 6 18', bin:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
    undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2', back:'M20 12H4m7-7-7 7 7 7', check:'m5 12 4 4L19 6',
  }
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={name==='more'?3.5:1.8} strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

function Palette({t,color,setColor,compact}) {
  const [open,setOpen]=useState(false)
  const ref=useRef(null)
  useEffect(()=>{
    if (!open) return
    const outside=e=>{if (!ref.current?.contains(e.target)) setOpen(false)}
    const close=e=>{
      if (e.key!=='Escape') return
      e.stopPropagation()
      setOpen(false)
      ref.current?.querySelector('[aria-expanded]')?.focus()
    }
    document.addEventListener('pointerdown',outside,true)
    document.addEventListener('keydown',close,true)
    return ()=>{
      document.removeEventListener('pointerdown',outside,true)
      document.removeEventListener('keydown',close,true)
    }
  },[open])
  function swatch(c) {
    const name=t.colors[colors.indexOf(c)]
    return <button type="button" key={c} title={name} aria-label={name} aria-pressed={c===color}
      data-color={c} onClick={()=>{setColor(c);setOpen(false)}}><i>{color===c && <Icon name="check"/>}</i></button>
  }
  const name=t.colors[colors.indexOf(color)]
  if (!compact) return <div className={css.palette} role="group" aria-label={t.color}>{colors.map(swatch)}</div>
  return <div ref={ref} className={css.palette} onBlur={e=>{
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
  }}>
    <button type="button" className={css.expandColors} aria-expanded={open} aria-label={t.moreColors}
      data-color={color} title={t.color+' · '+name} aria-description={name} onClick={()=>setOpen(!open)}>
      <i aria-hidden="true"/><span>{t.color}</span><Icon name="down"/>
    </button>
    {open && <div className={css.colorPanel} role="group" aria-label={t.color}>
      <div className={css.colorTitle}><strong>{t.color}</strong><span>{name}</span></div>
      {colors.map(swatch)}
    </div>}
  </div>
}

export function MarkOptions({ t, color, style, setColor, setStyle, colorsOnly, compact }) {
  return <>
    <Palette {...{t,color,setColor,compact}}/>
    {!colorsOnly && <div className={css.choices} data-color={color} role="group" aria-label={t.line}>
      {styles.map((s,i)=><button key={s} aria-label={t.styles[i]} title={t.styles[i]} aria-pressed={s===style}
        onClick={()=>setStyle(s)}><span aria-hidden="true" data-style={s}>A</span></button>)}
    </div>}
  </>
}

export function HistoryButtons({t,undo,redo}) {
  return <div className={css.history}>
    <button type="button" disabled={!undo} title={t.undoLast} aria-label={t.undo} onClick={undo}><Icon name="undo"/></button>
    <button type="button" disabled={!redo} title={t.redo} aria-label={t.redo} onClick={redo}><Icon name="redo"/></button>
  </div>
}

export function Toolbar({t,defaults,setDefaults,undo,redo,enabled,setEnabled,focus,exitFocus,disabled,folded,setFolded,hasNotes,empty}) {
  const [more,setMore] = useState(false)
  const menu = useRef(null)
  const tool = defaults.withNote?'withNote':defaults.tool
  const drawing = tools.includes(tool)
  const hint = defaults.withNote?t.pinHint:tool==='erase'?t.eraseHint:tool==='cloud'?t.adjust:tool?t[tool]:t.select
  function choose(changes) {
    setMore(false)
    setDefaults(prev=>({...prev,tool:null,withNote:false,...changes}))
  }
  useEffect(()=>{
    if (!enabled) {setMore(false);return}
    const outside = e=>{if (!menu.current?.contains(e.target)) setMore(false)}
    const escape = e=>{
      if (e.key!=='Escape' || disabled) return
      if (more) setMore(false)
      else setDefaults(prev=>({...prev,withNote:false,tool:null}))
    }
    document.addEventListener('keydown',escape)
    document.addEventListener('pointerdown',outside)
    return ()=>{
      document.removeEventListener('keydown',escape)
      document.removeEventListener('pointerdown',outside)
    }
  },[enabled,disabled,more,setDefaults])
  if (!enabled && !focus) return null
  const foldLabel = folded?t.unfold:t.fold
  return <div className={css.dock} data-reader-dock="" data-print-exclude="">
    <div className={css.bar} role="group" aria-label={enabled?t.marks:t.focus} aria-description={enabled?hint:undefined} data-enabled={enabled||undefined}>
      {focus && !enabled && <button className={css.focusButton} aria-label={t.exitFocus} title={t.exitFocus} onClick={exitFocus}>
        <Icon name="focus"/><span>{t.focus}</span><Icon name="close"/></button>}
      {focus && empty && !enabled && <button className={css.startMark} onClick={()=>setEnabled(true)}>
        <Icon name="mark"/>{t.enable}</button>}
      {enabled && <>
        <MarkOptions compact t={t} color={defaults.color} style={tool?null:defaults.style}
          setColor={color=>choose({color,tool:drawing?tool:null})} setStyle={style=>choose({style})}/>
        <div className={css.drawingTools} role="group" aria-label={t.drawing} data-color={defaults.color}>
          {tools.map(key=>
            <button type="button" key={key} aria-label={t[key]} title={t[key]} data-draw-tool={key}
              aria-pressed={tool===key} onClick={()=>choose({tool:tool===key?null:key})}>
              <Icon name={key}/>
            </button>)}
        </div>
        <button type="button" data-draw-tool="erase" className={css.eraser} aria-label={t.erase} title={t.erase}
          aria-pressed={tool==='erase'} onClick={()=>choose({tool:tool==='erase'?null:'erase'})}>
          <Icon name="erase"/>
        </button>
        <button className={css.withNote} aria-label={t.withNote} title={t.withNote} aria-pressed={defaults.withNote}
          onClick={()=>choose({withNote:!defaults.withNote})}><Icon name="note"/><span>{t.note}</span></button>
      </>}
      {enabled && <div className={css.extra} ref={menu} onBlur={e=>{
        if (!e.currentTarget.contains(e.relatedTarget)) setMore(false)
      }}>
        <button type="button" className={css.more} aria-label={t.more} aria-expanded={more} title={t.more}
          data-active={(!drawing && tool!=='erase' && defaults.tool)||undefined} onClick={()=>setMore(!more)}>
          <Icon name={!drawing && tool!=='erase' && defaults.tool || 'more'}/>
        </button>
        {more && <div className={css.toolMenu} role="group" aria-label={t.more}>
          {['paragraph','sample'].map(key=>
            <button type="button" key={key} aria-pressed={tool===key} onClick={()=>choose({tool:tool===key?null:key})}>
              <Icon name={key}/>{t[key]}{tool===key && <Icon name="check"/>}
            </button>)}
          {focus && <button type="button" onClick={()=>{exitFocus();setMore(false)}}>
            <Icon name="focus"/>{t.exitFocus}</button>}
          {hasNotes && <button type="button" aria-pressed={folded} onClick={()=>{setFolded(!folded);setMore(false)}}>
            <Icon name="fold"/>{foldLabel}</button>}
        </div>}
      </div>}
      {hasNotes && !enabled && <button className={css.fold} title={foldLabel} aria-label={foldLabel} aria-pressed={folded}
        onClick={()=>setFolded(!folded)}><Icon name="fold"/></button>}
      {enabled && <>
        <HistoryButtons {...{t,undo,redo}}/>
        <button className={css.end} aria-label={t.close} title={t.close} disabled={disabled}
          onClick={()=>setEnabled(false)}><Icon name="close"/></button>
      </>}
    </div>
    {enabled && tool && <span className={css.toolHint} role="status">{hint}</span>}
  </div>
}

export default function ReaderTools({ t, count, mode, enabled, setEnabled, changeView, disabled }) {
  const [menu,setMenu] = useState(false)
  const id = useId()
  const root = useRef(null)
  const view = useRef(null)
  useEffect(() => {
    if (!menu) return
    const panel = document.getElementById(id)
    if (panel && panel.getBoundingClientRect().bottom > window.innerHeight - 14) {
      panel.scrollIntoView({block:'nearest',behavior:'instant'})
    }
    const outside = event => {
      if (!root.current?.contains(event.target)) setMenu(false)
    }
    const escape = event => {
      if (event.key !== 'Escape') return
      setMenu(false)
      view.current?.focus({preventScroll:true})
    }
    document.addEventListener('keydown',escape)
    document.addEventListener('pointerdown',outside,true)
    document.addEventListener('focusin',outside)
    return () => {
      document.removeEventListener('keydown',escape)
      document.removeEventListener('pointerdown',outside,true)
      document.removeEventListener('focusin',outside)
    }
  },[menu,id])

  const options = [['single',t.single,'book'],['all',t.expand,'stack'],['focus',t.focus,'focus'],['review',t.title,'saved']]
  return <div ref={root} className={css.readerTools} data-reader-tools="">
    <button type="button" title={t.marks} aria-label={t.marks} className={css.key}
      aria-pressed={enabled} disabled={disabled} data-active={enabled || undefined}
      onClick={()=>{setMenu(false);setEnabled(!enabled)}}>
      <Icon name="mark"/><span>{t.marks}</span>
    </button>
    <button type="button" ref={view} title={t.view} aria-label={t.view} className={css.key}
      aria-expanded={menu} aria-controls={menu?id:undefined} disabled={disabled}
      data-active={mode!=='single' || undefined} onClick={()=>setMenu(!menu)}>
      <Icon name={mode==='focus'?'focus':mode==='review'?'saved':'stack'}/><span>{t.view}</span><Icon name="down"/>
    </button>
    {menu && <div className={css.popover+' '+css.modes} id={id} role="group" aria-label={t.view}>
      <strong>{t.view}</strong>
      {options.map(([key,label,icon])=>
        <button key={key} aria-label={label} aria-pressed={mode===key}
          onClick={()=>{changeView(key);setMenu(false);view.current?.focus({preventScroll:true})}}>
          <Icon name={icon}/>{label}{key==='review' && <b>{count}</b>}
          {mode===key && <i><Icon name="check"/></i>}
        </button>)}
    </div>}
  </div>
}
