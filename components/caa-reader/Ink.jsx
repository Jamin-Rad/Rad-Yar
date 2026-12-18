import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { readBlocks, rectsFor, selectionMark } from './ranges'
import css from './reader.module.css'

export default function Ink({ enabled, root, marks, edit, invalid, label, editing, adjusting }) {
  const [lines, setLines] = useState([])
  const layer = useRef(null)

  useEffect(() => {
    if (!marks.length) { setLines([]); return }
    let frame
    function paint() {
      const parent = root.getBoundingClientRect()
      const chapters = new Map()
      const result = []
      for (const mark of marks) {
        const chapter = document.getElementById(mark.chapter)
        if (!chapter || chapter.hidden || !root.contains(chapter)) continue
        if (!chapters.has(chapter)) chapters.set(chapter, readBlocks(chapter))
        const rects = mark.anchors.flatMap(a => rectsFor(a, chapters.get(chapter)))
        rects.forEach((rect,i) => result.push({
          mark, note: !i && mark.note, margin: rect.margin - rect.left,
          x: rect.left-parent.left, y: rect.top-parent.top, width: rect.width, height: rect.height,
        }))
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
      attributeFilter:['class','hidden','open','aria-selected'] })
    const resize = new ResizeObserver(schedule)
    resize.observe(root)
    root.querySelectorAll('[data-lesson-chapter]').forEach(node => resize.observe(node))
    root.addEventListener('load',schedule,true)
    root.addEventListener('scroll',schedule,true)
    document.fonts?.addEventListener('loadingdone',schedule)
    window.addEventListener('resize',schedule)
    schedule()
    return () => {
      observer.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
      root.removeEventListener('load',schedule,true)
      root.removeEventListener('scroll',schedule,true)
      document.fonts?.removeEventListener('loadingdone',schedule)
      window.removeEventListener('resize',schedule)
    }
  },[root,marks])

  useEffect(() => {
    if (!enabled || (editing && !adjusting)) return
    let timer, dragging = false
    function capture() {
      clearTimeout(timer)
      const selection = window.getSelection()
      if (dragging || !selection?.rangeCount || selection.isCollapsed || !root.contains(selection.anchorNode)) return
      const range = selection.getRangeAt(0)
      const mark = selectionMark(root,range)
      if (!mark || mark.anchors.length > 24 || mark.anchors.reduce((n,a)=>n+a.quote.length,0)>3000) {
        invalid()
        return
      }
      const existing = marks.find(m => m.chapter === mark.chapter && m.anchors.length === mark.anchors.length &&
        m.anchors.every((a,i) => a.quote === mark.anchors[i].quote && a.block === mark.anchors[i].block &&
          a.offset === mark.anchors[i].offset && a.tabs.join() === mark.anchors[i].tabs.join()))
      edit(existing || mark, range.getBoundingClientRect())
    }
    function change() {
      clearTimeout(timer)
      timer = setTimeout(capture,400)
    }
    function down() { dragging = true }
    function up(e) {
      dragging = false
      clearTimeout(timer)
      timer = setTimeout(capture,e.pointerType === 'touch' ? 350 : 30)
    }
    // Native selection handles can still move after the first long press.
    if (adjusting) {
      document.addEventListener('selectionchange',change)
      return () => {
        clearTimeout(timer)
        document.removeEventListener('selectionchange',change)
      }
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
  },[root,marks,editing,adjusting,enabled,edit,invalid])

  useEffect(() => {
    if (editing) return
    function press(event) {
      if (event.target.closest('button,a,summary') || !window.getSelection()?.isCollapsed) return
      const parent = root.getBoundingClientRect()
      const x = event.clientX - parent.left, y = event.clientY - parent.top
      const line = lines.find(r => x>=r.x && x<=r.x+r.width && y>=r.y-2 && y<=r.y+r.height+2)
      if (line && (enabled || line.mark.note)) edit(line.mark,{left:event.clientX,top:event.clientY,bottom:event.clientY,width:0},!!line.mark.note)
    }
    root.addEventListener('click',press)
    return () => root.removeEventListener('click',press)
  },[root,lines,enabled,editing,edit])

  return createPortal(<div data-ink={marks.length || undefined} ref={layer} className={css.layer} data-print-exclude="">
    {lines.map(({mark,x,y,width,height,note,margin},index) =>
      <div key={index} data-color={mark.color} className={css.stroke} data-style={mark.style}
        style={{left:x,top:y,width,height}}>
        {note && <button className={css.pin} style={{left:margin}} type="button" aria-label={label} title={label}
          onClick={event=>{if (!editing) edit(mark,event.currentTarget.getBoundingClientRect(),true)}}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 3h16v13l-5 5H4zM8 8h8M8 12h6M14 21v-6h6" /></svg>
        </button>}
      </div>)}
  </div>,root)
}
