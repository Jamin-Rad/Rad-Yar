'use client'

import { KA2_MODES, WRITING } from '@/lib/mobinEnglishKA2'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { NOVEMBER_MODES as ALL_MODES, NOVEMBER_WORDS } from '@/lib/mobinEnglishNovember'
import { IRREGULAR_QUIZZES, IRREGULAR_VERB_COUNT } from '@/lib/mobinEnglishIrregular'
import { STATION3_MODES } from '@/lib/mobinEnglishStation3'
import { isTypedAnswerCorrect } from '@/lib/mobinEnglish'
import { readEnglishHistory, saveEnglishHistory } from '@/lib/mobinEnglishProgress'
import { loadEnglishHistory, syncEnglishHistory } from '@/lib/mobinEnglishOnline'
import { mergeEnglishHistory, normalizeEnglishHistory, stampEnglishHistory, verbRunComplete } from '@/lib/mobinEnglishSync'
import { bindProgressSaveQueue, createProgressSaveQueue } from '../../../progressSaveQueue'
import base from '../../english.module.css'
import styles from './november.module.css'

const NOVEMBER_MODES = ALL_MODES.filter(m => m.id.startsWith('nov18-quick-'))
const newRun = reviewIds => ({ id: crypto.randomUUID(), startedAt: new Date().toISOString(), results: [], index: 0, draft: '', reviewOnly: Boolean(reviewIds), questionIds: reviewIds || [] })
const percentCorrect = (correct, total) => Math.round(100 * correct / total)

