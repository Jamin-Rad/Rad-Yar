'use client'

import Link from 'next/link'
import {useEffect, useRef, useState} from 'react'
import {geographyRounds} from './questions'
import styles from './page.module.css'

const STORAGE_KEY = 'mobin-geographie-2026-12-03'
const emptyRound = {index: 0, selection: null, answers: []}
const groups = [
  {type: 'topic', title: 'Themen üben', description: 'Übe gezielt und lies nach jeder Antwort die Erklärung.'},
  {type: 'mixed', title: 'Gemischt üben', description: 'Wechsle innerhalb einer Runde zwischen allen acht Themen.'},
  {type: 'exam', title: 'Probe-Klassenarbeiten', description: 'Teste dich. Die Auswertung erscheint am Ende.'},
]

export default function GeographyPrep() {
  const [saved, setSaved] = useState(null)
  const [active, setActive] = useState(null)
  const heading = useRef(null)

  useEffect(() => {
    try {
      setSaved(JSON.parse(localStorage.getItem(STORAGE_KEY)) || {})
    } catch {
      setSaved({})
    }
  }, [])

  const round = geographyRounds.find(item => item.id === active)
  const record = saved?.[active] || emptyRound
  const finished = round && record.index === round.items.length

  useEffect(() => {
    if (active) {
      window.scrollTo(0, 0)
      heading.current?.focus({preventScroll: true})
    }
  }, [active, finished, record.index])

  function update(next) {
    const updated = {...saved, [active]: next}
    setSaved(updated)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)) } catch {}
  }

  function goBack() {
    setActive(null)
    window.scrollTo(0, 0)
  }

  if (!round) {
    return <main className={styles.page} lang="de" dir="ltr">
      <div className={styles.layout}>
        <Link className={styles.back} href="/mobin?bereich=1">← Mobin</Link>
        <header className={styles.hero}>
          <div className={styles.heroContent}>
            <p className={styles.eyebrow}>Klassenarbeit · <time dateTime="2026-12-03">3. Dezember</time></p>
            <h1>Geographie</h1>
            <p>Europa, Landschaften, Klima und Landnutzung</p>
          </div>
          <div className={styles.heroIndex}>
            <a href="#topic">Themen üben <span>↓</span></a>
            <a href="#mixed">Gemischt üben <span>↓</span></a>
            <a href="#exam">Probe-Klassenarbeiten <span>↓</span></a>
          </div>
        </header>
        {groups.map(group => <section id={group.type} key={group.type} className={styles.group}>
          <h2>{group.title}</h2>
          <p>{group.description}</p>
          <div className={styles.cards} data-type={group.type}>
            {geographyRounds.filter(item => item.type === group.type).map(item => {
              const progress = saved?.[item.id]
              const complete = progress?.index === item.items.length
              const score = item.items.filter((q, index) => progress?.answers[index] === q.answer).length
              return <button type="button" className={styles.card} key={item.id} disabled={!saved} onClick={() => setActive(item.id)}>
                <span className={styles.meta}>{item.meta ? item.meta + ' · ' : ''}{item.items.length} Aufgaben</span>
                <strong>{item.title}</strong>
                <span>{item.description}</span>
                <b>{complete ? `Ergebnis ansehen · ${score}/${item.items.length}` : progress?.answers.length || progress?.selection ? 'Fortsetzen' : 'Starten'} <span aria-hidden="true">→</span></b>
              </button>
            })}
          </div>
        </section>)}
      </div>
    </main>
  }

  const question = round.items[record.index]
  const selected = record.selection
  const checked = !finished && record.answers[record.index] != null
  const exam = round.type === 'exam'
  const last = record.index + 1 === round.items.length

  function advance() {
    if (checked) {
      update({...record, index: record.index + 1, selection: null})
    } else if (selected) {
      const answers = [...record.answers, selected]
      update(exam
        ? {index: record.index + 1, selection: null, answers}
        : {...record, answers})
    }
  }

  return <main className={styles.page} lang="de" dir="ltr">
    <div className={styles.layout}>
      <button className={styles.back} type="button" onClick={goBack}>← Geographie</button>
      {finished ? <Result round={round} answers={record.answers} heading={heading} onRepeat={() => update(emptyRound)} /> : <>
        <header className={styles.roundHeader}>
          <h1>{round.title}</h1>
          <span>Aufgabe {record.index + 1} von {round.items.length}</span>
        </header>
        <progress className={styles.progress} max={round.items.length} value={record.answers.length} aria-label="Bearbeitete Aufgaben" />
        <section className={styles.question}>
          <div>
            <p className={styles.eyebrow}>{question.title}{exam ? '' : ` · S. ${question.pages}`}</p>
            <h2 ref={heading} tabIndex={-1}>{question.prompt}</h2>
            {question.climate && <ClimateTable station={question.climate} />}
            <p className={styles.keys}>{exam ? '1–4 zum Auswählen · Enter zum Weitergehen' : '1–4 zum Auswählen · Enter zum Prüfen und Weitergehen'}</p>
          </div>
          <div>
            <div className={styles.options} role="group" aria-label="Antwort auswählen">
              {question.options.map((option, index) => <button key={option} type="button"
                aria-pressed={option === selected} disabled={checked} data-mobin-option={index + 1}
                data-outcome={checked ? option === question.answer ? 'correct' : option === selected ? 'wrong' : undefined : undefined}
                onClick={() => update({...record, selection: option})}>
                <kbd>{index + 1}</kbd>{option}
              </button>)}
            </div>
            {checked && <div role="status" className={styles.feedback} data-correct={selected === question.answer}>
              <strong>{selected === question.answer ? 'Richtig' : 'Noch nicht richtig'}</strong>
              <p>{question.explanation}</p>
            </div>}
            <button type="button" className={styles.primary} data-mobin-enter disabled={!selected} onClick={advance}>
              {checked || exam ? last ? 'Ergebnis anzeigen' : 'Weiter →' : 'Antwort prüfen'}
            </button>
          </div>
        </section>
      </>}
    </div>
  </main>
}

