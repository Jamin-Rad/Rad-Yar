import { KA2_MODES, WRITING } from './mobinEnglishKA2'
import { MOCK_TESTS, WORD_CHALLENGE, isTypedAnswerCorrect } from './mobinEnglish'
import { NOVEMBER_MODES } from './mobinEnglishNovember'
import { IRREGULAR_MIXED, IRREGULAR_MODES, IRREGULAR_QUIZZES, irregularMixedQuestions } from './mobinEnglishIrregular'
import { LEGACY_STATION3_MODES, STATION3_MODES } from './mobinEnglishStation3'

const banks = Object.fromEntries([['word-challenge', WORD_CHALLENGE], ...[...MOCK_TESTS, ...NOVEMBER_MODES, ...IRREGULAR_MODES, IRREGULAR_MIXED, ...IRREGULAR_QUIZZES, ...LEGACY_STATION3_MODES, ...STATION3_MODES, ...KA2_MODES, ...WRITING.map(({ id }) => ({ id, questions: [] }))].map(t => [t.id, t.questions])])
const time = value => Number.isFinite(Date.parse(value)) ? new Date(value).toISOString() : null
export function isVerbQuiz(mode) {
  return /^irregular-quiz-\d+$/.test(mode)
}

function normalizeRun(mode, questions, run) {
  if (!Array.isArray(run?.results)) return
  const mixed = mode === IRREGULAR_MIXED.id
  const reviewOnly = Boolean(run.reviewOnly)
  const list = mixed ? irregularMixedQuestions(run.questionIds, reviewOnly) :
    reviewOnly ? questions.filter(q => Array.isArray(run.questionIds) && run.questionIds.includes(q.id)) : questions
  if (mixed && !list.length) return
  const results = []
  for (let i = 0; i < Math.min(run.results.length, list.length); i++) {
    const r = run.results[i], q = list[i]
    if (!r || r.id !== q.id || (mode === 'word-challenge' ? !Number.isInteger(r.chosen) || r.chosen < 0 || r.chosen > 3 : typeof r.chosen !== 'string' || r.chosen.length > 500)) break
    results.push({ id: q.id, chosen: r.chosen, correct: mode === 'word-challenge' ? r.chosen === q.correct : isTypedAnswerCorrect(q, r.chosen) })
  }
  const keepDraft = /^(nov18|irregular|dec09|ka2)-/.test(mode)
  return { id: typeof run.id === 'string' ? run.id.slice(0, 100) : `legacy-${mode}`, startedAt: time(run.startedAt), results, index: Number.isInteger(run.index) ? Math.max(0, Math.min(run.index, results.length)) : results.length, reviewOnly, questionIds: mixed || reviewOnly ? list.map(q => q.id) : [], ...(keepDraft ? { draft: typeof run.draft === 'string' ? run.draft.slice(0, WRITING.some(w => w.id === mode) ? 2000 : 500) : '' } : {}), ...(isVerbQuiz(mode) && time(run.finishedAt) ? {finishedAt: time(run.finishedAt)} : {}) }
}

export function verbRunComplete(run) {
  return Boolean(run?.results.length && run.results.length === (run.reviewOnly ? run.questionIds.length : 10))
}

export function englishHistoryForUpload(input) {
  const history = normalizeEnglishHistory(input)
  for (const [mode, entry] of Object.entries(history)) {
    if (!isVerbQuiz(mode)) continue
    const run = verbRunComplete(entry.run) ? entry.run : entry.finishedRun
    if (!run) delete history[mode]
    else {
      delete entry.finishedRun
      entry.run = {...run, index: run.results.length}
      entry.updatedAt = run.finishedAt ?? (run.reviewOnly ? run.startedAt : entry.date) ?? run.startedAt
    }
  }
  return history
}

export function normalizeEnglishHistory(input) {
  const out = {}
  for (const [mode, questions] of Object.entries(banks)) {
    const value = input?.[mode]
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue
    const mixed = mode === IRREGULAR_MIXED.id
    const maximum = mixed ? IRREGULAR_MIXED.roundSize : questions.length
    const entry = { completed: Boolean(value.completed || value.date), best: Math.min(maximum, Math.max(0, Number(value.best) || 0)), last: Math.min(maximum, Math.max(0, Number(value.last) || 0)), date: time(value.date), updatedAt: time(value.updatedAt), missedIds: questions.filter(q => Array.isArray(value.missedIds) && value.missedIds.includes(q.id)).map(q => q.id).slice(0, maximum) }
    const run = normalizeRun(mode, questions, value.run)
    if (run) entry.run = run
    if (isVerbQuiz(mode) && !verbRunComplete(run)) {
      const finishedRun = normalizeRun(mode, questions, value.finishedRun)
      if (verbRunComplete(finishedRun)) entry.finishedRun = finishedRun
    }
    out[mode] = entry
  }
  return out
}

// A delayed response or stale device cannot rewind the same run. An explicitly
// started newer run can replace it; progress in other test modes is retained.
export function mergeEnglishHistory(left, right) {
  const a = normalizeEnglishHistory(left), b = normalizeEnglishHistory(right), out = {}
  for (const mode of Object.keys(banks)) {
    const x = a[mode], y = b[mode]
    if (!x || !y) { if (x || y) out[mode] = x || y; continue }
    const newer = (y.updatedAt || y.date || '') > (x.updatedAt || x.date || '') ? y : x
    let run = x.run || y.run
    if (x.run && y.run) {
      if (x.run.id === y.run.id) {
        const delta = y.run.results.length - x.run.results.length || y.run.index - x.run.index
        run = delta > 0 ? y.run : delta < 0 ? x.run : newer.run
      } else run = (y.run.startedAt || '') > (x.run.startedAt || '') ? y.run : x.run
    }
    const summary = (y.date || '') === (x.date || '') ? newer : (y.date || '') > (x.date || '') ? y : x
    const merged = { ...summary, updatedAt: newer.updatedAt, completed: x.completed || y.completed, best: Math.max(x.best, y.best), ...(run ? { run } : {}) }
    if (isVerbQuiz(mode)) {
      delete merged.finishedRun
      if (!verbRunComplete(run)) {
        const completed = [x.run, x.finishedRun, y.run, y.finishedRun].filter(verbRunComplete)
        const latestFinished = completed.sort((a, b) => (b.startedAt || '').localeCompare(a.startedAt || ''))[0]
        if (latestFinished) merged.finishedRun = latestFinished
      }
    }
    out[mode] = merged
  }
  return out
}

export function stampEnglishHistory(previous, updated, now = new Date().toISOString()) {
  const next = normalizeEnglishHistory(updated)
  for (const mode of Object.keys(next)) {
    if (JSON.stringify(previous[mode]) === JSON.stringify(updated[mode])) continue
    next[mode].updatedAt = now
    if (next[mode].run && !updated[mode].run.id) {
      // Keep legacy partial runs compatible across devices during migration.
      next[mode].run.id = previous[mode]?.run?.id || `legacy-${mode}`
    }
  }
  return next
}
