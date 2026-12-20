'use client'

import { useState } from 'react'
import Image from 'next/image'
import { anatomyOrgans, anatomyZones } from '@/lib/referenceAnatomy'
import { HOME_ANATOMY_SRC } from './rechner/homeArrival'
import s from './ReferenceAnatomyPicker.module.css'

const copy = {
  de: ['Organ oder Struktur wählen', 'Auf die Körperkarte tippen oder in der Liste wählen.', 'Körperkarte', 'Alle', 'Anatomische Bereiche'],
  en: ['Choose an organ or structure', 'Tap the body map or choose from the list.', 'Body map', 'All', 'Anatomical regions'],
  fa: ['اندام یا ساختار را انتخاب کنید', 'روی نقشهٔ بدن بزنید یا از فهرست انتخاب کنید.', 'نقشهٔ بدن', 'همه', 'ناحیه‌های بدن'],
}

export default function ReferenceAnatomyPicker({ lang, value, onSelect, counts }) {
  const ui = copy[lang]
  const [zoneOverride, setZoneOverride] = useState(null)
  const zone = zoneOverride ?? anatomyOrgans.find(o => o.id === value)?.zone ?? ''
  const shortcuts = ['liver', 'knee', 'heart', 'lung', 'stomach']
  const organs = zone ? anatomyOrgans.filter(o => o.zone === zone) : [
    ...shortcuts.map(id => anatomyOrgans.find(o => o.id === id)),
    ...anatomyOrgans.filter(o => !shortcuts.includes(o.id)),
  ]
  function selectZone(id) {
    setZoneOverride(id)
    const children = anatomyOrgans.filter(o => o.zone === id)
    if (children.length === 1) onSelect(children[0].id)
  }
  return <section className={s.picker} data-reference-anatomy aria-label={ui[0]}>
    <div className={s.figure} role="group" aria-label={ui[2]}>
      <div className={s.figureFrame}>
        <Image src={HOME_ANATOMY_SRC} alt="" width={842} height={1672} unoptimized/>
        {anatomyZones.filter(p => p.x != null).map(p => <button
          key={p.id} type="button" className={s.point} title={p.name[lang]}
          aria-label={p.name[lang]} aria-pressed={p.id === zone}
          style={{ left: p.x + '%', top: p.y + '%' }}
          onClick={() => selectZone(p.id)}>
          <span aria-hidden="true"/>
        </button>)}
      </div>
    </div>
    <div className={s.navigation}>
      <h2>{ui[0]}</h2>
      <p>{ui[1]}</p>
      <div className={s.zones} role="group" aria-label={ui[4]}>
        <button type="button" aria-pressed={!zone} onClick={() => setZoneOverride('')}>{ui[3]}</button>
        {anatomyZones.map(r => <button type="button" key={r.id} aria-pressed={zone === r.id} onClick={() => selectZone(r.id)}>{r.name[lang]}</button>)}
      </div>
      <div className={s.organs} role="group" aria-label={ui[0]}>
        {organs.map(o => <button type="button" key={o.id} aria-pressed={value === o.id}
          onClick={() => { setZoneOverride(o.zone); onSelect(o.id) }}>
          <span>{o.name[lang]}</span><b>{counts[o.id] ?? 0}</b>
        </button>)}
      </div>
    </div>
  </section>
}
