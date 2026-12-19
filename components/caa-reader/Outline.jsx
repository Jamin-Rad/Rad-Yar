import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { locate } from '@/lib/caaMarks.mjs'
import { pointElement, readBlocks } from './ranges'
import { DrawingPreview } from './Drawing'
import Visual from './Visual'
import css from './reader.module.css'

const heading = 'h2,h3,h4,h5,h6,dt'
const order = (a,b)=>a.anchor.block-b.anchor.block || (a.offset??0)-(b.offset??0)

// Resolve every anchor before changing the DOM. Even an excerpt inserted
// earlier in the chapter could otherwise change the index of a point note.
function chapterSlots(chapter,marks) {
  const blocks = readBlocks(chapter)
  const groups = new Map()
  for (const mark of marks) {
    if (mark.chapter!==chapter.id) continue
    mark.anchors.forEach((anchor,index)=>{
      const tool = anchor.tool && [...chapter.querySelectorAll('[data-learning-tool]')]
        .find(node=>node.dataset.learningTool===anchor.tool)
      const hit = locate(anchor,blocks)
      const point = anchor.type && pointElement(chapter,anchor)
      // Summary details start collapsed when the lesson is mounted again.
      const summary = chapter.id==='takehome' && anchor.quote &&
        [...chapter.querySelectorAll('[id^="caa-take-home-detail-"]')]
          .find(el=>el.textContent.includes(anchor.quote))?.closest('li')
      const source = summary || hit?.block.el || point
      // An explorer may only mount its first tab. Resolve saved tabs from
      // their own labels and visuals, never from that default tab's content.
      const tabbed = tool && anchor.tabs.length>0
      const target = (tabbed ? tool : source || tool) || chapter
      const append = !target.matches('p,li,dd,td,blockquote,'+heading)
      if (!groups.has(target)) groups.set(target,{target,append,items:[]})
      const tab = tabbed ? tool.querySelector('[role=tablist]')?.children[anchor.tabs.at(-1)] : null
      const label = tab?.textContent.trim() || target.closest('li')?.querySelector('button strong')?.textContent
      groups.get(target).items.push({mark,index,anchor,label,offset:hit?.at,tabbed})
    })
  }
  return [...groups.values()]
}

// An excerpt keeps its ancestors and their labels, not neighbouring cards,
// term rows, empty callouts or the other half of a comparison.
function arrange(root,marks) {
  const hidden = [], slots = [], single = []
  for (const chapter of root.querySelectorAll('[data-lesson-chapter]')) {
    const path = new Set()
    const replacements = new Set()
    for (const {target,append,items} of chapterSlots(chapter,marks)) {
      const host = document.createElement(append?'div':target.localName)
      host.dataset.excerpt = ''
      if (append) {
        host.className=css.otherTabs
        target.append(host)
      } else {
        replacements.add(target)
        host.className=target.className
        target.after(host)
      }
      for (let node=host;node && node!==chapter.parentElement;node=node.parentElement) path.add(node)
      const seen = new Set()
      items.sort(order)
      for (const item of items) {
        const {anchor,tabbed} = item
        item.visuals = tabbed ? anchor.visual.split(',').filter(name=>name && !seen.has(name)) : []
        item.visuals.forEach(name=>seen.add(name))
      }
      slots.push({host,items,append,Wrapper:append?'div':'span'})
    }
    for (const node of path) {
      if (node.hasAttribute('data-excerpt')) continue
      const kept = []
      for (const child of node.children) {
        const label = child.matches(heading+',summary,strong,header') ||
          (node.matches('aside,header') && child.matches('span'))
        if (path.has(child) || (label && !replacements.has(child))) {
          kept.push(child)
          if (child.matches('header') && !path.has(child)) {
            for (const p of child.querySelectorAll('p')) hidden.push(p)
          }
        } else hidden.push(child)
      }
      if (kept.length===1 && node.children.length>1) single.push(node)
    }
  }
  for (const el of hidden) el.setAttribute('data-trimmed','')
  for (const el of single) el.setAttribute('data-single-branch','')
  return {slots,clear(){
    for (const {host} of slots) host.remove()
    for (const el of hidden) el.removeAttribute('data-trimmed')
    for (const el of single) el.removeAttribute('data-single-branch')
  }}
}

export default function Outline({lesson,marks,t,jump,edit,editing,notes,lang}) {
  const container = useRef(null)
  const [slots,setSlots] = useState([])
  const chapters = useMemo(()=>new Set(marks.map(mark=>mark.chapter)),[marks])
  useLayoutEffect(()=>{
    const root = container.current
    let current
    // A mobile dialog only has geometry after showModal() in the parent.
    const frame = requestAnimationFrame(()=>{
      current = arrange(root,marks)
      setSlots(current.slots)
      root.dataset.ready = ''
    })
    return ()=>{
      cancelAnimationFrame(frame)
      current?.clear()
      delete root.dataset.ready
    }
  },[marks])
  return <div ref={container} className={css.outline}>
    {lesson(chapters)}
    {slots.map(({host,items,append,Wrapper},i)=>createPortal(items.map(({anchor,mark,index,label,visuals},n)=>
      <Wrapper className={css.fragment} data-color={mark.color} key={mark.id+'-'+index}>
        {label && label!==items[n-1]?.label && <strong>{label}</strong>}
        {append && anchor.heading && anchor.heading!==label && anchor.heading!==anchor.quote &&
          anchor.heading!==items[n-1]?.anchor.heading && <strong>{anchor.heading}</strong>}
        {anchor.type==='drawing' && <button type="button" className={css.sketchLink}
          title={t.original} aria-label={t[anchor.kind]+' · '+t.original} disabled={editing} onClick={()=>jump(mark)}>
          <DrawingPreview anchor={anchor} color={mark.color}/>{t[anchor.kind]}
        </button>}
        {anchor.quote && <button type="button" className={css.quote} title={t.original}
          disabled={editing} onClick={()=>jump(mark)}><span data-style={mark.style}>{anchor.quote}</span></button>}
        {notes && !index && mark.note && <button className={css.memo} type="button" dir="auto"
          disabled={editing} title={t.original} onClick={()=>jump(mark)}>{mark.note}</button>}
        <button type="button" className={css.editQuote} aria-label={t.edit} title={t.edit} disabled={editing}
          onClick={e=>edit(mark,e.currentTarget.getBoundingClientRect())}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 20h4L21 7l-4-4L4 16z M14 6l4 4"/></svg>
        </button>
        {!!visuals.length && <div className={css.visual}>{visuals.map(name=><Visual key={name} name={name} lang={lang}/>)}</div>}
      </Wrapper>),host,i))}
  </div>
}
