import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { readBlocks, rectsFor, selectionMark } from './ranges'
import css from './reader.module.css'

export default function Ink({ enabled, root, marks, edit, apply, invalid, label, editing }) {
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

  // Keep the gesture intact while an earlier mark finishes saving or reflows.
  const current = useRef(null)
  useLayoutEffect(() => {
    current.current = {marks, lines, apply, edit, invalid}
  })

  useEffect(() => {
    if (!enabled || editing) return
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
  },[root,editing,enabled])

  useEffect(() => {
    if (editing) return
    let tap
    function cancelTap() { clearTimeout(tap) }
    function press(event) {
      if (event.detail > 1 || event.target.closest('button,a,summary') || !window.getSelection()?.isCollapsed) return
      const parent = root.getBoundingClientRect()
      const x = event.clientX - parent.left, y = event.clientY - parent.top
      const {lines} = current.current
      const line = lines.find(r => x>=r.x && x<=r.x+r.width && y>=r.y-2 && y<=r.y+r.height+2)
      if (!line) return
      const rect = {left:event.clientX,top:event.clientY,bottom:event.clientY,width:0}
      function activate() {
        if (line.mark.note) current.current.edit(line.mark,rect,true)
        else if (enabled) current.current.apply(line.mark,rect)
      }
      // The first click of a double-click must not delete the word before
      // the browser selects it. Let capture handle that selection once.
      if (enabled && event.pointerType !== 'touch') tap = setTimeout(activate,260)
      else activate()
    }
    root.addEventListener('pointerdown',cancelTap)
    root.addEventListener('click',press)
    return () => {
      cancelTap()
      root.removeEventListener('pointerdown',cancelTap)
      root.removeEventListener('click',press)
    }
  },[root,enabled,editing])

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
