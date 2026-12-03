'use client'

import { useRef, useState } from 'react'
import { useTheme } from '@/providers/ThemeProvider'
import { cases } from './cases'
import { reading, roadmap, sources } from './teaching'
import CaseReader from './CaseReader'
import Practice from './Practice'
import s from './pilot.module.css'

const modes = [['station', 'Bildbefundung'], ['quiz', 'MCQ'], ['deck', 'Karteikarten']]
const stationNames = ['Orientierung', 'Geführter Fall', 'Bildvergleich', 'Eigener Bericht']

export default function Pilot() {
  const [mode, setMode] = useState('station')
  const [active, setActive] = useState(0)
  const [records, setRecords] = useState({})
  const { theme, toggleTheme } = useTheme()
  const workspace = useRef(null)
  const current = cases[active]
  const record = records[current.id] || {}
  const update = (values) => setRecords(previous => ({
    ...previous, [current.id]: { ...previous[current.id], ...values },
  }))

  function moveTo(index, scroll = false) {
    setActive(index)
    if (scroll) requestAnimationFrame(() => {
      workspace.current?.focus({ preventScroll: true })
      workspace.current?.scrollIntoView({ block: 'start' })
    })
  }

  return <main className={s.pilot} lang="de" dir="ltr">
    <div className={s.top}>
      <div className={s.topInner}>
        <div className={s.brand}><span className={s.logo} aria-hidden="true">R<span>y</span></span>RadYar <span className={s.slash}>/</span><span className={s.brandCourse}>Schulter Pro</span></div>
        <button className={s.theme} onClick={toggleTheme} aria-label={theme === 'dark' ? 'Helle Ansicht aktivieren' : 'Dunkle Ansicht aktivieren'} title="Darstellung wechseln"><span aria-hidden="true">◐</span></button>
      </div>
    </div>
    <div className={s.shell}>
      <header className={s.heading}>
        <div><span className={s.kicker}>Muskuloskelettale Radiologie</span>
          <h1>Rotatorenmanschette <em>im MRT</em></h1>
          <p>Vom Footprint zum Befund</p></div>
        <nav className={s.modeNav} aria-label="Lernmodus">
          {modes.map(([key, label]) => <button key={key} aria-pressed={mode === key} onClick={() => setMode(key)}>{label}</button>)}
        </nav>
      </header>
      <div hidden={mode !== 'station'}>
        <nav className={s.steps} aria-label="Station auswählen">
          {cases.map((item, index) => <button key={item.id} aria-current={index === active ? 'step' : undefined} onClick={() => moveTo(index)}>
            <span className={s.stepNo}>{records[item.id]?.revealed ? '✓' : String(index + 1).padStart(2, '0')}</span>{stationNames[index]}
          </button>)}
        </nav>
        <div ref={workspace} tabIndex={-1} className={s.workspace}>
          <CaseReader key={current.id} item={current} index={active} record={record} update={update} />
        </div>
        <div className={s.pager}>
          {active > 0 && <button className={s.outline} onClick={() => moveTo(active - 1, true)}>← Zurück</button>}
          <button className={s.next} onClick={() => active + 1 < cases.length ? moveTo(active + 1, true) : (setMode('quiz'), window.scrollTo(0, 0))}>
            {active + 1 < cases.length ? 'Weiter · ' + stationNames[active + 1] : 'Wissen mit MCQ prüfen'} <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      <div hidden={mode === 'station'}><Practice mode={mode} /></div>
      <aside className={s.library} aria-label="Nachschlagen">
        <details id="footprint-atlas"><summary>Anatomie am Footprint <span>3D-Modell &amp; Schnittbild</span></summary>
          <div className={s.figures}>
            <figure><img src="/cuff-lab/anatomie.webp" loading="lazy" alt="Dreidimensionales Modell der dorsalen Skapula mit Supraspinatusmuskel und Sehnenansatz am Humerus."/><figcaption><strong>3D-Lehrmodell · Ansicht von dorsal</strong> Verfolge den Muskel aus der Fossa supraspinata unter dem Akromion zum Tuberculum majus.</figcaption></figure>
            <figure><img src="/cuff-lab/lehrbild.webp" loading="lazy" alt="Synthetisches schräg-koronares Schnittbild zur Lage der Supraspinatussehne über dem Humeruskopf."/><figcaption><strong>Synthetisches Lehrbild · schräg-koronar</strong> Die gelenkseitige Fläche zeigt zum Humeruskopf. Die bursaseitige Fläche liegt dem subakromialen Raum zugewandt.</figcaption></figure>
          </div>
        </details>
        <details><summary>Befundungshilfe <span>Suchweg, Messpunkte und Fallstricke</span></summary>
          <ol className={s.method}>{reading.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p>{sources[step.source] && <a href={sources[step.source].url} target="_blank" rel="noreferrer">{sources[step.source].title} ↗</a>}</li>)}</ol>
        </details>
        <details><summary>Quellen und Kursübersicht</summary>
          <div className={s.notes}><section><h3>Fachliteratur</h3><ul>{sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></li>)}</ul></section>
          <section><h3>Geplanter Lernweg Schulter</h3><ol>{roadmap.map(topic => <li key={topic}>{topic}</li>)}</ol></section></div>
        </details>
      </aside>
    </div>
  </main>
}
