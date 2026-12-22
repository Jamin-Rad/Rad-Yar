'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { segments, lobes } from '@/lib/lungSegments'
import { axisIndex, loadAtlas, layoutLabels, paintSlice, pointAt, project, regionAt, root } from '@/lib/realLungAtlas'
import LungPlate from './LungPlate'
import s from './LungSegmentAtlas.module.css'

const copy={
 de:{
  title:'Lungensegmente',
  loading:'CT und 3D-Daten werden geladen …',error:'Der Datensatz konnte nicht geladen werden.',retry:'Erneut versuchen', views:['Vorne','Hinten','Rechts','Links'], selected:'Segment wählen', side:{R:'Rechte Lunge',L:'Linke Lunge'},
  refs:'Datenquellen und Lizenzen',
 },
 en:{
  title:'Lung segments',
  loading:'Loading CT and 3D data…',error:'The dataset could not be loaded.',retry:'Try again',views:['Front','Back','Right','Left'],selected:'Choose a lung segment',side:{R:'Right lung',L:'Left lung'},
  refs:'Data sources and licences',
 },
 fa:{
  title:'سگمنت‌های ریه',
  loading:'در حال بارگیری سی‌تی و مدل سه‌بعدی…',error:'داده‌ها بارگیری نشدند.',retry:'تلاش دوباره',views:['قدام','خلف','راست','چپ'],selected:'سگمنت ریه را انتخاب کنید',side:{R:'ریهٔ راست',L:'ریهٔ چپ'},
  refs:'منابع داده و مجوزها',
 },
}
const palette=Object.fromEntries(segments.map((v,i)=>[i+2,{
 ...v,code:v.code,rgb:v.color.slice(1).match(/.{2}/g).map(c=>parseInt(c,16))
}]))
const tips={
 upper:['Links sind S1 und S2 hier als S1+2 zusammengefasst.','On the left, S1 and S2 are grouped here as S1+2.','در سمت چپ، S1 و S2 در این اطلس با هم به‌صورت S1+2 نمایش داده می‌شوند.'],
 middle:['S4 liegt lateral, S5 medial am rechten Herzrand.','S4 is lateral. S5 lies medially along the right heart border.','S4 در خارج و S5 در داخل، کنار حاشیهٔ راست قلب قرار دارد.'],
 lingula:['Die Lingula gehört zum linken Oberlappen. S4 liegt über S5.','The lingula belongs to the left upper lobe. S4 lies above S5.','لینگولا بخشی از لوب فوقانی چپ است. S4 بالاتر از S5 قرار دارد.'],
 superior:['S6 liegt dorsal im oberen Anteil des Unterlappens.','S6 lies high and posteriorly within the lower lobe.','S6 در بخش فوقانی و خلفی لوب تحتانی قرار دارد.'],
 lower:['Basal verläuft B9 nach lateral, B10 nach dorsal. Links ist hier S7+8 zusammengefasst.','At the base, B9 runs laterally and B10 posteriorly. Left S7 and S8 are grouped here.','در قاعدهٔ ریه، B9 به خارج و B10 به عقب می‌رود. در سمت چپ S7 و S8 اینجا یکجا نمایش داده شده‌اند.'],
}
const planes=['axial','coronal','sagittal']
const hues={axial:'#65dced',coronal:'#ffbb66',sagittal:'#e595fa'}
const text={
 de:['Axial','Koronar','Sagittal','Segmente','Pulmonalarterien','Nummern','Schnittlinien','Deckkraft','Alle zeigen','Zentrieren','Abstand','Ziehen zum Drehen · Mausrad oder zwei Finger zum Zoomen','Scrollen zum Blättern · Klicken setzt den Schnittpunkt und wählt ein Segment.','Lehr-CT · Geschätzte Segmentgrenzen und Arterienverläufe. Links sind S1+2 und S7+8 zusammengefasst. Nicht zur Diagnostik.','PA aus CT berechnet','Vergrößern','Drei Ebenen','WebGL 2 erforderlich','Bis zu den Segmentarterien'],
 en:['Axial','Coronal','Sagittal','Segments','Pulmonary arteries','Numbers','Crosshairs','Opacity','Show all','Centre','Spacing','Drag to rotate · Wheel or pinch to zoom','Scroll through slices. Click to move the crosshairs and select a segment.','Teaching CT · Estimated segment boundaries and arterial paths. Left S1+2 and S7+8 are shown as combined segments. For education only.','CT-derived PA projection','Enlarge','Three planes','WebGL 2 required','Through segmental arteries'],
 fa:['محوری','کرونال','ساژیتال','سگمان‌ها','شریان‌های ریوی','شماره‌ها','خطوط تقاطع','شدت رنگ','نمایش همه','مرکز سگمان','فاصله','برای چرخش بکشید و برای بزرگ‌نمایی از اسکرول یا دو انگشت استفاده کنید.','با اسکرول بین برش‌ها حرکت کنید. با کلیک، نقطهٔ تقاطع و سگمان را انتخاب کنید.','سی‌تی آموزشی · مرز سگمان‌ها و مسیر شریان‌ها تخمینی‌اند. در ریهٔ چپ S1+2 و S7+8 به‌صورت ترکیبی نمایش داده می‌شوند. برای تشخیص استفاده نشود.','نمای PA محاسبه‌شده از سی‌تی','بزرگ‌نمایی','سه نما','نیاز به WebGL 2','تا سطح شریان‌های سگمانی'],
}
const clamp=(v,n)=>Math.max(0,Math.min(n-1,v))
function Slice({plane,d,point,setPoint,select,selected,regions,vessels,opacity,numbers,borders,lines,mip,labels,expand,expanded}){
 const ref=useRef(null), drag=useRef(null)
 const [anchors,setMarks]=useState([])
 const [[width,height],resize]=useState([0,0])
 const marks=useMemo(()=>layoutLabels(anchors,width,height,palette,selected),[anchors,width,height,selected])
 useEffect(()=>{
   const observer=new ResizeObserver(([entry])=>resize([entry.contentRect.width,entry.contentRect.height]))
   observer.observe(ref.current)
   return ()=>observer.disconnect()
 },[])
 const axis=axisIndex[plane], size=[d.nx,d.ny,d.nz][axis], slice=point[axis]
 const w=d.nx,h=plane==='axial'?d.ny:d.nz
 const [x,y]=project(plane,point,d)
 const title=labels[planes.indexOf(plane)]
 const position=axis===2?size-1-slice:slice
 function move(step){
   setPoint(prev=>prev.map((n,i)=>i===axis?clamp(n+(axis===2?-step:step),size):n))
 }
 useEffect(()=>{
   const el=ref.current
   let delta=0
   function scroll(e){
     if(e.ctrlKey||!e.deltaY)return
     e.preventDefault()
     delta+=e.deltaMode?e.deltaY*34:e.deltaY
     if(Math.abs(delta)<25)return
     move(Math.sign(delta)*Math.min(5,Math.max(1,Math.floor(Math.abs(delta)/90))))
     delta=0
   }
   el.addEventListener('wheel',scroll,{passive:false})
   return ()=>el.removeEventListener('wheel',scroll)
 },[plane,size])
 useEffect(()=>{
   const job=requestAnimationFrame(()=>setMarks(paintSlice(ref.current,d,plane,slice,palette,selected,regions,vessels,opacity/100,numbers,mip,borders)))
   return ()=>cancelAnimationFrame(job)
 },[d,plane,slice,selected,regions,vessels,opacity,numbers,mip,borders])
 function down(e){
   if(e.button!==0)return
   drag.current={y:e.clientY,moved:false}
   e.currentTarget.setPointerCapture(e.pointerId)
 }
 function motion(e){
   const g=drag.current
   if(!g)return
   const dy=Math.trunc((e.clientY-g.y)/4)
   if(dy){move(dy);g.y+=dy*4;g.moved=true}
 }
 function up(e){
   const g=drag.current
   drag.current=null
   if(!g||g.moved)return
   const b=ref.current.getBoundingClientRect()
   const xyz=pointAt(plane,clamp(Math.floor((e.clientX-b.left)*w/b.width),w),clamp(Math.floor((e.clientY-b.top)*h/b.height),h),slice,d)
   setPoint(xyz)
   select(regionAt(d,xyz))
 }
 return <figure className={s.plane} style={{'--tone':hues[plane]}}>
   <figcaption><strong>{title}{mip?' · MIP':''}</strong><output dir="ltr">{position+1} / {size}</output>
    <button type="button" onClick={expand} aria-label={(expanded?labels[16]:labels[15])+' · '+title}>{expanded?'⊟':'⛶'}</button>
   </figcaption>
   <div className={s.well}>
    <div className={s.frame} dir="ltr" style={{aspectRatio:w*d.spacing[0]+'/'+(h*d.spacing[plane==='axial'?1:2])}}>
     <canvas ref={ref} role="img" aria-label={title} tabIndex={0} data-mode={plane}
      onPointerDown={down} onPointerMove={motion} onPointerUp={up} onPointerCancel={()=>drag.current=null}
      onKeyDown={e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)}}}/>
     {lines&&<>
       <i className={s.vertical} style={{left:(x+.5)/w*100+'%',background:hues[plane==='sagittal'?'coronal':'sagittal']}}/>
       <i className={s.horizontal} style={{top:(y+.5)/h*100+'%',background:hues[plane==='axial'?'coronal':'axial']}}/>
     </>}
     {marks.some(m=>m.leader)&&<svg className={s.pointers} aria-hidden="true">
       {marks.filter(m=>m.leader).map(m=><g key={m.id} stroke={palette[m.id].color}>
        <line x1={m.x*width} y1={m.y*height} x2={m.tx*width} y2={m.ty*height}/>
        <circle cx={m.x*width} cy={m.y*height} r="2" fill="#071325"/>
       </g>)}
     </svg>}
     {marks.map(m=><button type="button" className={s.tag} key={m.id}
      aria-label={palette[m.id].side+' '+palette[m.id].code+' · '+title}
      onClick={()=>{
       setPoint(pointAt(plane,Math.floor(m.x*w),Math.floor(m.y*h),slice,d))
       select(m.id)
      }}
      style={{left:m.tx*100+'%',top:m.ty*100+'%'}}>{palette[m.id].code}</button>)}
     <span className={s.left}>{plane==='sagittal'?'A':'R'}</span><span className={s.right}>{plane==='sagittal'?'P':'L'}</span>
     <span className={s.top}>{plane==='axial'?'A':'S'}</span><span className={s.bottom}>{plane==='axial'?'P':'I'}</span>
    </div>
   </div>
   <input type="range" dir="ltr" min="0" max={size-1} aria-label={title} value={position} onChange={e=>{
    const v=e.target.valueAsNumber
    setPoint(prev=>prev.map((n,i)=>i===axis?(axis===2?size-1-v:v):n))
   }}/>
 </figure>
}

