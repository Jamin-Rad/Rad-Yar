'use client'

import Link from 'next/link'
import Image from 'next/image'
import {useEffect, useRef, useState} from 'react'
import {biologyRounds, mixedRounds, topicRounds} from './questions'
import styles from './page.module.css'

const STORAGE_KEY = 'mobin-biologie-2026-12-07'
const EMPTY = {answers: [], draft: null, index: 0}
const labels = {choice: 'Eine Antwort', multi: 'Mehrere Antworten', order: 'Reihenfolge', match: 'Zuordnung', short: 'Kurzantwort'}
const instructions = {
  choice: 'Wähle die passendste Antwort. Tasten 1–4 funktionieren ebenfalls.',
  order: 'Wähle die Schritte nacheinander. Du kannst den letzten Schritt zurücknehmen.',
  match: 'Wähle zu jeder Zeile den passenden Begriff.',
  short: 'Tippe den gesuchten Fachbegriff ein.',
}
const diagrams = {
  skeleton: {image: 'skelett.webp', alt: 'Vereinfachte Draufsicht. A zeigt an das Vorderende, B auf die Mittelachse, C auf einen seitlich abgehenden Bogen und D ans hintere Beinpaar.', caption: 'Skelettschema einer Eidechse · A–D'},
  organs: {image: 'organe.webp', alt: 'Seitliches Schema eines Insekts mit Kopf links. A zeigt auf einen Strang am Rücken, B auf einen Schlauch in der Mitte, C auf einen Strang nahe der Bauchseite.', caption: 'Innere Organe eines Insekts · vereinfachtes Schema'},
}

function normalizeWord(value) {
  return String(value ?? '').normalize('NFC').trim().toLowerCase()
    .replace(/[.!?]+$/, '').replace(/^(der|die|das|eine?|ein)\s+/, '').replace(/\s+/g, ' ')
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
}

function correct(question, value) {
  if (question.type === 'short') return question.answer.some(answer => normalizeWord(answer) === normalizeWord(value))
  if (question.type === 'choice') return question.answer === value
  if (!Array.isArray(value) || value.length !== question.answer.length) return false
  if (question.type === 'multi') return question.answer.every(answer => value.includes(answer))
  return question.answer.every((answer, index) => answer === value[index])
}

function outcome(question, value) {
  if (correct(question, value)) return 'right'
  if (question.type === 'multi' && Array.isArray(value) && value.length > 0 &&
      value.length < question.answer.length && value.every(option => question.answer.includes(option))) return 'partial'
  return 'wrong'
}

const outcomeLabels = {right: '✓ Richtig', partial: 'Richtig, aber unvollständig', wrong: '× Falsch'}

function answerText(question, value) {
  if (question.type === 'short') return value
  if (question.type === 'choice') return question.options[value]
  if (question.type === 'match') return value.map((answer, index) => question.labels[index] + ' → ' + question.options[answer]).join(' · ')
  return value.map(answer => question.options[answer]).join(question.type === 'order' ? ' → ' : ' · ')
}

function ready(question, value) {
  if (question.type === 'short') return typeof value === 'string' && Boolean(value.trim())
  if (question.type === 'choice') return Number.isInteger(value)
  if (question.type === 'multi') return value?.length === question.answer.length
  if (question.type === 'order') return value?.length === question.options.length
  return value?.length === question.labels.length && value.every(Number.isInteger)
}

function mismatches(items, record) {
  return items.filter((question, index) => !correct(question, record.answers[index]))
}

function originalAttempt(round, record) {
  // The first release did not store the size of the question set.
  return Boolean(record && !record.itemCount && record.answers.length === round.originalLength)
}

function complete(items, record) {
  return Boolean(record && items.length && record.answers.length === items.length)
}

function parseBook(value) {
  try {
    const data = JSON.parse(value)
    if (data && typeof data === 'object' && !Array.isArray(data)) return data
  } catch {}
  return null
}

