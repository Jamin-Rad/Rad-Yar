'use client'

import { readingLines } from '@/components/lesson-template/LessonReading'
import { useId, useRef, useState } from 'react'
import { CaseSequence } from '@/components/LessonCaseFile'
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
  selectedSlices: L('Ausgewählte Schichten', 'Selected slices', 'برش‌های منتخب'),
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

function ImageDialog({ dialog, src, alt, caption, credit, lang }) {
  const t = value => localize(value, lang)
  return <dialog ref={dialog} className={styles.dialog} aria-label={alt} onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
    <div>
      <button type="button" onClick={() => dialog.current.close()}>{t(ui.close)} <span aria-hidden="true">×</span></button>
      <img src={src} alt={alt} loading="lazy" decoding="async" data-no-zoom />
      <p>{readingLines(caption)}</p>
      {credit && <small>{credit}</small>}
    </div>
  </dialog>
}

export function ImageFigure({ src, alt, label, caption, credit, lang, montage = false }) {
  const dialog = useRef(null)
  const t = value => localize(value, lang)
  return <figure className={`${styles.figure} ${montage ? styles.montage : ''}`}>
    <button className={styles.imageButton} type="button" aria-label={`${t(ui.zoom)} · ${alt}`} onClick={() => dialog.current.showModal()}>
      <img src={src} alt={alt} loading="lazy" decoding="async" data-no-zoom />
      <span className={styles.zoomLabel} aria-hidden="true">⌕ <span>{t(ui.zoom)}</span></span>
    </button>
    <figcaption>{label && <strong>{label}</strong>}<p>{readingLines(caption)}</p>{credit && <small>{credit}</small>}</figcaption>
    <ImageDialog dialog={dialog} src={src} alt={alt} caption={caption} credit={credit} lang={lang}/>
  </figure>
}

function SequenceFigure({ view, item, lang }) {
  const t = value => localize(value, lang)
  const [label, , caption, sequence] = view
  const [frame, setFrame] = useState(sequence.initialFrame)
  const dialog = useRef(null)
  const alt = `${t(item.label)} · ${t(label)}`
  const credit = <Credit item={item}/>
  const caseData = {
    frames: sequence.frames,
    initialFrame: sequence.initialFrame,
    alt,
    aspectRatio: sequence.aspectRatio,
    compactScroll: true,
  }
  return <figure className={`${styles.figure} ${styles.sequenceFigure}`}>
    <CaseSequence lang={lang} caseData={caseData} onFrameChange={setFrame}/>
    <figcaption>
      <div className={styles.figureCaptionLine}>
        <strong>{t(ui.selectedSlices)} · {t(label)}</strong>
        <button type="button" onClick={() => dialog.current.showModal()}>{t(ui.zoom)} <span aria-hidden="true">↗</span></button>
      </div>
      <p>{t(caption)}</p>
      <small>{credit}</small>
    </figcaption>
    <ImageDialog dialog={dialog} src={sequence.frames[frame]} alt={`${alt} · ${frame + 1}/${sequence.frames.length}`}
      caption={t(caption)} credit={credit} lang={lang}/>
  </figure>
}

function Case({ item, lang }) {
  const [viewIndex, setViewIndex] = useState(0)
  const t = value => localize(value, lang)
  const views = item.views.map(view => ({ id: view[1], label: view[0], view }))

  return <article className={styles.caseFile}>
    <div className={styles.history}>
      <h3>{t(ui.history)}</h3>
      <p>{t(item.history)}</p>
    </div>
    <div className={styles.caseMedia}>
      <Tabs items={views} selected={viewIndex} onSelect={setViewIndex} label={ui.views} lang={lang} variant="views">
        {({ id, label, view }) => view[3]
          ? <SequenceFigure key={id} view={view} item={item} lang={lang}/>
          : <ImageFigure key={id} src={view[1]} alt={`${t(item.label)} · ${t(label)}`}
            label={t(label)} caption={t(view[2])} credit={<Credit item={item}/>} lang={lang}/>}
      </Tabs>
    </div>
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
