import { useEffect } from 'react'

// One pointer gesture is one reversible edit, even when it crosses many lines.
// Hit-test the rendered strokes, including their transparent touch targets.
export default function useEraser(root,active,current) {
  useEffect(()=>{
    if (!active) return
    let drag
    function sample(x,y) {
      for (const el of document.elementsFromPoint(x,y)) {
        const id=el.dataset.eraseId || el.dataset.drawingId
        if (!id || !root.contains(el)) continue
        drag.hits.add(id)
        break
      }
    }
    function sweep(e) {
      if (!drag || drag.pointer!==e.pointerId) return
      const {x,y}=drag
      const dx=e.clientX-x,dy=e.clientY-y
      const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/5))
      const previous=drag.hits.size
      for(let i=1;i<=n;i++) sample(x+dx*i/n,y+dy*i/n)
      if (drag.hits.size!==previous) {
        for(const target of root.querySelectorAll('[data-erase-id],[data-drawing-id]')) {
          if (drag.hits.has(target.dataset.eraseId)) target.setAttribute('data-erasing','')
          if (drag.hits.has(target.dataset.drawingId)) target.parentNode.setAttribute('data-erasing','')
        }
      }
      drag.x=e.clientX
      drag.y=e.clientY
    }
    function start(e) {
      if (drag || !e.isPrimary || e.button!==0 || e.target.closest('[data-note-id],button:not(:has(img)),summary,input,select,textarea,[role=tab],a:not(:has(img))')) return
      if (!e.target.closest('[data-lesson-chapter],[data-drawing-id],[data-erase-id]')) return
      e.preventDefault()
      e.stopPropagation()
      root.setPointerCapture(e.pointerId)
      drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,hits:new Set()}
      sweep(e)
    }
    function cancel(e) {
      if (!drag || (e?.pointerId!=null && drag.pointer!==e.pointerId)) return
      const id=drag.pointer
      drag=null
      if (root.hasPointerCapture(id)) root.releasePointerCapture(id)
      for (const el of root.querySelectorAll('[data-erasing]')) el.removeAttribute('data-erasing')
    }
    function finish(e) {
      if (!drag || e.pointerId!==drag.pointer) return
      sweep(e)
      const items=current.current.marks.filter(m=>drag.hits.has(m.id) && !m.note)
      cancel()
      current.current.erase(items)
    }
    const events={pointerdown:start,pointermove:sweep,pointerup:finish,pointercancel:cancel,lostpointercapture:cancel}
    for (const [name,fn] of Object.entries(events)) root.addEventListener(name,fn,true)
    window.addEventListener('blur',cancel)
    return ()=>{
      for (const [name,fn] of Object.entries(events)) root.removeEventListener(name,fn,true)
      window.removeEventListener('blur',cancel)
      cancel()
    }
  },[root,active,current])
}
