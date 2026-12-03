'use client'

import { useEffect, useRef, useState } from 'react'
import AtlasViewer from './AtlasViewer'
import { chapters, references } from './chapters'
import { cases, reportPoints } from './practice'
import s from './reader.module.css'

const naturalUrl = src => src

function Check({ check: [question, options, answer, reason] }) {
  const [pick, setPick] = useState(null)
  return <div className={s.exercise}>
    <h3>Verständnisfrage</h3><p>{question}</p>
    <div className={s.answers} role="group" aria-label={question}>
      {options.map((option, index) => <button key={option} type="button" aria-pressed={pick === index} onClick={() => setPick(index)}>{option}</button>)}
    </div>
    <div aria-live="polite">{pick !== null && <p className={s.feedback}><strong>{pick === answer ? 'Richtig.' : 'Schau noch einmal hin.'}</strong> {reason}</p>}</div>
  </div>
}

function CaseBook({ assetUrl }) {
  const [index, setIndex] = useState(0)
  const [stage, setStage] = useState(0)
  const item = cases[index]
  return <>
    <div className={s.caseNav} role="group" aria-label="Fall auswählen">
      {cases.map((c, i) => <button key={c.label} aria-pressed={i === index} onClick={() => { setIndex(i); setStage(0) }}>{i + 1}. {c.label}</button>)}
    </div>
    <h3>Anamnese</h3><p>{item.history}</p>
    <AtlasViewer key={item.label} frames={item.frames} assetUrl={assetUrl} />
    <p className={s.prompt}>{item.ask}</p>
    <button className={s.action} aria-expanded={stage >= 1} onClick={() => setStage(stage >= 1 ? 0 : 1)}>{stage >= 1 ? 'Befund schließen' : 'Befund und Messung anzeigen'}</button>
    {stage >= 1 && <div className={s.answerBlock}>
      <h3>Bildbefund</h3><p>{item.findings}</p>
      <h3>Messung und Einordnung</h3><p>{item.measurement}</p>
      <button className={s.action} aria-expanded={stage === 2} onClick={() => setStage(stage === 2 ? 1 : 2)}>{stage === 2 ? 'Diagnose ausblenden' : 'Diagnose auflösen'}</button>
      {stage === 2 && <div className={s.feedback}><strong>{item.diagnosis}</strong><p>{item.reason}</p></div>}
    </div>}
  </>
}

function Report({ assetUrl, draft, setDraft }) {
  const [show, setShow] = useState(false)
  const [checked, setChecked] = useState([])
  return <>
    <h3>Anamnese und Angaben aus der Serie</h3>
    <p>{cases[0].history} Der transmurale Defekt misst 19 × 16 mm. Laut Originalbefund zeigt der Supraspinatusmuskel weder Atrophie noch Fettstreifen.</p>
    <AtlasViewer frames={cases[0].frames} assetUrl={assetUrl} />
    <label className={s.formLabel} htmlFor="shoulder-report">Dein Befund mit Beurteilung</label>
    <textarea id="shoulder-report" className={s.draft} rows={4} value={draft} onChange={e => setDraft(e.target.value)} placeholder="Am Ansatz der … zeigt sich …" />
    <button className={s.action} onClick={() => setShow(!show)} aria-expanded={show}>{show ? 'Musterbefund schließen' : 'Mit dem Musterbefund vergleichen'}</button>
    {show && <div className={s.answerBlock}>
      <h3>Musterbefund</h3>
      <p>Am vorderen Ansatz der Supraspinatussehne transmurale Ruptur von 19 × 16 mm. Nach dorsal setzt sich der Defekt als artikularseitige Partialruptur fort. Ein Teil der Sehnenbreite ist erhalten. In der Originalserie regelrechtes Muskelvolumen ohne fettige Infiltration. Ein separates Retraktionsmaß liegt für diese Übung nicht vor.</p>
      <h3>Was enthält dein eigener Befund?</h3>
      {reportPoints.map(([key, text]) => <label className={s.checkRow} key={key}>
        <input type="checkbox" checked={checked.includes(key)} onChange={e => setChecked(e.target.checked ? [...checked, key] : checked.filter(value => value !== key))} />
        <span><strong>{key}</strong> · {text}</span>
      </label>)}
      <p aria-live="polite">{checked.length} von {reportPoints.length} Kriterien geprüft.</p>
    </div>}
    <details className={s.details}><summary>Lesereihenfolge für eine vollständige Schulter-MRT</summary>
      <ol><li>Indikation, Seite, Technik und Voraufnahmen klären.</li><li>Gelenkstellung, Knochenmark, Kortikalis und Knorpel prüfen.</li><li>Alle vier Sehnen der Rotatorenmanschette bis zum Ansatz verfolgen und die zugehörigen Muskeln beurteilen.</li><li>Lange Bizepssehne, Pulley und Bizepsanker prüfen.</li><li>Labrum, Kapsel, AC-Gelenk und Bursen durchsehen.</li><li>Die klinische Frage im ersten Satz der Beurteilung beantworten.</li></ol>
    </details>
  </>
}

