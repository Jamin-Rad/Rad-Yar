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
  multi: 'Wähle alle passenden Antworten.',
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

function answerText(question, value) {
  if (question.type === 'short') return value
  if (question.type === 'choice') return question.options[value]
  if (question.type === 'match') return value.map((answer, index) => question.labels[index] + ' → ' + question.options[answer]).join(' · ')
  return value.map(answer => question.options[answer]).join(question.type === 'order' ? ' → ' : ' · ')
}

function ready(question, value) {
  if (question.type === 'short') return typeof value === 'string' && Boolean(value.trim())
  if (question.type === 'choice') return Number.isInteger(value)
  if (question.type === 'multi') return value?.length > 0
  if (question.type === 'order') return value?.length === question.options.length
  return value?.length === question.labels.length && value.every(Number.isInteger)
}

function mismatches(round, record) {
  return round.items.filter((question, index) => !correct(question, record.answers[index]))
}

export default function BiologyPractice() {
  const [book, setBook] = useState(null)
  const [active, setActive] = useState(null)
  const [saveFailed, setSaveFailed] = useState(false)
  const heading = useRef(null)
  const input = useRef(null)

  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
      setBook(data && typeof data === 'object' && !Array.isArray(data) ? data : {})
    } catch { setBook({}) }
  }, [])

  const review = active?.endsWith('/review')
  const round = biologyRounds.find(item => item.id === active?.split('/')[0])
  const prior = book?.[round?.id]
  const items = round && (review ? mismatches(round, prior) : round.items)
  const record = book?.[active] || EMPTY
  const finished = Boolean(items && record.index === items.length)
  const question = items?.[record.index]
  const checked = Boolean(question && record.answers.length > record.index)
  const title = review ? round.title + ' · Fehlerwiederholung' : round?.title

  useEffect(() => {
    if (!active) return
    window.scrollTo(0, 0)
    if (input.current && !checked) input.current.focus({preventScroll: true})
    else heading.current?.focus({preventScroll: true})
  }, [active, record.index, finished])

  function save(next) {
    const updated = {...book, [active]: next}
    setBook(updated)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)) }
    catch { setSaveFailed(true) }
  }

  function goHome() {
    setActive(null)
    window.scrollTo(0, 0)
  }

  function select(value) { save({...record, draft: value}) }

  function submit(event) {
    event.preventDefault()
    if (checked) save({...record, index: record.index + 1, draft: null})
    else if (ready(question, record.draft)) save({...record, answers: [...record.answers, record.draft]})
  }

  const card = item => {
    const state = book?.[item.id]
    const complete = state?.index === item.items.length
    const inProgress = Boolean(state && !complete && (state.answers.length || state.draft !== null))
    return <button type="button" className={styles.card} key={item.id} disabled={!book} data-complete={complete}
      onClick={() => setActive(item.id)}>
      <span className={styles.cardMeta}>
        <span>{item.items.length} Aufgaben</span>
        {complete && <span className={styles.done}>✓ Abgeschlossen</span>}
        {!complete && inProgress && <span className={styles.partial}>{state.answers.length}/{item.items.length} bearbeitet</span>}
      </span>
      <strong>{item.title}</strong>
      <span>{item.description}</span>
      <b>{complete ? 'Antworten ansehen' : inProgress ? 'Fortsetzen' : 'Starten'} <span aria-hidden="true">→</span></b>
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

  const reviewKey = round.id + '/review'
  const mistakes = finished && !review ? mismatches(round, record) : []
  const reviewDone = mistakes.length > 0 && book?.[reviewKey]?.index === mistakes.length

  return <main className={styles.page} lang="de" dir="ltr">
    <div className={styles.wrap}>
      <button className={styles.back} type="button" onClick={goHome}>← Biologie</button>
      {saveFailed && <p role="status">Dieser Browser konnte deinen Lernstand nicht speichern.</p>}
      {finished ? <>
        <Result title={title} items={items} record={record} heading={heading}>
          {mistakes.length > 0 && <button className={styles.primary} type="button" onClick={() => setActive(reviewKey)}>
            {reviewDone ? 'Ergebnis der Fehlerwiederholung' : book?.[reviewKey] ? 'Fehlerwiederholung fortsetzen' : 'Fehler wiederholen'}
          </button>}
          {review && <button className={styles.primary} type="button" onClick={() => setActive(round.id)}>Zum ersten Ergebnis</button>}
        </Result>
      </> : question && <>
        <header className={styles.roundHeader}>
          <h1>{title}</h1>
          <span>Aufgabe {record.index + 1} von {items.length}</span>
        </header>
        <progress className={styles.progress} value={record.answers.length} max={items.length} aria-label="Bearbeitete Aufgaben" />
        <form className={styles.question} onSubmit={submit}>
          <div className={styles.questionCopy}>
            <p className={styles.tag}>{labels[question.type]}{question.material ? ' · Material' : ''}</p>
            <h2 ref={heading} tabIndex={-1}>{question.prompt}</h2>
            <Material material={question.material} />
          </div>
          <div className={styles.answerPanel}>
            <p className={styles.instruction}>{instructions[question.type]}</p>
            <AnswerControls question={question} value={record.draft} checked={checked} select={select} input={input} />
            {checked && <div role="status" className={styles.feedback} data-correct={correct(question, record.answers[record.index])}>
              <strong>{correct(question, record.answers[record.index]) ? '✓ Richtig' : 'Noch nicht richtig'}</strong>
              {!correct(question, record.answers[record.index]) && <p>Lösung · {answerText(question, question.type === 'short' ? question.answer[0] : question.answer)}</p>}
              <p>{question.explanation}</p>
            </div>}
            <button type="submit" className={styles.primary} data-mobin-enter disabled={!checked && !ready(question, record.draft)}>
              {checked ? record.index + 1 === items.length ? 'Ergebnis anzeigen' : 'Weiter →' : 'Antwort prüfen'}
            </button>
          </div>
        </form>
      </>}
    </div>
  </main>
}

