'use client'

import { useEffect, useRef, useState } from 'react'
import { segments, lobes } from '@/lib/lungSegments'
import { axisIndex, geometry, loadAtlas, offset, paintModel, paintPA, paintSlice, pointAt } from '@/lib/realLungAtlas'
import s from './LungSegmentAtlas.module.css'

const copy={
 de:{
  title:'Lungensegmente',
  loading:'CT und 3D-Daten werden geladen …',error:'Der Datensatz konnte nicht geladen werden.',retry:'Erneut versuchen', slice:'Schicht',  shell:'Lungenoberfläche zeigen',rotate:'Drehen · ziehen oder Regler nutzen',views:['Vorne','Hinten','Rechts','Links'], selected:'Segment wählen', side:{R:'Rechte Lunge',L:'Linke Lunge'}, all:'Alle', axes:['Kranial','Kaudal','Ventral','Dorsal'],pan:'Über dem Bild scrollen oder senkrecht wischen. Auch mit Regler oder Pfeiltasten.',
  mesh:'Lungenoberfläche und Segmentbronchien aus dem gleichen synthetischen Modell.',
  refs:'Datenquellen und Lizenzen',
 },
 en:{
  title:'Lung segments',
  loading:'Loading CT and 3D data…',error:'The dataset could not be loaded.',retry:'Try again',slice:'Slice',shell:'Show lung surface',rotate:'Rotate · drag or use the slider',views:['Front','Back','Right','Left'],selected:'Choose a lung segment',side:{R:'Right lung',L:'Left lung'},all:'All',axes:['Superior','Inferior','Anterior','Posterior'],pan:'Scroll or swipe vertically over the image. You can also use the slider or arrow keys.',
  mesh:'Lung surfaces and segmental airways from the same synthetic model.',
  refs:'Data sources and licences',
 },
 fa:{
  title:'سگمنت‌های ریه',
  loading:'در حال بارگیری سی‌تی و مدل سه‌بعدی…',error:'داده‌ها بارگیری نشدند.',retry:'تلاش دوباره',slice:'برش',shell:'نمایش سطح ریه',rotate:'چرخش با کشیدن یا نوار تنظیم',views:['قدام','خلف','راست','چپ'],selected:'سگمنت ریه را انتخاب کنید',side:{R:'ریهٔ راست',L:'ریهٔ چپ'},all:'همه',axes:['بالا','پایین','قدام','خلف'],pan:'روی تصویر با موس اسکرول کنید یا با انگشت بالا و پایین بکشید. نوار تنظیم و کلیدهای جهت هم کار می‌کنند.',
  mesh:'سطح ریه و برونش‌های سگمنتال از همان مدل مصنوعی بازسازی شده‌اند.',
  refs:'منابع داده و مجوزها',
 },
}
const ordered=['axial','coronal','sagittal','3d','xray']
const palette=Object.fromEntries(segments.map((v,i)=>[i+2,{
 ...v,code:v.code,rgb:v.color.slice(1).match(/.{2}/g).map(c=>parseInt(c,16))
}]))
const labels={
 de:['Lehr-CT','Segmentmodell','Bronchien','Segmente','Alle zeigen','Zentrieren','Bronchus im CT verfolgen. Im Modell das zugehörige Segment ansehen.','Anonymisiertes CT · Farben markieren die Bronchien.','Schematische Segmentgrenzen · synthetisches Modell','PA aus CT berechnet · keine Röntgenaufnahme','Bronchialbaum aus dem Lehr-CT','Nur zur Lehre. Fachliche Prüfung ausstehend.','Schicht außerhalb der Markierung','Axial','Koronar','Sagittal'],
 en:['Teaching CT','Segment model','Bronchi','Segments','Show all','Centre','Trace a bronchus on CT, then locate its segment in the model.','De-identified CT · Colours mark the bronchi.','Schematic segment boundaries · synthetic model','PA derived from CT · simulated projection','Airway tree reconstructed from teaching CT','For teaching only. Specialist review pending.','Outside the labelled slices','Axial','Coronal','Sagittal'],
 fa:['سی‌تی واقعی','مدل سگمان‌ها','برونش‌ها','سگمان‌ها','نمایش همه','بازگشت به مرکز','برونش را در سی‌تی دنبال کنید و سگمان متناظر را روی مدل ببینید.','سی‌تی بی‌نام بیمار · رنگ‌ها مسیر برونش‌ها را نشان می‌دهند.','مدل مصنوعی · مرز سگمان‌ها تقریبی است.','نمای PA محاسبه‌شده از سی‌تی','درخت برونشی بازسازی‌شده از سی‌تی بیمار','فقط برای آموزش. در انتظار بررسی تخصصی.','خارج از برش‌های علامت‌گذاری‌شده','محوری','کرونال','ساژیتال'],
}
const regionText={
 de:['Lehr-CT · Segmentgrenzen aus Lappen und Bronchialverlauf geschätzt.','Deckkraft','Segment im CT anklicken oder aus der Liste wählen.'],
 en:['Teaching CT · Segment boundaries estimated from lobes and airways.','Opacity','Select a segment on the CT or from the list.'],
 fa:['سی‌تی واقعی · مرز سگمان‌ها بر اساس لوب‌ها و مسیر برونش‌ها تخمین زده شده است.','شدت رنگ','روی سگمان در سی‌تی بزنید یا آن را از فهرست انتخاب کنید.'],
}
const tips={
 upper:['Links sind S1 und S2 hier als S1+2 zusammengefasst.','On the left, S1 and S2 are grouped here as S1+2.','در سمت چپ، S1 و S2 در این اطلس با هم به‌صورت S1+2 نمایش داده می‌شوند.'],
 middle:['S4 liegt lateral, S5 medial am rechten Herzrand.','S4 is lateral. S5 lies medially along the right heart border.','S4 در خارج و S5 در داخل، کنار حاشیهٔ راست قلب قرار دارد.'],
 lingula:['Die Lingula gehört zum linken Oberlappen. S4 liegt über S5.','The lingula belongs to the left upper lobe. S4 lies above S5.','لینگولا بخشی از لوب فوقانی چپ است. S4 بالاتر از S5 قرار دارد.'],
 superior:['S6 liegt dorsal im oberen Anteil des Unterlappens.','S6 lies high and posteriorly within the lower lobe.','S6 در بخش فوقانی و خلفی لوب تحتانی قرار دارد.'],
 lower:['Basal verläuft B9 nach lateral, B10 nach dorsal. Links ist hier S7+8 zusammengefasst.','At the base, B9 runs laterally and B10 posteriorly. Left S7 and S8 are grouped here.','در قاعدهٔ ریه، B9 به خارج و B10 به عقب می‌رود. در سمت چپ S7 و S8 اینجا یکجا نمایش داده شده‌اند.'],
}
const airways=Object.fromEntries(Object.entries(palette).map(([id,v])=>[id,{...v,code:v.code.replace('S','B')}]))
const presetAngles=[0,180,-90,90]
const clamp=(v,n)=>Math.max(0,Math.min(n-1,v))

