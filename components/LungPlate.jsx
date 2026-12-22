import { useState } from 'react'
import s from './LungSegmentAtlas.module.css'

const words={
 de:['Ventral','Dorsal','Lateral','Medial','Segmentbronchien','Lungensegmente','Bronchus (B) oder Segment (S) auswählen.','Im CT zeigen','Schema · In CT und 3D sind links S1+2 und S7+8 jeweils zusammengefasst.'],
 en:['Anterior','Posterior','Lateral','Medial','Segmental bronchi','Lung segments','Select a bronchus (B) or segment (S).','Show in CT','Diagram · CT and 3D group left S1+2 and S7+8 as two combined regions.'],
 fa:['قدامی','خلفی','جانبی','داخلی','برونش‌های سگمانی','سگمان‌های ریه','یک برونش (B) یا سگمان (S) را انتخاب کنید.','نمایش در CT','طرح آموزشی · در CT و نمای سه‌بعدی ریهٔ چپ، S1+2 و S7+8 هر کدام یک ناحیه‌اند.']
}
// Coordinates in the original 1015 × 1464 plate. The optional second point is the bronchial tip.
const tree=[
 [2,178,256,181,306],[3,86,348,150,355],[4,91,435,155,416],[5,85,516,139,533],
 [6,97,592,154,580],[7,360,544,304,538],[8,352,691,309,651],[9,127,691,191,644],
 [10,154,790,202,744],[11,274,806,258,752],
 [12,640,178,659,224],[12,739,178,718,224],[13,815,319,745,328],[14,836,436,765,443],
 [15,800,516,740,499],[16,704,554],[17,866,609,773,609],[18,751,737,721,687],[19,657,704,674,651]
]
const views=[
 [[374,839,312,309],[[2,468,902],[3,412,929],[4,472,968],[5,429,1014],[6,487,1034],[9,418,1076],
 [12,590,902],[12,640,916],[13,583,968],[14,612,1011],[15,617,1049],[17,647,1089]]],
 [[688,839,312,309],[[12,783,879],[12,793,909],[13,741,929],[14,719,961],[16,787,975],[17,710,1044],[18,740,1069],[19,795,1079],
 [2,884,873],[3,910,909],[7,900,975],[9,975,1043],[10,944,1067],[11,880,1078]]],
 [[44,1166,460,298],[[2,166,1206],[3,130,1251],[4,189,1275],[5,175,1328],[6,227,1351],[7,107,1309],[9,191,1390],[10,132,1390],[11,92,1404],
 [12,397,1206],[12,433,1238],[13,379,1282],[14,365,1334],[15,360,1377],[16,468,1322],[17,407,1397],[18,441,1410],[19,477,1404]]],
 [[544,1166,460,298],[[2,655,1206],[3,696,1243],[4,622,1274],[6,617,1340],[7,716,1299],[8,666,1362],[9,639,1390],[10,679,1397],[11,717,1359],
 [12,901,1210],[12,850,1251],[13,943,1282],[14,939,1340],[15,924,1367],[16,847,1308],[17,918,1394],[18,882,1410],[19,842,1367]]]
]
function Plate({box:[x,y,w,h],marks,title,active,choose,palette,lang}){
 return <div className={s.crop} style={{aspectRatio:w+'/'+h}}>
  <img src="/educational/lung-atlas-v2/bronchi-reference.png" alt={title} draggable={false}
    style={{width:101500/w+'%',left:-100*x/w+'%',top:-100*y/h+'%'}}/>
  {marks.map(([id,a,b,c,d],i)=>{
    const v=palette[id], label=v.side+' · '+v.code+' · '+v.name[lang]
    const pos=(u,t)=>({left:100*(u-x)/w+'%',top:100*(t-y)/h+'%','--seg':v.color})
    return <span key={i}>
     <button type="button" className={s.mark} aria-label={label} title={label} aria-pressed={active===id}
      style={{...pos(a,b),width:(marks===tree?(id===17?16:id===7?7:9):100*32/w)+'%'}} onClick={()=>choose(id)}/>
     {c&&<button type="button" className={s.tip} tabIndex={-1} aria-label={label} title={label} aria-pressed={active===id}
       style={pos(c,d)} onClick={()=>choose(id)}/>}
    </span>
  })}
 </div>
}
export default function LungPlate({lang,palette,selected,pick,open,side}){
 const [view,setView]=useState(()=>Math.max(0,views.findIndex(a=>a[1].some(m=>m[0]===selected))))
 const w=words[lang], v=palette[selected]
 function choose(id){
   pick(id===selected?0:id)
   if(!views[view][1].some(m=>m[0]===id))setView(views.findIndex(a=>a[1].some(m=>m[0]===id)))
 }
 const props={lang,palette,active:selected,choose}
 return <>
  <div className={s.sheet} dir="ltr">
   <div><h3>{w[4]}</h3><Plate {...props} title={w[4]} box={[34,36,936,800]} marks={tree}/></div>
   <div><div className={s.directions} role="group" aria-label={w[5]}>
    {w.slice(0,4).map((name,i)=><button type="button" key={i} aria-pressed={view===i} onClick={()=>setView(i)}>{name}</button>)}
   </div>
   <Plate {...props} title={w[5]+' · '+w[view]} box={views[view][0]} marks={views[view][1]}/>
   </div>
  </div>
  <div className={s.jump}>
   <strong aria-live="polite">{v?<><b dir="ltr" style={{background:v.color}}>{v.code}</b> {side[v.side]} · {v.name[lang]}</>:w[6]}</strong>
   <button type="button" onClick={()=>open('mpr')}>{w[7]}</button>
   <button type="button" onClick={()=>open('3d')}>3D</button>
  </div>
  <p>{w[8]}</p>
 </>
}