export default function Reader({ assetUrl = naturalUrl, standalone = false, Training, ReadControl }) {
  const [index, setIndex] = useState(0)
  const [draft, setDraft] = useState('')
  const [night, setNight] = useState(false)
  const heading = useRef(null)
  const focusNext = useRef(false)
  useEffect(() => {
    const sync = () => {
      const id = window.location.hash.slice(1)
      const slot = chapters.findIndex(c => c.id === (id === 'pain' ? 'impingement' : id))
      setIndex(slot < 0 ? 0 : slot)
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    if (!focusNext.current) return
    focusNext.current = false
    heading.current?.focus({ preventScroll: true })
    heading.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [index])
  function select(i) {
    if (i === index) return
    focusNext.current = true
    window.location.hash = chapters[i].id
    setIndex(i)
  }
  const chapter = chapters[index]
  return <main lang="de" dir="ltr" className={s.reader} data-reader-theme={standalone ? (night ? 'dark' : 'light') : undefined}>
    <div className={s.sheet}>
      <header className={s.mast}>
        <div className={s.topline}>
          <nav aria-label="Brotkrumennavigation"><a href={standalone ? 'https://www.rad-yar.com/lernen/msk?lang=de' : '/lernen/msk?lang=de'}>Wichtige Gelenke</a><span aria-hidden="true"> / </span> Schulter Pro</nav>
          {standalone && <button onClick={() => setNight(!night)} aria-pressed={night}>{night ? 'Helle Ansicht' : 'Dunkle Ansicht'}</button>}
        </div>
        <h1>Schulter Pro</h1><p>Vom ersten Orientierungspunkt im MRT zum eigenen Schulterbefund.</p>
        {Training && <Training chapter={chapter.id} />}
      </header>
      <div className={s.spread}>
        <nav className={s.rail} aria-label="Kurskapitel">
          <h2>Kapitel</h2>
          <div className={s.chapterList}>{chapters.map((c, i) => <button type="button" key={c.id} onClick={() => select(i)} aria-current={index === i ? 'step' : undefined}><span>{i + 1}</span>{c.title}</button>)}</div>
          <label className={s.mobileNav}>Kapitel <select aria-label="Kapitel auswählen" value={index} onChange={e => select(Number(e.target.value))}>{chapters.map((c, i) => <option value={i} key={c.id}>{i + 1}. {c.title}</option>)}</select></label>
        </nav>
        <article className={s.article}>
          <h2 ref={heading} tabIndex={-1}>{chapter.question}</h2><p className={s.lead}>{chapter.lead}</p>
          <div key={chapter.id}>
            {chapter.frames?.length > 0 && <AtlasViewer frames={chapter.frames} assetUrl={assetUrl} />}
            {chapter.notes && <dl className={s.notes}>{chapter.notes.map(([label, copy]) => <div key={label}><dt>{label}</dt><dd>{copy}</dd></div>)}</dl>}
            {chapter.check && <Check check={chapter.check} />}
            {chapter.id === 'cases' && <CaseBook assetUrl={assetUrl} />}
            {chapter.id === 'report' && <Report assetUrl={assetUrl} draft={draft} setDraft={setDraft} />}
          </div>
          {ReadControl && <ReadControl chapter={chapter.id} />}
          <nav className={s.pager} aria-label="Im Kurs blättern">
            <button type="button" disabled={index === 0} onClick={() => select(index - 1)}>← Zurück</button>
            <span>{index + 1} / {chapters.length}</span>
            {index < chapters.length - 1 ? <button type="button" onClick={() => select(index + 1)}>Weiter →</button> : <button type="button" onClick={() => select(0)}>Zum Kursanfang</button>}
          </nav>
          <details className={s.details}><summary>Quellen und Bildnachweise</summary>
            <p>Die 3D-Lehrmodelle und die beiden MRT-Simulationen wurden für die anatomische Orientierung und den Bildvergleich mit KI erstellt. Bei Patientenbildern stehen Urheber und Originalquelle direkt unter der Abbildung.</p>
            <ul>{references.map(([label, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
          </details>
        </article>
      </div>
    </div>
  </main>
}
