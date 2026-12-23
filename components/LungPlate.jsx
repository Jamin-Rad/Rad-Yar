import { useEffect, useRef, useState } from 'react'
import { paintPlate } from '@/lib/lungPlateColors'
import s from './LungSegmentAtlas.module.css'

const words={
 de:['Ventral','Dorsal','Lateral','Medial','Segmentbronchien','Lungensegmente','Bronchus (B) oder Segment (S) auswählen.'],
 en:['Anterior','Posterior','Lateral','Medial','Segmental bronchi','Lung segments','Select a bronchus (B) or segment (S).'],
 fa:['قدامی','خلفی','جانبی','داخلی','برونش‌های سگمانی','سگمان‌های ریه','یک برونش (B) یا سگمان (S) را انتخاب کنید.']
}
// Coordinates in the original 1015 × 1464 reference coordinate system. The optional second point is the bronchial tip.
const tree=[
 [2,178,256,181,306],[3,86,348,150,355],[4,91,435,155,416],[5,80,516,139,533],
 [6,97,592,154,580],[7,351,538,304,538],[8,362,691,309,651],[9,127,691,191,644],
 [10,154,790,202,744],[11,274,806,258,752],
 [12,640,178,659,224],[12,739,178,718,224],[13,815,319,745,328],[14,836,436,765,443],
 [15,800,516,740,499],[16,753,551,704,551],[17,849,609,773,609],[18,741,729,721,687],[19,653,696,674,651]
]
const views=[
 [[374,839,312,282],[[2,468,902],[3,414,944],[4,472,968],[5,434,1015],[6,491,1030],[9,418,1076],
 [12,590,902],[13,583,968],[14,611,1010],[15,615,1050],[17,649,1090]]],
 [[688,839,312,282],[[12,783,879],[12,793,909],[13,739,933],[14,719,962],[16,787,975],[17,719,1021],[18,743,1071],[19,795,1076],
 [2,884,873],[3,910,909],[7,900,975],[9,973,1048],[10,944,1067],[11,880,1078]]],
 [[44,1166,460,273],[[2,166,1206],[3,130,1251],[4,189,1275],[5,175,1328],[6,225,1350],[7,107,1309],[9,189,1386],[10,132,1390],[11,98,1402],
 [12,397,1206],[12,433,1238],[13,379,1282],[14,365,1334],[15,360,1377],[16,468,1322],[17,406,1391],[18,439,1410],[19,470,1403]]],
 [[544,1166,460,273],[[2,655,1206],[3,696,1243],[4,622,1274],[6,617,1340],[7,716,1299],[8,667,1350],[9,636,1390],[10,679,1397],[11,716,1360],
 [12,901,1210],[12,850,1251],[13,943,1282],[14,944,1340],[15,930,1374],[16,847,1308],[17,913,1392],[18,881,1408],[19,842,1367]]]
]
// Both the tree and the four selectable views use crops of one plate.
// Decode and shade it once, including across 2D/3D switches.
let cachedPlate
function Illustration({palette,title,x,y,w,h}){
 const ref=useRef(null)
 const [fallback,setFallback]=useState(false)
 useEffect(()=>{
   if(fallback)return
   let active=true
   if(!cachedPlate){
     const img=new Image()
     img.src='/educational/lung-atlas-v2/bronchi-unlabelled.png'
     cachedPlate=img.decode().then(()=>{
       const source=document.createElement('canvas')
       source.width=img.naturalWidth
       source.height=img.naturalHeight
       const ctx=source.getContext('2d')
       ctx.drawImage(img,0,0)
       const pixels=ctx.getImageData(0,0,source.width,source.height)
       paintPlate(pixels,palette)
       ctx.putImageData(pixels,0,0)
       return source
     })
   }
   cachedPlate.then(source=>{
     if(!active)return
     const canvas=ref.current
     const scaleX=source.width/1015, scaleY=source.height/1464
     canvas.width=Math.round(w*scaleX)
     canvas.height=Math.round(h*scaleY)
     canvas.getContext('2d').drawImage(source,x*scaleX,y*scaleY,w*scaleX,h*scaleY,0,0,canvas.width,canvas.height)
   }).catch(()=>{cachedPlate=null;if(active)setFallback(true)})
   return ()=>{active=false}
 },[palette,x,y,w,h,fallback])
 if(fallback)return <img src="/educational/lung-atlas-v2/bronchi-unlabelled.png" alt={title} draggable={false}
   style={{width:101500/w+'%',left:-100*x/w+'%',top:-100*y/h+'%'}}/>
 return <canvas ref={ref} role="img" aria-label={title} style={{inset:0,width:'100%',height:'100%'}}/>
}
function Plate({box:[x,y,w,h],marks,title,active,choose,palette,lang}){
 return <div className={s.crop} style={{aspectRatio:w+'/'+h}}>
  <Illustration {...{palette,title,x,y,w,h}}/>
  {marks.map(([id,a,b,c,d],i)=>{
    const v=palette[id], branch=marks===tree
    const number=id===12?(marks[i-1]?.[0]===12?'2':'1'):v.code.slice(1)
    const code=(branch?'B':'S')+number
    const label=v.side+' · '+code+' · '+v.name[lang]
    const pos=(u,t)=>({left:100*(u-x)/w+'%',top:100*(t-y)/h+'%','--seg':v.color})
    return <span key={i}>
     <button type="button" className={s.mark} data-branch={branch} data-combined={id===17} aria-label={label} title={label} aria-pressed={active===id}
      style={{...pos(a,b),width:(marks===tree?(id===17?17:id===7?7.4:id===9?10:9):100*(id===17?36:32)/w)+'%'}} onClick={()=>choose(id)}>{code}</button>
     {c&&<button type="button" className={s.tip} tabIndex={-1} aria-label={label} title={label} aria-pressed={active===id}
       style={pos(c,d)} onClick={()=>choose(id)}/>}
    </span>
  })}
 </div>
}
export default function LungPlate({lang,palette,selected,pick,side,view,setView,renderDiagram,three,setThree,solo,changeLung}){
 const w=words[lang], v=palette[selected]
 function choose(id){
   pick(id===selected?0:id)
   const showsSegment=a=>a[1].some(m=>m[0]===id)
   if(!showsSegment(views[view]))setView(solo?(view===2?3:2):views.findIndex(showsSegment))
 }
 const props={lang,palette,active:selected,choose}
 return <>
  <div className={s.sheet} dir="ltr">
   <div><h3>{w[4]}</h3><Plate {...props} title={w[4]} box={[34,36,936,800]} marks={tree}/></div>
   <div><div className={s.directions} role="group" aria-label={w[5]}>
    {w.slice(0,4).map((name,i)=><button type="button" key={i} aria-pressed={view===i} onClick={()=>setView(i)}>{name}</button>)}
   </div>
   <div className={s.atlasControls}>
    <div className={s.switches}>
     {['2D','3D'].map((name,i)=><button type="button" key={name} aria-pressed={three===!!i} onClick={()=>setThree(!!i)}>{name}</button>)}
    </div>
    {solo&&<div className={s.lungSwitch} role="group" aria-label={{de:'Lungenseite',en:'Lung side',fa:'سمت ریه'}[lang]}>
     {['R','L'].map(key=><button type="button" key={key} aria-pressed={key===solo} onClick={()=>changeLung(key)}>{side[key]}</button>)}
    </div>}
   </div>
   {three?renderDiagram():<Plate {...props} title={w[5]+' · '+w[view]} box={views[view][0]} marks={views[view][1]}/>}
   </div>
  </div>
  <div className={s.jump}>
   <strong aria-live="polite">{v?<><b dir="ltr" style={{background:v.color}}>{v.code}</b> {side[v.side]} · {v.name[lang]}</>:w[6]}</strong>
  </div>
 </>
}
