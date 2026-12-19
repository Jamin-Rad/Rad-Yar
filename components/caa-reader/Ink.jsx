import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { pointLocation, pointMark, paragraphMark, dimUnmarked, readBlocks, rectsFor, selectionMark } from './ranges'
import css from './reader.module.css'

function NoteSlip({block, mark, edit, editing, label, top, paper, folded}) {
  // Interactive figures can replace the paragraph's entire textContent on tab
  // change. Keep React's portal target independent of those reconciliations.
  const [host] = useState(()=>document.createElement('span'))
  useLayoutEffect(()=>{
    host.style.display = 'contents'
    host.setAttribute('data-print-exclude','')
    return ()=>host.remove()
  },[host])
  useLayoutEffect(()=>{
    if (top==null && host.parentNode!==block) block.append(host)
  })
  const button = <button data-paper={paper} data-folded={folded||undefined} style={{top}} type="button" className={css.slip} aria-label={label+' · '+mark.note.slice(0,90)}
      aria-haspopup="dialog" disabled={editing} onClick={event=>{
        event.stopPropagation()
        edit(mark,event.currentTarget.getBoundingClientRect(),true)
      }}>
      {/* Generated text keeps the lesson's headings and quote anchors unchanged. */}
      <span dir="auto" data-preview={mark.note.slice(0,140)}/>
    </button>
  return top==null ? createPortal(button,host) : button
}

