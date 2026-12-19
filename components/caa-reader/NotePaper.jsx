import { useRef } from 'react'
import css from './reader.module.css'

// Keep the whole paper reachable on narrow screens, including when a saved
// desktop position would put it beyond the edge of a resized scan.
export function paperPosition(base,x,y,folded) {
  const width = folded ? 42 : Math.min(172,innerWidth*.4)
  const height = folded ? 32 : 68
  return {
    x:Math.max(9,Math.min(base.width-width+3,x)),
    y:Math.max(base.top+8,Math.min(base.bottom-height,y)),
  }
}

export default function NotePaper({mark,base,edit,move,editing,label,dragHint,paper,folded,top,pinned}) {
  const gesture = useRef(null)
  const suppress = useRef(false)

  function start(e) {
    if (e.button!==0 || !e.isPrimary || gesture.current) return
    const button = e.currentTarget
    const node = pinned ? button.parentElement : button
    const box = button.getBoundingClientRect()
    const root = button.closest('[data-annotation-root]')
    const parent = root.getBoundingClientRect()
    suppress.current = false
    gesture.current = {node,root,id:e.pointerId,x:e.clientX,y:e.clientY,
      left:box.left-parent.left+6,top:box.top-parent.top+4,
      grabX:e.clientX-box.left,grabY:e.clientY-box.top}
    button.setPointerCapture(e.pointerId)
  }

  function drag(e) {
    const g = gesture.current
    if (!g || g.id!==e.pointerId) return
    if (!g.pos && Math.hypot(e.clientX-g.x,e.clientY-g.y)<5) return
    suppress.current = true
    const parent = g.root.getBoundingClientRect()
    g.pos = paperPosition(base,e.clientX-parent.left-g.grabX+6,e.clientY-parent.top-g.grabY+4,folded)
    g.node.dataset.dragging = ''
    g.node.style.translate = (g.pos.x-g.left)+'px '+(g.pos.y-g.top)+'px'
  }

  function commit(pos) {
    move(mark,{dx:(pos.x-base.x)/base.scaleX,dy:(pos.y-base.y)/base.scaleY})
  }

  function finish(e,cancel=false) {
    const g = gesture.current
    if (!g || (e.pointerId!=null && e.pointerId!==g.id)) return
    if (!cancel) drag(e)
    gesture.current = null
    if (e.currentTarget.hasPointerCapture(g.id)) e.currentTarget.releasePointerCapture(g.id)
    g.node.style.removeProperty('translate')
    delete g.node.dataset.dragging
    if (!cancel && g.pos) commit(g.pos)
  }

  function key(e) {
    if (e.key==='Escape') return finish(e,true)
    const delta = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if (!delta || gesture.current || e.metaKey || e.ctrlKey || e.altKey) return
    e.preventDefault()
    if (e.repeat || editing) return
    const box = e.currentTarget.getBoundingClientRect()
    const parent = e.currentTarget.closest('[data-annotation-root]').getBoundingClientRect()
    const step = e.shiftKey ? 32 : 8
    commit(paperPosition(base,box.left-parent.left+6+delta[0]*step,box.top-parent.top+4+delta[1]*step,folded))
  }

  return <button type="button" className={css.slip} style={{top}} data-paper={paper} data-folded={folded||undefined}
    data-note-id={mark.id} aria-haspopup="dialog" aria-label={label+' · '+mark.note.slice(0,90)}
    aria-description={dragHint} title={dragHint} aria-disabled={editing} tabIndex={editing?-1:0}
    onPointerDown={editing?undefined:start} onPointerMove={drag} onPointerUp={e=>finish(e)}
    onLostPointerCapture={e=>finish(e,true)} onPointerCancel={e=>finish(e,true)} onKeyDown={key}
    onClick={e=>{
      e.stopPropagation()
      if (editing || (e.detail && suppress.current)) return
      edit(mark,e.currentTarget.getBoundingClientRect(),true)
    }}>
    {/* Generated text leaves the lesson's headings and quote anchors unchanged. */}
    <span dir="auto" data-preview={mark.note.slice(0,140)}/>
  </button>
}
