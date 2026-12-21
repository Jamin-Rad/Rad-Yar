'use client'

import { useEffect, useRef, useState } from 'react'
import { segments, lobes } from '@/lib/lungSegments'
import { axisIndex, geometry, loadAtlas, offset, paintModel, paintPA, paintSlice, pointAt } from '@/lib/realLungAtlas'
import s from './LungSegmentAtlas.module.css'

const copy={
 de:{
  title:'Lungensegmente',lead:'Eigenes synthetisches Thoraxmodell. Scrolle in drei CT-Ebenen, drehe die Lunge oder wechsle zur PA-Ansicht.',
  modes:['CT axial','CT koronar','CT sagittal','3D-Rekonstruktion','PA-Projektion'],
  loading:'CT und 3D-Daten werden geladen …',error:'Der Datensatz konnte nicht geladen werden.',retry:'Erneut versuchen', slice:'Schicht', overlay:'Segmentfarben anzeigen', shell:'Lungenoberfläche zeigen',rotate:'Drehen · ziehen oder Regler nutzen',views:['Vorne','Hinten','Rechts','Links'], selected:'Segment wählen', side:{R:'Rechte Lunge',L:'Linke Lunge'}, all:'Alle', axes:['Kranial','Kaudal','Ventral','Dorsal'],pan:'Über dem Bild scrollen oder senkrecht wischen. Auch mit Regler oder Pfeiltasten.',
  source:'Mit KI-Unterstützung erstellt. Kein Patientenscan. Die farbigen Segmentgrenzen sind schematisch. Fachliche Prüfung ausstehend. Nicht zur Diagnostik.',
  mesh:'Lungenoberfläche und Segmentbronchien aus dem gleichen synthetischen Modell.',
  pa:'Synthetische PA-Projektion. Die Farben zeigen die überlagerten Segmentpositionen, keine im Röntgen erkennbaren Grenzen.', refs:'Datenquellen und Lizenzen',
 },
 en:{
  title:'Lung segments',lead:'Original synthetic chest model. Scroll through three CT planes, rotate the lungs, or open the PA projection.',
  modes:['Axial CT','Coronal CT','Sagittal CT','3D reconstruction','PA projection'],
  loading:'Loading CT and 3D data…',error:'The dataset could not be loaded.',retry:'Try again',slice:'Slice',overlay:'Show segment colours',shell:'Show lung surface',rotate:'Rotate · drag or use the slider',views:['Front','Back','Right','Left'],selected:'Choose a lung segment',side:{R:'Right lung',L:'Left lung'},all:'All',axes:['Superior','Inferior','Anterior','Posterior'],pan:'Scroll or swipe vertically over the image. You can also use the slider or arrow keys.',
  source:'Created with AI assistance, not a patient scan. Coloured segment boundaries are schematic. Specialist review pending. Not for diagnosis.',
  mesh:'Lung surfaces and segmental airways from the same synthetic model.',
  pa:'Synthetic PA projection. Colours indicate projected segment positions; these boundaries are not directly visible on radiographs.',refs:'Data sources and licences',
 },
 fa:{
  title:'سگمنت‌های ریه',lead:'مدل مصنوعی قفسهٔ سینه، ساخته‌شده از صفر. سی‌تی را در سه نما ورق بزنید، ریه را سه‌بعدی بچرخانید یا نمای PA را ببینید.',
  modes:['CT محوری','CT کرونال','CT ساژیتال','بازسازی سه‌بعدی','نمای PA'],
  loading:'در حال بارگیری سی‌تی و مدل سه‌بعدی…',error:'داده‌ها بارگیری نشدند.',retry:'تلاش دوباره',slice:'برش',overlay:'نمایش رنگ سگمنت‌ها',shell:'نمایش سطح ریه',rotate:'چرخش با کشیدن یا نوار تنظیم',views:['قدام','خلف','راست','چپ'],selected:'سگمنت ریه را انتخاب کنید',side:{R:'ریهٔ راست',L:'ریهٔ چپ'},all:'همه',axes:['بالا','پایین','قدام','خلف'],pan:'روی تصویر با موس اسکرول کنید یا با انگشت بالا و پایین بکشید. نوار تنظیم و کلیدهای جهت هم کار می‌کنند.',
  source:'ساخته‌شده با کمک هوش مصنوعی؛ تصویر بیمار نیست. محدوده‌های رنگی تقریبی‌اند. در انتظار بررسی تخصصی؛ برای تشخیص استفاده نشود.',
  mesh:'سطح ریه و برونش‌های سگمنتال از همان مدل مصنوعی بازسازی شده‌اند.',
  pa:'نمای PA مصنوعی است. رنگ‌ها محل تقریبی سگمنت‌های روی‌هم‌افتاده را نشان می‌دهند، نه مرز قابل‌مشاهده در گرافی واقعی.',refs:'منابع داده و مجوزها',
 },
}
const ordered=['axial','coronal','sagittal','3d','xray']
const palette=Object.fromEntries(segments.map((v,i)=>[i+2,{
 ...v,code:v.code,rgb:v.color.slice(1).match(/.{2}/g).map(c=>parseInt(c,16))
}]))
const presetAngles=[0,180,-90,90]
const clamp=(v,n)=>Math.max(0,Math.min(n-1,v))

