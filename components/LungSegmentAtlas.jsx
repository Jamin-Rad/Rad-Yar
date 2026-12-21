'use client'

import { useEffect, useRef, useState } from 'react'
import { segments, lobes } from '@/lib/lungSegments'
import { axisIndex, geometry, loadAtlas, offset, paintModel, paintSlice, pointAt } from '@/lib/realLungAtlas'
import s from './LungSegmentAtlas.module.css'

const copy={
 de:{
  title:'Lungensegmente',lead:'Echtes Thorax-CT. Verfolge die Segmentbronchien in drei Ebenen und in der 3D-Rekonstruktion desselben Falls.',
  modes:['CT axial','CT koronar','CT sagittal','3D-Rekonstruktion','PA-Projektion'],
  loading:'CT und 3D-Daten werden geladen …',error:'Der Datensatz konnte nicht geladen werden.',retry:'Erneut versuchen', slice:'Schicht', overlay:'Bronchien farbig markieren', shell:'Lungenoberfläche zeigen',rotate:'Drehen · ziehen oder Regler nutzen',views:['Vorne','Hinten','Rechts','Links'], selected:'Segmentbronchus wählen', side:{R:'Rechte Lunge',L:'Linke Lunge'}, all:'Alle', axes:['Kranial','Kaudal','Ventral','Dorsal'],pan:'Über dem Bild scrollen oder senkrecht wischen. Auch mit Regler oder Pfeiltasten.',
  source:'Anonymisiertes Lehr-CT: TCIA LIDC-IDRI · BronAtlas LIDC03. Farbige Bronchien: BronAtlas-Annotationen; keine eingezeichneten Parenchymgrenzen. Fachliche Prüfung in RadYar ausstehend.',
  mesh:'Lungenoberfläche und Bronchien aus dem gleichen CT rekonstruiert; die Oberfläche ist für den Blick auf die Bronchien transparent.',
  pa:'Aus dem CT errechnete PA-Projektion, kein aufgenommenes Röntgenbild. Segmentgrenzen sind hier nicht direkt sichtbar.', refs:'Datenquellen und Lizenzen',
 },
 en:{
  title:'Lung segments',lead:'Real chest CT. Follow the segmental bronchi through three planes and a 3D reconstruction of the same case.',
  modes:['Axial CT','Coronal CT','Sagittal CT','3D reconstruction','PA projection'],
  loading:'Loading CT and 3D data…',error:'The dataset could not be loaded.',retry:'Try again',slice:'Slice',overlay:'Colour the bronchi',shell:'Show lung surface',rotate:'Rotate · drag or use the slider',views:['Front','Back','Right','Left'],selected:'Choose a segmental bronchus',side:{R:'Right lung',L:'Left lung'},all:'All',axes:['Superior','Inferior','Anterior','Posterior'],pan:'Scroll or swipe vertically over the image. You can also use the slider or arrow keys.',
  source:'De-identified teaching CT: TCIA LIDC-IDRI · BronAtlas LIDC03. Coloured bronchi use BronAtlas annotations, not parenchymal segment boundaries. RadYar specialist review is pending.',
  mesh:'Lung surfaces and airways reconstructed from the same CT. Surfaces are translucent so the bronchi remain visible.',
  pa:'PA projection calculated from the CT, not an acquired radiograph. Segment boundaries are not directly visible.',refs:'Data sources and licences',
 },
 fa:{
  title:'سگمنت‌های ریه',lead:'سی‌تی واقعی قفسهٔ سینه. برونش‌های سگمنتال را در سه صفحه و در بازسازی سه‌بعدی همان کیس دنبال کنید.',
  modes:['CT محوری','CT کرونال','CT ساژیتال','بازسازی سه‌بعدی','نمای PA'],
  loading:'در حال بارگیری سی‌تی و مدل سه‌بعدی…',error:'داده‌ها بارگیری نشدند.',retry:'تلاش دوباره',slice:'برش',overlay:'برونش‌ها را رنگی نشان بده',shell:'نمایش سطح ریه',rotate:'چرخش با کشیدن یا نوار تنظیم',views:['قدام','خلف','راست','چپ'],selected:'برونش سگمنتال را انتخاب کنید',side:{R:'ریهٔ راست',L:'ریهٔ چپ'},all:'همه',axes:['بالا','پایین','قدام','خلف'],pan:'روی تصویر با موس اسکرول کنید یا با انگشت بالا و پایین بکشید. نوار تنظیم و کلیدهای جهت هم کار می‌کنند.',
  source:'سی‌تی آموزشیِ بی‌نام: TCIA LIDC-IDRI · کیس LIDC03 از BronAtlas. رنگ‌ها برچسب برونش‌ها هستند، نه مرز بافت سگمنت‌ها. در انتظار بررسی تخصصی در رادیار.',
  mesh:'سطح ریه و برونش‌ها از همان سی‌تی بازسازی شده‌اند. سطح نیمه‌شفاف است تا برونش‌ها دیده شوند.',
  pa:'نمای PA از دادهٔ سی‌تی محاسبه شده و گرافی واقعی نیست. مرز سگمنت‌ها در آن مستقیم دیده نمی‌شود.',refs:'منابع داده و مجوزها',
 },
}
const ordered=['axial','coronal','sagittal','3d','xray']
const palette=Object.fromEntries(segments.map((v,i)=>[i+2,{
 ...v,code:v.code.replace(/^S/,'B'),rgb:v.color.slice(1).match(/.{2}/g).map(c=>parseInt(c,16))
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
  loadAtlas().then(d=>{if(active){setData(d);setPoint([Math.round(d.nx*.50),Math.round(d.ny*.55),Math.round(d.nz*.66)])}})
   .catch(()=>{if(active)setError(true)})
  return ()=>{active=false}
 },[revision])
 useEffect(()=>{
  if(!data||!point||!canvas.current)return
  const job=requestAnimationFrame(()=>{
    if(!canvas.current)return
    if(ct)paintSlice(canvas.current,data,mode,point,selected,overlay,palette,false)
    else if(mode==='3d')paintModel(canvas.current,data,angle,tilt,selected,palette,shell)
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
      {mode==='xray'?<img src={data.pa.src} className={s.pa} alt={t.modes[4]}/>:
       <canvas ref={canvas} role="img" aria-label={t.modes[ordered.indexOf(mode)]}
        tabIndex={0} className={s.scan}
        style={geom?{aspectRatio:geom[0]*geom[2]+'/'+(geom[1]*geom[3])}:undefined}
        onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={()=>{drag.current=null}}
        onKeyDown={e=>{if(ct&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();moveSlice(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)}}}/>}
      {ct&&<><span className={s.top}>{axis[0]}</span><span className={s.bottom}>{axis[1]}</span></>}
      {showSides&&<><span className={s.left}>{mode==='sagittal'?'A':mode==='3d'&&Math.abs(angle)===180?'L':'R'}</span><span className={s.right}>{mode==='sagittal'?'P':mode==='3d'&&Math.abs(angle)===180?'R':'L'}</span></>}
      {mode==='sagittal'&&<span className={s.sideBadge}>{point[0]<data.nx/2?'R':'L'}</span>}
     </div>
     <figcaption className={s.caption}>{ct?t.source:mode==='3d'?t.mesh:t.pa}</figcaption>
    </figure>
    {ct&&<><div className={s.controls}><label>{t.slice}<input type="range" dir="ltr" min="0" max={sizes[idx]-1} step="1" value={point[idx]} onChange={e=>setPoint(p=>p.map((v,i)=>i===idx?+e.target.value:v))}/><output dir="ltr">{point[idx]+1}/{sizes[idx]}</output></label></div>
    <label className={s.check}><input type="checkbox" checked={overlay} onChange={e=>setOverlay(e.target.checked)}/>{t.overlay}</label><p className={s.hint}>{t.pan}</p></>}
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
    <li><a href="https://www.cancerimagingarchive.net/collection/lidc-idri/" target="_blank" rel="noreferrer">Armato et al. · TCIA LIDC-IDRI (CC BY 3.0)</a></li>
    <li><a href="https://huggingface.co/datasets/haifan-gong/BronAtlas" target="_blank" rel="noreferrer">Huang et al. · BronAtlas (LIDC03; dataset card: MIT)</a></li>
    <li><a href="https://pubmed.ncbi.nlm.nih.gov/39178085/" target="_blank" rel="noreferrer">Huang et al. · BCNet, IEEE TMI, 2025</a></li>
   </ul></details>
  </footer>
 </section>
}
