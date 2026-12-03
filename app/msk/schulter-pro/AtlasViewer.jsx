'use client'

import { useRef, useState } from 'react'
import s from './reader.module.css'

function Source({ frame }) {
  return frame.credit ? (
    <div className={s.source}>
      <bdi dir="ltr">{frame.credit}</bdi>
      <a href={frame.url} target="_blank" rel="noreferrer">پروندهٔ اصلی</a>
      {frame.source && <a href={frame.source} target="_blank" rel="noreferrer">منبع برش</a>}
      <a href="https://radiopaedia.org/licence" target="_blank" rel="noreferrer">مجوز تصویر</a>
    </div>
  ) : null
}

export default function AtlasViewer({ frames, assetUrl, groupLabel = 'انتخاب تصویر' }) {
  const [index, setIndex] = useState(0)
  const [point, setPoint] = useState(null)
  const [guided, setGuided] = useState(false)
  const dialog = useRef(null)
  const frame = frames[index]
  const current = frame.points?.[point]
  const image = assetUrl(frame.src)
  return (
    <figure className={s.figure}>
      {frames.length > 1 && <div className={s.tabs} role="group" aria-label={groupLabel}>
        {frames.map((item, i) => <button key={item.src} type="button" aria-pressed={i === index} onClick={() => { setIndex(i); setPoint(null); setGuided(false) }}>{item.label}</button>)}
      </div>}
      <div className={s.plate} data-no-zoom>
        <div className={s.imageArea}>
          <img src={image} alt={frame.label + '، ' + frame.kind + '. ' + frame.caption} />
          {(!frame.credit || guided) && frame.points?.map(([x, y, name], i) => (
            <button key={name} className={s.pin} style={{ left: x + '%', top: y + '%' }} type="button"
              aria-label={'نشانهٔ ' + (i + 1).toLocaleString('fa') + '، ' + name}
              aria-pressed={point === i} onClick={() => setPoint(point === i ? null : i)}>{(i + 1).toLocaleString('fa')}</button>
          ))}
        </div>
        <div className={s.plateTools}>
          <span>{frame.kind}</span>
          {frame.credit && frame.points?.length > 0 && <button type="button" aria-pressed={guided} onClick={() => { setGuided(!guided); setPoint(null) }}>{guided ? 'پنهان کردن راهنما' : 'راهنمای نشانه‌ها'}</button>}
          <button type="button" onClick={() => dialog.current?.showModal()} aria-label="بزرگ‌نمایی تصویر">⛶ <span>بزرگ‌نمایی</span></button>
        </div>
      </div>
      <figcaption>
        <p>{frame.caption}</p>
        <div aria-live="polite">{current && <p className={s.markerNote}><strong>{current[2]}</strong> {current[3]}</p>}</div>
        <Source frame={frame} />
      </figcaption>
      <dialog className={s.dialog} ref={dialog} aria-label={'نمای بزرگ ' + frame.label} onClick={e => { if (e.target === dialog.current) dialog.current.close() }}>
        <div><strong>{frame.kind} · {frame.label}</strong><button type="button" onClick={() => dialog.current.close()}>بستن ×</button></div>
        <img data-no-zoom src={image} alt={frame.label + '، ' + frame.caption} />
      </dialog>
    </figure>
  )
}
