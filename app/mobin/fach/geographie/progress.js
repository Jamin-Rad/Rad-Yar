import {geographyRoundById} from './questions'

const attemptId = /^(?:initial|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/

function normalizeAttempt(round, raw) {
  if (!raw || !Array.isArray(raw.answers)) return null
  const size = round.items.length
  const answers = raw.answers.slice(0, size)
  if (answers.some((value, i) => !Number.isInteger(value) || !round.items[i].options[value])) return null
  const index = raw.index
  const checked = index === answers.length - 1 && round.type !== 'exam'
  if (index < 0 || !Number.isInteger(index) || (index !== answers.length && !checked)) return null
  const validSelection = Number.isInteger(raw.selection) && Boolean(round.items[index]?.options[raw.selection])
  const selection = checked ? answers[index] : validSelection ? raw.selection : null
  const updatedAt = Number.isSafeInteger(raw.updatedAt) && raw.updatedAt >= 0 && raw.updatedAt <= 8.64e15 ? raw.updatedAt : 0
  return {index, answers, selection, updatedAt}
}

export function normalizeGeographyProgress(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.fromEntries(Object.entries(value).flatMap(([key, raw]) => {
    const [roundId, id, extra] = key.split('/')
    const round = Object.hasOwn(geographyRoundById, roundId) && geographyRoundById[roundId]
    if (!round || extra !== undefined || !attemptId.test(id)) return []
    const attempt = normalizeAttempt(round, raw)
    return attempt ? [[key, attempt]] : []
  }))
}

export function migrateGeographyProgress(previous) {
  if (!previous || typeof previous !== 'object') return {}
  return normalizeGeographyProgress(Object.fromEntries(Object.entries(previous).flatMap(([id, raw]) => {
    if (!Object.hasOwn(geographyRoundById, id) || id.endsWith('-plus') || !Array.isArray(raw?.answers)) return []
    const {items} = geographyRoundById[id]
    return [[id + '/initial', {
      index: raw.index,
      selection: items[raw.index]?.options.indexOf(raw.selection),
      answers: raw.answers.map((answer, i) => items[i]?.options.indexOf(answer)),
      updatedAt: 0,
    }]]
  })))
}

export function mergeGeographyProgress(previous, incoming) {
  const merged = {...previous}
  for (const [key, next] of Object.entries(incoming)) {
    const saved = merged[key]
    const size = geographyRoundById[key.split('/')[0]].items.length
    if (!saved || (saved.index < size && (
      next.index > saved.index ||
      (next.index === saved.index && (next.answers.length > saved.answers.length ||
        (next.answers.length === saved.answers.length && next.updatedAt > saved.updatedAt)))
    ))) merged[key] = next
  }
  return merged
}