export default function NovemberClient({ irregular = false, station3 = false, classwork = false }) {
  const [history, setHistory] = useState({})
  const latest = useRef({})
  const queue = useRef(null)
  const [ready, setReady] = useState(false)
  const [saveStatus, setSaveStatus] = useState('Lade deinen Lernstand …')
  const [view, setView] = useState('home')
  const [lastFeedback, setLastFeedback] = useState(null)
  const input = useRef(null)
  const heading = useRef(null)

  useEffect(() => {
    let alive = true
    latest.current = normalizeEnglishHistory(readEnglishHistory())
    setHistory(latest.current)
    queue.current = createProgressSaveQueue(async state => {
      try {
        const remote = await syncEnglishHistory(state)
        if (classwork && latest.current !== state) return
        if (alive) {
          latest.current = mergeEnglishHistory(remote, latest.current)
          setHistory(latest.current)
          setSaveStatus('Im Konto gespeichert')
        }
      } catch (error) {
        if (alive) setSaveStatus('Auf diesem Gerät gespeichert · Kontosync beim nächsten Verbindungsaufbau')
        throw error
      }
    })
    const unbind = bindProgressSaveQueue(queue.current)
    loadEnglishHistory().then(remote => {
      if (!alive) return
      latest.current = mergeEnglishHistory(remote, latest.current)
      setHistory(latest.current)
      setSaveStatus('Im Konto gespeichert')
    }).catch(() => {
      if (alive) setSaveStatus('Auf diesem Gerät gespeichert · Kontosync beim nächsten Verbindungsaufbau')
    }).finally(() => { if (alive) setReady(true) })
    return () => { alive = false; unbind() }
  }, [classwork])

  const writing = classwork && WRITING.find(w => w.id === view)
  const modes = classwork ? KA2_MODES : station3 ? STATION3_MODES : irregular ? IRREGULAR_QUIZZES : NOVEMBER_MODES
  const mode = modes.find(m => m.id === view)
  const entry = mode ? history[mode.id] : null
  const run = entry?.run
  const questions = !mode ? [] : run?.reviewOnly ? mode.questions.filter(q => run.questionIds.includes(q.id)) : mode.questions
  const results = run?.results || []
  const showingLastFeedback = irregular && Boolean(run && lastFeedback === run.id)
  const index = showingLastFeedback ? questions.length - 1 : run?.index || 0
  const finished = Boolean(run && questions.length && results.length === questions.length && index >= questions.length)
  const question = questions[index]
  const feedback = results[index]

  useEffect(() => {
    if (classwork && mode && !finished && !feedback) {
      window.scrollTo(0, 0)
      ;(input.current || heading.current)?.focus({ preventScroll: true })
    } else if (mode && !finished && !feedback) input.current?.focus()
    else heading.current?.focus()
  }, [view, index, question?.id, Boolean(run), finished, Boolean(feedback)]) // eslint-disable-line react-hooks/exhaustive-deps

  function persist(id, value, flush = false) {
    const next = stampEnglishHistory(latest.current, { ...latest.current, [id]: value })
    latest.current = next
    setHistory(next)
    const saved = saveEnglishHistory(next)
    if (irregular && !flush) {
      setSaveStatus(saved ? 'Auf diesem Gerät gespeichert · Kontosync nach Testende' : 'Lokaler Speicher nicht verfügbar')
      return
    }
    setSaveStatus(saved ? 'Auf diesem Gerät gespeichert · Kontosync folgt' : 'Lokaler Speicher nicht verfügbar · Kontosync folgt')
    queue.current?.enqueue(next)
    if (flush) void queue.current?.flush(true)
  }
  function navigate(next) {
    void queue.current?.flush()
    setLastFeedback(null)
    setView(next)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function openMode(m, review = false, restart = false) {
    const old = latest.current[m.id] || {}
    navigate(m.id)
    if (review || restart || !old.run) {
      const finishedRun = irregular && verbRunComplete(old.run) ? old.run : old.finishedRun
      persist(m.id, { ...old, finishedRun, run: newRun(review ? old.missedIds : null) })
    }
  }
  function submit(value) {
    if (!question || feedback || !value.trim()) return
    const currentRun = latest.current[mode.id]?.run
    if (currentRun?.id !== run.id || currentRun.results.length !== results.length) return
    const answer = { id: question.id, chosen: value.trim(), correct: isTypedAnswerCorrect(question, value) }
    const nextResults = [...results, answer]
    const last = nextResults.length === questions.length
    const instantFeedback = irregular || station3 || classwork
    const advance = irregular && last || !instantFeedback && (last || mode.kind === 'test' && !run.reviewOnly)
    const nextIndex = advance ? index + 1 : index
    const next = { ...entry, run: { ...run, results: nextResults, index: nextIndex, draft: '' } }
    if (last) {
      if (irregular) {
        next.run.finishedAt = new Date().toISOString()
        setLastFeedback(run.id)
      }
      const score = nextResults.filter(r => r.correct).length
      next.missedIds = nextResults.filter(r => !r.correct).map(r => r.id)
      if (!run.reviewOnly) Object.assign(next, { completed: true, last: score, best: Math.max(entry?.best || 0, score), date: new Date().toISOString() })
    }
    persist(mode.id, next, last || classwork)
  }
  function nextQuestion() {
    if (showingLastFeedback) setLastFeedback(null)
    else persist(mode.id, { ...entry, run: { ...run, index: index + 1, draft: '' } }, classwork || index + 1 === questions.length)
  }
  const incorrect = results.filter(r => !r.correct)
  const correctCount = results.length - incorrect.length

  return <main className={classwork ? `${base.shell} ${base.prepShell}` : base.shell} lang="de">
    <div className={base.page}>
      <nav className={base.topbar} aria-label="Navigation">
        {view === 'home' ? <Link className={base.backLink} href="/mobin/fach/englisch">← English</Link> : <button className={styles.back} onClick={() => navigate('home')}>{irregular ? '← Verbtraining' : '← Testvorbereitung'}</button>}
        <span className={base.dateTicket}>{classwork ? '16. DEZEMBER 2026' : irregular || station3 ? '9. DEZEMBER 2026' : '18. NOVEMBER 2026'}</span>
      </nav>
      <p className={styles.sync} role="status">{saveStatus}</p>
      {view === 'home' && <>
        <header className={base.hero}>
          <div className={base.heroCopy}>
            {classwork ? <><span className={base.heroEyebrow}>KLASSENARBEIT 2 · UNIT 2</span><h1>London<span>.</span></h1><p>16. Dezember · Trainiere erst die fünf Themen. Schreibe dann selbst und probiere beide Tests.</p></> : station3 ? <><span className={base.heroEyebrow}>UNIT 2 · STATION 3</span><h1>Vokabeltest<span>.</span></h1><p>Die blauen Wörter aus Station 3 für Mittwoch, den 9. Dezember.</p></>
              : irregular ? <><span className={base.heroEyebrow}>ENGLISCH · KLASSE 6</span><h1>Simple Past<span>.</span></h1><p>Unregelmäßige Verben für Mittwoch, den 9. Dezember, und die nächsten Vokabeltests.</p></>
              : <><span className={base.heroEyebrow}>UNIT 2 · LONDON · KLASSE 6</span><h1>Ready for<br />your test<span>?</span></h1><p>Wortschatz, Rechtschreibung und Grammatik für den 18. November.</p></>}
          </div>
          <div className={base.skyline} aria-hidden="true" />
        </header>
        {classwork ? <>
          {['Training · Mittel bis schwer', 'Probetests · Schwer'].map((title, i) => <section key={title} className={styles.section}>
            {i === 1 && <><h2>Schreibwerkstatt</h2><p>Schreibe selbst und vergleiche mit einem Beispiel. Ohne automatische Note.</p>
              <div className={styles.referenceRow}>{WRITING.map(w => <button key={w.id} disabled={!ready} onClick={() => navigate(w.id)}>
                <span>SCHWER · FREIER TEXT</span><strong>{w.title}</strong><b>{history[w.id]?.run?.draft ? 'Weiterarbeiten' : 'Schreiben'} →</b>
              </button>)}</div></>}
            <h2>{title}</h2><p>{i ? 'Je zehn neue Aufgaben mit direkter Rückmeldung.' : 'Wähle mit 1–4 oder tippe direkt. Mit Enter prüfst du deine Eingabe und gehst weiter.'}</p>
            <div className={styles.testCards}>{modes.filter(m => (m.kind === 'test') === Boolean(i)).map(m => <ModeCard key={m.id} mode={m} entry={history[m.id]} ready={ready} showPercent onOpen={() => openMode(m)} />)}</div>
          </section>)}
        </> : <section className={styles.section} aria-labelledby="tests-title">
          <h2 id="tests-title">{station3 ? 'Übungen und Tests' : irregular ? 'Unregelmäßige Verben üben' : 'Bereit für einen Probetest?'}</h2>
          <p>{station3 ? 'Drei Übungen mit je 15 Fragen und zwei schwierige Tests mit je 7 Auswahlfragen. Die Lösung zu jeder Antwort erscheint sofort.'
            : irregular ? `Zehn Tests mit je zehn Auswahlfragen zu ${IRREGULAR_VERB_COUNT} Verben. Erkenne das Simple Past und nutze die Hinweise im Satz. Lösung und Trefferquote erscheinen nach jeder Antwort.`
            : 'Zwei gemischte Tests mit je 30 Fragen und ein mittelschwerer Rechtschreibtest mit 15 Fragen. Immer vier Antwortmöglichkeiten; die Auswertung erscheint am Ende.'}</p>
          <div className={styles.testCards}>{modes.map(m => <ModeCard key={m.id} mode={m} entry={history[m.id]} ready={ready} showPercent={irregular} onOpen={() => openMode(m)} />)}</div>
        </section>}
      </>}
      {writing && <Writing key={view} task={writing} draft={history[view]?.run?.draft || ''} save={draft => {
        const run = latest.current[view]?.run || newRun()
        persist(view, { run: { ...run, draft } })
      }} flush={() => queue.current?.flush()} />}
      {view === 'words' && <section className={styles.paper}>
        <span className={styles.eyebrow}>DEINE BEIDEN WORTSCHATZSEITEN</span><h1 ref={heading} tabIndex={-1}>Wörter zum Nachschlagen</h1><p>Britisches Englisch · Bedeutung und Schreibweise gehören zusammen. Die zusätzlichen Formen „fought“ und die Themenüberschriften werden mitgeübt.</p>
        {['London', 'Transport', 'Station 1'].map(group => <section key={group}><h2>{group}</h2><div className={styles.wordGrid}>{NOVEMBER_WORDS.filter(w => w.group === group).map(w => <div key={w.id}><strong>{w.en}{w.accept.some(a => !w.en.startsWith(`to ${a}`)) && <small>auch: {w.accept.filter(a => !w.en.startsWith(`to ${a}`)).join(' / ')}</small>}</strong><span>{w.de}</span></div>)}</div></section>)}
        <button className={styles.primary} disabled={!ready} onClick={() => openMode(NOVEMBER_MODES[1])}>Schreibweise üben →</button>
      </section>}
      {view === 'rules' && <section className={styles.paper}>
        <span className={styles.eyebrow}>BUCHSEITEN 41–43</span><h1 ref={heading} tabIndex={-1}>Grammatik auf einen Blick</h1>
        <div className={styles.ruleGrid}><article><h2>Going to: Pläne</h2><p><strong>am / is / are + going to + Grundform</strong></p><p>I am going to visit the market.<br />She is not going to take the bus.<br />They are going to travel by train.</p><h3>Fragen & Kurzantworten</h3><p>Are you going to come? → Yes, I am. / No, I’m not.<br />Is she going to come? → Yes, she is. / No, she isn’t.<br />Where are they going to stay?</p><p>Das Verb <strong>be</strong> steht vor dem Subjekt. Nach going to kommt kein -s und kein -ing.</p></article>
        <article><h2>Comparative & superlative</h2><p><strong>Vergleich + than</strong> · <strong>the + höchste Stufe</strong></p><p>high → higher → the highest<br />nice → nicer → the nicest<br />big → bigger → the biggest<br />easy → easier → the easiest<br />beautiful → more beautiful → the most beautiful<br />good → better → the best<br />bad → worse → the worst</p><p>Kurze Adjektive meist mit -er/-est, lange mit more/most. Bei <strong>as … as / not as … as</strong> bleibt die Grundform: not as expensive as.</p></article></div>
        <button className={styles.primary} disabled={!ready} onClick={() => openMode(NOVEMBER_MODES[2])}>Grammatik üben →</button>
      </section>}
      {mode && run && !finished && question && <section className={styles.workbench} aria-label={mode.title}>
        <div className={styles.sessionTop}><span className={styles.eyebrow}>{run.reviewOnly ? 'FEHLER WIEDERHOLEN' : mode.kind === 'test' ? 'PROBETEST' : 'TRAINING'}</span><span>Frage {index + 1} / {questions.length}</span></div>
        <progress className={styles.progress} max={questions.length} value={results.length} aria-label="Beantwortete Fragen" />
        {irregular && <div className={styles.liveScore} role="status">
          <strong>{results.length ? `${percentCorrect(correctCount, results.length)} %` : '–'}</strong>
          <span>{results.length ? `${correctCount} von ${results.length} bisherigen Antworten richtig` : 'Trefferquote nach der ersten Antwort'}</span>
        </div>}
        <div className={styles.questionBody}><span className={styles.tag}>{question.group}</span><QuestionContext question={question} /><h1 ref={heading} tabIndex={-1}>{question.prompt}</h1>
          <TaskInfo key={question.id} text={question.info} />
          {question.options ? <div className={styles.options}>{question.options.map((option, optionIndex) => {
            const verdict = (classwork || irregular) && feedback && (option === question.answer ? 'correct' : option === feedback.chosen ? 'incorrect' : undefined)
            return <button data-mobin-option={optionIndex + 1} data-verdict={verdict || undefined} aria-keyshortcuts={String(optionIndex + 1)} key={option} disabled={Boolean(feedback)} aria-pressed={feedback?.chosen === option} onClick={() => submit(option)}><b>{optionIndex + 1} · </b>{option}{verdict && <span>{verdict === 'correct' ? ' ✓' : ' ×'}</span>}</button>
          })}</div> : <form onSubmit={event => {event.preventDefault(); submit(run.draft || '')}}>
            <label htmlFor="november-answer">Deine Antwort</label>
            <input ref={input} id="november-answer" lang="en" type="text" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} maxLength={500} disabled={Boolean(feedback)} value={feedback?.chosen ?? run.draft ?? ''} onChange={event => persist(mode.id, { ...entry, run: { ...run, draft: event.target.value } })} />
            <p className={styles.hint}>{irregular ? 'Tippe die Vergangenheitsform ohne „to“. Bei be kannst du in der Formenrunde was oder were eingeben.' : 'Ohne Autokorrektur oder Rechtschreibhilfe. Satzzeichen am Satzende sind bei ganzen Sätzen optional.'}</p>
            {!feedback && <button data-mobin-enter aria-keyshortcuts="Enter" className={styles.primary} disabled={!run.draft?.trim()}>{mode.kind === 'test' && !run.reviewOnly && !classwork ? 'Antwort speichern →' : 'Antwort prüfen →'}</button>}
          </form>}
          {feedback && <div className={feedback.correct ? styles.correct : styles.incorrect} role="status"><strong>{feedback.correct ? 'Richtig!' : 'Noch nicht richtig.'}</strong>{classwork && <p><b>Lösung · </b>{question.answer}</p>}<p>{question.explain}</p><button data-mobin-enter aria-keyshortcuts="Enter" className={styles.primary} onClick={nextQuestion}>{index + 1 === questions.length ? 'Ergebnis ansehen →' : 'Nächste Frage →'}</button></div>}
        </div>
      </section>}
      {mode && finished && <section className={styles.paper}>
        <span className={styles.eyebrow}>{run.reviewOnly ? 'FEHLERRUNDE ABGESCHLOSSEN' : `${mode.title.toUpperCase()} · ABGESCHLOSSEN`}</span>
        <h1 ref={heading} tabIndex={-1}>Geschafft<span className={styles.accent}>.</span></h1><p className={styles.score}>{irregular ? `${percentCorrect(correctCount, questions.length)} %` : correctCount}<span>{irregular ? ` · ${correctCount} von ${questions.length} richtig` : ` / ${questions.length} richtig`}</span></p><p>{incorrect.length === 1 ? 'Eine Antwort kannst du gezielt wiederholen.' : incorrect.length ? `${incorrect.length} Antworten kannst du gezielt wiederholen.` : 'Alle Antworten richtig. Sehr gut!'}</p>
        <div className={styles.actions}>{incorrect.length > 0 && <button className={styles.primary} onClick={() => openMode(mode, true)}>Fehler wiederholen ({incorrect.length})</button>}<button className={styles.secondary} onClick={() => navigate('home')}>Zur Übersicht</button><button className={styles.secondary} onClick={() => openMode(mode, false, true)}>Neue Runde starten</button></div>
        <h2>Deine Antworten</h2><div className={styles.answerList}>{results.map((r, i) => <details key={r.id} open={!r.correct}><summary><span className={r.correct ? styles.ok : styles.bad}>{r.correct ? '✓' : '×'}</span><span>{i + 1}. {questions[i].prompt}</span></summary><div><QuestionContext question={questions[i]} /><TaskInfo text={questions[i].info} /><p><strong>Deine Antwort:</strong> {r.chosen}</p><p><strong>Lösung:</strong> {irregular ? [questions[i].answer, ...questions[i].accept].join(' / ') : questions[i].answer}</p><p>{questions[i].explain}</p></div></details>)}</div>
      </section>}
    </div>
  </main>
}

