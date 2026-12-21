'use client'

import { useEffect, useRef, useState } from 'react'
import { angles, ctPixels, focusPoints, labelAt, lobes, positionFor, segmentById, segments, sliceOf, slicePoint, surface, xrayPixels } from '@/lib/lungSegments'
import s from './LungSegmentAtlas.module.css'

export const atlasText = {
  de: {
    title:'Lungensegmente', lead:'Ein Modell, fünf Ansichten. Wähle ein Segment und vergleiche seine Lage in 3D, CT und Röntgen.',
    modes:['3D-Modell','CT axial','CT koronar','CT sagittal','Röntgen p.a.'], figures:['Drehbares 3D-Lernmodell','Synthetische axiale CT-Simulation','Synthetische koronare CT-Simulation','Synthetische sagittale CT-Simulation','Synthetische p.a. Röntgensimulation'],
    side:{R:'Rechte Lunge',L:'Linke Lunge'}, all:'Alle', selection:'Segmente nach Lappen', rotate:'Drehung', slice:'Schichtposition', overlay:'Farbmarkierung', views:['Vorne','Hinten','Rechts','Links'], cut:['Oben','Unten'], orient:['Kranial','Kaudal','Ventral','Dorsal'], selectOnImage:'Die farbigen Felder oder ein Segment in der Liste auswählen.', xrayHint:'Die Kontur zeigt nur die Überlagerung in der Projektion. Segmentgrenzen sind im Röntgen nicht direkt sichtbar.', notInSlice:'Das gewählte Segment liegt nicht in dieser Schicht.', showInSlice:'Zur Beispielschicht', review:'Fachliche Prüfung ausstehend.', credit:'Mit KI erstellt · Synthetisches Lernmaterial, keine Patientenbilder.',
    note:'Schematisches Modell, keine diagnostischen Bilder. Die Segmentgrenzen auf realen CTs sind meist nicht direkt sichtbar: Segmentbronchus und begleitende Arterie verfolgen. Links zeigt das Modell S1+2 und S7+8 gemeinsam; getrennte bzw. abweichende Bronchusverläufe sind möglich.', sources:'Anatomische Quellen',
  },
  en: {
    title:'Lung segments', lead:'One model, five views. Select a segment and compare its position in 3D, CT and radiography.',
    modes:['3D model','Axial CT','Coronal CT','Sagittal CT','PA radiograph'], figures:['Rotatable 3D teaching model','Synthetic axial CT simulation','Synthetic coronal CT simulation','Synthetic sagittal CT simulation','Synthetic PA chest radiograph simulation'],
    side:{R:'Right lung',L:'Left lung'}, all:'All', selection:'Segments by lobe', rotate:'Rotation', slice:'Slice position', overlay:'Colour overlay', views:['Anterior','Posterior','Right','Left'], cut:['Superior','Inferior'], orient:['Head','Feet','Anterior','Posterior'], selectOnImage:'Select a coloured area or use the segment list.', xrayHint:'The outline only shows the projected footprint. Segment boundaries cannot be seen directly on a radiograph.', notInSlice:'The selected segment is not in this slice.', showInSlice:'Jump to example slice', review:'Specialist review pending.', credit:'Created with AI · Synthetic teaching material, not patient images.',
    note:'Schematic model, not diagnostic imaging. Segment boundaries are usually not directly visible on real CT: trace the segmental bronchus and accompanying artery. The left lung is shown with combined S1+2 and S7+8; bronchial branching can vary.', sources:'Anatomy references',
  },
  fa: {
    title:'سگمنت‌های ریه', lead:'یک مدل، پنج نما. یک سگمنت را انتخاب کنید و موقعیتش را در سه‌بعدی، سی‌تی و گرافی مقایسه کنید.',
    modes:['مدل سه‌بعدی','CT محوری','CT کرونال','CT ساژیتال','گرافی PA'], figures:['مدل آموزشی سه‌بعدی چرخان','شبیه‌سازی آموزشی CT محوری','شبیه‌سازی آموزشی CT کرونال','شبیه‌سازی آموزشی CT ساژیتال','شبیه‌سازی گرافی PA قفسهٔ سینه'],
    side:{R:'ریهٔ راست',L:'ریهٔ چپ'}, all:'همه', selection:'سگمنت‌ها به تفکیک لوب', rotate:'چرخش', slice:'موقعیت برش', overlay:'نشانه‌گذاری رنگی', views:['قدامی','خلفی','راست','چپ'], cut:['بالا','پایین'], orient:['بالا','پایین','قدام','خلف'], selectOnImage:'ناحیهٔ رنگی یا نام سگمنت را از فهرست انتخاب کنید.', xrayHint:'خط دور فقط تصویرِ فرافکنی‌شدهٔ سگمنت است. مرز سگمنت‌ها روی گرافی مستقیم دیده نمی‌شود.', notInSlice:'سگمنت انتخاب‌شده در این برش نیست.', showInSlice:'رفتن به برش نمونه', review:'در انتظار بررسی تخصصی.', credit:'ساخته‌شده با هوش مصنوعی (KI) · تصویر آموزشی مصنوعی، نه تصویر بیمار.',
    note:'این مدل شماتیک است، نه تصویر تشخیصی. مرز سگمنت‌ها معمولاً در CT واقعی مستقیم دیده نمی‌شود؛ برونش سگمنتال و شریان همراهش را دنبال کنید. در مدلِ ریهٔ چپ S1+2 و S7+8 به‌صورت مشترک نشان داده شده‌اند؛ الگوی شاخه‌بندی می‌تواند متفاوت باشد.', sources:'منابع آناتومی',
  },
}

