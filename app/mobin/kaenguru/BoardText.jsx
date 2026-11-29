'use client'

import {useRef, useState} from 'react'
import styles from './page.module.css'

export default function BoardText({note, stage, interactive, editing, onEdit, onFinish, onMove, onRemove}) {
  const box = useRef(null)
  const drag = useRef(null)
  const [preview, setPreview] = useState(null)
  const [value, setValue] = useState(note.text)
  const position = preview || note
  function bounded(x, y) {
    return {
      x: Math.max(0, Math.min(x, stage.current.clientWidth - box.current.offsetWidth)),
      y: Math.max(0, Math.min(y, stage.current.clientHeight - box.current.offsetHeight)),
    }
  }
  function startDrag(event) {
    if (event.button !== 0 || drag.current) return
    const rect = box.current.getBoundingClientRect()
    drag.current = {id: event.pointerId, dx: event.clientX - rect.left, dy: event.clientY - rect.top}
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function dragPosition(event) {
    const rect = stage.current.getBoundingClientRect()
    return bounded(event.clientX - rect.left - drag.current.dx, event.clientY - rect.top - drag.current.dy)
  }
  function endDrag(event, commit) {
    if (drag.current?.id !== event.pointerId) return
    if (commit) onMove(dragPosition(event))
    drag.current = null
    setPreview(null)
  }
  function moveByKey(event) {
    const delta = {ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1]}[event.key]
    if (!delta) return
    event.preventDefault()
    const step = event.shiftKey ? 10 : 1
    const rect = box.current.getBoundingClientRect()
    const board = stage.current.getBoundingClientRect()
    onMove(bounded(rect.left - board.left + delta[0]*step, rect.top - board.top + delta[1]*step))
  }
  return <div ref={box} className={styles.boardText} data-interactive={interactive}
    style={{'--note-x': position.x+'px', '--note-y': position.y+'px', color: note.color}}>
    {editing ? <textarea autoFocus aria-label="Text auf dem Whiteboard" rows={3} value={value}
      onChange={e=>setValue(e.target.value)} onBlur={e=>onFinish(e.target.value)}
      onKeyDown={e=>{
        if (e.nativeEvent.isComposing) return
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() }
        if (e.key === 'Escape') { e.preventDefault(); onFinish(note.text) }
      }} /> : interactive ? <>
      <button className={styles.moveNote} type="button" aria-label="Text verschieben" title="Ziehen oder mit Pfeiltasten verschieben"
        onPointerDown={startDrag} onPointerMove={e=>{if (drag.current?.id===e.pointerId) setPreview(dragPosition(e))}}
        onPointerUp={e=>endDrag(e,true)} onPointerCancel={e=>endDrag(e,false)} onKeyDown={moveByKey}>✥</button>
      <button className={styles.editNote} type="button" title="Text bearbeiten" onClick={()=>{setValue(note.text); onEdit()}}>{note.text}</button>
      <button className={styles.deleteNote} type="button" aria-label="Text löschen" onClick={onRemove}>×</button>
    </> : <span>{note.text}</span>}
  </div>
}