function ModeCard({ mode, entry, ready, showPercent, onOpen }) {
  const answered = entry?.run?.results?.length || 0
  const total = mode.roundSize ?? mode.questions.length
  const finished = entry?.run && answered === (entry.run.reviewOnly ? entry.run.questionIds.length : total) && entry.run.index >= answered
  return <article className={styles.card}><span className={styles.eyebrow}>{total} AUFGABEN</span><h3>{mode.title}</h3><p>{mode.description}</p>{showPercent && entry?.completed && <div className={styles.cardScore}>
    <strong>{percentCorrect(entry.last, total)} %</strong><span>Letztes Testergebnis</span>
  </div>}<div className={styles.cardBottom}><span>{finished ? `Letzte Runde: ${entry.run.results.filter(r => r.correct).length} / ${answered}` : answered ? `${answered} beantwortet · gespeichert` : 'Noch nicht begonnen'}</span><button disabled={!ready} onClick={onOpen}>{finished ? 'Ergebnis ansehen' : entry?.run ? 'Fortsetzen' : 'Starten'} <span aria-hidden="true">→</span></button></div></article>
}

function TaskInfo({ text }) {
  if (!text) return null
  return <details className={styles.taskInfo} lang="de">
    <summary>Info · Aufgabe auf Deutsch</summary>
    <p>{text}</p>
  </details>
}