function Diagram({selected,regions,numbers,pick,t,labels,lang}){
 const canvas=useRef(null),tags=useRef(null),scene=useRef(null),callback=useRef(pick)
 const [status,setStatus]=useState('loading'),[view,setView]=useState(0)
 const fromSurface=useRef(false)
 const names={de:['Ventral','Dorsal','Lateral','Medial','3D-Schema nach Atlas'],en:['Anterior','Posterior','Lateral','Medial','3D atlas illustration'],fa:['قدامی','خلفی','جانبی','داخلی','مدل سه‌بعدی آموزشی بر اساس اطلس']}[lang]
 callback.current=pick
 useEffect(()=>{
   let active=true
   import('@/lib/lungDiagram').then(mod=>{
     if(!active)return
     if(!canvas.current.getContext('webgl2',{alpha:true,antialias:true})){setStatus('webgl');return}
     scene.current=mod.createDiagram(canvas.current,tags.current,palette,id=>{fromSurface.current=true;callback.current(id)})
     setStatus('ready')
   }).catch(()=>{if(active)setStatus('error')})
   return ()=>{active=false;scene.current?.dispose();scene.current=null}
 },[])
 useEffect(()=>{
   if(status!=='ready')return
   if(selected&&!fromSurface.current){
     const index=selected===8?3:[3,7,10,11,16,18,19].includes(selected)?1:0
     scene.current.preset(index)
     setView(index)
   }
   fromSurface.current=false
 },[selected,status])
 useEffect(()=>scene.current?.update(selected,regions,numbers),[status,selected,regions,numbers])
 return <>
  <div className={s.stage}>
   <canvas ref={canvas} role="img" aria-label={names[4]}/>
   <div ref={tags} className={s.diagramLabels} dir="ltr"/>
   {status!=='ready'&&<p role="status">{status==='webgl'?labels[17]:status==='loading'?t.loading:t.error}</p>}
  </div>
  <div className={s.presets}>{names.slice(0,4).map((v,i)=><button type="button" key={v} disabled={status!=='ready'} aria-pressed={i===view} onClick={()=>{setView(i);scene.current?.preset(i)}}>{v}</button>)}</div>
  <p>{names[4]} · {labels[11]}</p>
 </>
}

