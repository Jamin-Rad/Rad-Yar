'use client'

import { assessmentReturnHref } from '@/lib/assessmentNavigation'
import { canonicalAssessmentId } from '@/lib/assessmentIdentity'
import { useState, useEffect, useMemo, useRef, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { useLanguage } from '@/providers/LanguageProvider'
import { hasFullAccess, FREE_ITEM_LIMIT } from '@/utils/subscription'
import { getCorrectAnswerExplanation, getWrongAnswerExplanation } from '@/utils/answerFeedback'
import { persistProgressWrite } from '@/utils/progressSync'
import { isUserCacheActive, ownsLegacyQuizDraft } from '@/utils/progressCache'
import { nativeScorePrefix } from '@/lib/studyProgressScores.mjs'
import styles from './page.module.css'

const localDateKey = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const FACH_NAMES = {
  de: { abdomen:'Abdomen', gehirn:'Kopf', msk:'Muskuloskelettales', thorax:'Thorax',
        wirbelsaeule:'Wirbelsäule', hals:'Hals', mamma:'Mamma',
        'becken-f':'Becken – Frau', 'becken-m':'Becken – Mann', technik:'Technik & Physik',
        'gefaesse-ir':'Gefäße' },
  en: { abdomen:'Abdomen', gehirn:'Head', msk:'Musculoskeletal', thorax:'Thorax',
        wirbelsaeule:'Spine', hals:'Neck', mamma:'Breast',
        'becken-f':'Pelvis – Female', 'becken-m':'Pelvis – Male', technik:'Physics & Tech',
        'gefaesse-ir':'Vascular' },
  fa: { abdomen:'شکم', gehirn:'سر', msk:'اسکلتی-عضلانی', thorax:'توراکس',
        wirbelsaeule:'ستون فقرات', hals:'گردن', mamma:'پستان',
        'becken-f':'لگن – زنان', 'becken-m':'لگن – مردان', technik:'تکنیک و فیزیک',
        'gefaesse-ir':'عروق' },
}

const UI = {
  de: {
    back: 'Zurück',
    noQ: 'Für die gewählten Themen sind noch keine Fragen verfügbar.',
    noQSub: 'Die Fragendatenbank wird laufend erweitert.',
    backSetup: '← Zur Auswahl',
    questionOf: (c, t) => `Frage ${c} von ${t}`,
    confirmQ: 'Bist du sicher?',
    confirmBtn: 'Bestätigen',
    checkBtn: 'Antwort prüfen',
    nextBtn: 'Nächste Frage',
    resultBtn: 'Ergebnis anzeigen',
    restartBtn: 'Nochmal starten',
    correct: 'Richtig!',
    incorrect: 'Leider falsch',
    correctAnswer: 'Richtige Antwort:',
    explanation: 'Erklärung',
    whyWrong: 'Einordnung der gewählten Antwort',
    result: 'Dein Ergebnis',
    scoreLabel: (s, t) => `${s} von ${t} richtig`,
    summary: 'Zusammenfassung',
    wrongOnly: 'Nur Fehler',
    allQ: 'Alle',
    yourAnswer: 'Deine Antwort:',
    rightAnswer: 'Richtig:',
    excellent: 'Ausgezeichnet!',
    veryGood: 'Sehr gut!',
    good: 'Gut gemacht',
    practice: 'Weiter üben',
    overview: 'Fragenübersicht',
    score: 'Score',
    correctShort: 'Richtig',
    wrongShort: 'Falsch',
    remaining: 'Offen',
    keyboardHint: 'Tastatur: 1–4 · Enter: bestätigen / weiter',
    answeredLabel: (c, t) => `${c}/${t} beantwortet`,
    noWrong: 'Stark – keine falschen Antworten in diesem Durchgang.',
    freeLimitNote: `Kostenlose Version: max. ${FREE_ITEM_LIMIT} Fragen pro Durchgang.`,
    upgradeLink: 'Mit Abo unbegrenzt →',
  },
  en: {
    back: 'Back',
    noQ: 'No questions available for the selected topics yet.',
    noQSub: 'The question database is continuously growing.',
    backSetup: '← Back to setup',
    questionOf: (c, t) => `Question ${c} of ${t}`,
    confirmQ: 'Are you sure?',
    confirmBtn: 'Confirm',
    checkBtn: 'Check answer',
    nextBtn: 'Next question',
    resultBtn: 'Show results',
    restartBtn: 'Restart',
    correct: 'Correct!',
    incorrect: 'Incorrect',
    correctAnswer: 'Correct answer:',
    explanation: 'Explanation',
    whyWrong: 'Selected option analysis',
    result: 'Your score',
    scoreLabel: (s, t) => `${s} of ${t} correct`,
    summary: 'Summary',
    wrongOnly: 'Wrong only',
    allQ: 'All',
    yourAnswer: 'Your answer:',
    rightAnswer: 'Correct:',
    excellent: 'Excellent!',
    veryGood: 'Very good!',
    good: 'Well done',
    practice: 'Keep practicing',
    overview: 'Question overview',
    score: 'Score',
    correctShort: 'Correct',
    wrongShort: 'Incorrect',
    remaining: 'Open',
    keyboardHint: 'Keyboard: 1–4 · Enter: confirm / continue',
    answeredLabel: (c, t) => `${c}/${t} answered`,
    noWrong: 'Great work – no incorrect answers in this session.',
    freeLimitNote: `Free version: max. ${FREE_ITEM_LIMIT} questions per session.`,
    upgradeLink: 'Unlimited with a subscription →',
  },
  fa: {
    back: 'بازگشت',
    noQ: 'برای موضوعات انتخاب شده هنوز سوالی موجود نیست.',
    noQSub: 'بانک سوالات در حال توسعه است.',
    backSetup: '← بازگشت به انتخاب',
    questionOf: (c, t) => `سوال ${c} از ${t}`,
    confirmQ: 'مطمئنی؟',
    confirmBtn: 'تأیید',
    checkBtn: 'بررسی پاسخ',
    nextBtn: 'سوال بعدی',
    resultBtn: 'نمایش نتیجه',
    restartBtn: 'شروع مجدد',
    correct: 'درست!',
    incorrect: 'متأسفانه اشتباه',
    correctAnswer: 'پاسخ صحیح:',
    explanation: 'توضیح',
    whyWrong: 'بررسی گزینهٔ انتخاب‌شده',
    result: 'نتیجه شما',
    scoreLabel: (s, t) => `${s} از ${t} درست`,
    summary: 'خلاصه',
    wrongOnly: 'فقط اشتباه‌ها',
    allQ: 'همه',
    yourAnswer: 'پاسخ شما:',
    rightAnswer: 'درست:',
    excellent: 'عالی!',
    veryGood: 'خیلی خوب!',
    good: 'خوب بود',
    practice: 'ادامه تمرین',
    overview: 'مرور سؤال‌ها',
    score: 'امتیاز',
    correctShort: 'درست',
    wrongShort: 'نادرست',
    remaining: 'باقی‌مانده',
    keyboardHint: 'صفحه‌کلید: 1–4 · Enter: تأیید / ادامه',
    answeredLabel: (c, t) => `${c}/${t} پاسخ‌داده‌شده`,
    noWrong: 'عالی است — در این دور پاسخ نادرستی نداشتید.',
    freeLimitNote: `نسخه رایگان: حداکثر ${FREE_ITEM_LIMIT} سؤال در هر دور.`,
    upgradeLink: 'با اشتراک نامحدود ←',
  },
}

function gradeLabel(score, total, ui) {
  const pct = score / total
  if (pct === 1)    return ui.excellent
  if (pct >= 0.75)  return ui.veryGood
  if (pct >= 0.5)   return ui.good
  return ui.practice
}

function gradeColor(score, total) {
  const pct = score / total
  if (pct === 1)   return '#059669'
  if (pct >= 0.75) return '#0ea5e9'
  if (pct >= 0.5)  return '#f97316'
  return '#ef4444'
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function readStoredSession(key) {
  if (typeof window === 'undefined') return null
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || 'null')
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

function hashString(value) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function canonicalQuestionId(questionId) {
  return canonicalAssessmentId(questionId)
}

function seededShuffle(items, seedInput) {
  const result = [...items]
  let seed = hashString(seedInput) || 1
  for (let index = result.length - 1; index > 0; index -= 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const swapIndex = seed % (index + 1)
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

function shuffleOptionsForSession(question, sessionKey) {
  const originalOptions = question.options || []
  const orderedOriginalIds = seededShuffle(
    originalOptions.map(option => option.id),
    `${sessionKey}:${question.sessionId || question.id}:options`
  )
  const originalById = new Map(originalOptions.map(option => [option.id, option]))
  const idMap = new Map()
  const options = orderedOriginalIds.map((oldId, index) => {
    const nextId = String.fromCharCode(65 + index)
    idMap.set(oldId, nextId)
    const option = originalById.get(oldId)
    return { ...option, id: nextId, originalId: oldId }
  })
  const wrongExplanations = question.wrongExplanations
    ? Object.fromEntries(
        Object.entries(question.wrongExplanations).map(([oldId, explanation]) => [idMap.get(oldId) || oldId, explanation])
      )
    : question.wrongExplanations
  return {
    ...question,
    options,
    correct: idMap.get(question.correct) || question.correct,
    originalCorrect: question.correct,
    wrongExplanations,
  }
}

function QuizContent({ bank }) {
  const { lang } = useLanguage()
  const searchParams = useSearchParams()
  const { user } = useUser()
  const subscriptionActive = hasFullAccess(user)
  const ui = UI[lang] || UI.de
  const names = FACH_NAMES[lang] || FACH_NAMES.de

  // Parse params
  const fachParam   = searchParams.get('fach') || ''
  const themenParam = searchParams.get('themen') || ''
  const nParam      = parseInt(searchParams.get('n') || '10', 10)
  const fromParam   = searchParams.get('from') || ''
  const fragenParam = searchParams.get('fragen') || ''
  const backHref    = assessmentReturnHref(fromParam, lang, '/ueben')

  const fachIds   = fachParam.split(',').filter(Boolean)
  const themenIds = themenParam.split(',').filter(Boolean)
  const questionIds = fragenParam.split(',').filter(Boolean)

  // Kostenlose Konten: max. FREE_ITEM_LIMIT Fragen pro Durchgang
  const effectiveN = subscriptionActive ? nParam : Math.min(nParam, FREE_ITEM_LIMIT)
  const timed = searchParams.get('timed') === '1'
  const sessionKey = useMemo(() => {
    const parts = [
      fachIds.join(','),
      themenIds.join(','),
      questionIds.join(','),
      effectiveN,
      timed ? 'timed' : 'untimed',
    ]
    const revision = bank.revision
    if (revision) parts.push(revision)
    return `radyar_mcq_session_v2:${parts.join('|')}`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fachParam, themenParam, fragenParam, effectiveN, timed, bank.revision])
  const draftKey = sessionKey + ':' + (user?.id || 'guest')
  const storedSession = useMemo(() => {
    const draft = readStoredSession(draftKey) || (ownsLegacyQuizDraft(user?.id) ? readStoredSession(sessionKey) : null)
    const allowed = new Set(bank.ids)
    // A saved session may predate a revoked lesson grant.
    if (!Array.isArray(draft?.orderedIds) || !draft.orderedIds.length ||
        !draft.orderedIds.every(id => allowed.has(canonicalQuestionId(id)))) return null
    if (draft.answers && (!Array.isArray(draft.answers) ||
        !draft.answers.every(answer => allowed.has(canonicalQuestionId(answer?.qId))))) return null
    return draft
  }, [draftKey, sessionKey, user?.id, bank.ids])
  const recorded = useRef(new Map((storedSession?.answers || [])
    .filter(answer => answer.progressId).map(answer => [canonicalQuestionId(answer.qId), answer.progressId])))
  const answerIds = useRef({ ...storedSession?.answerIds })

  // Stable question order — fixed on mount, does NOT change when lang changes
  const orderedIds = useMemo(() => {
    if (storedSession) return storedSession.orderedIds.slice(0, effectiveN).map(canonicalQuestionId)
    const ids = [...bank.selectedIds]
    if (!questionIds.length) {
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[ids[i], ids[j]] = [ids[j], ids[i]]
      }
    }
    return ids.slice(0, effectiveN)
  }, [bank.selectedIds, questionIds.length, effectiveN, storedSession])

  const rawQuestions = useMemo(() => {
    const localized = bank.localized[lang] || bank.localized.de
    const byId = new Map(bank.ids.map((id, i) => [id, localized[i]]))
    return orderedIds.map(id => ({ ...byId.get(id), sessionId: id }))
  }, [orderedIds, lang, bank])
  const questions = useMemo(
    () => rawQuestions.map(question => shuffleOptionsForSession(question, sessionKey)),
    [rawQuestions, sessionKey]
  )
  const total = questions.length

  // Quiz state
  const [current, setCurrent] = useState(() => Math.max(0, Number(storedSession?.current) || 0))
  const [selected, setSelected] = useState(() => storedSession?.selected || null)
  const [checked,  setChecked]  = useState(() => Boolean(storedSession?.checked))
  const [answers,  setAnswers]  = useState(() => Array.isArray(storedSession?.answers)
    ? storedSession.answers.map(answer => ({ ...answer, qId: canonicalQuestionId(answer.qId) }))
    : [])
  const [phase,    setPhase]    = useState(() => storedSession?.phase === 'result' ? 'result' : 'quiz') // 'quiz' | 'result'
  const [filter,   setFilter]   = useState('all')

  // Zeitlimit (optional): 60 Sekunden pro Frage für den ganzen Durchgang
  const totalSeconds = total * 60
  const [timeLeft, setTimeLeft] = useState(() => Number(storedSession?.timeLeft) || totalSeconds)
  const timeUpRef = useRef(false)

  useEffect(() => {
    if (!storedSession?.timeLeft) setTimeLeft(totalSeconds)
    timeUpRef.current = false
  }, [totalSeconds, storedSession])

  useEffect(() => {
    if (current < total) return
    setCurrent(Math.max(0, total - 1))
  }, [current, total])

  useEffect(() => {
    if (typeof window === 'undefined' || total === 0) return
    localStorage.setItem(draftKey, JSON.stringify({
      orderedIds,
      answerIds: answerIds.current,
      current,
      selected,
      checked,
      answers,
      phase,
      timeLeft,
      updatedAt: new Date().toISOString(),
    }))
  }, [answers, checked, current, orderedIds, phase, selected, draftKey, timeLeft, total])

  useEffect(() => {
    if (!timed || phase !== 'quiz' || total === 0) return
    const interval = setInterval(() => setTimeLeft(t => Math.max(0, t - 1)), 1000)
    return () => clearInterval(interval)
  }, [timed, phase, total])

  const q = questions[current]
  const score = answers.filter(a => a.correct).length
  const answerMap = useMemo(() => new Map(answers.map(answer => [answer.qId, answer])), [answers])
  const answeredCount = answerMap.size
  const progressPct = total > 0 ? (answeredCount / total) * 100 : 0

  const fachLabel = fachIds.map(id => names[id] || id).join(', ')

  function recordAnswer(answer) {
    if (recorded.current.has(answer.qId)) return recorded.current.get(answer.qId)
    const id = answerIds.current[answer.qId] || crypto.randomUUID()
    answerIds.current[answer.qId] = id
    // Persist the id before starting the upload, including a reload between POST and render.
    const draft = readStoredSession(draftKey) || {}
    localStorage.setItem(draftKey, JSON.stringify({ ...draft, answerIds: answerIds.current, orderedIds }))
    const topicId = themenIds.length === 1 ? themenIds[0] : (fachIds[0] || 'mixed')
    const at = new Date().toISOString(), day = localDateKey()
    const event = { id, topicId, questionId: answer.qId, day, at, fach: fachIds[0] || '', correct: answer.correct }
    if (user?.id) void persistProgressWrite('mcq:' + id, '/api/progress/mcq-results', { answer: event }, user.id)
    recorded.current.set(answer.qId, id)
    if (isUserCacheActive(user?.id)) {
      const scores = JSON.parse(localStorage.getItem('radyar_mcq_scores') || '{}')
      const key = nativeScorePrefix + topicId
      const score = scores[key] || { studyTopicId: topicId, attempted: 0, correct: 0, daily: {}, wrongQuestionIds: [] }
      const counts = score.daily?.[day] || { attempted: 0, correct: 0 }
      if (answer.correct) {
        for (const prior of Object.values(scores)) prior.wrongQuestionIds = (prior.wrongQuestionIds || []).filter(q => q !== answer.qId)
      }
      const wrong = new Set(score.wrongQuestionIds)
      if (!answer.correct) wrong.add(answer.qId)
      scores[key] = { ...score, attempted: score.attempted + 1, correct: score.correct + Number(answer.correct),
        lastDate: at, fach: event.fach, wrongQuestionIds: [...wrong],
        daily: { ...score.daily, [day]: { attempted: counts.attempted + 1, correct: counts.correct + Number(answer.correct) } } }
      localStorage.setItem('radyar_mcq_scores', JSON.stringify(scores))
    }
    return id
  }

  const handleCheck = () => {
    if (!selected || !q || checked || answerMap.has(q.sessionId)) return
    const answer = { qId: q.sessionId, selected, correct: selected === q.correct }
    answer.progressId = recordAnswer(answer)
    setChecked(true)
    setAnswers(prev => [...prev.filter(a => a.qId !== q.sessionId), answer])
  }

  const goToQuestion = (index) => {
    const nextQuestion = questions[index]
    if (!nextQuestion) return
    const existingAnswer = answerMap.get(nextQuestion.sessionId)
    setCurrent(index)
    setSelected(existingAnswer?.selected || null)
    setChecked(Boolean(existingAnswer))
  }

  const finishQuiz = () => {
    // Credit answers from unfinished pre-upgrade drafts on explicit completion.
    setAnswers(answers.map(answer => ({ ...answer, progressId: answer.progressId || recordAnswer(answer) })))
    setPhase('result')
  }

  const handleNext = () => {
    if (answeredCount >= total) {
      finishQuiz()
      return
    }

    for (let offset = 1; offset <= total; offset += 1) {
      const nextIndex = (current + offset) % total
      if (!answerMap.has(questions[nextIndex].sessionId)) {
        goToQuestion(nextIndex)
        return
      }
    }
  }

  // Zeit abgelaufen → Durchgang sofort beenden
  useEffect(() => {
    if (!timed || phase !== 'quiz' || timeUpRef.current || timeLeft > 0 || total === 0) return
    timeUpRef.current = true
    finishQuiz()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, timed, phase])

  const handleRestart = () => {
    setCurrent(0); setSelected(null); setChecked(false)
    setAnswers([]); setPhase('quiz'); setFilter('all')
    setTimeLeft(totalSeconds); timeUpRef.current = false
    recorded.current.clear()
    answerIds.current = {}
    if (typeof window !== 'undefined') localStorage.removeItem(draftKey)
  }

  useEffect(() => {
    if (phase !== 'quiz' || !q) return undefined
    const handleKeyDown = event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const target = event.target
      if (target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return

      const optionIndex = /^[1-4]$/.test(event.key) ? Number(event.key) - 1 : -1
      const option = optionIndex >= 0 ? q.options[optionIndex] : null
      if (option && !checked) {
        event.preventDefault()
        setSelected(option.id)
        return
      }

      if (event.key === 'Enter') {
        if (!checked && selected) {
          event.preventDefault()
          handleCheck()
        } else if (checked) {
          event.preventDefault()
          handleNext()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [answerMap, answeredCount, checked, current, phase, q, selected, total])

  // ── NO QUESTIONS ──────────────────────────────
  if (total === 0) return (
    <div className={styles.page}>
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>🔍</div>
        <h2 className={styles.emptyTitle}>{ui.noQ}</h2>
        <p className={styles.emptySub}>{ui.noQSub}</p>
        <Link href={backHref} className={styles.emptyBtn}>{ui.backSetup}</Link>
      </div>
    </div>
  )

  // ── RESULT PHASE ──────────────────────────────
  if (phase === 'result') {
    const color = gradeColor(score, total)
    const filtered = filter === 'wrong'
      ? questions.filter(question => answers.find(answer => answer.qId === question.sessionId && !answer.correct))
      : questions

    return (
      <div className={styles.page}>
        <div className={styles.topBar}>
          <div className={styles.topBarInner}>
            <Link href={backHref} className={styles.back}><ArrowIcon direction="back" />{ui.back}</Link>
            <span className={styles.topFach}>{fachLabel}</span>
          </div>
        </div>
        {!subscriptionActive && (
          <div className={styles.freeLimitBanner}>
            <span>{ui.freeLimitNote}</span>
            <Link href="/profil">{ui.upgradeLink}</Link>
          </div>
        )}
        <div className={styles.resultWrap}>
          <div className={styles.scoreCard}>
            <div className={styles.scoreRing} style={{ '--score-color': color, '--score-angle': `${(score / total) * 360}deg` }}>
              <div className={styles.scoreRingInner}>
                <div className={styles.scoreNum} style={{ color }}>{score}<span className={styles.scoreTotal}>/{total}</span></div>
              </div>
            </div>
            <div className={styles.scoreCopy}>
              <div className={styles.gradeLabel} style={{ color }}>{gradeLabel(score, total, ui)}</div>
              <div className={styles.scoreDesc}>{ui.scoreLabel(score, total)}</div>
              <div className={styles.resultStats}>
                <span><i className={styles.statCorrect} />{score} {ui.correctShort}</span>
                <span><i className={styles.statWrong} />{total - score} {ui.wrongShort}</span>
              </div>
            </div>
          </div>

          {/* Summary filter */}
          <div className={styles.summaryHeader}>
            <span className={styles.summaryTitle}>{ui.summary}</span>
            <div className={styles.filterRow}>
              <button className={`${styles.filterBtn} ${filter==='all' ? styles.filterActive : ''}`} onClick={() => setFilter('all')}>{ui.allQ}</button>
              <button className={`${styles.filterBtn} ${filter==='wrong' ? styles.filterWrong : ''}`} onClick={() => setFilter('wrong')}>{ui.wrongOnly}</button>
            </div>
          </div>

          <div className={styles.summaryList}>
            {filtered.length === 0 && <div className={styles.noWrong}>{ui.noWrong}</div>}
            {filtered.map(sq => {
              const ans = answers.find(a => a.qId === sq.sessionId)
              const ok = ans?.correct
              const selectedOption = sq.options.find(option => option.id === ans?.selected)
              const questionNumber = questions.findIndex(item => item.sessionId === sq.sessionId) + 1
              return (
                <div key={sq.sessionId} className={`${styles.summaryItem} ${ok ? styles.sumOk : styles.sumWrong}`}>
                  <div className={styles.sumHead}>
                    <span className={`${styles.sumTag} ${ok ? styles.tagOk : styles.tagErr}`}><StatusIcon correct={ok} /></span>
                    <span className={styles.sumQ}>{questionNumber}. {sq.question}</span>
                  </div>
                  {!ok && (
                    <div className={styles.sumAnswers}>
                      <span>{ui.yourAnswer} <strong>{selectedOption ? `${ans.selected}) ${selectedOption.text}` : '—'}</strong></span>
                      <span>{ui.rightAnswer} <strong style={{color:'#059669'}}>{sq.correct}) {sq.options.find(o=>o.id===sq.correct)?.text}</strong></span>
                    </div>
                  )}
                  <div className={styles.sumExp}>
                    {ok ? getCorrectAnswerExplanation(sq, lang) : getWrongAnswerExplanation(sq, ans?.selected, lang) || sq.explanation}
                  </div>
                </div>
              )
            })}
          </div>

          <div className={styles.resultActions}>
            <button className={styles.restartBtn} onClick={handleRestart}>{ui.restartBtn}<ArrowIcon /></button>
            <Link href={backHref} className={styles.backBtn}>{ui.backSetup}</Link>
          </div>
        </div>
      </div>
    )
  }

  // ── QUIZ PHASE ────────────────────────────────
  if (!q) return null
  const isCorrect = checked && selected === q.correct
  const correctOpt = q.options.find(o => o.id === q.correct)
  const wrongExplanation = getWrongAnswerExplanation(q, selected, lang)
  const isRtl = lang === 'fa'

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div className={styles.topBarInner}>
          <Link href={backHref} className={styles.back}><ArrowIcon direction="back" />{ui.back}</Link>
          <span className={styles.topFach}>{fachLabel}</span>
          {timed && (
            <span className={`${styles.timerPill} ${timeLeft <= 30 ? styles.timerPillLow : ''}`}>
              <ClockIcon />{formatTime(timeLeft)}
            </span>
          )}
          <div className={styles.progressWrap}>
            <div className={styles.progressTrack} role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(progressPct)}>
              <div className={styles.progressFill} style={{ width: `${progressPct}%` }}/>
            </div>
            <span className={styles.progressLabel} aria-label={ui.answeredLabel(answeredCount, total)}>
              {Math.round(progressPct)}% · {answeredCount}/{total}
            </span>
          </div>
        </div>
      </div>
      {!subscriptionActive && (
        <div className={styles.freeLimitBanner}>
          <span>{ui.freeLimitNote}</span>
          <Link href="/profil">{ui.upgradeLink}</Link>
        </div>
      )}

      <div className={styles.quizLayout}>
        <div className={styles.quizCard}>
          <div className={styles.questionHead}>
            <div className={styles.qNum}>{ui.questionOf(current+1, total)}</div>
            <div className={styles.qText}>{q.question}</div>
          </div>

          <div className={`${styles.questionBody} ${q.image ? styles.questionBodyWithImage : ''}`}>
            {q.image && (
              <figure className={styles.questionFigure}>
                {q.image.panel ? (
                  <svg viewBox={q.image.panel.viewBox} role="img" aria-label={q.image.alt}
                    style={{ display: 'block', width: '100%', height: 'auto', overflow: 'hidden' }}>
                    <image href={q.image.src} width={q.image.panel.width} height={q.image.panel.height} />
                  </svg>
                ) : (
                  <img src={q.image.src} alt={q.image.alt || ''} className={styles.questionImage} />
                )}
                {(q.image.caption || q.image.credit) && (
                  <figcaption className={styles.questionCaption}>
                    {q.image.caption && <span>{q.image.caption}</span>}
                    {q.image.credit && (
                      q.image.sourceUrl
                        ? <a href={q.image.sourceUrl} target="_blank" rel="noopener noreferrer">{q.image.credit}</a>
                        : <small>{q.image.credit}</small>
                    )}
                  </figcaption>
                )}
              </figure>
            )}

            <div className={styles.answerColumn}>
              <div className={styles.options} role="radiogroup" aria-label={q.question}>
                {q.options.map(opt => {
                  let cls = styles.option
                  if (selected && selected !== opt.id && !checked) cls = `${styles.option} ${styles.optUnsel}`
                  if (selected === opt.id && !checked) cls = `${styles.option} ${isRtl ? styles.optSelRtl : styles.optSel}`
                  if (checked && opt.id === q.correct) cls = `${styles.option} ${styles.optOk}`
                  if (checked && selected === opt.id && opt.id !== q.correct) cls = `${styles.option} ${styles.optErr}`
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={selected === opt.id}
                      className={cls}
                      disabled={checked}
                      onClick={() => setSelected(opt.id)}
                    >
                      <span className={styles.optLetter}>{opt.id}</span>
                      <span className={styles.optText}>{opt.text}</span>
                      {checked && opt.id === q.correct && <span className={`${styles.optMark} ${styles.markOk}`}><StatusIcon correct /></span>}
                      {checked && selected === opt.id && opt.id !== q.correct && <span className={`${styles.optMark} ${styles.markErr}`}><StatusIcon correct={false} /></span>}
                    </button>
                  )
                })}
              </div>

              {!checked && (
                <div className={styles.checkRow}>
                  <button className={`${styles.checkBtn} ${!selected ? styles.checkDisabled : ''}`} disabled={!selected} onClick={handleCheck}>
                    {ui.checkBtn}
                  </button>
                  <span className={styles.keyboardHint}>{ui.keyboardHint}</span>
                </div>
              )}
            </div>
          </div>

          {checked && (
            <div className={styles.nextAction}>
              <button className={styles.nextBtnFull} onClick={handleNext}>
                {answeredCount >= total ? ui.resultBtn : ui.nextBtn}<ArrowIcon />
              </button>
            </div>
          )}

          {checked && (
            <div className={`${styles.feedback} ${isCorrect ? styles.fbOk : styles.fbErr}`} aria-live="polite">
              <div className={styles.fbHead}>
                <span className={isCorrect ? styles.feedbackOkIcon : styles.feedbackErrIcon}><StatusIcon correct={isCorrect} /></span>
                <strong>{isCorrect ? ui.correct : ui.incorrect}</strong>
              </div>
              {!isCorrect && (
                <div className={styles.correctAnswerRow}>
                  <span>{ui.correctAnswer}</span>
                  <strong>{q.correct}) {correctOpt?.text}</strong>
                </div>
              )}
              <div className={styles.fbLabel}>{ui.explanation}</div>
              <div className={styles.fbText}>
                {isCorrect ? getCorrectAnswerExplanation(q, lang) : q.explanation}
              </div>
              {!isCorrect && wrongExplanation && (
                <div className={styles.wrongExplanation}>
                  <div className={styles.fbLabel}>{ui.whyWrong}</div>
                  <div className={styles.fbText}>{wrongExplanation}</div>
                </div>
              )}
            </div>
          )}

        </div>

        <div className={styles.tracker}>
          <div className={styles.trackerHead}>
            <div className={styles.trackerTitle}>{ui.overview}</div>
            <span className={styles.trackerCount}>{current + 1} / {total}</span>
          </div>
          <div className={styles.trackerDots}>
            {questions.map((_, i) => {
              const ans = answerMap.get(questions[i].sessionId)
              const cls = i === current ? styles.dotCur : ans?.correct ? styles.dotOk : ans ? styles.dotErr : styles.dot
              return (
                <button
                  key={questions[i].sessionId}
                  type="button"
                  className={`${styles.dot} ${cls}`}
                  onClick={() => goToQuestion(i)}
                  aria-label={ui.questionOf(i + 1, total)}
                >
                  {i+1}
                </button>
              )
            })}
          </div>
          <div className={styles.trackerDivider} />
          <div className={styles.trackerScoreLabel}>{ui.score}</div>
          <div className={styles.trackerScore}>
            <span title={ui.correctShort}><i className={styles.statCorrect} />{answers.filter(a=>a.correct).length}</span>
            <span title={ui.wrongShort}><i className={styles.statWrong} />{answers.filter(a=>!a.correct).length}</span>
            <span title={ui.remaining}><i className={styles.statOpen} />{Math.max(0, total - answers.length)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}



const QUIZ_LOADING = <div style={{display:'flex',alignItems:'center',justifyContent:'center',minHeight:'100vh',color:'#94a3b8',fontFamily:'system-ui'}}>Loading…</div>

function ClientQuiz({ bank }) {
  const [mounted, setMounted] = useState(false)
  const { user, isLoaded } = useUser()
  const params = useSearchParams()

  useEffect(() => setMounted(true), [])

  return mounted && isLoaded ? <QuizContent bank={bank} key={(user?.id || 'guest') + ':' + params.toString()} /> : QUIZ_LOADING
}

function ArrowIcon({ direction = 'forward' }) {
  return (
    <svg className={direction === 'back' ? styles.backIcon : styles.arrowIcon} width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M3.75 9h10.5M9.75 4.5 14.25 9l-4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.6"/>
      <path d="M9 5.2v4l2.6 1.55" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function StatusIcon({ correct }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="8" fill="currentColor"/>
      {correct
        ? <path d="m5.2 9.1 2.35 2.35 5.15-5.2" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        : <path d="m6.2 6.2 5.6 5.6m0-5.6-5.6 5.6" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>}
    </svg>
  )
}

export default function QuizPage({ bank }) {
  return (
    <Suspense fallback={QUIZ_LOADING}>
      <ClientQuiz bank={bank} />
    </Suspense>
  )
}