export default function BiologyPractice() {
  const [book, setBook] = useState(null)
  const [active, setActive] = useState(null)
  const [lastFeedback, setLastFeedback] = useState(null)
  const [saveFailed, setSaveFailed] = useState(false)
  const heading = useRef(null)
  const input = useRef(null)

  useEffect(() => {
    try {
      setBook(parseBook(localStorage.getItem(STORAGE_KEY)) ?? {})
    } catch { setBook({}) }
    function sync(event) {
      if (event.key === STORAGE_KEY) setBook(parseBook(event.newValue) ?? {})
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const [roundId, part] = active?.split('/') ?? []
  const round = biologyRounds.find(item => item.id === roundId)
  const picturesOnly = part === 'bilder'
  const review = active?.endsWith('/review')
  const unitKey = picturesOnly ? roundId + '/bilder' : roundId
  const reviewKey = unitKey + '/review'
  const original = round && originalAttempt(round, book?.[roundId])
  const unitItems = round && (picturesOnly ? round.items.slice(round.originalLength) :
    original ? round.items.slice(0, round.originalLength) : round.items)
  const prior = book?.[unitKey]
  const mistakes = unitItems && complete(unitItems, prior) ? mismatches(unitItems, prior) : []
  const items = review ? mistakes : unitItems
  const record = book?.[active] || EMPTY
  const done = Boolean(items && complete(items, record))
  const showFinalFeedback = done && lastFeedback === active
  const finished = done && !showFinalFeedback
  const index = showFinalFeedback ? items.length - 1 : record.index
  const question = finished ? null : items?.[index]
  const checked = Boolean(question && record.answers.length > index)
  const status = checked ? outcome(question, record.answers[index]) : null
  const title = round && [round.title, picturesOnly && 'Bildaufgaben', review && 'Fehlerwiederholung'].filter(Boolean).join(' · ')

  useEffect(() => {
    if (!active) return
    window.scrollTo(0, 0)
    if (input.current && !checked) input.current.focus({preventScroll: true})
    else heading.current?.focus({preventScroll: true})
  }, [active, index, finished])

  function save(next) {
    const nextRecord = {...next, itemCount: items.length}
    let updated = {...book, [active]: nextRecord}
    try {
      const latest = parseBook(localStorage.getItem(STORAGE_KEY))
      const current = latest?.[active] ?? EMPTY
      if (latest && (current.index !== record.index || current.answers.length !== record.answers.length)) {
        setBook(latest)
        return false
      }
      if (latest) updated = {...latest, [active]: nextRecord}
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    } catch { setSaveFailed(true) }
    setBook(updated)
    return true
  }

  function goHome() {
    setLastFeedback(null)
    setActive(null)
    window.scrollTo(0, 0)
  }

  function check(value) {
    const last = index + 1 === items.length
    const saved = save({...record, draft: value, index: last ? items.length : index, answers: [...record.answers, value]})
    if (last && saved) setLastFeedback(active)
  }

  function select(value) {
    if (question.type === 'choice') check(value)
    else save({...record, draft: value})
  }

  function submit(event) {
    event.preventDefault()
    if (showFinalFeedback) setLastFeedback(null)
    else if (checked) save({...record, index: index + 1, draft: null})
    else if (ready(question, record.draft)) check(record.draft)
  }

  const card = item => {
    const state = book?.[item.id]
    const legacy = originalAttempt(item, state)
    const total = legacy ? item.originalLength : item.items.length
    const finished = state?.answers.length === total
    const inProgress = Boolean(state && !finished && (state.answers.length || state.draft !== null))
    return <button type="button" className={styles.card} key={item.id} disabled={!book} data-complete={finished}
      onClick={() => setActive(item.id)}>
      <span className={styles.cardMeta}>
        <span>{total} Aufgaben</span>
        {finished && <span className={styles.done}>✓ Abgeschlossen</span>}
        {inProgress && <span className={styles.partial}>{state.answers.length}/{total} bearbeitet</span>}
      </span>
      <strong>{item.title}</strong>
      <span>{item.description}</span>
      <b>{finished ? 'Antworten ansehen' : inProgress ? 'Fortsetzen' : 'Starten'} <span aria-hidden="true">→</span></b>
    </button>
  }

  if (!round) {
    return <main className={styles.page} lang="de" dir="ltr">
      <div className={styles.wrap}>
        <Link className={styles.back} href="/mobin?bereich=1">← Mobin</Link>
        <header className={styles.hero}>
          <div className={styles.heroCopy}>
            <h1>Biologie</h1>
            <p>Reptilien &amp; Wirbellose</p>
            <time dateTime="2026-12-07">Klassenarbeit am 7. Dezember</time>
          </div>
          <div className={styles.heroImage}><Image src="/mobin/biologie/zauneidechse.webp" alt="" fill sizes="(max-width: 700px) 90vw, 55vw" priority /></div>
        </header>
        <nav className={styles.sections} aria-label="Übungsbereiche">
          <a href="#reptilien">Reptilien <span>↓</span></a>
          <a href="#wirbellose">Wirbellose <span>↓</span></a>
          <a href="#gemischt">Gemischt üben <span>↓</span></a>
        </nav>
        {saveFailed && <p role="status">Dieser Browser konnte deinen Lernstand nicht speichern.</p>}
        {['Reptilien', 'Wirbellose'].map(group => <section key={group} id={group.toLowerCase()} className={styles.group}>
          <h2>{group}</h2>
          <div className={styles.cards}>{topicRounds.filter(item => item.group === group).map(card)}</div>
        </section>)}
        <section id="gemischt" className={styles.group}>
          <h2>Gemischt üben</h2>
          <div className={styles.cards} data-mixed="true">{mixedRounds.map(card)}</div>
        </section>
      </div>
    </main>
  }

  const reviewDone = complete(mistakes, book?.[reviewKey])
  const pictureKey = roundId + '/bilder'
  const pictureRecord = book?.[pictureKey]
  const pictureCount = round.items.length - round.originalLength

  return <main className={styles.page} lang="de" dir="ltr">
    <div className={styles.wrap}>
      <button className={styles.back} type="button" onClick={goHome}>← Biologie</button>
      {saveFailed && <p role="status">Dieser Browser konnte deinen Lernstand nicht speichern.</p>}
      {finished ? <>
        <Result title={title} items={items} record={record} heading={heading}>
          <div className={styles.resultActions}>
            {!review && mistakes.length > 0 && <button className={styles.primary} type="button" onClick={() => setActive(reviewKey)}>
              {reviewDone ? 'Ergebnis der Fehlerwiederholung' : book?.[reviewKey] ? 'Fehlerwiederholung fortsetzen' : 'Fehler wiederholen'}
            </button>}
            {review && <button className={styles.primary} type="button" onClick={() => setActive(unitKey)}>Zum ersten Ergebnis</button>}
            {!review && original && (picturesOnly ?
              <button className={styles.primary} type="button" onClick={() => setActive(roundId)}>Zum Übungsergebnis</button> :
              <button className={styles.primary} type="button" onClick={() => setActive(pictureKey)}>
                {pictureRecord?.answers.length === pictureCount ? 'Ergebnis der Bildaufgaben' :
                  pictureRecord ? 'Bildaufgaben fortsetzen' : pictureCount + ' neue Bildaufgaben'}
              </button>)}
          </div>
        </Result>
      </> : question && <>
        <header className={styles.roundHeader}>
          <h1>{title}</h1>
          <span>Aufgabe {index + 1} von {items.length}</span>
        </header>
        <progress className={styles.progress} value={record.answers.length} max={items.length} aria-label="Bearbeitete Aufgaben" />
        <form className={styles.question} onSubmit={submit}>
          <div className={styles.questionCopy}>
            <p className={styles.tag}>{labels[question.type]}{question.material && (question.material.table ? ' · Tabelle' : ' · Bildaufgabe')}</p>
            <h2 ref={heading} tabIndex={-1}>{question.prompt}</h2>
            <Material material={question.material} />
          </div>
          <div className={styles.answerPanel}>
            <p className={styles.instruction}>{question.type === 'multi'
              ? `Wähle genau ${question.answer.length} Antworten. ${record.draft?.length ?? 0} von ${question.answer.length} ausgewählt.`
              : instructions[question.type]}</p>
            <AnswerControls question={question} value={record.draft} checked={checked} select={select} input={input} />
            {checked && <div role="status" className={styles.feedback} data-status={status}>
              <strong>{outcomeLabels[status]}</strong>
              {status !== 'right' && <p>Lösung · {answerText(question, question.type === 'short' ? question.answer[0] : question.answer)}</p>}
              <p>{question.explanation}</p>
            </div>}
            {(checked || question.type !== 'choice') && <button type="submit" className={styles.primary} data-mobin-enter disabled={!checked && !ready(question, record.draft)}>
              {checked ? index + 1 === items.length ? 'Ergebnis anzeigen' : 'Weiter →' : 'Antwort prüfen'}
            </button>}
          </div>
        </form>
      </>}
    </div>
  </main>
}

function Material({material}) {
  if (!material) return null
  const {image, alt, caption, width, height} = material.diagram ? diagrams[material.diagram] : material
  if (image) return <figure className={styles.figure}>
    <Image src={'/mobin/biologie/' + image} alt={alt} width={width ?? (material.diagram ? 780 : 1280)} height={height ?? (material.diagram ? 340 : 854)} sizes="(max-width: 720px) 92vw, 600px" />
    <figcaption>{caption}</figcaption>
  </figure>
  const {title, columns, rows} = material.table
  return <div className={styles.tableWrap}><table>
    <caption>{title}</caption>
    <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
    <tbody>{rows.map(([time, ...data]) => <tr key={time}><th scope="row">{time}</th>{data.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
  </table></div>
}

function AnswerControls({question, value, checked, select, input}) {
  if (question.type === 'short') return <label className={styles.field}>
    <span>Deine Antwort</span>
    <input ref={input} type="text" value={value ?? ''} readOnly={checked} maxLength={100} spellCheck={false} autoCorrect="off" autoComplete="off" autoCapitalize="off" onChange={event => select(event.target.value)} />
  </label>

  const list = Array.isArray(value) ? value : []
  if (question.type === 'match') return <div className={styles.matches}>
    {question.labels.map((label, index) => <label key={label} className={styles.field}>
      <span>{label}</span>
      <select value={list[index] ?? ''} disabled={checked} onChange={event => {
        const next = Array.from({length: question.labels.length}, (_, i) => list[i] ?? null)
        next[index] = event.target.value === '' ? null : Number(event.target.value)
        select(next)
      }}>
        <option value="">Bitte wählen</option>
        {question.options.map((option, i) => <option key={option} value={i}>{option}</option>)}
      </select>
    </label>)}
  </div>

  const ordering = question.type === 'order'
  const multiple = question.type === 'multi'
  function choose(index) {
    if (ordering) select([...list, index])
    else if (multiple) select(list.includes(index) ? list.filter(value => value !== index) : [...list, index])
    else select(index)
  }
  return <>
    {ordering && list.length > 0 && <div className={styles.sequence}>
      <ol aria-label="Deine Reihenfolge">{list.map(index => <li key={index}>{question.options[index]}</li>)}</ol>
      {!checked && <button className={styles.back} type="button" onClick={() => select(list.slice(0, -1))}>Letzten Schritt entfernen</button>}
    </div>}
    <div className={styles.options} role="group" aria-label="Antwortmöglichkeiten">
      {question.options.map((option, index) => {
        const selected = ordering || multiple ? list.includes(index) : value === index
        const right = checked && (multiple ? question.answer.includes(index) : !ordering && question.answer === index)
        const wrong = checked && selected && !right && !ordering
        return <button className={styles.option} type="button" key={option} data-mobin-option={index + 1} aria-pressed={selected}
          data-status={right ? 'right' : wrong ? 'wrong' : undefined}
          disabled={checked || (ordering && selected) || (multiple && !selected && list.length >= question.answer.length)} onClick={() => choose(index)}>
          <kbd>{index + 1}</kbd><span>{option}</span>{(right || wrong) && <small>{right ? '✓ Richtig' : '× Falsch'}</small>}
        </button>
      })}
    </div>
  </>
}

function AnswerBreakdown({question, value}) {
  if (!['multi', 'match'].includes(question.type)) return <div>{answerText(question, value)}</div>
  return <ul>{value.map((answer, index) => <li key={index}>
    {question.type === 'match' ? question.labels[index] + ' → ' : ''}{question.options[answer]}
  </li>)}</ul>
}

function Result({title, items, record, heading, children}) {
  const statuses = items.map((question, index) => outcome(question, record.answers[index]))
  const score = statuses.filter(status => status === 'right').length
  const partial = statuses.filter(status => status === 'partial').length
  return <>
    <header className={styles.result}>
      <p>{title}</p>
      <h1 ref={heading} tabIndex={-1}>{score} von {items.length} richtig</h1>
      <progress className={styles.progress} max={items.length} value={score} aria-label="Vollständig richtig beantwortet" />
      <p className={styles.resultCounts}>{items.length - score - partial} falsch{partial > 0 && ` · ${partial} unvollständig`}</p>
    </header>
    {children}
    <section className={styles.solutions}>
      <h2>Antworten und Erklärungen</h2>
      {items.map((question, index) => {
        const value = record.answers[index]
        const status = statuses[index]
        return <details key={question.id} className={styles.solutionCard} data-status={status}>
          <summary>
            <span className={styles.solutionNumber}>{index + 1}</span>
            <span>{question.prompt}</span>
            <b className={styles.statusBadge}>{outcomeLabels[status]}</b>
          </summary>
          <div className={styles.solutionBody}>
            <div className={styles.solutionAnswers}>
              <div><strong>Deine Antwort</strong><AnswerBreakdown question={question} value={value} /></div>
              {status !== 'right' && <div><strong>Richtige Lösung</strong><AnswerBreakdown question={question}
                value={question.type === 'short' ? question.answer[0] : question.answer} /></div>}
            </div>
            <p>{question.explanation}</p>
            <Material material={question.material} />
          </div>
        </details>
      })}
    </section>
  </>
}
