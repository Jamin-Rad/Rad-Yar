'use client'

import Link from 'next/link'
import Image from 'next/image'
import {useEffect, useRef, useState} from 'react'
import {allBiologyRounds, biologyRounds, miniTests, mixedRounds, topicRounds} from './questions'
import {complete, correct, EMPTY, itemsForAttempt, miniTestsUnlocked, originalAttempt} from './progress'
import useBiologyProgress from './useBiologyProgress'
import styles from './page.module.css'

const syncCopy = {
  loading: 'Lernstand wird geladen …',
  saving: 'Lernstand wird mit dem Konto synchronisiert …',
  synced: 'Mit dem Mobin-Konto synchronisiert',
  accountResult: 'Der gespeicherte Stand aus dem Mobin-Konto wurde übernommen.',
  offline: 'Auf diesem Gerät gespeichert. Kontosync momentan nicht erreichbar.',
  unconfirmed: 'Auf diesem Gerät gespeichert. Das Konto hat den Lernstand noch nicht bestätigt.',
}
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

function outcome(question, value) {
  if (correct(question, value)) return 'right'
  if (question.type === 'multi' && Array.isArray(value) && value.length > 0 &&
      value.length < question.answer.length && value.every(option => question.answer.includes(option))) return 'partial'
  return 'wrong'
}

const outcomeLabels = {right: '✓ Richtig', partial: 'Richtig, aber unvollständig', wrong: '× Falsch'}
const celebrationKey = 'mobin-biologie-mini-tests-celebrated'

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

function score(items, record) {
  return items.filter((question, index) => correct(question, record.answers[index])).length
}