function ClimateTable({station}) {
  return <table className={styles.climate}>
    <caption>{station.title} · Beispielwerte</caption>
    <thead><tr><th scope="col">Monat</th><th scope="col">Temperatur</th><th scope="col">Niederschlag</th></tr></thead>
    <tbody>{station.rows.map(([month, temperature, rain]) => <tr key={month}>
      <th scope="row">{month}</th><td>{temperature}</td><td>{rain}</td>
    </tr>)}</tbody>
  </table>
}

function Result({round, answers, heading, onRepeat}) {
  const total = round.items.length
  const correct = round.items.filter((item, index) => item.answer === answers[index]).length
  const percent = new Intl.NumberFormat('de-DE', {style: 'percent', maximumFractionDigits: 1}).format(correct / total)
  return <>
    <header className={styles.result}>
      <div><p className={styles.eyebrow}>{round.title}</p>
        <h1 ref={heading} tabIndex={-1}>{correct} von {total} richtig</h1>
        <p>{percent} richtig · {total - correct} Fehler</p>
        <progress className={styles.progress} max={total} value={correct} aria-label="Richtig beantwortet" />
      </div>
    </header>
    <section className={styles.review}>
      <h2>Antworten und Erklärungen</h2>
      {round.items.map((item, index) => {
        const right = item.answer === answers[index]
        return <details key={item.id}>
          <summary><span>{item.prompt}</span><b data-correct={right}>{right ? '✓ Richtig' : '× Falsch'}</b></summary>
          {item.climate && <ClimateTable station={item.climate} />}
          <p><strong>Deine Antwort</strong> · {answers[index]}</p>
          {!right && <p><strong>Richtige Antwort</strong> · {item.answer}</p>}
          <p>{item.explanation}</p>
        </details>
      })}
    </section>
    <button className={styles.primary} type="button" onClick={onRepeat}>Runde erneut starten</button>
  </>
}
