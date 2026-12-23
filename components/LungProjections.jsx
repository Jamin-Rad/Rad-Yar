import { useState } from 'react'
import { lobes } from '@/lib/lungSegments'
import { root } from '@/lib/realLungAtlas'
import s from './LungSegmentAtlas.module.css'

const palette=['#46e5dc','#ffba39','#b79aff']
const names=['upper','middle','lower']
const abbreviations={de:['OL','ML','UL'],en:['UL','ML','LL'],fa:['UL','ML','LL']}
const note={
 de:'Synthetische Röntgenbilder · Schematische Lappenprojektionen',
 en:'Synthetic radiographs · Schematic lobe projections',
 fa:'رادیوگرافی‌های مصنوعی با نمایش شماتیک لوب‌ها'
}
// The two panels share a single original 1839 × 855 teaching plate. Coordinates
// are in plate pixels. The coloured fields are intentionally superimposed.
const views=[
 {left:0,width:920,areas:[
   [['M145 383 C155 216 242 117 350 59 Q412 35 443 104 Q472 181 438 274 Q428 319 386 373 Q278 358 145 383Z',298,218],
    ['M537 115 Q568 24 668 69 C782 122 805 232 822 382 Q843 540 809 673 Q748 665 686 660 Q585 572 570 440 L599 365 Q538 280 537 115Z',676,215]],
   [['M145 383 Q278 358 386 373 Q444 431 425 604 Q346 621 245 624 C188 579 153 494 145 383Z',248,496]],
   [['M115 748 Q112 596 138 444 C160 359 245 286 353 205 Q409 253 412 351 Q441 475 422 609 C276 628 176 617 115 748Z',162,635],
    ['M600 215 C743 276 802 378 823 504 Q846 632 819 773 Q793 649 548 665 C555 524 555 407 600 215Z',753,589]]
 ]},
 {left:1040,width:720,areas:[
   [['M1188 405 Q1206 232 1309 158 C1397 68 1478 48 1540 89 Q1582 120 1598 150 C1557 217 1484 287 1412 359 Q1287 508 1264 624 Q1187 619 1150 665 Q1159 525 1188 405Z',1358,226]],
   [['M1188 405 Q1310 387 1424 353 C1380 440 1336 541 1303 620 Q1196 616 1150 665 Q1162 510 1188 405Z',1250,520]],
   [['M1598 150 C1692 241 1705 445 1664 559 Q1632 715 1580 808 C1557 718 1410 636 1303 620 Q1355 474 1424 353 C1492 281 1553 219 1598 150Z',1530,544]]
 ]}
]
export default function LungProjections({lang}){
 const [visible,setVisible]=useState([true,true,true])
 const codes=abbreviations[lang]
 return <>
  <div className={s.layers}>
   {names.map((key,i)=><label key={key} style={{'--lobe':palette[i]}}>
    <input type="checkbox" checked={visible[i]} onChange={()=>setVisible(v=>v.map((on,j)=>i===j?!on:on))}/>
    <i className={s.swatch}/><b dir="ltr">{codes[i]}</b>{lobes[key][lang]}</label>)}
  </div>
  <div className={s.radiographs} dir="ltr">
   {views.map(({left,width,areas},i)=><figure key={left}>
     <figcaption>{i?(lang==='fa'?'لترال':'Lateral'):'PA'}</figcaption>
     <div style={{aspectRatio:width+'/855'}}>
      <img src={root+'/chest-teaching.png'} style={{width:183900/width+'%',left:-100*left/width+'%'}} alt={i?'Lateral':'PA'}/>
      <svg viewBox={left+' 0 '+width+' 855'} aria-hidden="true">
       {areas.map((parts,j)=>visible[j]&&<g key={j} stroke={palette[j]} fill={palette[j]} fillOpacity=".29" strokeWidth="1.5" strokeLinejoin="round">
        {parts.map(([path],k)=><path key={k} d={path}/>)}
       </g>)}
       {areas.map((parts,j)=>visible[j]&&parts.map(([,x,y],k)=>
        <text key={j+'-'+k} x={x} y={y} textAnchor="middle" fill={palette[j]}>{codes[j]}</text>))}
      </svg>
      <b>{i?'A':'R'}</b><b>{i?'P':'L'}</b>
     </div>
   </figure>)}
  </div>
  <p>{note[lang]}</p>
 </>
}
