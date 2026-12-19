import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { locate } from '@/lib/caaMarks.mjs'
import { readBlocks } from './ranges'
import css from './reader.module.css'

// Keep the actual chapter components (including interactive figures and tabs).
// Only replace leaf prose, never a heading, figure, caption or control.
const protectedContent = 'figure,figcaption,picture,img,svg,video,canvas,button,a,input,select,summary,[role="img"],[role="heading"],h1,h2,h3,h4,h5,h6,dt,th'
function canTrim(el) {
  return el.matches('p,li,dd,td,blockquote') && !el.closest(protectedContent) &&
    !el.querySelector(protectedContent+',p,li,dd,td,blockquote')
}

function arrange(root,marks) {
  const hidden = [], slots = []
  function insert(el,items,append=false) {
    const host = document.createElement(append?'div':el.localName)
    host.dataset.excerpt = ''
    if (append) {
      host.className=css.otherTabs
      el.append(host)
    } else {
      host.className=el.className
      el.after(host)
    }
    slots.push({host,items})
  }
  for (const chapter of root.querySelectorAll('[data-lesson-chapter]')) {
    const blocks = readBlocks(chapter)
    const groups = new Map(), unmatched = []
    for (const mark of marks) {
      if (mark.chapter!==chapter.id) continue
      mark.anchors.forEach((anchor,index)=>{
        const hit = locate(anchor,blocks)
        const item = {mark,anchor,index,offset:hit?.at}
        if (!hit || !canTrim(hit.block.el)) {
          unmatched.push(item)
          return
        }
        const el = hit.block.el
        if (!groups.has(el)) groups.set(el,[])
        groups.get(el).push(item)
      })
    }
    for (const {el} of blocks) {
      if (!canTrim(el)) continue
      const items = groups.get(el)
      if (items) insert(el,items.sort((a,b)=>a.offset-b.offset))
      if (el.matches('td') && !items) el.setAttribute('data-blank-cell','')
      else el.setAttribute('data-trimmed','')
      hidden.push(el)
    }
    // Never lose a saved passage when its interactive tab isn't currently open.
    if (unmatched.length) insert(chapter,unmatched,true)
  }
  return {slots,clear(){
    for (const {host} of slots) host.remove()
    for (const el of hidden) {
      el.removeAttribute('data-trimmed')
      el.removeAttribute('data-blank-cell')
    }
  }}
}

export default function Outline({lesson,marks,t,jump,edit,editing,notes}) {
  const container = useRef(null)
  const [slots,setSlots] = useState([])
  useLayoutEffect(()=>{
    const root = container.current
    let current
    const observer = new MutationObserver(changes=>{
      if (changes.some(c=>!c.target.parentElement?.closest('[data-excerpt]') &&
        !c.target.closest?.('[data-excerpt]'))) refresh()
    })
    function refresh() {
      observer.disconnect()
      current?.clear()
      current = arrange(root,marks)
      setSlots(current.slots)
      observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','open','aria-selected']})
    }
    // A mobile dialog only has geometry after showModal() in the parent.
    const frame = requestAnimationFrame(refresh)
    return ()=>{cancelAnimationFrame(frame);observer.disconnect();current?.clear()}
  },[marks])
  return <div ref={container} className={css.outline}>
    {lesson}
    {slots.map(({host,items},i)=>createPortal(items.map(({anchor,mark,index})=>
      <span className={css.fragment} data-color={mark.color} key={mark.id+'-'+index}>
        {host.classList.contains(css.otherTabs) && anchor.heading && <strong>{anchor.heading}</strong>}
        {anchor.quote && <button type="button" className={css.quote} title={t.original}
          disabled={editing} onClick={()=>jump(mark)}><span data-style={mark.style}>{anchor.quote}</span></button>}
        {notes && !index && mark.note && <button className={css.memo} type="button" dir="auto"
          disabled={editing} title={t.original} onClick={()=>jump(mark)}>{mark.note}</button>}
        <button type="button" className={css.editQuote} aria-label={t.edit} title={t.edit} disabled={editing || !!mark.pending}
          onClick={e=>edit(mark,e.currentTarget.getBoundingClientRect())}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 20h4L21 7l-4-4L4 16z M14 6l4 4"/></svg>
        </button>
      </span>),host,i))}
  </div>
}