function Model({selected,regions,vessels,pick,t,labels,opacity,lang}){
 const canvas=useRef(null),scene=useRef(null), callback=useRef(pick)
 const [hover,setHover]=useState(null)
 const [status,setStatus]=useState('loading'),[spread,setSpread]=useState(0)
 callback.current=pick
 useEffect(()=>{
   let active=true
   import('@/lib/lungScene').then(async mod=>{
     const bytes=await mod.sceneData()
     if(!active)return
     if(!canvas.current.getContext('webgl2',{alpha:true,antialias:true})){setStatus('webgl');return}
     scene.current=mod.createScene(canvas.current,bytes,palette,id=>callback.current(id),setHover)
     setStatus('ready')
   }).catch(()=>{if(active)setStatus('error')})
   return ()=>{active=false;scene.current?.dispose();scene.current=null}
 },[])
 useEffect(()=>scene.current?.update(selected,regions,vessels,spread,opacity/100),[status,selected,regions,vessels,spread,opacity])
 return <>
  <div className={s.stage}>
   <canvas ref={canvas} role="img" aria-label={labels[11]}/>
   {hover&&<span className={s.hover} style={{borderColor:palette[hover].color}}><b dir="ltr">{palette[hover].side} · {palette[hover].code}</b> {palette[hover].name[lang]}</span>}
   {status!=='ready'&&<p role="status">{status==='webgl'?labels[17]:status==='loading'?t.loading:t.error}</p>}
  </div>
  <div className={s.presets}>{t.views.map((v,i)=><button type="button" key={v} onClick={()=>scene.current?.preset(i)}>{v}</button>)}
   {!vessels&&<label>{labels[10]}<input type="range" min="0" max="45" value={spread} onChange={e=>setSpread(e.target.valueAsNumber)}/></label>}
  </div>
  <p>{labels[11]}</p>
 </>
}

