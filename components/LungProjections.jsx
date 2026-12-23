import { useState } from 'react'
import { lobes } from '@/lib/lungSegments'
import { root } from '@/lib/realLungAtlas'
import s from './LungSegmentAtlas.module.css'

const palette=['#46e5dc','#ffba39','#b79aff']
const names=['upper','middle','lower']
const abbreviations={de:['OL','ML','UL'],en:['UL','ML','LL'],fa:['UL','ML','LL']}
const note={
 de:'Originalaufnahmen mit schematischen Lappengrenzen. Überlagerte Farben zeigen die Projektion mehrerer Lappen. Die Lingula gehört zum linken Oberlappen.',
 en:'Original radiographs with schematic lobe boundaries. Colours overlap where lobes project onto each other. The lingula belongs to the left upper lobe.',
 fa:'رادیوگرافی‌های واقعی با مرزهای شماتیک لوب‌ها. هم‌پوشانی رنگ‌ها محل تصویر شدن چند لوب را روی هم نشان می‌دهد. لینگولا بخشی از لوب فوقانی چپ است.'
}
// Coordinates on the two Stillwaterising films. Shapes overlap by design.
// The oblique fissures are projections, not directly traced individual margins.
const views=[
 {file:'pa',height:519,areas:[
   [['M72 278 C89 176 114 87 185 54 Q227 34 269 81 Q296 125 270 211 L246 270 Q164 261 72 278Z',175,148],
    ['M344 104 Q396 22 447 62 C521 110 541 224 553 308 Q564 384 555 434 Q510 449 457 434 Q400 378 369 304 Q353 271 372 207 Q346 189 344 104Z',445,146]],
   [['M72 278 Q164 261 246 270 Q259 320 245 425 Q183 410 136 423 C99 404 79 349 72 278Z',146,340]],
   [['M47 504 Q52 422 69 329 C88 257 145 197 218 150 Q255 176 265 234 C265 297 261 363 244 434 Q129 410 47 504Z',90,439],
    ['M389 157 C461 185 531 253 553 323 Q572 383 584 493 Q537 429 420 447 L358 451 C351 392 358 303 370 267 Q373 213 389 157Z',500,396]]
 ]},
 {file:'lateral',height:789,areas:[
   [['M83 433 Q92 307 157 204 C202 132 289 66 367 74 Q419 83 442 153 C396 226 342 300 288 357 Q196 451 141 580 Q105 574 51 599 Q75 511 83 433Z',237,254]],
   [['M83 433 Q192 414 294 362 C246 453 196 516 161 581 Q102 575 51 599 Q75 511 83 433Z',156,471]],
   [['M442 153 Q476 296 449 490 C441 570 430 660 415 716 Q388 639 306 613 Q230 591 161 581 C222 475 257 407 294 362 Q373 263 442 153Z',370,514]]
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
   {views.map(({file,height,areas},i)=><figure key={file}>
     <figcaption>{i?(lang==='fa'?'لترال':'Lateral'):'PA'}</figcaption>
     <div style={{aspectRatio:'640/'+height}}>
      <img src={root+'/chest-'+file+'.png'} alt={i?'Lateral':'PA'}/>
      <svg viewBox={'0 0 640 '+height} aria-hidden="true">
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
  <small>Stillwaterising · <a href="https://commons.wikimedia.org/wiki/File:Chest_Xray_PA_3-8-2010.png">PA</a> · <a href="https://commons.wikimedia.org/wiki/File:Chest_Xray_Lateral_3-8-2010.png">Lateral</a> · CC0</small>
 </>
}
