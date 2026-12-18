import { useEffect, useRef, useState, useId } from 'react'
import { colors, styles } from '@/lib/caaMarks.mjs'
import css from './reader.module.css'

export function Icon({ name }) {
  const paths = {
    down:'m6 9 6 6 6-6', book:'M12 5Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 1z M12 5v15',
    stack:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    saved:'M5 3h14v18l-7-4-7 4z M9 8h6M9 12h5',
    lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    file:'M6 2h8l5 5v15H5V2z M14 2v6h5 M9 12h6 M9 16h4',
    mark:'m14 3 7 7-10 10-7-7z M6 15l-3 4v2h4l2-3 M14 21h7 M10 7l7 7',
    pen:'M4 20h4L21 7l-4-4L4 16z M14 6l4 4',
    note:'M4 3h16v13l-5 5H4z M8 8h8 M8 12h6 M14 21v-6h6',
    close:'m6 6 12 12M18 6 6 18', bin:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
    undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2', back:'M20 12H4m7-7-7 7 7 7', check:'m5 12 4 4L19 6',
  }
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

export function MarkOptions({ t, color, style, setColor, setStyle }) {
  return <>
    <div className={css.palette} role="group" aria-label={t.color}>
      {colors.map((c,i)=><button key={c} title={t.colors[i]} aria-label={t.colors[i]} aria-pressed={c===color}
        data-color={c} onClick={()=>setColor(c)}><i>{color===c && <Icon name="check"/>}</i></button>)}
    </div>
    <div className={css.choices} data-color={color} role="group" aria-label={t.line}>
      {styles.map((s,i)=><button key={s} aria-label={t.styles[i]} title={t.styles[i]} aria-pressed={s===style}
        onClick={()=>setStyle(s)}><span aria-hidden="true" data-style={s}>A</span></button>)}
    </div>
  </>
}

export default function ReaderTools({ t, count, mode, enabled, setEnabled, defaults, setDefaults, changeView, disabled, undo }) {
  const [menu,setMenu] = useState(null)
  const id = useId()
  const root = useRef(null)
  const marker = useRef(null)
  const view = useRef(null)

  useEffect(() => {
    if (!menu) return
    const panel = document.getElementById(id)
    if (panel && panel.getBoundingClientRect().bottom > window.innerHeight - 14) {
      panel.scrollIntoView({block:'nearest',behavior:'instant'})
    }
    const outside = event => {
      if (!root.current?.contains(event.target)) setMenu(null)
    }
    const escape = event => {
      if (event.key !== 'Escape') return
      setMenu(null)
      const trigger = menu==='mark' ? marker : view
      trigger.current?.focus({preventScroll:true})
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

  function toggle(target) {
    if (menu===target) return setMenu(null)
    if (target==='mark') setEnabled(true)
    setMenu(target)
  }
  function choose(changes) {
    setEnabled(true)
    setDefaults(prev=>({...prev,...changes}))
  }
  const options = [['single',t.single,'book'],['all',t.expand,'stack'],['review',t.title,'saved']]
  return <div ref={root} className={css.readerTools} data-reader-tools="">
    {[
      ['mark',t.marks,marker,'mark',enabled],
      ['view',t.view,view,'stack',mode!=='single'],
    ].map(([key,title,ref,art,active])=>
      <button key={key} type="button" ref={ref} title={title} aria-label={title} className={css.key}
        aria-pressed={key==='mark'?enabled:undefined} aria-expanded={menu===key} aria-controls={menu===key?id:undefined} disabled={disabled}
        data-active={active || undefined} onClick={()=>toggle(key)}>
        <Icon name={art}/><span>{title}</span><Icon name="down"/>
      </button>)}
    {menu==='mark' && <div className={css.popover} id={id} role="group" aria-label={t.marks}>
      <div className={css.menuHead}>
        <button className={css.switchRow} role="switch" aria-checked={enabled} onClick={()=>setEnabled(!enabled)}>
          <Icon name="mark"/>{t.enable}<i className={css.switch} />
        </button>
        <button aria-label={t.close} onClick={()=>{setMenu(null); marker.current?.focus({preventScroll:true})}}><Icon name="close"/></button>
      </div>
      <MarkOptions t={t} color={defaults.color} style={defaults.style}
        setColor={color=>choose({color})} setStyle={style=>choose({style})}/>
      <button className={css.withNote} aria-pressed={defaults.withNote}
        onClick={()=>{choose({withNote:!defaults.withNote}); setMenu(null)}}>
        <Icon name="note"/>{t.withNote}<i>{defaults.withNote && <Icon name="check"/>}</i>
      </button>
      {undo && <button className={css.undo} onClick={()=>{setMenu(null);undo()}}><Icon name="undo"/>{t.undoLast}</button>}
      <p className={css.hint}>{enabled?t.select:t.off}</p>
    </div>}
    {menu==='view' && <div className={css.popover+' '+css.modes} id={id} role="group" aria-label={t.view}>
      <strong>{t.view}</strong>
      {options.map(([key,label,icon])=>
        <button key={key} aria-label={label} aria-pressed={mode===key}
          onClick={()=>{changeView(key); setMenu(null); view.current?.focus({preventScroll:true})}}>
          <Icon name={icon}/>{label}{key==='review' && <b>{count}</b>}
          {mode===key && <i><Icon name="check"/></i>}
        </button>)}
    </div>}
  </div>
}
