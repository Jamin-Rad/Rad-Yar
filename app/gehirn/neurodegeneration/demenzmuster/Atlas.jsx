'use client'

import { useId, useRef, useState } from 'react'
import { caseUrl, cases, license, studyUrl } from './caseContent'
import { L } from './lessonContent'
import styles from './page.module.css'

export const localize = (value, lang) => typeof value === 'string' ? value : value[lang] || value.de

const ui = {
  history: L('Anamnese', 'Clinical history', 'شرح حال'),
  findings: L('Befunde und Messungen', 'Findings and measurements', 'یافته‌ها و اندازه‌گیری‌ها'),
  views: L('MRT-Ansicht auswählen', 'Select MRI view', 'انتخاب نمای MRI'),
  full: L('Vollständige MRT-Serie auf Radiopaedia', 'Full MRI study on Radiopaedia', 'سری کامل MRI در Radiopaedia'),
  zoom: L('Bild vergrößern', 'Enlarge image', 'بزرگ‌نمایی تصویر'),
  close: L('Schließen', 'Close', 'بستن'),
  reveal: L('Diagnose und Einordnung anzeigen', 'Reveal diagnosis and interpretation', 'نمایش تشخیص و تفسیر'),
  source: L('Originalaufnahme', 'Original image', 'تصویر اصلی'),
}

export function Tabs({ items, selected, onSelect, label, lang, children, variant }) {
  const id = useId()
  const t = value => localize(value, lang)
  const active = items[selected]

  function navigate(event, index) {
    const direction = lang === 'fa' ? -1 : 1
    let target
    switch (event.key) {
      case 'ArrowLeft': target = (index - direction + items.length) % items.length; break
      case 'ArrowRight': target = (index + direction + items.length) % items.length; break
      case 'Home': target = 0; break
      case 'End': target = items.length - 1; break
      default: return
    }
    event.preventDefault()
    onSelect(target)
    event.currentTarget.parentElement.children[target].focus()
  }

  return <div className={variant === 'views' ? styles.viewTabs : undefined}>
    <div role="tablist" aria-label={t(label)} className={styles.tabs}>
      {items.map((item, index) => <button key={item.id} id={`${id}-tab-${index}`} type="button" role="tab"
        aria-controls={`${id}-panel`} aria-selected={selected === index} tabIndex={selected === index ? 0 : -1}
        onClick={() => onSelect(index)} onKeyDown={event => navigate(event, index)}>{t(item.label || item.title)}</button>)}
    </div>
    <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${selected}`} tabIndex={0} className={styles.tabPanel}>
      {children(active)}
    </div>
  </div>
}

export function Credit({ item }) {
  return <span>{item.author} · <a href={caseUrl(item.id)} target="_blank" rel="noreferrer">Radiopaedia.org · rID {item.id}</a> · <a href={license} target="_blank" rel="noreferrer">CC BY-NC-SA 3.0</a></span>
}

export function ImageFigure({ src, alt, label, caption, credit, lang, unframed = false }) {
  const dialog = useRef(null)
  const t = value => localize(value, lang)
  return <figure className={`${styles.figure} ${unframed ? styles.montage : ''}`}>
    <button className={styles.imageButton} type="button" aria-label={`${t(ui.zoom)} · ${alt}`} onClick={() => dialog.current.showModal()}>
      <img src={src} alt={alt} loading="lazy" decoding="async" data-no-zoom />
      <span className={styles.zoomLabel} aria-hidden="true">⌕ <span>{t(ui.zoom)}</span></span>
    </button>
    <figcaption>{label && <strong>{label}</strong>}<p>{caption}</p>{credit && <small>{credit}</small>}</figcaption>
    <dialog ref={dialog} className={styles.dialog} aria-label={alt} onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
      <div>
        <button type="button" autoFocus onClick={() => dialog.current.close()}>{t(ui.close)} <span aria-hidden="true">×</span></button>
        <img src={src} alt={alt} loading="lazy" decoding="async" data-no-zoom />
        <p>{caption}</p>
        {credit && <small>{credit}</small>}
      </div>
    </dialog>
  </figure>
}

function Case({ item, lang }) {
  const [viewIndex, setViewIndex] = useState(0)
  const t = value => localize(value, lang)
  const views = item.views.map(([label, src, caption]) => ({ id: src, label, src, caption }))
  const credit = <Credit item={item}/>

  return <article className={styles.caseFile}>
    <div className={styles.history}>
      <h3>{t(ui.history)}</h3>
      <p>{t(item.history)}</p>
    </div>
    <Tabs items={views} selected={viewIndex} onSelect={setViewIndex} label={ui.views} lang={lang} variant="views">
      {view => <ImageFigure
        src={view.src}
        alt={`${t(item.label)} · ${t(view.label)}`}
        label={`${t(ui.source)} · ${t(view.label)}`}
        caption={t(view.caption)}
        credit={credit}
        lang={lang}
      />}
    </Tabs>
    <div className={styles.caseReading}>
      <a className={styles.external} href={studyUrl(item)} target="_blank" rel="noreferrer">{t(ui.full)} <span aria-hidden="true">↗</span></a>
      <h3>{t(ui.findings)}</h3>
      <ul>{item.findings.map(finding => <li key={finding.de}>{t(finding)}</li>)}</ul>
      <details className={styles.disclosure}><summary>{t(ui.reveal)}</summary><p>{t(item.diagnosis)}</p></details>
    </div>
  </article>
}

export default function Atlas({ label, selected, onSelect, lang }) {
  return <Tabs items={cases} label={label} selected={selected} onSelect={onSelect} lang={lang}>
    {item => <Case key={item.id} item={item} lang={lang}/>}
  </Tabs>
}