function QuestionContext({ question }) {
  if (question.text) return <p className={styles.passage} lang="en">{question.text}</p>
  if (!question.map) return null
  return <figure className={styles.town} lang="en">
    <figcaption>↑ North · East → · One block between places</figcaption>
    <div>{['Hospital', 'Park', 'School', 'Bank', 'Mall', 'Bakery'].map(place => <span key={place}>{place}</span>)}</div>
  </figure>
}

function Writing({ task, draft, save, flush }) {
  const [show, setShow] = useState(false)
  const example = useRef(null)
  useEffect(() => { if (show) example.current?.focus() }, [show])
  return <section className={styles.paper}>
    <span className={styles.eyebrow}>SCHREIBWERKSTATT · SELBSTKONTROLLE</span>
    <h1>{task.title}</h1><p>{task.task}</p><TaskInfo text={task.info} />
    <QuestionContext question={task} />
    <p className={styles.passage} lang="en">{task.notes}</p>
    <textarea autoFocus aria-label="Dein englischer Text" className={styles.letter} lang="en" spellCheck={false} autoCorrect="off" maxLength={2000}
      value={draft} onChange={event => save(event.target.value)} onBlur={flush}
      onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && draft.trim()) { e.preventDefault(); setShow(true) } }} />
    <p>{draft.trim().split(/\s+/).filter(Boolean).length} Wörter · Enter für neue Zeilen · Strg/⌘ + Enter zum Vergleichen</p>
    <button className={styles.primary} aria-expanded={show} disabled={!draft.trim() && !show} onClick={() => setShow(!show)}>{show ? 'Beispiel ausblenden' : 'Mit Beispiel vergleichen'}</button>
    {show && <div className={styles.correct} ref={example} tabIndex={-1}><strong>Prüfe deinen Text</strong><p>{task.check}</p><p className={styles.model} lang="en">{task.model}</p></div>}
  </section>
}