export default function LungSegmentAtlas({lang='de'}) {
 const t=copy[lang]??copy.de
 const [data,setData]=useState(null), [error,setError]=useState(false),[revision,retry]=useState(0)
 const [mode,setMode]=useState('axial'),[selected,setSelected]=useState(0),[filter,setFilter]=useState('all')
 const [point,setPoint]=useState(null),[angle,setAngle]=useState(0),[tilt,setTilt]=useState(5)
 const [overlay,setOverlay]=useState(true),[shell,setShell]=useState(true)
 const canvas=useRef(null), drag=useRef(null), wheel=useRef(0)
 const ct=axisIndex[mode]!==undefined, idx=axisIndex[mode]??2
 const sizes=data?[data.nx,data.ny,data.nz]:[]
 const geom=data&&ct?geometry(mode,data):null
 const current=palette[selected]
 useEffect(()=>{
  let active=true
  loadAtlas().then(d=>{if(active){setData(d);setPoint([Math.round(d.nx*.30),Math.round(d.ny*.55),Math.round(d.nz*.57)])}})
   .catch(()=>{if(active)setError(true)})
  return ()=>{active=false}
 },[revision])
 useEffect(()=>{
  if(!data||!point||!canvas.current)return
  const job=requestAnimationFrame(()=>{
    if(!canvas.current)return
    if(ct)paintSlice(canvas.current,data,mode,point,selected,overlay,palette,false)
    else if(mode==='3d')paintModel(canvas.current,data,angle,tilt,selected,palette,shell)
    else paintPA(canvas.current,data,selected,overlay,palette)
  })
  return ()=>cancelAnimationFrame(job)
 },[data,point,mode,selected,overlay,angle,tilt,shell,ct])
 useEffect(()=>{
  const el=canvas.current
  if(!el||!data||!ct)return
  const go=e=>{
    if(e.ctrlKey||e.deltaY===0)return
    e.preventDefault()
    const delta=e.deltaMode===0?e.deltaY:e.deltaY*22
    const combined=wheel.current+delta
    if(Math.abs(combined)<18){wheel.current=combined;return}
    const step=Math.sign(combined)*Math.min(3,Math.max(1,Math.floor(Math.abs(combined)/65)))
    wheel.current=0
    setPoint(prev=>prev.map((v,i)=>i===idx?clamp(v+step,sizes[idx]):v))
  }
  el.addEventListener('wheel',go,{passive:false})
  return ()=>{wheel.current=0;el.removeEventListener('wheel',go)}
 },[data,ct,idx])
 function moveSlice(delta){
  if(data&&ct)setPoint(prev=>prev.map((n,i)=>i===idx?clamp(n+delta,sizes[idx]):n))
 }
 function pick(id){
  const next=selected===id?0:id
  setSelected(next)
  if(next&&data)setPoint(data.centers[next])
 }
 function dragStart(e){
  if(!data||e.button!==0||mode==='xray')return
  drag.current={x:e.clientX,y:e.clientY,last:e.clientY,moved:false}
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function dragMove(e){
  const g=drag.current
  if(!g)return
  if(mode==='3d'){
    const dx=e.clientX-g.x,dy=e.clientY-g.y
    if(!dx&&!dy)return
    setAngle(a=>((a+dx*.7+540)%360)-180)
    setTilt(t=>Math.max(-55,Math.min(55,t-dy*.48)))
    g.x=e.clientX;g.y=e.clientY
  }else if(ct){
    const steps=Math.trunc((e.clientY-g.last)/5)
    if(steps){g.moved=true;g.last+=steps*5;moveSlice(steps)}
  }
 }
 function dragEnd(e){
  const g=drag.current
  drag.current=null
  if(!g||!ct||!point||g.moved||Math.abs(e.clientX-g.x)>6)return
  const b=e.currentTarget.getBoundingClientRect()
  const u=clamp(Math.round((e.clientX-b.left)/b.width*(geom[0]-1)),geom[0])
  const v=clamp(Math.round((e.clientY-b.top)/b.height*(geom[1]-1)),geom[1])
  const xyz=pointAt(mode,u,v,point[idx],data)
  const id=data.labels[offset(data,xyz)]
  if(id>1){setSelected(id);setPoint(xyz)}
 }
 const axis=mode==='axial'?t.axes.slice(2):t.axes.slice(0,2)
 const showSides=mode!=='3d'||Math.abs(angle)===180||angle===0
 return <section className={s.atlas} dir={lang==='fa'?'rtl':'ltr'} aria-label={t.title}>
  <p className={s.lead}>{t.lead}</p>
  <div className={s.modeBar} role="group" aria-label={t.title}>
   {ordered.map((m,i)=><button type="button" key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{t.modes[i]}</button>)}
  </div>
  {!data&&<div className={s.loading} role="status">{error?<>{t.error} <button type="button" onClick={()=>{setError(false);retry(r=>r+1)}}>{t.retry}</button></>:t.loading}</div>}
  {data&&point&&<div className={s.layout}>
   <div className={s.view}>
    <figure className={s.figure}>
     <div className={s.frame} dir="ltr">
      {
       <canvas ref={canvas} role="img" aria-label={t.modes[ordered.indexOf(mode)]}
        tabIndex={0} className={s.scan}
        style={geom?{aspectRatio:geom[0]*geom[2]+'/'+(geom[1]*geom[3])}:mode==='xray'?{aspectRatio:data.pa.naturalWidth+'/'+data.pa.naturalHeight,touchAction:'pan-y'}:undefined}
        onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={()=>{drag.current=null}}
        onKeyDown={e=>{if(ct&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();moveSlice(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)}}}/>}
      {ct&&<><span className={s.top}>{axis[0]}</span><span className={s.bottom}>{axis[1]}</span></>}
      {showSides&&<><span className={s.left}>{mode==='sagittal'?'A':mode==='3d'&&Math.abs(angle)===180?'L':'R'}</span><span className={s.right}>{mode==='sagittal'?'P':mode==='3d'&&Math.abs(angle)===180?'R':'L'}</span></>}
      {mode==='sagittal'&&<span className={s.sideBadge}>{point[0]<data.nx/2?'R':'L'}</span>}
     </div>
     <figcaption className={s.caption}>{ct?t.source:mode==='3d'?t.mesh:t.pa}</figcaption>
    </figure>
    {ct&&<><div className={s.controls}><label>{t.slice}<input type="range" dir="ltr" min="0" max={sizes[idx]-1} step="1" value={point[idx]} onChange={e=>setPoint(p=>p.map((v,i)=>i===idx?+e.target.value:v))}/><output dir="ltr">{point[idx]+1}/{sizes[idx]}</output></label></div><p className={s.hint}>{t.pan}</p></>}
    {(ct||mode==='xray')&&<label className={s.check}><input type="checkbox" checked={overlay} onChange={e=>setOverlay(e.target.checked)}/>{t.overlay}</label>}
    {mode==='3d'&&<><div className={s.controls}>
      <div className={s.presets} role="group" aria-label={t.rotate}>{presetAngles.map((a,i)=><button type="button" key={a} aria-pressed={a===angle} onClick={()=>{setAngle(a);setTilt(5)}}>{t.views[i]}</button>)}</div>
      <label>{t.rotate}<input type="range" dir="ltr" min="-180" max="180" step="1" value={Math.round(angle)} onChange={e=>setAngle(+e.target.value)}/></label>
    </div><label className={s.check}><input type="checkbox" checked={shell} onChange={e=>setShell(e.target.checked)}/>{t.shell}</label></>}
   </div>
   <aside className={s.rail}>
    <div className={s.selection} aria-live="polite">
      {current?<><small>{t.side[current.side]} · {lobes[current.lobe][lang]}</small><strong><b dir="ltr" style={{'--seg-color':current.color}}>{current.code}</b>{current.name[lang]}</strong></>:<strong>{t.selected}</strong>}
    </div>
    <div className={s.sideFilter} role="group" aria-label={t.selected}>{['all','R','L'].map(side=><button type="button" key={side} aria-pressed={filter===side} onClick={()=>setFilter(side)}>{side==='all'?t.all:t.side[side]}</button>)}</div>
    {['R','L'].filter(side=>filter==='all'||filter===side).map(side=><div key={side} className={s.side}>
     <h3>{t.side[side]}</h3>
     {Object.keys(lobes).map(lobe=>{
       const rows=Object.entries(palette).filter(([,v])=>v.side===side&&v.lobe===lobe)
       return rows.length>0&&<div key={lobe} className={s.lobe}><h4>{lobes[lobe][lang]}</h4><div>
        {rows.map(([id,v])=><button type="button" key={id} aria-pressed={selected===+id}
          onClick={()=>pick(+id)} style={{'--seg-color':v.color}}><b dir="ltr">{v.code}</b><span>{v.name[lang]}</span></button>)}
       </div></div>
     })}
    </div>)}
   </aside>
  </div>}
  <footer className={s.notes}>
   <p>{t.source}</p>
   <details><summary>{t.refs}</summary><ul>
    <li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10902601/" target="_blank" rel="noreferrer">Fleischner Society · Glossary of Terms for Thoracic Imaging</a></li>
    <li><a href="https://academic.oup.com/imaging/article/22/1/20120007/7641659" target="_blank" rel="noreferrer">Godley &amp; Ellis · Thoracic anatomy</a></li>
   </ul></details>
  </footer>
 </section>
}
