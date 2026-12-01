'use client'

import Link from 'next/link'
import {useEffect, useRef, useState} from 'react'
import {geographyRoundById, geographyRounds} from './questions'
import useGeographyProgress, {geographyAttempts} from './useGeographyProgress'
import styles from './page.module.css'

const emptyRound = {index: 0, selection: null, answers: []}
const statusCopy = {
  loading: 'Lernstand wird geladen …',
  saving: 'Lernstand wird mit dem Konto synchronisiert …',
  synced: 'Mit dem Mobin-Konto synchronisiert',
  offline: 'Auf diesem Gerät gespeichert · Kontosync momentan nicht erreichbar',
}
const groups = [
  {type: 'topic', title: 'Themen üben', description: 'Übe gezielt und lies nach jeder Antwort die Erklärung.'},
  {type: 'mixed', title: 'Gemischt üben', description: 'Wechsle innerhalb einer Runde zwischen allen acht Themen.'},
  {type: 'exam', title: 'Probe-Klassenarbeiten', description: 'Je zwei Aufgaben pro Thema. Die Auswertung erscheint am Ende.'},
]

function score(round, record) {
  return round.items.filter((q, index) => q.options[record.answers[index]] === q.answer).length
}

export default function GeographyPrep() {
  const {saved, status, save, flush} = useGeographyProgress()
  const [active, setActive] = useState(null)
  const heading = useRef(null)

  const attempts = geographyAttempts(saved)
  const round = active && geographyRoundById[active.split('/')[0]]
  const record = saved?.[active] || emptyRound
  const finished = round && record.index === round.items.length
  const resume = attempts.find(attempt => !attempt.finished)

  useEffect(() => {
    if (active) {
      window.scrollTo(0, 0)
      heading.current?.focus({preventScroll: true})
    }
  }, [active, finished, record.index])

  function goBack() {
    flush()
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
            <a href="#topic">Themen üben <span>8 Themen ↓</span></a>
            <a href="#mixed">Gemischt üben <span>2 Runden ↓</span></a>
            <a href="#exam">Probe-Klassenarbeiten <span>3 Tests ↓</span></a>
          </div>
        </header>
        <div className={styles.accountBar}>
          <p role="status" data-synced={status === 'synced'}>{statusCopy[status]}</p>
          {attempts.length > 0 && <a href="#verlauf">Lernverlauf ↓</a>}
        </div>
        {resume && <button className={styles.resume} type="button" onClick={() => setActive(resume.key)}>
          <span><b>Weiterlernen</b><strong>{resume.round.title}</strong></span>
          <span>Aufgabe {resume.record.index + 1} von {resume.round.items.length} <b aria-hidden="true">→</b></span>
        </button>}
        {groups.map(group => <section id={group.type} key={group.type} className={styles.group}>
          <h2>{group.title}</h2>
          <p>{group.description}</p>
          <div className={styles.cards} data-type={group.type}>
            {geographyRounds.filter(item => item.type === group.type).map(item => {
              const previous = attempts.find(attempt => attempt.round.id === item.id)
              return <button type="button" className={styles.card} key={item.id} disabled={!saved} onClick={() => setActive(previous?.key || item.id + '/initial')}>
                <span className={styles.meta}>{item.meta ? item.meta + ' · ' : ''}{item.items.length} Aufgaben</span>
                <strong>{item.title}</strong>
                <span>{item.description}</span>
                <b>{previous?.finished ? `Ergebnis ansehen · ${score(item, previous.record)}/${item.items.length}` : previous ? 'Fortsetzen' : 'Starten'} <span aria-hidden="true">→</span></b>
              </button>
            })}
          </div>
        </section>)}
        {attempts.length > 0 && <section id="verlauf" className={styles.group}>
          <h2>Lernverlauf</h2>
          <div className={styles.history}>{attempts.map(item => <button key={item.key} type="button" onClick={() => setActive(item.key)}>
            <span><strong>{item.round.title}</strong>
              <small>{item.round.id.endsWith('-plus') ? item.record.updatedAt > 0 && new Date(item.record.updatedAt).toLocaleString('de-DE', {dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin'}) : 'Ursprüngliche Runde'}</small>
            </span>
            <b>{item.finished ? `${score(item.round, item.record)}/${item.round.items.length} richtig` : `Aufgabe ${item.record.index + 1}/${item.round.items.length}`} →</b>
          </button>)}</div>
        </section>}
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
      save(active, {...record, index: record.index + 1, selection: null}, true)
    } else if (selected !== null) {
      const answers = [...record.answers, selected]
      save(active, exam
        ? {index: record.index + 1, selection: null, answers}
        : {...record, answers}, exam)
    }
  }

  function repeat() {
    const nextKey = round.id + '/' + crypto.randomUUID()
    save(nextKey, emptyRound, false)
    setActive(nextKey)
  }

  return <main className={styles.page} lang="de" dir="ltr">
    <div className={styles.layout}>
      <button className={styles.back} type="button" onClick={goBack}>← Geographie</button>
      <p className={styles.sessionStatus} role="status" data-synced={status === 'synced'}>{statusCopy[status]}</p>
      {finished ? <Result round={round} record={record} heading={heading} onRepeat={repeat} /> : <>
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
                aria-pressed={index === selected} disabled={checked} data-mobin-option={index + 1}
                data-outcome={checked ? option === question.answer ? 'correct' : index === selected ? 'wrong' : undefined : undefined}
                onClick={() => save(active, {...record, selection: index}, false)}>
                <kbd>{index + 1}</kbd>{option}
              </button>)}
            </div>
            {checked && <div role="status" className={styles.feedback} data-correct={question.options[selected] === question.answer}>
              <strong>{question.options[selected] === question.answer ? 'Richtig' : 'Noch nicht richtig'}</strong>
              <p>{question.explanation}</p>
            </div>}
            <button type="button" className={styles.primary} data-mobin-enter disabled={selected === null} onClick={advance}>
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

function Result({round, record, heading, onRepeat}) {
  const total = round.items.length
  const correct = score(round, record)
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
        const answer = item.options[record.answers[index]]
        const right = item.answer === answer
        return <details key={item.id}>
          <summary><span>{item.prompt}</span><b data-correct={right}>{right ? '✓ Richtig' : '× Falsch'}</b></summary>
          {item.climate && <ClimateTable station={item.climate} />}
          <p><strong>Deine Antwort</strong> · {answer}</p>
          {!right && <p><strong>Richtige Antwort</strong> · {item.answer}</p>}
          <p>{item.explanation}</p>
        </details>
      })}
    </section>
    <button className={styles.primary} type="button" onClick={onRepeat}>Runde erneut starten</button>
  </>
}
