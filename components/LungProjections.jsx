import { useState } from 'react'
import { lobes } from '@/lib/lungSegments'
import { root } from '@/lib/realLungAtlas'
import s from './LungSegmentAtlas.module.css'

const palette=['#4ce6db','#ffbc47','#b091ff']
const names=['upper','middle','lower']
const note={
 de:'Aus dem CT berechnete Projektionen. Die Farben zeigen die geschätzte Überlagerung der Lappen. Die Lingula gehört zum linken Oberlappen.',
 en:'CT-derived projections. Colours show estimated lobe overlap. The lingula is part of the left upper lobe.',
 fa:'هر دو نما از سی‌تی بازسازی شده‌اند. رنگ‌ها هم‌پوشانی تقریبی لوب‌ها را نشان می‌دهند. لینگولا بخشی از لوب فوقانی چپ است.'
}
export default function LungProjections({lang}){
 const [visible,setVisible]=useState([true,true,true])
 return <>
  <div className={s.layers}>
   {names.map((key,i)=><label key={key} style={{'--lobe':palette[i]}}>
    <input type="checkbox" checked={visible[i]} onChange={()=>setVisible(v=>v.map((on,j)=>i===j?!on:on))}/>
    <i className={s.swatch}/>{lobes[key][lang]}</label>)}
  </div>
  <div className={s.radiographs} dir="ltr">
   {['pa','lateral'].map((view,i)=><figure key={view}>
     <figcaption>{i?(lang==='fa'?'لترال':'Lateral'):'PA'}</figcaption>
     <div>
      <img src={root+'/'+view+'-drr.png'} alt={i?'Lateral':'PA'} width="512" height="452"/>
      {palette.map((color,j)=>visible[j]&&<img key={j} alt="" src={root+'/'+view+'-lobe-'+j+'.png'}/>)}
      <b>{i?'A':'R'}</b><b>{i?'P':'L'}</b>
     </div>
   </figure>)}
  </div>
  <p>{note[lang]}</p>
 </>
}