export default function Ink({ enabled, tool, root, marks, edit, apply, invalid, label, editing, activeNote, focus, paper, folded }) {
  const [lines, setLines] = useState([])
  const layer = useRef(null)
  const [wide,setWide] = useState(false)
  useLayoutEffect(()=>{
    const media = matchMedia('(min-width:1100px)')
    const update = ()=>setWide(media.matches)
    update()
    media.addEventListener('change',update)
    return ()=>media.removeEventListener('change',update)
  },[])
  const pins = lines.filter(line=>line.point)
  const slips = lines.filter(line=>line.noteBlock).sort((a,b)=>a.y-b.y)
  const margin = wide && slips.length>0
  let bottom = 0
  const notes = slips.map(({mark,noteBlock,y})=>{
    const top = Math.max(bottom,y-8)
    bottom = top+(folded?50:96)
    return <NoteSlip key={mark.id} block={noteBlock} top={margin?top:undefined} {...{mark,edit,editing,label,paper,folded}}/>
  })
  useLayoutEffect(()=>{
    if (!margin) return
    root.style.minHeight = bottom+'px'
    return ()=>{root.style.minHeight=''}
  },[root,margin,bottom])

  useEffect(() => {
    if (!marks.length) { setLines([]); return }
    let frame, clearFocus
    function paint() {
      const parent = root.getBoundingClientRect()
      const chapters = new Map()
      const coverage = focus ? new Map() : null
      const result = []
      for (const mark of marks) {
        const chapter = document.getElementById(mark.chapter)
        if (!chapter || chapter.hidden || !root.contains(chapter)) continue
        const first = mark.anchors[0]
        if (first.type==='point') {
          const pos = pointLocation(chapter,first)
          if (pos) result.push({mark,point:true,x:pos.left-parent.left,y:pos.top-parent.top,
            right:parent.right-pos.left<200,above:parent.bottom-pos.top<85})
          continue
        }
        if (!chapters.has(chapter)) chapters.set(chapter, readBlocks(chapter))
        const rects = mark.anchors.flatMap(a => rectsFor(a, chapters.get(chapter),coverage))
        rects.forEach((rect,i) => result.push({
          mark, noteBlock: !i && mark.note && rect.block,
          x: rect.left-parent.left, y: rect.top-parent.top, width: rect.width, height: rect.height,
        }))
      }
      clearFocus?.()
      if (focus && result.some(item=>!item.point)) {
        for (const chapter of root.querySelectorAll('[data-lesson-chapter]:not([hidden])')) {
          if (!chapters.has(chapter)) chapters.set(chapter,readBlocks(chapter))
        }
        clearFocus = dimUnmarked(chapters,coverage)
      }
      setLines(result)
    }
    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(paint)
    }
    const observer = new MutationObserver(list => {
      if (list.some(change => !layer.current?.contains(change.target))) schedule()
    })
    observer.observe(root, { subtree:true, childList:true, characterData:true, attributes:true,
      attributeFilter:['class','hidden','open','aria-selected','aria-hidden','aria-valuetext'] })
    const resize = new ResizeObserver(schedule)
    resize.observe(root)
    root.querySelectorAll('[data-lesson-chapter]').forEach(node => resize.observe(node))
    root.addEventListener('load',schedule,true)
    root.addEventListener('scroll',schedule,true)
    document.fonts?.addEventListener('loadingdone',schedule)
    window.addEventListener('resize',schedule)
    schedule()
    return () => {
      clearFocus?.()
      observer.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
      root.removeEventListener('load',schedule,true)
      root.removeEventListener('scroll',schedule,true)
      document.fonts?.removeEventListener('loadingdone',schedule)
      window.removeEventListener('resize',schedule)
    }
  },[root,marks,focus,margin,folded])

  // Keep the gesture intact while an earlier mark finishes saving or reflows.
  const current = useRef(null)
  useLayoutEffect(() => {
    current.current = {marks, lines, apply, edit, invalid}
  })

  useEffect(() => {
    if (!enabled || editing || (tool && tool!=='note')) return
    let timer, dragging = false, touch = false
    function capture() {
      const selection = window.getSelection()
      if (dragging || !selection?.rangeCount || selection.isCollapsed || !root.contains(selection.anchorNode)) return
      const range = selection.getRangeAt(0)
      const {marks, apply, invalid} = current.current
      const mark = selectionMark(root,range,marks)
      if (!mark || mark.anchors.length > 24 || mark.anchors.reduce((n,a)=>n+a.quote.length,0)>3000) {
        invalid()
        return
      }
      const rect = range.getBoundingClientRect()
      selection.removeAllRanges()
      apply(mark,rect)
    }
    function schedule(delay) {
      clearTimeout(timer)
      timer = setTimeout(capture,delay)
    }
    function change() {
      // Leave time for native handles on touch screens and Shift+Arrow on keyboards.
      if (!dragging) schedule(touch ? 900 : 450)
    }
    function down(e) {
      clearTimeout(timer)
      dragging = true
      touch = e.pointerType === 'touch'
    }
    function up() {
      if (!dragging) return
      dragging = false
      schedule(touch ? 900 : 20)
    }
    root.addEventListener('pointerdown',down)
    document.addEventListener('pointerup',up)
    document.addEventListener('pointercancel',up)
    document.addEventListener('selectionchange',change)
    return () => {
      clearTimeout(timer)
      root.removeEventListener('pointerdown',down)
      document.removeEventListener('pointerup',up)
      document.removeEventListener('pointercancel',up)
      document.removeEventListener('selectionchange',change)
    }
  },[root,editing,enabled,tool])

  useEffect(() => {
    if (editing) return
    function press(event) {
      if (event.detail>1 || !window.getSelection()?.isCollapsed) return
      const target = event.target
      if (target.closest('button,a,summary,input,textarea,select,[role="tab"]') &&
        !(tool==='note' && target.closest('figure,img') && !target.closest('a,figcaption,[role="tab"]'))) return
      const {lines, marks, edit, apply, invalid} = current.current
      const rect = {left:event.clientX,top:event.clientY,bottom:event.clientY,width:0}
      if (tool==='note') {
        const chapter = target.closest('[data-lesson-chapter]') ||
          [...root.querySelectorAll('[data-lesson-chapter]:not([hidden])')].find(el=>{
            const r = el.getBoundingClientRect()
            return rect.top>=r.top && rect.top<=r.bottom
          })
        if (!chapter) return
        event.preventDefault()
        event.stopPropagation()
        apply(pointMark(chapter,target,rect.left,rect.top),rect)
        return
      }
      const parent = root.getBoundingClientRect()
      const x = event.clientX - parent.left, y = event.clientY - parent.top
      const line = lines.findLast(r => !r.point && x>=r.x && x<=r.x+r.width && y>=r.y-3 && y<=r.y+r.height+4)
      if (line && marks.includes(line.mark)) {
        if (tool==='erase' || tool==='sample') apply(line.mark,rect)
        else edit(line.mark,rect)
      } else if (tool==='paragraph') {
        const mark = paragraphMark(root,target,marks)
        if (!mark) return
        if (mark.anchors.length>24 || mark.anchors.reduce((n,a)=>n+a.quote.length,0)>3000) invalid()
        else apply(mark,rect)
      }
    }
    root.addEventListener('click',press,true)
    return ()=>root.removeEventListener('click',press,true)
  },[root,editing,tool])

  return <>
    {createPortal(<div data-ink={marks.length || undefined} ref={layer} data-tool={tool||undefined} className={css.layer} data-margin={margin||undefined} data-folded={folded||undefined} data-print-exclude="">
      {lines.map(({mark,x,y,width,height,point},index) => !point &&
        <div key={index} data-current={activeNote===mark.id||undefined} data-color={mark.color} className={css.stroke} data-style={mark.style}
          style={{left:x,top:y,width,height}}/>)}
      {pins.map(({mark,x,y,right,above})=>
        <div key={mark.id} className={css.pin} data-current={activeNote===mark.id||undefined}
          data-right={right||undefined} data-above={above||undefined} style={{left:x,top:y}}>
          <button type="button" className={css.slip} data-paper={paper} data-folded={folded||undefined}
            disabled={editing} aria-haspopup="dialog" aria-label={label+' · '+mark.note.slice(0,90)}
            onClick={e=>edit(mark,e.currentTarget.getBoundingClientRect(),true)}>
            <span dir="auto" data-preview={mark.note.slice(0,140)}/>
          </button>
        </div>)}
      {margin && notes}
    </div>,root)}
    {!margin && notes}
  </>
}
