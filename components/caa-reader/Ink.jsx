import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { pointLocation, pointMark, paragraphMark, dimUnmarked, readBlocks, rectsFor, selectionMark } from './ranges'
import Drawing, { SavedStroke } from './Drawing'
import useEraser from './useEraser'
import { tools } from '@/lib/caaDrawing.mjs'
import NotePaper, { paperPosition } from './NotePaper'
import css from './reader.module.css'

function NoteSlip({block,top,...props}) {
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
  const button = <NotePaper {...props} top={top}/>
  return top==null ? createPortal(button,host) : button
}

export default function Ink({ enabled, tool, color, root, marks, edit, move, dragHint, apply, invalid, erase, adjust, t, label, editing, activeNote, focus, paper, folded }) {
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
  const shared = {edit,move,dragHint,editing,label,paper,folded}
  const pins = lines.filter(line=>line.point)
  const slips = lines.filter(line=>line.noteBlock).sort((a,b)=>a.y-b.y)
  const margin = wide && slips.length>0
  let bottom = 0
  const notes = slips.map(({mark,noteBlock,y,base})=>{
    if (mark.anchors[0].placement) return null
    const top = Math.max(bottom,y-8)
    bottom = top+(folded?50:96)
    return <NoteSlip key={mark.id} block={noteBlock} top={margin?top:undefined} {...shared} mark={mark} base={base}/>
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
        function note(pos) {
          const bounds = chapter.getBoundingClientRect()
          // Scale offsets with the scan. For prose keep vertical spacing
          // relative to the source line even when the chapter reflows.
          const base = {x:pos.left-parent.left,y:pos.top-parent.top,width:parent.width,
            top:bounds.top-parent.top,bottom:bounds.bottom-parent.top,
            scaleX:pos.image?.width || parent.width,scaleY:pos.image?.height || 1}
          const offset = first.placement
          if (offset) {
            const pin = paperPosition(base,base.x+offset.dx*base.scaleX,base.y+offset.dy*base.scaleY,folded)
            result.push({mark,point:true,base,...pin})
          } else if (first.type==='point') {
            result.push({mark,point:true,base,x:base.x,y:base.y,
              right:parent.right-pos.left<200,above:parent.bottom-pos.top<85})
          }
          return base
        }
        if (first.type==='drawing') {
          const pos = pointLocation(chapter,first)
          if (pos) result.push({mark,drawing:true,x:pos.left-parent.left,y:pos.top-parent.top,
            sx:pos.width/first.size[0],sy:pos.height/first.size[1]})
          continue
        }
        if (first.type==='point') {
          const pos = pointLocation(chapter,first)
          if (pos) note(pos)
          continue
        }
        if (!chapters.has(chapter)) chapters.set(chapter, readBlocks(chapter))
        const rects = mark.anchors.flatMap(a => rectsFor(a, chapters.get(chapter),coverage))
        const base = mark.note && rects.length ? note(rects[0]) : null
        rects.forEach((rect,i) => result.push({
          mark, base, noteBlock: !i && mark.note && rect.block,
          x: rect.left-parent.left, y: rect.top-parent.top, width: rect.width, height: rect.height,
        }))
      }
      clearFocus?.()
      if (focus && result.some(item=>!item.point && !item.drawing)) {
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
  const [cloud,setCloud] = useState(null)
  useEraser(root,tool==='erase' && !editing,current)
  useLayoutEffect(()=>{
    if (tool!=='cloud') setCloud(null)
    if (!tool || root.hasAttribute('data-no-zoom')) return
    if (!['note','erase',...tools].includes(tool)) return
    root.setAttribute('data-no-zoom','')
    return ()=>root.removeAttribute('data-no-zoom')
  },[root,tool])
  useLayoutEffect(() => {
    current.current = {marks, lines, apply, edit, invalid, erase, adjust}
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
      if (tool==='erase' || tools.includes(tool) || target.closest('[data-note-id]')) return
      if (target.closest('button,a,summary,input,textarea,select,[role="tab"]') &&
        !(tool==='note' && (target.closest('img') || target.closest('button,a')?.querySelector('img')) && !target.closest('figcaption,[role=tab]'))) return
      const {lines, marks, edit, apply, invalid} = current.current
      const rect = {left:event.clientX,top:event.clientY,bottom:event.clientY,width:0}
      const drawingId = target.dataset.drawingId
      if (drawingId) {
        const drawing = marks.find(m=>m.id===drawingId)
        if (!drawing) return
        if (tool==='sample') apply(drawing,rect)
        else edit(drawing,rect)
        return
      }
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
      const line = lines.findLast(r => !r.point && !r.drawing && x>=r.x && x<=r.x+r.width && y>=r.y-3 && y<=r.y+r.height+4)
      if (line && marks.includes(line.mark)) {
        if (tool==='sample') apply(line.mark,rect)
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
      {lines.map(({mark,x,y,width,height,point,drawing},index) => !point && !drawing &&
        <div key={index} data-erase-id={tool==='erase' && !mark.note?mark.id:undefined} data-current={activeNote===mark.id||undefined} data-color={mark.color} className={css.stroke} data-style={mark.style}
          style={{left:x,top:y,width,height}}/>)}
      <svg className={css.sketches} aria-hidden="true" data-selectable={!tool || tool==='erase' || tool==='sample' || undefined}>
        {lines.map(line=>line.drawing && <SavedStroke key={line.mark.id} {...line} current={current}
          selectable={!editing && tool==='cloud'} selected={tool==='cloud' && cloud===line.mark.id} setCloud={setCloud} hint={t.adjust}/>)}
        <Drawing {...{root,tool,color,current,editing,setCloud}}/>
      </svg>
      {pins.map(({mark,x,y,right,above,base})=>
        <div key={mark.id} className={css.pin} data-current={activeNote===mark.id||undefined}
          data-right={right||undefined} data-above={above||undefined} style={{left:x,top:y}}>
          <NotePaper {...shared} mark={mark} base={base} pinned/>
        </div>)}
      {margin && notes}
    </div>,root)}
    {!margin && notes}
  </>
}
