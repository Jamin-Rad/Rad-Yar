'use client'

import Link from 'next/link'
import {useEffect, useRef, useState} from 'react'
import {geographyRounds} from './questions'
import {canSaveGeographyAttempt, geographyRoundFamily, geographyRoundForAttempt} from './progress'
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
  const round = active && geographyRoundForAttempt(active, saved)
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

  if (!round || (!finished && !canSaveGeographyAttempt(active, saved))) {
    return <main className={styles.page} lang="de" dir="ltr">
      <div className={styles.layout}>
        <Link className={styles.back} href="/mobin?bereich=1">← Mobin</Link>
        <header className={styles.hero}>
          <div className={styles.heroContent}>
            <h1>Geographie</h1>
            <p>Europa, Landschaften, Klima und Landnutzung</p>
            <time dateTime="2026-12-03">Klassenarbeit am 3. Dezember</time>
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
        <div className={styles.board}>
          <nav className={styles.studyNav} aria-label="Lernbereiche">
            <strong>Vorbereitung</strong>
            {groups.map((group, index) => <a key={group.type} href={'#' + group.type}>
              <span>{group.title}</span><small>{['8 Themen', '2 Runden', '3 Tests'][index]}</small>
            </a>)}
            {attempts.length > 0 && <a href="#verlauf"><span>Lernverlauf</span><small>{attempts.length} Einträge</small></a>}
          </nav>
          <div className={styles.studyContent}>
            {groups.map(group => <section id={group.type} key={group.type} className={styles.group}>
              <h2>{group.title}</h2>
              <p>{group.description}</p>
              <div className={styles.cards} data-type={group.type}>
                {geographyRounds.filter(item => item.type === group.type).map(item => {
                  const family = geographyRoundFamily(item.id)
                  const matching = attempts.filter(attempt => attempt.round.type !== 'review' && geographyRoundFamily(attempt.round.id) === family)
                  const previous = matching.find(attempt => attempt.finished) || matching[0]
                  const shown = previous?.round || item
                  return <button type="button" className={styles.card} data-completed={previous?.finished || undefined} key={item.id} disabled={!saved} onClick={() => setActive(previous?.key || item.id + '/initial')}>
                    <span className={styles.cardStatus}>
                      <span className={styles.meta}>{shown.meta ? shown.meta + ' · ' : ''}{shown.items.length} Aufgaben</span>
                      {previous?.finished && <CompletionBadge />}
                    </span>
                    <strong>{item.title}</strong>
                    <span>{shown.description}</span>
                    <b>{previous?.finished ? `Antworten ansehen · ${score(shown, previous.record)}/${shown.items.length}` : previous ? 'Fortsetzen' : 'Starten'} <span aria-hidden="true">→</span></b>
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
                <span className={styles.historyStatus}>
                  {item.finished && <CompletionBadge />}
                  <b>{item.finished ? `${score(item.round, item.record)}/${item.round.items.length} richtig` : `Aufgabe ${item.record.index + 1}/${item.round.items.length}`} →</b>
                </span>
              </button>)}</div>
            </section>}
          </div>
        </div>
      </div>
    </main>
  }

  const question = round.items[record.index]
  const selected = record.selection
  const checked = !finished && record.answers[record.index] != null
  const exam = round.type === 'exam'
  const review = round.type === 'review'
  const last = record.index + 1 === round.items.length
  const sourceKey = review ? active.slice(0, -'/review'.length) : active
  const reviewKey = sourceKey + '/review'
  const reviewRound = geographyRoundForAttempt(reviewKey, saved)
  const reviewRecord = saved?.[reviewKey]
  const reviewFinished = reviewRound && reviewRecord?.index === reviewRound.items.length
  const showReview = reviewRound && !review && (reviewFinished || canSaveGeographyAttempt(reviewKey, saved))

  function advance() {
    if (checked) {
      save(active, {...record, index: record.index + 1, selection: null}, true)
    } else if (selected !== null) {
      const answers = [...record.answers, selected]
      save(active, exam
        ? {...record, index: record.index + 1, selection: null, answers}
        : {...record, answers}, exam)
    }
  }

  function openReview() {
    if (!reviewRecord) save(reviewKey, {...emptyRound, basis: reviewRound.basis}, false)
    setActive(reviewKey)
  }

  return <main className={styles.page} lang="de" dir="ltr">
    <div className={styles.layout}>
      <button className={styles.back} type="button" onClick={goBack}>← Geographie</button>
      <p className={styles.sessionStatus} role="status" data-synced={status === 'synced'}>{statusCopy[status]}</p>
      {finished ? <Result round={round} record={record} heading={heading} actions={(showReview || review) &&
        <div className={styles.resultActions}>
          {showReview && <div>
            <p>{reviewFinished
              ? `Fehlerwiederholung · ${score(reviewRound, reviewRecord)}/${reviewRound.items.length} richtig`
              : `${reviewRound.items.length} ${reviewRound.items.length === 1 ? 'Aufgabe' : 'Aufgaben'} aus diesem Versuch`}</p>
            <button type="button" className={styles.primary} onClick={openReview}>
              {reviewFinished ? 'Ergebnis der Fehlerwiederholung' : reviewRecord ? 'Fehlerwiederholung fortsetzen' : 'Fehler wiederholen'}
            </button>
          </div>}
          {review && <button className={styles.back} type="button" onClick={() => setActive(sourceKey)}>Zum ersten Ergebnis</button>}
        </div>
      } /> : <>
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

function CompletionBadge() {
  return <span className={styles.completed}><span aria-hidden="true">✓</span> Abgeschlossen</span>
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

function Result({round, record, heading, actions}) {
  const total = round.items.length
  const correct = score(round, record)
  const percent = new Intl.NumberFormat('de-DE', {style: 'percent', maximumFractionDigits: 1}).format(correct / total)
  return <>
    <header className={styles.result}>
      <div><p className={styles.eyebrow}>{round.title}</p>
        <CompletionBadge />
        <h1 ref={heading} tabIndex={-1}>{correct} von {total} richtig</h1>
        <p>{percent} richtig · {total - correct} Fehler</p>
        <progress className={styles.progress} max={total} value={correct} aria-label="Richtig beantwortet" />
      </div>
    </header>
    {actions}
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
  </>
}