function Material({material}) {
  if (!material) return null
  const {image, alt, caption} = material.diagram ? diagrams[material.diagram] : material
  if (image) return <figure className={styles.figure}>
    <Image src={'/mobin/biologie/' + image} alt={alt} width={material.diagram ? 780 : 1280} height={material.diagram ? 340 : 854} sizes="(max-width: 720px) 92vw, 600px" />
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
        return <button className={styles.option} type="button" key={option} data-mobin-option={index + 1} aria-pressed={selected}
          disabled={checked || (ordering && selected)} onClick={() => choose(index)}>
          <kbd>{index + 1}</kbd>{option}
        </button>
      })}
    </div>
  </>
}

function Result({title, items, record, heading, children}) {
  const score = items.filter((question, index) => correct(question, record.answers[index])).length
  return <>
    <header className={styles.result}>
      <p>{title}</p>
      <h1 ref={heading} tabIndex={-1}>{score} von {items.length} richtig</h1>
      <progress className={styles.progress} max={items.length} value={score} aria-label="Richtig beantwortet" />
    </header>
    {children}
    <section className={styles.solutions}>
      <h2>Antworten und Erklärungen</h2>
      {items.map((question, index) => {
        const value = record.answers[index]
        const right = correct(question, value)
        return <details key={question.id}>
          <summary>{question.prompt} <b data-correct={right}>{right ? '✓ Richtig' : '× Falsch'}</b></summary>
          <Material material={question.material} />
          <p><strong>Deine Antwort</strong> · {answerText(question, value)}</p>
          {!right && <p><strong>Lösung</strong> · {answerText(question, question.type === 'short' ? question.answer[0] : question.answer)}</p>}
          <p>{question.explanation}</p>
        </details>
      })}
    </section>
  </>
}
