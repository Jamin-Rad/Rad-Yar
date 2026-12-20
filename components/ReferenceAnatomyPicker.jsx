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

export default function ReferenceAnatomyPicker({ lang, value, onSelect, counts, zoomable = false, onRegionChange }) {
  const ui = copy[lang]
  const [zoneOverride, setZoneOverride] = useState(null)
  const [zoom, setZoom] = useState(null)
  const [preview, setPreview] = useState(null)
  const zoomCopy = {
    de: ['Ganze Körperkarte', 'Wähle einen Bereich auf der Karte. Danach kannst du ein Organ auswählen.'],
    en: ['View whole body', 'Choose an area on the map, then select an organ.'],
    fa: ['نمای کامل بدن', 'یک ناحیه روی نقشه بزنید و بعد اندام را انتخاب کنید.'],
  }[lang]
  const zone = zoneOverride ?? anatomyOrgans.find(o => o.id === value)?.zone ?? ''
  const shortcuts = ['liver', 'knee', 'heart', 'lung', 'stomach']
  const organs = zone ? anatomyOrgans.filter(o => o.zone === zone) : [
    ...shortcuts.map(id => anatomyOrgans.find(o => o.id === id)),
    ...anatomyOrgans.filter(o => !shortcuts.includes(o.id)),
  ]
  function resetZoom() {
    setZoom(null)
    setPreview(null)
    setZoneOverride('')
  }
  function pickPoint(id) {
    const children = anatomyOrgans.filter(o => o.zone === id)
    if (zoomable && zoom?.id === id && children.length === 1) {
      onSelect(children[0].id)
    } else {
      selectZone(id)
    }
  }
  function selectZone(id) {
    setZoneOverride(id)
    if (zoomable) {
      setPreview(null)
      setZoom(anatomyZones.find(p => p.id === id && p.x != null) ?? null)
      onRegionChange?.(id)
      return
    }
    const children = anatomyOrgans.filter(o => o.zone === id)
    if (children.length === 1) onSelect(children[0].id)
  }
  return <section className={zoomable ? s.picker + ' ' + s.zoomPicker : s.picker}
    data-reference-anatomy aria-label={ui[0]} onKeyDown={zoomable ? event => {
      if (event.key === 'Escape' && zoom) resetZoom()
    } : undefined}>
    {zoomable && <div className={s.zoomHeader}>
      <h2>{ui[0]}</h2><p>{zoomCopy[1]}</p>
    </div>}
    <div className={s.figure} role="group" aria-label={ui[2]}>
      <div className={s.figureFrame} data-zoomed={zoomable ? Boolean(zoom) : undefined}
        style={zoomable ? {
          '--map-x': (zoom?.x ?? 50) + '%', '--map-y': (zoom?.y ?? 50) + '%',
          '--map-scale': zoom ? (zoom.id === 'spine' ? 1.65 : 2.25) : 1,
          '--preview-x': (preview?.x ?? 50) + '%', '--preview-y': (preview?.y ?? 50) + '%',
          '--preview-scale': preview && !zoom ? 1.16 : 1,
        } : undefined}>
        <Image src={HOME_ANATOMY_SRC} alt="" width={842} height={1672} unoptimized/>
        {anatomyZones.filter(p => p.x != null && (!zoomable || !zoom || p.id === zoom.id)).map(p => <button
          key={p.id} type="button" className={s.point} title={p.name[lang]}
          aria-label={p.name[lang]} aria-pressed={p.id === zone}
          style={{ left: p.x + '%', top: p.y + '%' }}
          onPointerEnter={zoomable ? event => { if (event.pointerType === 'mouse') setPreview(p) } : undefined}
          onPointerLeave={zoomable ? () => setPreview(null) : undefined}
          onClick={() => pickPoint(p.id)}>
          <span aria-hidden="true"/>
        </button>)}
      </div>
      {zoomable && zoom && <div className={s.zoomOverlay}>
        <strong role="status">{zoom.name[lang]}</strong>
        <button type="button" onClick={resetZoom}>{zoomCopy[0]}</button>
      </div>}
    </div>
    <div className={s.navigation}>
      {!zoomable && <><h2>{ui[0]}</h2><p>{ui[1]}</p></>}
      <div className={s.zones} role="group" aria-label={ui[4]}>
        <button type="button" aria-pressed={!zone} onClick={zoomable ? resetZoom : () => setZoneOverride('')}>{ui[3]}</button>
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
