import Image from 'next/image'
import { useRef, useState } from 'react'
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
const defaults = { overview:'breast', head:'brain', chest:'lung', abdomen:'liver', pelvis:'gyn', skeleton:'spine' }
const moreLabel = { de:'Weitere', en:'Others', fa:'سایر' }
const labelled = new Set([...views.overview.left, ...views.overview.right].map(([id]) => id))
const others = anatomyOrgans.filter(o => !labelled.has(o.id) && !['oncology','ct-density'].includes(o.id))
// Draw deep structures first so their hit areas never cover the heart or liver.
const overviewAreas = ['spine', ...Object.keys(targets).filter(id => id !== 'spine')]

export default function ClassificationMap({ lang, value, onSelect, children }) {
  const menu = useRef(null)
  const [view, setView] = useState(() => viewFor(value))
  const [hover, setHover] = useState(null)
  const ui = copy[lang]
  const { size, width = size, top, left, right } = views[view]
  const x0 = (887 - width) / 2
  const overview = view === 'overview'
  const pins = [...left, ...right].map(([id,y],i) => {
    const start = i < left.length
    const shapes = targets[id]
    const [cx,cy] = start ? shapes[0] : shapes.at(-1)
    return { id, start, y, x: (cx-x0)*100/width, py: (cy-top)*100/size }
  })
  const name = id => organs[id].name[lang]
  const areas = overview ? overviewAreas : pins.map(pin => pin.id)
  function events(id) {
    return {
      onClick: () => {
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
          if (key === 'overview' && organs[value]) return
          if (![...region.left, ...region.right].some(([id]) => id === value) && !(value === 'prostate' && key === 'pelvis')) {
            onSelect(defaults[key], { scroll: false })
          }
        }}>{ui[i]}</button>)}
    </nav>
    <div className={s.figure} dir="ltr" data-no-zoom="" data-view={view}
      style={{aspectRatio: width + ' / ' + size}}>
      <svg viewBox={[x0,top,width,size].join(' ')} aria-hidden="true">
        <image href="/classification-body.png" width="887" height="1774" pointerEvents="none"/>
        {targets.breast.map(([cx,cy,rx]) => <image key={cx}
          href="/images/classifications/breast-lobules.webp" pointerEvents="none"
          x={cx-rx-5} y={cy-rx-5} width={2*rx+10} height={2*rx+10} opacity=".93"/>)}
        {areas.map(id => <g key={id} {...events(id)} className={s.target} data-organ={id}
          data-active={id === value} data-hover={id === hover}>
          <title>{name(id)}</title>
          {contours[id] ? <path d={contours[id]}/> : targets[id].map(([cx,cy,rx,ry]) => <ellipse key={cx} {...{cx,cy,rx,ry}} />)}
        </g>)}
      </svg>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={s.leaders} aria-hidden="true">
        {pins.map(({id,x,y,py,start}) => <g key={id} data-active={value === id} data-hover={hover === id}>
          <path d={`M${x} ${py} L${start ? 28 : 72} ${y} H${start ? 21 : 79}`}/>
          <ellipse cx={x} cy={py} rx=".85" ry={.85*width/size}/>
        </g>)}
      </svg>
      {pins.map(({id,start,y}) => <div key={id} {...events(id)} className={s.callout} data-hover={hover === id}>
        <button dir={lang === 'fa' ? 'rtl' : 'ltr'} aria-pressed={value === id}
          aria-label={name(id)} title={name(id)} style={{top:y+'%', [start?'left':'right']:0}}
          onFocus={() => setHover(id)} onBlur={() => setHover(null)}>
          {compact[lang][id] || ui[short[id]] || name(id)}
        </button>
      </div>)}
      {(view === 'pelvis' || (overview && value === 'prostate')) && <button className={s.inset} aria-pressed={value === 'prostate'}
        aria-label={name('prostate')} {...events('prostate')}>
        <Image src="/prostata/prostate-mri-glass.webp" width={54} height={54} alt=""/>{ui[8]}
      </button>}
    </div>
    <div className={s.other}>
      {children}
      <button onClick={() => onSelect('oncology')} aria-pressed={value === 'oncology'}>{name('oncology')}</button>
      <details ref={menu} className={s.more}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false }}
        onKeyDown={e => {
          if (e.key === 'Escape') {
            menu.current.open = false
            menu.current.querySelector('summary').focus()
          }
        }}>
        <summary>{moreLabel[lang]} <span aria-hidden="true">⌃</span></summary>
        <div>
          {others.map(({id}) => <button key={id} aria-pressed={value === id} onClick={() => {
            menu.current.open = false
            menu.current.querySelector('summary').focus({ preventScroll:true })
            setView(viewFor(id))
            onSelect(id)
          }}>{name(id)}</button>)}
        </div>
      </details>
    </div>
  </section>
}