export default function BiologyPractice() {
  const {saved: book, status: syncStatus, save: saveProgress, flush} = useBiologyProgress()
  const [active, setActive] = useState(null)
  const [showPractice, setShowPractice] = useState(false)
  const [lastFeedback, setLastFeedback] = useState(null)
  const heading = useRef(null)
  const input = useRef(null)
  const practiceEntry = useRef(null)
  const celebration = useRef(null)
  const celebrated = useRef(false)

  const [roundId, part] = active?.split('/') ?? []
  const unlocked = Boolean(book && miniTestsUnlocked(book))
  const showOverview = unlocked && !showPractice
  const round = allBiologyRounds.find(item => item.id === roundId && (!item.exam || unlocked))
  const picturesOnly = part === 'bilder'
  const review = active?.endsWith('/review')
  const takingTest = round?.exam && !review
  const unitKey = picturesOnly ? roundId + '/bilder' : roundId
  const reviewKey = unitKey + '/review'
  const original = round && originalAttempt(round, book?.[roundId])
  const unitItems = round ? itemsForAttempt(unitKey, book ?? {}) : []
  const mistakes = round ? itemsForAttempt(reviewKey, book ?? {}) : []
  const items = review ? mistakes : unitItems
  const record = book?.[active] || EMPTY
  const done = Boolean(items && complete(items, record))
  const showFinalFeedback = done && lastFeedback === active
  const finished = done && !showFinalFeedback
  const index = showFinalFeedback ? items.length - 1 : record.index
  const question = finished ? null : items?.[index]
  const checked = Boolean(question && record.answers.length > index)
  const status = checked && !takingTest ? outcome(question, record.answers[index]) : null
  const title = round && [round.title, picturesOnly && 'Bildaufgaben', review && 'Fehlerwiederholung'].filter(Boolean).join(' · ')

  useEffect(() => {
    if (!active) return
    window.scrollTo(0, 0)
    if (input.current && !checked) input.current.focus({preventScroll: true})
    else heading.current?.focus({preventScroll: true})
  }, [active, index, finished])

  useEffect(() => {
    const dialog = celebration.current
    if (!showOverview || round || !dialog || celebrated.current || dialog.open) return
    try { if (localStorage.getItem(celebrationKey)) return } catch {}
    dialog.showModal()
  }, [round, showOverview])

  function closeCelebration(jump) {
    celebrated.current = true
    try { localStorage.setItem(celebrationKey, '1') } catch {}
    celebration.current.close()
    if (jump) {
      practiceEntry.current.focus({preventScroll: true})
      practiceEntry.current.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
    }
  }

  function save(next) {
    return saveProgress(active, {...next, itemCount: items.length}, complete(items, next))
  }

  function goHome() {
    flush()
    setLastFeedback(null)
    setActive(null)
    window.scrollTo(0, 0)
  }

  function check(value) {
    const last = index + 1 === items.length
    const saved = save({...record, draft: takingTest ? null : value,
      index: takingTest || last ? index + 1 : index, answers: [...record.answers, value]})
    if (last && saved && !takingTest) setLastFeedback(active)
  }

  function select(value) {
    if (question.type === 'choice' && !takingTest) check(value)
    else save({...record, draft: value})
  }

  function submit(event) {
    event.preventDefault()
    if (showFinalFeedback) setLastFeedback(null)
    else if (checked) save({...record, index: index + 1, draft: null})
    else if (ready(question, record.draft)) check(record.draft)
  }

  const completedRounds = biologyRounds.filter(item => {
    const attempt = book?.[item.id]
    return complete(itemsForAttempt(item.id, book ?? {}), attempt)
  }).length

  const attempts = Object.entries(book ?? {}).map(([key, attempt]) => {
    const questions = itemsForAttempt(key, book)
    const [id] = key.split('/')
    const round = allBiologyRounds.find(item => item.id === id)
    const name = [round?.title, key.includes('/bilder') && 'Bildaufgaben',
      key.endsWith('/review') && 'Fehlerwiederholung'].filter(Boolean).join(' · ')
    return {key, attempt, questions, name, finished: complete(questions, attempt)}
  }).filter(({questions}) => questions.length).sort((a, b) => b.attempt.updatedAt - a.attempt.updatedAt)
  const practiceAttempts = attempts.filter(({key}) => !key.startsWith('mini-test-'))
  const resume = practiceAttempts.find(attempt => !attempt.finished)
  const reviews = showOverview ? attempts.flatMap(({key, name, finished}) => {
    if (!finished || key.endsWith('/review')) return []
    const reviewKey = key + '/review'
    const mistakes = itemsForAttempt(reviewKey, book)
    if (!mistakes.length) return []
    const record = book[reviewKey]
    return [{key: reviewKey, name, mistakes, record, finished: complete(mistakes, record)}]
  }) : []

  function switchPractice(open) {
    setShowPractice(open)
    window.scrollTo(0, 0)
  }

  const card = item => {
    const state = book?.[item.id]
    const legacy = originalAttempt(item, state)
    const questions = legacy ? item.items.slice(0, item.originalLength) : item.items
    const total = questions.length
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
      <b>{finished ? `Antworten ansehen · ${score(questions, state)}/${total}` : inProgress ? 'Fortsetzen' : 'Starten'} <span aria-hidden="true">→</span></b>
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
        {!showOverview && <>
        <nav className={styles.sections} aria-label="Übungsbereiche">
          <a href="#reptilien">Reptilien <span>↓</span></a>
          <a href="#wirbellose">Wirbellose <span>↓</span></a>
          <a href="#gemischt">Gemischt üben <span>↓</span></a>
          {unlocked && <button className={styles.back} type="button" onClick={() => switchPractice(false)}>← Zur Übersicht</button>}
        </nav>
        <section className={styles.learningProgress} aria-labelledby="biology-progress">
          <h2 id="biology-progress">Lernfortschritt</h2>
          <p>{completedRounds} von {biologyRounds.length} Runden abgeschlossen</p>
          <progress className={styles.progress} max={biologyRounds.length} value={completedRounds} aria-labelledby="biology-progress" />
          <p className={styles.syncStatus} role="status">{syncCopy[syncStatus]}</p>
          {syncStatus !== 'loading' && practiceAttempts.length === 0 && <p>Hier sind noch keine Testergebnisse gespeichert.</p>}
          {practiceAttempts.length > 0 && <ul className={styles.attempts} aria-label="Bisherige Übungen">
            {practiceAttempts.map(({key, attempt, questions, name, finished}) => <li key={key}>
              <button type="button" className={styles.attempt} onClick={() => setActive(key)}>
                <span><strong>{name}</strong><small>{finished
                  ? `${score(questions, attempt)}/${questions.length} richtig`
                  : `${attempt.answers.length}/${questions.length} bearbeitet`}</small></span>
                <span>{finished ? 'Ergebnis' : 'Fortsetzen'} →</span>
              </button>
            </li>)}
          </ul>}
        </section>
        {resume && <button className={styles.card} type="button" onClick={() => setActive(resume.key)}>
          <b>Weiterlernen →</b>
          <strong>{resume.name}</strong>
          <span>{resume.attempt.answers.length} von {resume.questions.length} Aufgaben bearbeitet</span>
        </button>}
        {['Reptilien', 'Wirbellose'].map(group => <section key={group} id={group.toLowerCase()} className={styles.group}>
          <h2>{group}</h2>
          <div className={styles.cards}>{topicRounds.filter(item => item.group === group).map(card)}</div>
        </section>)}
        <section id="gemischt" className={styles.group}>
          <h2>Gemischt üben</h2>
          <div className={styles.cards} data-mixed="true">{mixedRounds.map(card)}</div>
        </section>
        </>}
        {showOverview && <>
          <section className={styles.practiceEntry} aria-labelledby="practice-entry-title">
            <header>
              <span className={styles.done}>✓ Alle Übungen abgeschlossen</span>
              <h2 id="practice-entry-title">Deine Übungen</h2>
              <p>Öffne die Themen, um deine Antworten und Erklärungen anzusehen.</p>
              <p className={styles.syncStatus} role="status">{syncCopy[syncStatus]}</p>
            </header>
            <button type="button" ref={practiceEntry} className={styles.primary} onClick={() => switchPractice(true)}>Übungen ansehen →</button>
          </section>
          <section className={styles.reviewSection} aria-labelledby="mistakes-title">
            <h2 id="mistakes-title">Fehler wiederholen</h2>
            {reviews.length ? <ul className={styles.attempts}>
              {reviews.map(({key, name, mistakes, record, finished}) => <li key={key}>
                <button type="button" className={styles.attempt} onClick={() => setActive(key)}>
                  <span><strong>{name}</strong><small>{finished
                    ? `${score(mistakes, record)}/${mistakes.length} richtig`
                    : record ? `${record.answers.length}/${mistakes.length} bearbeitet`
                      : mistakes.length === 1 ? '1 falsche Antwort' : `${mistakes.length} falsche Antworten`}</small></span>
                  <span>{finished ? 'Ergebnis ansehen' : record ? 'Fortsetzen' : 'Wiederholen'} →</span>
                </button>
              </li>)}
            </ul> : <p>Bisher gibt es keine falschen Antworten zum Wiederholen.</p>}
          </section>
          <section id="mini-tests" className={styles.exams} aria-labelledby="mini-tests-title">
            <header>
              <h2 id="mini-tests-title">Deine Mini-Tests</h2>
              <p>Vier kurze Tests mit je fünf Fragen. Lösungen und Erklärungen bekommst du am Ende jedes Tests.</p>
            </header>
            <div className={styles.cards}>{miniTests.map(card)}</div>
          </section>
          <dialog ref={celebration} className={styles.celebration} aria-labelledby="celebration-title"
            onCancel={event => {event.preventDefault(); closeCelebration(false)}}>
            <div className={styles.sparkles} aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
            <span className={styles.medal} aria-hidden="true">✓</span>
            <h2 id="celebration-title">Gut gemacht, Mobin!</h2>
            <p>Du hast alle Übungen geschafft. Wiederhole deine Fehler oder starte einen der vier Mini-Tests.</p>
            <button type="button" className={styles.primary} onClick={() => closeCelebration(true)}>Zur Übersicht →</button>
            <button type="button" className={styles.later} onClick={() => closeCelebration(false)}>Später</button>
          </dialog>
        </>}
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
      <p className={styles.syncStatus} role="status">{syncCopy[syncStatus]}</p>
      {finished ? <>
        <Result title={title} items={items} record={record} heading={heading}>
          <div className={styles.resultActions}>
            {!review && mistakes.length > 0 && <button className={styles.primary} type="button" onClick={() => setActive(reviewKey)}>
              {reviewDone ? `Fehlerwiederholung · ${score(mistakes, book[reviewKey])}/${mistakes.length} richtig` : book?.[reviewKey] ? 'Fehlerwiederholung fortsetzen' : 'Fehler wiederholen'}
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
            <AnswerControls question={question} value={checked ? record.answers[index] : record.draft} checked={checked} select={select} input={input} />
            {status && <div role="status" className={styles.feedback} data-status={status}>
              <strong>{outcomeLabels[status]}</strong>
              {status !== 'right' && <p>Lösung · {answerText(question, question.type === 'short' ? question.answer[0] : question.answer)}</p>}
              <p>{question.explanation}</p>
            </div>}
            {(takingTest || checked || question.type !== 'choice') && <button type="submit" className={styles.primary} data-mobin-enter disabled={!checked && !ready(question, record.draft)}>
              {takingTest || checked ? index + 1 === items.length ? 'Ergebnis anzeigen' : 'Weiter →' : 'Antwort prüfen'}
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
