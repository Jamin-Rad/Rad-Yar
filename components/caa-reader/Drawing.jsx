import { memo, useEffect, useId, useRef, useState } from 'react'
import { addPoint, cloudBox, drawingPath, freehand, tools } from '@/lib/caaDrawing.mjs'
import { metals } from '@/lib/caaMarks.mjs'
import { pointLocation, pointMark } from './ranges'
import css from './reader.module.css'

export function Stroke({kind,points,color,id}) {
  const gradient = useId()
  const metallic = metals.includes(color)
  const marker = kind==='marker'
  const d = drawingPath(kind,points)
  return <g className={css.drawing} data-color={color} data-kind={kind}
    fill="none" stroke="var(--tone)" strokeLinecap="round" strokeLinejoin="round">
    {metallic && <defs>
      <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="0" x2="46" y1="0" y2="22" spreadMethod="reflect">
        <stop stopColor="var(--tone)"/><stop offset=".48" stopColor="var(--shine)"/><stop offset="1" stopColor="var(--tone)"/>
      </linearGradient>
    </defs>}
    <path d={d} stroke={metallic?'url(#'+gradient+')':undefined} vectorEffect="non-scaling-stroke" strokeWidth={marker?18:3} opacity={marker ? 0.4 : 1}/>
    {id && <path data-drawing-id={id} d={d} vectorEffect="non-scaling-stroke" stroke="transparent" strokeWidth={marker?18:13}/>}
  </g>
}

function Cloud({mark,x,y,sx,sy,current,selectable,selected,setCloud,hint}) {
  const drag=useRef(null)
  const [preview,setPreview]=useState(null)
  const {dx,dy,w,h}=preview || cloudBox(mark.anchors[0])
  const width=w*sx,height=h*sy
  useEffect(()=>{
    if (!selected) {
      drag.current=null
      setPreview(null)
    }
  },[selected])
  function start(e) {
    if (!selectable || e.button!==0 || !e.isPrimary || drag.current) return
    const handle=e.target.dataset.corner
    if (!handle && !e.target.dataset.drawingId && !e.target.hasAttribute('data-move')) return
    e.preventDefault()
    e.stopPropagation()
    const svg=e.currentTarget.ownerSVGElement.getBoundingClientRect()
    const bounds=document.getElementById(mark.chapter).getBoundingClientRect()
    setCloud(mark.id)
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,dx,dy,w,h,handle,
      left:(bounds.left-svg.left-x+10)/sx,right:(bounds.right-svg.left-x-10)/sx,
      top:(bounds.top-svg.top-y+10)/sy,bottom:(bounds.bottom-svg.top-y-10)/sy}
  }
  function update(e) {
    const g=drag.current
    if (!g || g.id!==e.pointerId) return
    const ax=(e.clientX-g.x)/sx,ay=(e.clientY-g.y)/sy
    if (!g.value && Math.hypot(ax*sx,ay*sy)<2) return
    const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
    let l=g.dx,r=l+g.w,t=g.dy,b=t+g.h
    if (!g.handle) {
      l=clamp(l+ax,g.left,g.right-g.w)
      t=clamp(t+ay,g.top,g.bottom-g.h)
      r=l+g.w
      b=t+g.h
    } else {
      if(g.handle.includes('w')) l=clamp(l+ax,g.left,r-24/sx)
      else r=clamp(r+ax,l+24/sx,g.right)
      if(g.handle.includes('n')) t=clamp(t+ay,g.top,b-14/sy)
      else b=clamp(b+ay,t+14/sy,g.bottom)
    }
    g.value={dx:l,dy:t,w:r-l,h:b-t}
    setPreview(g.value)
  }
  function finish(e,cancel=false) {
    const g=drag.current
    if (!g || g.id!==e.pointerId) return
    if (!cancel) update(e)
    drag.current=null
    if (e.currentTarget.hasPointerCapture(g.id)) e.currentTarget.releasePointerCapture(g.id)
    setPreview(null)
    if (!cancel && g.value) current.current.adjust(mark,g.value)
  }
  return <g transform={`translate(${x+dx*sx} ${y+dy*sy})`} className={css.cloud}
    data-adjust={selectable||undefined} onPointerDown={start} onPointerMove={update}
    onPointerUp={finish} onLostPointerCapture={e=>finish(e,true)} onPointerCancel={e=>finish(e,true)}>
    <Stroke kind="cloud" points={[[0,0],[width,height]]} color={mark.color} id={mark.id}/>
    {selected && selectable && <g className={css.handles}>
      <title>{hint}</title>
      <rect data-move="" width={width} height={height} fill="transparent"/>
      {['nw','ne','se','sw'].map(corner=><circle key={corner} data-corner={corner}
        cx={corner.includes('w')?-5:width+5} cy={corner.includes('n')?-4:height+4} r="5"/>)}
    </g>}
  </g>
}

export const SavedStroke = memo(function SavedStroke(props) {
  const {mark,x,y,sx,sy}=props
  const {kind,points} = mark.anchors[0]
  if (kind==='cloud') return <Cloud {...props}/>
  return <g transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
    <Stroke kind={kind} points={points} color={mark.color} id={mark.id}/>
  </g>
})

export function DrawingPreview({anchor,color}) {
  const box=anchor.kind==='cloud' && cloudBox(anchor)
  const points=box ? [[0,0],[box.w,box.h]] : anchor.points
  const xs = points.map(p=>p[0]), ys = points.map(p=>p[1])
  const left=Math.min(...xs),top=Math.min(...ys)
  return <svg aria-hidden="true" className={css.drawingPreview}
    viewBox={[left-14,top-14,Math.max(...xs)-left+28,Math.max(...ys)-top+28].join(' ')}>
    <Stroke kind={anchor.kind} points={points} color={color}/>
  </svg>
}

export default function Drawing({root,tool,color,current,editing,setCloud}) {
  const [preview,setPreview] = useState(null)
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
      if (!chapter || e.target.closest('button:not(:has(img)),input,summary,select,textarea,a:not(:has(img)),[role=tab]')) return
      setCloud(null)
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
        if (!stroke || points.length<2) return
        if (tool==='cloud') {
          const {dx,dy,w,h}=cloudBox({points})
          setPreview({x:x+dx,y:y+dy,kind:tool,color,points:[[0,0],[w,h]]})
        } else setPreview({x,y,kind:tool,color,points:points.slice()})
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
      if (tool==='cloud' && Math.abs(points[1][0])<6) return
      const id=current.current.apply({...mark,anchors:[{...anchor,type:'drawing',kind:tool,points,size}]})
      if (tool==='cloud') setCloud(id)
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
  },[root,tool,color,current,editing,setCloud])
  return preview && <g transform={`translate(${preview.x} ${preview.y})`}><Stroke {...preview}/></g>
}