export default function LungSegmentAtlas({lang='de'}){
 const t=copy[lang],labels=text[lang]
 const [,,,territories,vesselLabel,numLabel,lineLabel,opacityLabel,all,center]=labels
 const [data,setData]=useState(null), [error,setError]=useState(false),[revision,retry]=useState(0)
 const [mode,setMode]=useState('atlas'),[expanded,setExpanded]=useState(null),[mobile,setMobile]=useState('axial')
 const [point,setPoint]=useState(null),[selected,setSelected]=useState(0),[filter,setFilter]=useState('R')
 const [regions,setRegions]=useState(true),[vessels,setVessels]=useState(false),[numbers,setNumbers]=useState(true)
 const [borders,setBorders]=useState(true)
 const [mip,setMip]=useState(false)
 const [lines,setLines]=useState(true),[opacity,setOpacity]=useState(24)
 const [surface,setSurface]=useState(66),[shell,setShell]=useState(14)
 const volumeOpacity=vessels?shell:surface
 const pending=useRef(7)
 const current=palette[selected], viewer=useRef(null)
 useEffect(()=>{
   let active=true
   loadAtlas().then(d=>{if(active){setData(d);setPoint(p=>p??d.centers[pending.current])}}).catch(()=>{if(active)setError(true)})
   return ()=>{active=false}
 },[revision])
 function open(modeName){
   if(mode==='atlas'&&selected){
     pending.current=selected
     if(data)setPoint(data.centers[selected])
     setRegions(true)
   }
   setMode(modeName)
   setExpanded(null)
   viewer.current?.scrollIntoView({block:'start'})
 }
 function select(id){
   setSelected(id)
   if(id)setFilter(palette[id].side)
 }
 function pick(id){
   select(id)
   if(id){pending.current=id;if(data)setPoint(data.centers[id])}
   if(viewer.current?.getBoundingClientRect().top<60)viewer.current.scrollIntoView({block:'start'})
 }
 const toggles=mode==='3d'?[[territories,regions,setRegions],[numLabel,numbers,setNumbers]]:[[territories,regions,setRegions],[vesselLabel,vessels,setVessels]]
 if(mode==='mpr'){
   if(regions)toggles.push([numLabel,numbers,setNumbers],[{de:'Grenzen',en:'Borders',fa:'مرزها'}[lang],borders,setBorders])
   toggles.push([lineLabel,lines,setLines],['MIP · ≈9 mm',mip,setMip])
 }
 return <section className={s.atlas} dir={lang==='fa'?'rtl':'ltr'} aria-label={t.title} ref={viewer} data-lung-atlas="">
  <div className={s.modeBar} role="group" aria-label={t.title}>
    {['atlas','3d','mpr','ct3d','pa'].map((m,i)=><button type="button" key={m} aria-pressed={mode===m} onClick={()=>open(m)}>{[lang==='fa'?'اطلس':'Atlas','3D','CT · MPR','CT · 3D','PA'][i]}</button>)}
  </div>
  {mode==='atlas'&&<LungPlate {...{lang,palette,selected,open}} side={t.side} pick={select}/>}
  {mode!=='atlas'&&mode!=='3d'&&!data&&<div className={s.loading} role="status">{error?<>{t.error} <button type="button" onClick={()=>{setError(false);retry(r=>r+1)}}>{t.retry}</button></>:t.loading}</div>}
  {mode!=='atlas'&&(mode==='3d'||data&&point)&&<>
   {mode!=='pa'&&<div className={s.layers}>
    {toggles.map(([label,enabled,set])=><label key={label}><input type="checkbox" checked={enabled} onChange={e=>set(e.target.checked)}/>{label}</label>)}
    {mode==='mpr'&&regions&&<label>{opacityLabel}<input type="range" dir="ltr" min="10" max="85" value={opacity} onChange={e=>setOpacity(e.target.valueAsNumber)}/><output dir="ltr">{opacity}%</output></label>}
    {mode==='ct3d'&&<label>{opacityLabel}<input type="range" dir="ltr" min="5" max="100" value={volumeOpacity} onChange={e=>(vessels?setShell:setSurface)(e.target.valueAsNumber)}/><output dir="ltr">{volumeOpacity}%</output></label>}
   </div>}
   {mode==='mpr'&&<>
    <div className={s.mobile}>{planes.map((p,i)=><button type="button" key={p} aria-pressed={mobile===p} onClick={()=>{setMobile(p);setExpanded(null)}}>{labels[i]}</button>)}</div>
    <div className={s.grid} data-expanded={expanded||''} data-active={mobile} dir="ltr">
     {planes.map(plane=><Slice key={plane} {...{plane,d:data,point,setPoint,select,selected,regions,vessels,opacity,numbers,borders,lines,mip,labels,expanded}}
       expand={()=>{setMobile(plane);setExpanded(expanded?null:plane)}}/>)}
    </div>
   </>}
   {mode==='3d'&&<Diagram {...{selected,regions,numbers,t,labels,lang}} pick={id=>pick(id===selected?0:id)}/>}
   {mode==='ct3d'&&<Model {...{selected,regions,vessels,pick,t,labels,lang,opacity:volumeOpacity}}/>}
   {mode==='pa'&&<figure className={s.pa}><img src={root+'/pa.webp'} alt={labels[14]}/><figcaption>{labels[14]}</figcaption></figure>}
   {vessels&&mode!=='3d'&&mode!=='pa'&&<p className={s.vesselNote}>{labels[18]} · {labels[13]}</p>}
   <aside className={s.rail}>
    <div className={s.selection} aria-live="polite">
      {current?<><small>{t.side[current.side]} · {lobes[current.lobe][lang]}</small>
       <strong><b dir="ltr" style={{'--seg-color':current.color}}>{current.code} · {current.code.replace('S','B')}</b>{current.name[lang]}</strong>
       <p>{tips[current.code==='S6'?'superior':current.lobe][['de','en','fa'].indexOf(lang)]}</p>
      </>:<p>{mode==='mpr'?labels[12]:t.selected}</p>}
      <div className={s.actions}>
       {current&&mode==='mpr'&&<button type="button" onClick={()=>pick(selected)}>◎ {center}</button>}
       {current&&<button type="button" onClick={()=>pick(0)}>{all}</button>}
      </div>
    </div>
    <div className={s.sideFilter} role="group" aria-label={t.selected}>{['R','L'].map(side=><button type="button" key={side} aria-pressed={filter===side} onClick={()=>{setFilter(side);if(current&&current.side!==side){setSelected(0);}}}>{t.side[side]}</button>)}</div>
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
  </>}
  <footer className={s.notes}>
   {mode!=='atlas'&&mode!=='3d'&&(!vessels||mode==='pa')&&<p>{labels[13]}</p>}
   <details><summary>{t.refs}</summary><ul>
    <li><a href="https://www.kenhub.com/en/library/anatomy/bronchopulmonary-segments" target="_blank" rel="noreferrer">Kenhub · Bronchopulmonary segments</a></li>
    <li><a href="/educational/lung-atlas-v2/SOURCES.txt" target="_blank" rel="noreferrer">TCIA LIDC-IDRI · CC BY 3.0 · BronAtlas LIDC03</a></li>
    <li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10902601/" target="_blank" rel="noreferrer">Fleischner Society · Glossary of Terms for Thoracic Imaging</a></li>
    <li><a href="https://academic.oup.com/imaging/article/22/1/20120007/7641659" target="_blank" rel="noreferrer">Godley &amp; Ellis · Thoracic anatomy</a></li>
   </ul></details>
  </footer>
 </section>
}