export default function LungSegmentAtlas({lang='de'}) {
 const t=copy[lang]??copy.de
 const [real,setReal]=useState(true)
 const [scan,model,bronchi,territories,all,center,guide,realInfo,simInfo,paInfo,tree,warning,outside,...planes]=labels[lang]
 const modes=[...planes,'3D','PA']
 const [regions,setRegions]=useState(true)
 const [branches,setBranches]=useState(false)
 const [numbers,setNumbers]=useState(true)
 const [opacity,setOpacity]=useState(44)
 const [regionNote,opacityTitle,regionGuide]=regionText[lang]
 const markers=real&&!regions?airways:palette
 const [data,setData]=useState(null), [error,setError]=useState(false),[revision,retry]=useState(0)
 const [mode,setMode]=useState('axial'),[selected,setSelected]=useState(0),[filter,setFilter]=useState('R')
 const [point,setPoint]=useState(null),[angle,setAngle]=useState(0),[tilt,setTilt]=useState(5)
 const [overlay,setOverlay]=useState(true),[shell,setShell]=useState(true)
 const canvas=useRef(null), drag=useRef(null), wheel=useRef(0)
 const ct=axisIndex[mode]!==undefined, idx=axisIndex[mode]??2
 const sizes=data?[data.nx,data.ny,data.nz]:[]
 const geom=data&&ct?geometry(mode,data):null
 const current=palette[selected]
 useEffect(()=>{
  let active=true
  loadAtlas(real).then(d=>{if(active){setData(d);setPoint(d.centers[selected||(filter==='L'?16:7)])}})
   .catch(()=>{if(active)setError(true)})
  return ()=>{active=false}
 },[revision,real])
 useEffect(()=>{
  if(!data||!point||!canvas.current)return
  const job=requestAnimationFrame(()=>{
    if(!canvas.current)return
    if(ct)paintSlice(canvas.current,data,mode,point,selected,real?regions||branches:overlay,markers,false,real&&regions,opacity/100,branches,numbers)
    else if(mode==='3d')paintModel(canvas.current,data,angle,tilt,selected,palette,shell)
    else paintPA(canvas.current,data,selected,overlay&&!real,palette)
  })
  return ()=>cancelAnimationFrame(job)
 },[data,point,mode,selected,overlay,angle,tilt,shell,ct,real,regions,branches,opacity,numbers])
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
    setPoint(prev=>prev.map((v,i)=>i===idx?clamp(v+(idx===2?-step:step),sizes[idx]):v))
  }
  el.addEventListener('wheel',go,{passive:false})
  return ()=>{wheel.current=0;el.removeEventListener('wheel',go)}
 },[data,ct,idx])
 function moveSlice(delta){
  if(data&&ct)setPoint(prev=>prev.map((n,i)=>i===idx?clamp(n+(idx===2?-delta:delta),sizes[idx]):n))
 }
 function pick(id){
  setOverlay(true)
  setSelected(id)
  if(id&&data)setPoint(data.centers[id])
  const el=canvas.current
  if(el && el.getBoundingClientRect().top<100)el.scrollIntoView({block:'center'})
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
  const n=offset(data,xyz)
  const id=real&&regions&&!(branches&&data.labels[n]>1)?data.territories[n]:data.labels[n]
  if(id>1){setSelected(id);setFilter(palette[id].side);setOverlay(true);setPoint(xyz)}
 }
 const axis=mode==='axial'?t.axes.slice(2):t.axes.slice(0,2)
 const showSides=mode!=='3d'||Math.abs(angle)===180||angle===0
 return <section className={s.atlas} dir={lang==='fa'?'rtl':'ltr'} aria-label={t.title}>
  <div className={s.sources} role="group" aria-label={guide}>
   {[scan,model].map((label,i)=><button type="button" key={label} aria-pressed={real===(i===0)} onClick={()=>{
     if(real===(i===0))return
     setError(false);setData(null);setReal(i===0);setOverlay(true)
   }}>{label}<small>{i===0?territories+' + '+bronchi:territories}</small></button>)}
  </div>
  <div className={s.modeBar} role="group" aria-label={t.title}>
   {ordered.map((m,i)=><button type="button" key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{modes[i]}</button>)}
  </div>
  {!data&&<div className={s.loading} role="status">{error?<>{t.error} <button type="button" onClick={()=>{setError(false);retry(r=>r+1)}}>{t.retry}</button></>:t.loading}</div>}
  {data&&point&&<div className={s.layout}>
   <div className={s.view}>
    <figure className={s.figure}>
     <figcaption className={s.caption}>{real?(ct?(regions?regionNote:branches?realInfo:scan):mode==='3d'?tree:paInfo):ct?simInfo:mode==='3d'?t.mesh:t.pa}</figcaption>
     <div className={s.frame} dir="ltr">
      {
       <canvas ref={canvas} data-mode={mode} role="img" aria-label={modes[ordered.indexOf(mode)]}
        tabIndex={0} className={s.scan}
        style={geom?{aspectRatio:geom[0]*geom[2]+'/'+(geom[1]*geom[3])}:mode==='xray'?{aspectRatio:data.pa.naturalWidth+'/'+data.pa.naturalHeight,touchAction:'pan-y'}:undefined}
        onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={()=>{drag.current=null}}
        onKeyDown={e=>{if(ct&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();moveSlice(['ArrowUp','ArrowRight'].includes(e.key)?1:-1)}}}/>}
      {ct&&<><span className={s.top}>{axis[0]}</span><span className={s.bottom}>{axis[1]}</span></>}
      {showSides&&<><span className={s.left}>{mode==='sagittal'?'A':mode==='3d'&&Math.abs(angle)===180?'L':'R'}</span><span className={s.right}>{mode==='sagittal'?'P':mode==='3d'&&Math.abs(angle)===180?'R':'L'}</span></>}
      {mode==='sagittal'&&<span className={s.sideBadge}>{point[0]<data.nx/2?'R':'L'}</span>}
     </div>
    </figure>
    {ct&&<><div className={s.controls}><label>{t.slice}<input type="range" dir="ltr" min="0" max={sizes[idx]-1} step="1" value={idx===2?data.nz-1-point[idx]:point[idx]} onChange={e=>setPoint(p=>p.map((v,i)=>i===idx?(idx===2?data.nz-1-e.target.valueAsNumber:e.target.valueAsNumber):v))}/><output dir="ltr">{idx===2?data.nz-point[idx]:point[idx]+1}/{sizes[idx]}</output></label></div></>}
    {real&&ct&&<div className={s.layers}>
      <label className={s.check}><input type="checkbox" checked={regions} onChange={e=>setRegions(e.target.checked)}/>{territories}</label>
      <label className={s.check}><input type="checkbox" checked={branches} onChange={e=>setBranches(e.target.checked)}/>{bronchi}</label>
      {regions&&<label className={s.check}><input type="checkbox" checked={numbers} onChange={e=>setNumbers(e.target.checked)}/>{{de:'Nummern',en:'Numbers',fa:'شماره‌ها'}[lang]}</label>}
      {regions&&<label className={s.opacity}>{opacityTitle}<input type="range" dir="ltr" min="10" max="85" step="1" value={opacity} onChange={e=>setOpacity(e.target.valueAsNumber)}/><output dir="ltr">{opacity}%</output></label>}
    </div>}
    {!real&&(ct||mode==='xray')&&<label className={s.check}><input type="checkbox" checked={overlay} onChange={e=>setOverlay(e.target.checked)}/>{territories}</label>}
    {mode==='3d'&&<><div className={s.controls}>
      <div className={s.presets} role="group" aria-label={t.rotate}>{presetAngles.map((a,i)=><button type="button" key={a} aria-pressed={a===angle} onClick={()=>{setAngle(a);setTilt(5)}}>{t.views[i]}</button>)}</div>
      <label>{t.rotate}<input type="range" dir="ltr" min="-180" max="180" step="1" value={Math.round(angle)} onChange={e=>setAngle(+e.target.value)}/></label>
    </div><label className={s.check}><input type="checkbox" checked={shell} onChange={e=>setShell(e.target.checked)}/>{t.shell}</label></>}
    {ct&&<p className={s.hint}>{t.pan}</p>}
   </div>
   <aside className={s.rail}>
    <div className={s.selection} aria-live="polite">
      {current?<><small>{t.side[current.side]} · {lobes[current.lobe][lang]}</small>
       <strong><b dir="ltr" style={{'--seg-color':current.color}}>{current.code} · {airways[selected].code}</b>{current.name[lang]}</strong>
       <p>{tips[current.code==='S6'?'superior':current.lobe][['de','en','fa'].indexOf(lang)]}</p>
       {ct&&!(real&&regions?data.regionSlices:data.visible)[idx][point[idx]].has(selected)&&<small>{outside}</small>}
      </>:<p>{real&&ct&&regions?regionGuide:guide}</p>}
      <div className={s.actions}>
       {current&&ct&&<button type="button" onClick={()=>pick(selected)}>◎ {center}</button>}
       {current&&<button type="button" onClick={()=>pick(0)}>{all}</button>}
      </div>
    </div>
    <div className={s.sideFilter} role="group" aria-label={t.selected}>{['R','L'].map(side=><button type="button" key={side} aria-pressed={filter===side} onClick={()=>{setFilter(side);if(current&&current.side!==side){setSelected(0);setOverlay(true)}}}>{t.side[side]}</button>)}</div>
    {['R','L'].filter(side=>filter===side).map(side=><div key={side} className={s.side}>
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
   <p>{warning}</p>
   <details><summary>{t.refs}</summary><ul>
    <li><a href="https://www.kenhub.com/en/library/anatomy/bronchopulmonary-segments" target="_blank" rel="noreferrer">Kenhub · Bronchopulmonary segments</a></li>
    <li><a href="/educational/lung-atlas-v2/SOURCES.txt" target="_blank" rel="noreferrer">TCIA LIDC-IDRI · CC BY 3.0 · BronAtlas LIDC03</a></li>
    <li><a href="/educational/lung-atlas-v3/SOURCES.txt" target="_blank" rel="noreferrer">RadYar · {model}</a></li>
    <li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10902601/" target="_blank" rel="noreferrer">Fleischner Society · Glossary of Terms for Thoracic Imaging</a></li>
    <li><a href="https://academic.oup.com/imaging/article/22/1/20120007/7641659" target="_blank" rel="noreferrer">Godley &amp; Ellis · Thoracic anatomy</a></li>
   </ul></details>
  </footer>
 </section>
}
