import Image from 'next/image'
import { useId, useRef, useState } from 'react'
import styles from './page.module.css'

export function LessonTabs({ label, choices, children }) {
  const [selected, setSelected] = useState(0)
  const id = useId()

  function navigate(event, index) {
    const rtl = event.currentTarget.closest('[dir]')?.dir === 'rtl'
    const deltas = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }
    const delta = deltas[event.key]
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? choices.length - 1
      : delta ? (index + delta + choices.length) % choices.length : null
    if (next === null) return
    event.preventDefault()
    setSelected(next)
    document.getElementById(`${id}-tab-${choices[next].key}`)?.focus()
  }

  return <div className={styles.tabBox}>
    <div role="tablist" aria-label={label} className={styles.tabList}>
      {choices.map(({ key, label: tabLabel }, index) => <button key={key} type="button" role="tab"
        id={`${id}-tab-${key}`} aria-controls={`${id}-panel-${key}`} aria-selected={selected === index}
        tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={event => navigate(event, index)}>
        <bdi>{tabLabel}</bdi>
      </button>)}
    </div>
    {choices.map((choice, index) => <div key={choice.key} className={styles.tabPanel} role="tabpanel"
      id={`${id}-panel-${choice.key}`} aria-labelledby={`${id}-tab-${choice.key}`} hidden={selected !== index} tabIndex={0}>
      {selected === index ? children(choice) : null}
    </div>)}
  </div>
}

export function ZoomFigure({ src, width, height, alt, title, tx }) {
  const dialog = useRef(null)
  const zoomLabel = tx('Zum Vergrößern Bild öffnen')
  return <figure className={styles.imageFigure} data-no-zoom>
    <button type="button" className={styles.imageButton} onClick={() => dialog.current.showModal()} aria-haspopup="dialog" aria-label={`${zoomLabel} · ${title}`}>
      <Image src={src} width={width} height={height} alt={alt} sizes="(max-width: 760px) calc(100vw - 96px), 800px" />
    </button>
    <figcaption><strong>{title}</strong><span>{zoomLabel}</span></figcaption>
    <dialog ref={dialog} className={styles.imageDialog} aria-label={title} onClick={event => {
      if (event.target === event.currentTarget) dialog.current.close()
    }}>
      <form method="dialog"><button type="submit" aria-label={tx('Bild schließen')}>×</button></form>
      <Image src={src} width={width} height={height} alt={alt} sizes="94vw" />
    </dialog>
  </figure>
}

const CURVES = [
  { key: 'persistent', label: 'Persistent', path: 'M24 148C58 148 81 72 140 70S246 40 310 25', detail: 'Das Signal steigt in der Spätphase weiter an.' },
  { key: 'plateau', label: 'Plateau', path: 'M24 148C58 148 81 72 140 70S249 69 310 70', detail: 'Das Signal bleibt in der Spätphase annähernd konstant.' },
  { key: 'washout', label: 'Washout', path: 'M24 148C58 148 81 72 140 70S241 104 310 115', detail: 'Das Signal nimmt in der Spätphase wieder ab.' },
]

export function ContrastKinetics({ tx }) {
  const [selected, setSelected] = useState('persistent')
  const curve = CURVES.find(item => item.key === selected)
  return <figure className={styles.diagram}>
    <figcaption><strong>{tx('Dynamik der Kontrastmittelaufnahme')}</strong><span>{tx('Schema')}</span></figcaption>
    <div dir="ltr" className={styles.plot}>
      <span>{tx('Signalintensität')}</span>
      <svg viewBox="0 0 334 168" aria-hidden="true" focusable="false" fill="none">
        <path className={styles.axis} d="M22 10v140h300m-5-5 5 5-5 5M17 15l5-5 5 5" />
        <path className={styles.phaseLine} d="M140 14v136" />
        {CURVES.filter(item => item.key !== selected).map(item => <path key={item.key} className={styles.inactiveCurve} d={item.path} />)}
        <path className={styles.activeCurve} strokeDasharray={selected === 'plateau' ? '9 4' : selected === 'washout' ? '3 5' : undefined} d={curve.path} />
      </svg>
      <div className={styles.plotLabels}><span>{tx('Frühphase')}</span><span>{tx('Spätphase')}</span><span>{tx('Zeit')}</span></div>
    </div>
    <div className={styles.curveOptions} role="group" aria-label={tx('Spätphase')}>
      {CURVES.map(item => <button type="button" key={item.key} aria-pressed={selected === item.key} onClick={() => setSelected(item.key)}>{tx(item.label)}</button>)}
    </div>
    <p aria-live="polite">{tx(curve.detail)}</p>
    <p>{tx('Kinetik immer zusammen mit der Morphologie beurteilen.')} <a href="https://edge.sitecorecloud.io/americancoldf5f-acrorgf92a-productioncb02-3650/media/ACR/Files/RADS/BI-RADS/BI-RADS-Summary-Form-MRI.pdf">ACR BI-RADS v2025</a></p>
  </figure>
}

export function SubtractionFigure({ tx }) {
  return <figure className={styles.diagram}>
    <figcaption><strong>{tx('Subtraktion')}</strong><span>{tx('Schema')}</span></figcaption>
    <div className={styles.subtraction}>
      {[
        { label: 'T1 nach Kontrastmittel', background: '#536675', signal: '#e5faff' },
        { label: 'T1 vor Kontrastmittel', background: '#536675', signal: '#536675', sign: '−' },
        { label: 'Subtraktion', background: '#111f2a', signal: '#c4e6f4', sign: '=' },
      ].map(({ label, background, signal, sign }) => <div className={styles.subtractionStage} key={label}>
        {sign ? <span className={styles.operator} aria-hidden="true">{sign}</span> : null}
        <svg viewBox="0 0 120 68" aria-hidden="true" focusable="false">
          <rect width="120" height="68" rx="8" fill="#111f2a" />
          <ellipse cx="60" cy="34" rx="41" ry="22" fill={background} />
          <circle cx="72" cy="33" r="8" fill={signal} />
        </svg>
        <strong>{tx(label)}</strong>
      </div>)}
    </div>
    <p>{tx('Gleichbleibendes Signal wird unterdrückt. Die Signalzunahme bleibt sichtbar.')}</p>
  </figure>
}