const modes = ['3d','axial','coronal','sagittal','xray']
const original = { axial:56,coronal:49,sagittal:26 }
const dim = 320
const hex = (color) => color?.slice(1).match(/.{2}/g).map(x=>parseInt(x,16)) ?? [126,149,169]
const colors = Object.fromEntries(segments.map(o=>[o.id,hex(o.color)]))

function renderer(canvas,{mode,position,selected,overlay,angle}) {
  const ctx=canvas.getContext('2d')
  if(!ctx)return []
  if(mode==='3d'){
    const a=angle*Math.PI/180, cos=Math.cos(a),sin=Math.sin(a)
    const project=([x,y,z])=>[160+136*(x*cos+y*sin),162-144*z,-x*sin+y*cos]
    const g=ctx.createRadialGradient(160,145,28,160,160,224)
    g.addColorStop(0,'#1b3853');g.addColorStop(1,'#080e1a')
    ctx.fillStyle=g;ctx.fillRect(0,0,dim,dim)
    const faces=surface().map(face=>{
      const points=face.points.map(project), depth=points.reduce((sum,p)=>sum+p[2],0)/4
      return {...face,points,depth}
    }).sort((a,b)=>b.depth-a.depth)
    const hit = []
    for(const f of faces) {
      const col=colors[f.id], front=.67+.29*Math.cos(f.a+(f.id[0]==='L'?a:-a)+1.4)+.09*(f.j/43)
      const muted=selected&&f.id!==selected
      const shade=col.map(c=>Math.round((muted?(c*.40+26):c)*front))
      ctx.beginPath();f.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()
      ctx.fillStyle='rgb('+shade.join(',')+')'
      ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.85;ctx.stroke();ctx.fill()
      hit.push({id:f.id,points:f.points})
    }
    if(selected){
      const onTop=[...hit].reverse()
      const chosen=onTop.filter(f=>f.id===selected)
      const candidates=[]
      for(let i=0;i<chosen.length;i+=Math.max(1,Math.floor(chosen.length/36))){
        const f=chosen[i]
        const x=f.points.reduce((sum,p)=>sum+p[0],0)/4, y=f.points.reduce((sum,p)=>sum+p[1],0)/4
        if(onTop.find(part=>pathContains(part.points,x,y))?.id===selected)candidates.push([x,y])
      }
      if(candidates.length){
        const avg=candidates.reduce(([x,y],p)=>[x+p[0]/candidates.length,y+p[1]/candidates.length],[0,0])
        const [x,y]=candidates.reduce((best,p)=>Math.hypot(p[0]-avg[0],p[1]-avg[1])<Math.hypot(best[0]-avg[0],best[1]-avg[1])?p:best)
        drawBadge(ctx,x,y,segmentById[selected].code,segmentById[selected].color)
      }
    }
    return hit
  }
  if(mode==='xray'){
    ctx.putImageData(new ImageData(xrayPixels(dim,selected,overlay),dim,dim),0,0)
    return []
  }
  const {buf,present,centers}=ctPixels(mode,position,dim,selected,overlay)
  ctx.putImageData(new ImageData(buf,dim,dim),0,0)
  if(overlay&&selected&&centers[selected]){
    const [x,y,n]=centers[selected]
    if(n>24)drawBadge(ctx,x/n,y/n,segmentById[selected].code,segmentById[selected].color)
  }
  return [...present]
}

