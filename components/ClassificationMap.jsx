import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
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
  de: { thyroid: 'Schild­drüse', 'neck-nodes': 'Halslymph­knoten', 'thoracic-vessels': 'Aorta & Gefäße', gallbladder: 'Gallenblase', 'abdominal-vessels': 'Bauch­gefäße' },
  en: { 'neck-nodes': 'Neck nodes', 'thoracic-vessels': 'Aorta & vessels', gallbladder: 'Gallbladder', 'abdominal-vessels': 'Vessels', ear: 'Ear', eye: 'Orbit' },
  fa: { 'neck-nodes': 'غدد گردن', 'thoracic-vessels': 'آئورت و عروق', gallbladder: 'کیسهٔ صفرا', ear: 'مجرای گوش', eye: 'کاسهٔ چشم' },
}
const defaults = { overview:'breast', head:'brain', chest:'lung', abdomen:'liver', pelvis:'gyn', skeleton:'spine' }
const moreLabel = { de:'Weitere', en:'Others', fa:'سایر' }
const mapped = new Set([...Object.keys(targets), 'prostate'])
const others = anatomyOrgans.filter(o => !mapped.has(o.id) && o.id !== 'ct-density')
// Draw deep structures first so their hit areas never cover the heart or liver.
const overviewAreas = ['spine', ...Object.keys(targets).filter(id => id !== 'spine')]

export default function ClassificationMap({ lang, value, onSelect, oncologyItems, children }) {
  const menu = useRef(null)
  useEffect(() => {
    function dismiss(event) {
      if (menu.current?.open && !menu.current.contains(event.target)) menu.current.open = false
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [])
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
        {targets.breast.map(([cx,cy,rx],i) => <image key={cx}
          href="/images/classifications/breast-lobules.webp" pointerEvents="none"
          transform={`translate(${cx} ${cy}) scale(${i ? -1 : 1} 1)`}
          x={-rx-7} y={-rx-16} width={2*rx+14} height={2*rx+14} opacity=".95"/>)}
        {areas.map(id => <g key={id} {...events(id)} className={s.target} data-organ={id}
          data-active={id === value} data-hover={id === hover}>
          <title>{name(id)}</title>
          {id === 'breast' ? targets.breast.map(([cx,cy],i) =>
            <path key={cx} transform={`translate(${cx} ${cy}) scale(${i ? -1 : 1} 1)`}
              d="M-54 -64 Q-31 -46 -15 -46 C20 -50 49 -24 49 1 C49 28 24 46 0 46 C-39 46 -60 14 -39 -25 Q-35 -31 -46 -42 Z"/>) :
            contours[id] ? <path d={contours[id]}/> : targets[id].map(([cx,cy,rx,ry]) => <ellipse key={cx} {...{cx,cy,rx,ry}} />)}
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
      <details ref={menu} className={s.more} data-active={others.some(o => o.id === value)}
        onToggle={e => {
          if (!e.currentTarget.open) return
          const list = e.currentTarget.querySelector('[role="region"]')
          list.scrollTop = 0
          list.scrollIntoView({ block: 'nearest' })
        }}
        onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false }}
        onKeyDown={e => {
          if (e.key === 'Escape') {
            menu.current.open = false
            menu.current.querySelector('summary').focus()
          }
        }}>
        <summary>{moreLabel[lang]} <span aria-hidden="true">⌃</span></summary>
        <div tabIndex={0} role="region" aria-label={moreLabel[lang]}>
          {others.map(({id}) => <div key={id}>
            <button aria-pressed={value === id} onClick={() => {
              menu.current.open = false
              menu.current.querySelector('summary').focus({ preventScroll:true })
              onSelect(id)
            }}>{name(id)}</button>
            {id === 'oncology' && oncologyItems.map(({id, path, name, subject}) =>
              <Link key={id} prefetch={false} href={path + (lang === 'de' ? '' : '?lang=' + lang)}>
                <strong dir="auto">{name[lang]}</strong>
                <small dir="auto">{subject[lang]}</small>
              </Link>)}
          </div>)}
        </div>
      </details>
    </div>
  </section>
}
