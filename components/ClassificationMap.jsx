import Image from 'next/image'
import { useState } from 'react'
import { anatomyOrgans } from '@/lib/referenceAnatomy'
import { contours, targets, views, viewFor } from '@/lib/classificationMap'
import s from './ClassificationAtlas.module.css'

const copy = {
  de: ['Übersicht','Kopf & Hals','Thorax','Bauch','Becken','Skelett','Körperkarte','Schematische Darstellung','Prostata','Niere','Hüfte','Fuß','Knochen'],
  en: ['Overview','Head & neck','Chest','Abdomen','Pelvis','Skeleton','Body map','Schematic illustration','Prostate','Kidney','Hip','Foot','Bones'],
  fa: ['نمای کلی','سر و گردن','قفسهٔ سینه','شکم','لگن','اسکلت','نقشهٔ بدن','تصویر شماتیک','پروستات','کلیه','مفصل ران','پا','استخوان'],
}
const organs = Object.fromEntries(anatomyOrgans.map(o => [o.id,o]))
const short = { prostate:8, kidney:9, hip:10, ankle:11, bones:12 }
const compact = {
  de: { 'neck-nodes': 'Halslymph­knoten', 'thoracic-vessels': 'Aorta & Gefäße', gallbladder: 'Gallenblase', 'abdominal-vessels': 'Bauch­gefäße' },
  en: { 'neck-nodes': 'Neck nodes', 'thoracic-vessels': 'Aorta & vessels', gallbladder: 'Gallbladder', 'abdominal-vessels': 'Vessels', ear: 'Ear', eye: 'Orbit' },
  fa: { 'neck-nodes': 'غدد گردن', 'thoracic-vessels': 'آئورت و عروق', gallbladder: 'کیسهٔ صفرا', ear: 'مجرای گوش', eye: 'کاسهٔ چشم' },
}
const defaults = { overview:'lung', head:'brain', chest:'lung', abdomen:'liver', pelvis:'gyn', skeleton:'spine' }

export default function ClassificationMap({ lang, value, onSelect }) {
  const [view, setView] = useState(() => viewFor(value))
  const [hover, setHover] = useState(null)
  const ui = copy[lang]
  const { size, top, left, right } = views[view]
  const x0 = (887 - size) / 2
  const pins = [...left, ...right].map(([id,y],i) => {
    const start = i < left.length
    const shapes = targets[id]
    const [cx,cy] = start ? shapes[0] : shapes.at(-1)
    return { id, start, y, x: (cx-x0)*100/size, py: (cy-top)*100/size }
  })
  const name = id => organs[id].name[lang]
  const areas = view === 'overview'
    ? Object.keys(targets).filter(id => !['spine','ankle','knee','bones','breast','rectum'].includes(id))
    : pins.map(pin => pin.id)
  function events(id) {
    return {
      onClick: () => {
        if (view === 'overview') setView(viewFor(id))
        setHover(null)
        onSelect(id)
      },
      onMouseEnter: () => setHover(id),
      onMouseLeave: () => setHover(null),
    }
  }
  return <section className={s.mapSlot} aria-label={ui[6]}>
    <nav className={s.regions} aria-label={ui[6]}>
      {Object.keys(views).map((key,i) => <button key={key} aria-pressed={key === view}
        onClick={() => {
          setView(key)
          setHover(null)
          const region = views[key]
          if (![...region.left, ...region.right].some(([id]) => id === value) && !(value === 'prostate' && key === 'pelvis')) {
            onSelect(defaults[key], { scroll: false })
          }
        }}>{ui[i]}</button>)}
    </nav>
    <div className={s.figure} dir="ltr" data-no-zoom="">
      <svg viewBox={[x0,top,size,size].join(' ')} aria-hidden="true">
        <image href="/classification-body.png" width="887" height="1774" pointerEvents="none"/>
        {areas.map(id => <g key={id} {...events(id)} className={s.target}
          data-active={id === value} data-hover={id === hover}>
          <title>{name(id)}</title>
          {contours[id] ? <path d={contours[id]}/> : targets[id].map(([cx,cy,rx,ry]) => <ellipse key={cx} {...{cx,cy,rx,ry}} />)}
        </g>)}
      </svg>
      <svg viewBox="0 0 100 100" className={s.leaders} aria-hidden="true">
        {pins.map(({id,x,y,py,start}) => <g key={id} data-active={value === id} data-hover={hover === id}>
          <path d={`M${x} ${py} L${start ? 28 : 72} ${y} H${start ? 21 : 79}`}/>
          <circle cx={x} cy={py} r=".86"/>
        </g>)}
      </svg>
      {pins.map(({id,start,x,y,py}) => <div key={id} {...events(id)} className={s.callout} data-hover={hover === id}>
        <span aria-hidden="true" style={{left:x+'%',top:py+'%'}}/>
        <button dir={lang === 'fa' ? 'rtl' : 'ltr'} aria-pressed={value === id}
          aria-label={name(id)} title={name(id)} style={{top:y+'%', [start?'left':'right']:0}}
          onFocus={() => setHover(id)} onBlur={() => setHover(null)}>
          {compact[lang][id] || ui[short[id]] || name(id)}
        </button>
      </div>)}
      {view === 'pelvis' && <button className={s.inset} aria-pressed={value === 'prostate'}
        aria-label={name('prostate')} {...events('prostate')}>
        <Image src="/prostata/prostate-mri-glass.webp" width={54} height={54} alt=""/>{ui[8]}
      </button>}
    </div>
    <div className={s.other}><small>{ui[7]}</small>
      {['oncology','ct-density'].map(id => <button key={id} onClick={() => onSelect(id)} aria-pressed={value === id}>{name(id)}</button>)}
    </div>
  </section>
}
