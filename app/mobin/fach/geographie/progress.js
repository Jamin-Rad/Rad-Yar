import {geographyRoundById} from './questions'

const attemptId = /^(?:initial|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/

export function geographyRoundFamily(id) {
  return id.replace(/-plus$/, '')
}

export function isGeographyRoundComplete(round, record) {
  return Boolean(round && record && record.index === round.items.length &&
    record.answers.length === round.items.length)
}

export function geographyExpansionSeed(key, state) {
  const [id, , suffix] = key.split('/')
  const originalId = geographyRoundFamily(id)
  if (suffix || id === originalId) return null
  const current = state?.[key]
  const candidates = Object.entries(state || {}).filter(([other, record]) => (
    other.split('/')[0] === originalId && !other.endsWith('/review') &&
    (record.answers.length > 0 || record.selection !== null)
  )).map(([, record]) => record)
  const prior = candidates.sort((a, b) => b.index - a.index || b.answers.length - a.answers.length || b.updatedAt - a.updatedAt)[0]
  if (!prior) return null
  const originalSize = geographyRoundById[originalId].items.length
  const seed = prior.answers.length === originalSize && prior.index < originalSize
    ? {...prior, index: originalSize, selection: null}
    : prior
  if (current && current.index >= seed.index && current.answers.length >= seed.answers.length) return null
  return seed
}

export function geographyRoundForAttempt(key, state) {
  const [roundId, id, suffix, extra] = key.split('/')
  const round = Object.hasOwn(geographyRoundById, roundId) && geographyRoundById[roundId]
  if (!round || !attemptId.test(id) || extra !== undefined) return null
  if (!suffix) return suffix === undefined ? round : null
  if (suffix !== 'review') return null
  const source = state?.[`${roundId}/${id}`]
  if (!isGeographyRoundComplete(round, source)) return null
  const items = round.items.filter((item, index) => item.options[source.answers[index]] !== item.answer)
  return items.length ? {...round, type: 'review', title: round.title + ' · Fehlerwiederholung', items, basis: source.answers.join('')} : null
}

function normalizeAttempt(round, raw) {
  if (!raw || !Array.isArray(raw.answers)) return null
  if (round.basis && raw.basis !== round.basis) return null
  const size = round.items.length
  const answers = raw.answers.slice(0, size)
  if (answers.some((value, i) => !Number.isInteger(value) || !round.items[i].options[value])) return null
  const index = raw.index === size ? answers.length : raw.index
  const checked = index === answers.length - 1 && round.type !== 'exam'
  if (index < 0 || !Number.isInteger(index) || (index !== answers.length && !checked)) return null
  const validSelection = raw.index === index && Number.isInteger(raw.selection) && Boolean(round.items[index]?.options[raw.selection])
  const selection = checked ? answers[index] : validSelection ? raw.selection : null
  const updatedAt = Number.isSafeInteger(raw.updatedAt) && raw.updatedAt >= 0 && raw.updatedAt <= 8.64e15 ? raw.updatedAt : 0
  return {index, answers, selection, updatedAt, ...(round.basis ? {basis: round.basis} : {})}
}

export function normalizeGeographyProgress(value, source = {}) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const normalized = {}
  const entries = Object.entries(value)
  for (const [key, raw] of entries.filter(([key]) => !key.endsWith('/review'))) {
    const round = geographyRoundForAttempt(key)
    const attempt = round && normalizeAttempt(round, raw)
    if (attempt) normalized[key] = attempt
  }
  const sources = mergeGeographyProgress(source, normalized)
  for (const [key, raw] of entries.filter(([key]) => key.endsWith('/review'))) {
    const round = geographyRoundForAttempt(key, sources)
    const attempt = round && normalizeAttempt(round, raw)
    if (attempt) normalized[key] = attempt
  }
  return normalized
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

export function canSaveGeographyAttempt(key, state) {
  const [roundId, id, suffix] = key.split('/')
  const round = geographyRoundForAttempt(key, state)
  if (!round || isGeographyRoundComplete(round, state[key])) return false
  const family = geographyRoundFamily(roundId)
  const keys = Object.keys(state).filter(other => other !== key && geographyRoundFamily(other.split('/')[0]) === family)
  if (suffix === 'review') return !keys.some(other => other.endsWith('/review'))
  if (id !== 'initial' && !state[key]) return false
  return !keys.some(other => {
    if (other.endsWith('/review')) return false
    const previous = geographyRoundForAttempt(other)
    const locksRound = previous && (previous.id === roundId || roundId === family)
    return locksRound && isGeographyRoundComplete(previous, state[other])
  })
}

export function mergeGeographyProgress(previous, incoming, enforceLimits = false) {
  const merged = {...previous}
  for (const [key, incomingRecord] of Object.entries(incoming)) {
    const saved = merged[key]
    const round = geographyRoundForAttempt(key, merged)
    if (!round || (round.basis && incomingRecord.basis !== round.basis)) continue
    // Keep an original browser result even if the expanded round was completed before it synced.
    const migratedResult = key === geographyRoundFamily(round.id) + '/initial' && incomingRecord.updatedAt === 0 && isGeographyRoundComplete(round, incomingRecord)
    if (enforceLimits && !migratedResult && !canSaveGeographyAttempt(key, merged)) continue
    let next = incomingRecord
    const seed = enforceLimits && geographyExpansionSeed(key, merged)
    if (seed) {
      if (next.index < seed.index || next.answers.length < seed.answers.length) continue
      // The expanded edition begins with the original questions in the same order.
      next = {...next, answers: [...seed.answers, ...next.answers.slice(seed.answers.length)]}
      if (next.index < next.answers.length) next.selection = next.answers[next.index]
    }
    if (!saved || (!isGeographyRoundComplete(round, saved) && (
      next.index > saved.index ||
      (next.index === saved.index && (next.answers.length > saved.answers.length ||
        (next.answers.length === saved.answers.length && next.updatedAt > saved.updatedAt)))
    ))) merged[key] = next
  }
  return merged
}