function drawBadge(ctx,x,y,text,color){
  ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
  const w=ctx.measureText(text).width+14
  ctx.fillStyle='#061322';ctx.strokeStyle=color;ctx.lineWidth=1
  ctx.beginPath();ctx.roundRect(x-w/2,y-9,w,18,6);ctx.fill();ctx.stroke()
  ctx.fillStyle='#fff';ctx.fillText(text,x,y+.5)
}

function pathContains(points,x,y) {
  let on=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [ax,ay]=points[i], [bx,by]=points[j]
    if ((ay>y)!==(by>y) && x<(bx-ax)*(y-ay)/(by-ay)+ax) on=!on
  }
  return on
}

export default function LungSegmentAtlas({ lang='de' }) {
  const t=atlasText[lang]??atlasText.de
  const [mode,setMode]=useState('3d')
  const [selected,setSelected]=useState(null)
  const [angle,setAngle]=useState(0)
  const [positions,setPositions]=useState(original)
  const [filter,setFilter]=useState('all')
  const [overlay,setOverlay]=useState(true)
  const [present,setPresent]=useState([])
  const canvas=useRef(null), rendered=useRef([])
  const ct=mode!=='3d'&&mode!=='xray'
  const idx=modes.indexOf(mode)
  const current=segmentById[selected]
  const position=positions[mode]
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      if(!canvas.current)return
      const result=renderer(canvas.current,{mode,position,selected,overlay,angle})
      rendered.current=mode==='3d'?result:[]
      if(ct)setPresent(result)
    })
    return ()=>cancelAnimationFrame(frame)
  },[mode,position,selected,overlay,angle,ct])

  function select(id) {
    setSelected(id)
    if(id) setPositions(Object.fromEntries(['axial','coronal','sagittal'].map(p=>[p,positionFor(p,focusPoints[id])])))
  }
  function chooseGraphic(event) {
    if(mode==='xray')return
    const box=event.currentTarget.getBoundingClientRect()
    const u=(event.clientX-box.left)/box.width, v=(event.clientY-box.top)/box.height
    const id=ct?labelAt(...slicePoint(mode,u*2-1,v*2-1,sliceOf(mode,position))):
      [...rendered.current].reverse().find(f=>pathContains(f.points,u*dim,v*dim))?.id
    if(id){
      setSelected(id)
      setPositions(prev=>{
        const next={...prev}
        for(const plane of Object.keys(prev))if(plane!==mode)next[plane]=positionFor(plane,focusPoints[id])
        return next
      })
    }
  }
  const axis = mode==='axial'?[t.orient[2],t.orient[3]]:[t.orient[0],t.orient[1]]
  const leftMark=mode==='sagittal'?'A':mode==='3d'&&Math.abs(angle)===180?'L':'R'
  const rightMark=mode==='sagittal'?'P':mode==='3d'&&Math.abs(angle)===180?'R':'L'
  const showSideLabels=mode!=='3d'||angle===0||Math.abs(angle)===180
  return <section className={s.atlas} dir={lang==='fa'?'rtl':'ltr'} aria-label={t.title}>
    <p className={s.lead}>{t.lead}</p>
    <div className={s.modeBar} role="group" aria-label={t.title}>
      {modes.map((m,i)=><button type="button" key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{t.modes[i]}</button>)}
    </div>
    <div className={s.layout}>
      <div className={s.view}>
        <figure className={s.figure}>
          <div className={s.frame} dir="ltr">
            <canvas width={dim} height={dim} ref={canvas} onClick={chooseGraphic}
              className={mode==='xray'?'':s.interactive} role="img" aria-label={t.figures[idx]} />
            {ct&&<><span className={s.top}>{axis[0]}</span><span className={s.bottom}>{axis[1]}</span></>}
            {showSideLabels&&<><span className={s.left}>{leftMark}</span><span className={s.right}>{rightMark}</span></>}
            {ct&&mode==='sagittal'&&<span className={s.sideBadge}>{position<50?'R':'L'}</span>}
          </div>
          <figcaption className={s.caption}>
            <strong>{t.figures[idx]}</strong><span>{t.credit}</span><span>{t.review}</span>
          </figcaption>
        </figure>
        {mode==='3d'&&<div className={s.controls}>
          <div className={s.presets} role="group" aria-label={t.rotate}>
            {Object.values(angles).map((a,i)=><button type="button" key={a} aria-pressed={angle===a} onClick={()=>setAngle(a)}>{t.views[i]}</button>)}
          </div>
          <label>{t.rotate}<input type="range" dir="ltr" min="-180" max="180" step="1" value={angle} onChange={(e)=>setAngle(+e.target.value)}/><output dir="ltr">{angle}°</output></label>
        </div>}
        {ct&&<div className={s.controls}><label>{t.slice}<input type="range" dir="ltr" min="5" max="95" step="1" value={position} onChange={e=>setPositions({...positions,[mode]:+e.target.value})}/><output dir="ltr">{position}%</output></label></div>}
        {mode!=='3d'&&<label className={s.check}><input type="checkbox" checked={overlay} onChange={e=>setOverlay(e.target.checked)}/>{t.overlay}</label>}
        {ct&&current&&!present.includes(current.id)&&<p className={s.hint}>{t.notInSlice} <button type="button" onClick={()=>select(current.id)}>{t.showInSlice}</button></p>}
        <p className={s.hint}>{mode==='xray'?t.xrayHint:t.selectOnImage}</p>
      </div>
      <aside className={s.rail}>
        <div className={s.selection} aria-live="polite">
          {current?<><small>{t.side[current.side]} · {lobes[current.lobe][lang]}</small><strong><b dir="ltr" style={{'--seg-color':current.color}}>{current.code}</b>{current.name[lang]}</strong></>:<strong>{t.selection}</strong>}
        </div>
        <div role="group" className={s.sideFilter} aria-label={t.selection}>
          {['all','R','L'].map(side=><button type="button" key={side} aria-pressed={filter===side} onClick={()=>setFilter(side)}>{side==='all'?t.all:t.side[side]}</button>)}
        </div>
        {['R','L'].filter(side=>filter==='all'||filter===side).map(side=><div key={side} className={s.side}>
          <h3>{t.side[side]}</h3>
          {Object.keys(lobes).map(lobe=>{
            const rows=segments.filter(o=>o.side===side&&o.lobe===lobe)
            return rows.length>0&&<div className={s.lobe} key={lobe}>
              <h4>{lobes[lobe][lang]}</h4>
              <div>{rows.map(o=><button type="button" key={o.id} aria-pressed={selected===o.id}
                onClick={()=>select(selected===o.id?null:o.id)} style={{'--seg-color':o.color}}><b dir="ltr">{o.code}</b><span>{o.name[lang]}</span></button>)}</div>
            </div>
          })}
        </div>)}
      </aside>
    </div>
    <footer className={s.notes}>
      <p>{t.note}</p>
      <details><summary>{t.sources}</summary><ul>
        <li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6039811/" target="_blank" rel="noreferrer">Kandathil &amp; Chamarthy · Pulmonary vascular anatomy &amp; anatomical variants</a></li>
        <li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10501054/" target="_blank" rel="noreferrer">Nakazawa et al. · Anatomy of the lung revisited by 3D-CT imaging</a></li>
      </ul></details>
    </footer>
  </section>
}
