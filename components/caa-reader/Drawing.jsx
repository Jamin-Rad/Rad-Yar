import { memo, useEffect, useRef, useState } from 'react'
import { addPoint, drawingPath, freehand, tools } from '@/lib/caaDrawing.mjs'
import { pointLocation, pointMark } from './ranges'
import css from './reader.module.css'

export function Stroke({kind,points,color,id}) {
  const marker = kind==='marker'
  const d = drawingPath(kind,points)
  return <g className={css.drawing} data-color={color} data-kind={kind}
    fill="none" stroke="var(--tone)" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} vectorEffect="non-scaling-stroke" strokeWidth={marker?18:kind==='magic'?4:3} opacity={marker ? 0.4 : 1}/>
    {id && <path data-drawing-id={id} d={d} vectorEffect="non-scaling-stroke" stroke="transparent" strokeWidth={marker?18:13}/>}
  </g>
}

export const SavedStroke = memo(function SavedStroke({mark,x,y,sx,sy}) {
  const {kind,points} = mark.anchors[0]
  return <g transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
    <Stroke kind={kind} points={points} color={mark.color} id={mark.id}/>
  </g>
})

export function DrawingPreview({anchor,color}) {
  const xs = anchor.points.map(p=>p[0]), ys = anchor.points.map(p=>p[1])
  const left=Math.min(...xs),top=Math.min(...ys)
  return <svg aria-hidden="true" className={css.drawingPreview}
    viewBox={[left-14,top-14,Math.max(...xs)-left+28,Math.max(...ys)-top+28].join(' ')}>
    <Stroke kind={anchor.kind} points={anchor.points} color={color}/>
  </svg>
}

// Keep transient strokes outside the mark history and the account sync queue.
function Magic({line,forget}) {
  useEffect(()=>{
    const timer=setTimeout(()=>forget(line),3000)
    return ()=>clearTimeout(timer)
  },[line])
  return <g className={css.magic} transform={`translate(${line.x} ${line.y})`}>
    <Stroke {...line}/>
  </g>
}

export default function Drawing({root,tool,color,current,editing}) {
  const [fading,setFading] = useState([])
  const [preview,setPreview] = useState(null)
  const sequence = useRef(0)
  useEffect(()=>{
    if (editing || !tools.includes(tool)) return
    let stroke,frame
    root.setAttribute('data-drawing',tool)
    function stop() {
      cancelAnimationFrame(frame)
      frame=0
      if (stroke && root.hasPointerCapture(stroke.id)) root.releasePointerCapture(stroke.id)
      stroke = null
      setPreview(null)
    }
    function start(e) {
      if (!e.isPrimary || e.button!==0 || stroke) return
      const chapter=e.target.closest('[data-lesson-chapter]')
      if (!chapter || e.target.closest('button,input,summary,select,textarea,a,[role=tab]')) return
      const mark=pointMark(chapter,e.target,e.clientX,e.clientY)
      const anchor=mark.anchors[0]
      const pos=pointLocation(chapter,anchor)
      if (!pos) return
      e.preventDefault()
      e.stopPropagation()
      root.setPointerCapture(e.pointerId)
      window.getSelection()?.removeAllRanges()
      const parent=root.getBoundingClientRect()
      stroke={mark,chapter,id:e.pointerId,x:pos.left-parent.left,y:pos.top-parent.top,
        size:[Math.max(1,Math.round(pos.width)),Math.max(1,Math.round(pos.height))],
        points:[[0,0]],bounds:chapter.getBoundingClientRect()}
    }
    function update(e) {
      if (!stroke || stroke.id!==e.pointerId) return
      e.preventDefault()
      e.stopPropagation()
      const {x,y,bounds,points}=stroke
      const parent=root.getBoundingClientRect()
      const samples=freehand(tool) && e.getCoalescedEvents?.()
      for (const sample of samples?.length?samples:[e]) {
        let dx=Math.round(Math.max(bounds.left,Math.min(bounds.right,sample.clientX))-parent.left-x)
        let dy=Math.round(Math.max(bounds.top,Math.min(bounds.bottom,sample.clientY))-parent.top-y)
        if (sample.shiftKey && ['circle','rectangle'].includes(tool)) {
          const side=Math.min(Math.abs(dx),Math.abs(dy))
          dx=Math.sign(dx)*side
          dy=Math.sign(dy)*side
        }
        addPoint(points,tool,[dx,dy])
      }
      if (!frame) frame=requestAnimationFrame(()=>{
        frame=0
        if (stroke) setPreview({x,y,kind:tool,color,points:points.slice()})
      })
    }
    function finish(e) {
      if (!stroke || e.pointerId!==stroke.id) return
      update(e)
      const {chapter,mark,x,y,size,points}=stroke
      const anchor=mark.anchors[0]
      stop()
      if (points.length<2 || !points.some(([x,y])=>Math.hypot(x,y)>=3) ||
          chapter.hidden || !pointLocation(chapter,anchor)) return
      if (tool==='magic') {
        setFading(prev=>[...prev.slice(-15),{key:++sequence.current,x,y,kind:tool,color,points}])
      } else {
        current.current.apply({...mark,anchors:[{...anchor,type:'drawing',kind:tool,points,size}]})
      }
    }
    function cancel(e) {
      if (stroke && (e.pointerId==null || e.pointerId===stroke.id)) stop()
    }
    const events={pointerdown:start,pointermove:update,pointerup:finish,pointercancel:cancel,lostpointercapture:cancel}
    for (const [name,fn] of Object.entries(events)) root.addEventListener(name,fn,true)
    window.addEventListener('blur',cancel)
    return ()=>{
      for (const [name,fn] of Object.entries(events)) root.removeEventListener(name,fn,true)
      window.removeEventListener('blur',cancel)
      root.removeAttribute('data-drawing')
      stop()
    }
  },[root,tool,color,current,editing])
  return <>
    {fading.map(line=><Magic key={line.key} line={line} forget={item=>setFading(prev=>prev.filter(l=>l!==item))}/>)}
    {preview && <g transform={`translate(${preview.x} ${preview.y})`}><Stroke {...preview}/></g>}
  </>
}
