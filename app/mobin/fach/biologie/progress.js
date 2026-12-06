import {allBiologyRounds, biologyRounds} from './questions.js'

export const EMPTY = {answers: [], draft: null, index: 0}

function normalizeWord(value) {
  return String(value ?? '').normalize('NFC').trim().toLowerCase()
    .replace(/[.!?]+$/, '').replace(/^(der|die|das|eine?|ein)\s+/, '').replace(/\s+/g, ' ')
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
}

export function correct(question, value) {
  if (question.type === 'short') return question.answer.some(answer => normalizeWord(answer) === normalizeWord(value))
  if (question.type === 'choice') return question.answer === value
  if (!Array.isArray(value) || value.length !== question.answer.length) return false
  if (question.type === 'multi') return question.answer.every(answer => value.includes(answer))
  return question.answer.every((answer, index) => answer === value[index])
}

export function originalAttempt(round, record) {
  return Boolean(!round.exam && record && (record.itemCount === round.originalLength ||
    !record.itemCount && record.answers.length === round.originalLength))
}

export function complete(items, record) {
  return Boolean(record && items.length && record.answers.length === items.length)
}

export function miniTestsUnlocked(book) {
  return biologyRounds.every(round => {
    const record = book[round.id]
    const total = originalAttempt(round, record) ? round.originalLength : round.items.length
    return record?.answers.length === total
  })
}

export function itemsForAttempt(key, book) {
  const [id, part, suffix, extra] = key.split('/')
  const round = allBiologyRounds.find(item => item.id === id)
  if (!round || extra !== undefined) return []
  if (round.exam && !miniTestsUnlocked(book)) return []
  const pictures = part === 'bilder'
  const review = pictures ? suffix === 'review' : part === 'review'
  if (pictures ? suffix !== undefined && !review : suffix !== undefined || part !== undefined && !review) return []
  const original = originalAttempt(round, book[id])
  if (pictures && !original) return []
  const items = pictures ? round.items.slice(round.originalLength) :
    original ? round.items.slice(0, round.originalLength) : round.items
  if (!review) return items
  const source = book[pictures ? id + '/bilder' : id]
  return complete(items, source) ? items.filter((question, i) => !correct(question, source.answers[i])) : []
}

function validAnswer(question, value, draft = false) {
  const option = i => Number.isInteger(i) && i >= 0 && i < question.options.length
  if (question.type === 'short') return typeof value === 'string' && value.length <= 100 && (draft || value.trim().length > 0)
  if (question.type === 'choice') return option(value)
  if (!Array.isArray(value)) return false
  if (question.type === 'match') return value.length === question.labels.length && value.every(i => option(i) || draft && i === null)
  return value.length <= question.options.length && new Set(value).size === value.length && value.every(option) &&
    (draft || (question.type === 'multi' ? value.length > 0 : value.length === question.options.length))
}

export function mergeBiologyProgress(previous, incoming) {
  const merged = {...previous}
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) return merged
  const priority = key => key.split('/').length + (key.startsWith('mini-test-') ? 3 : 0)
  const entries = Object.entries(incoming).sort(([a], [b]) => priority(a) - priority(b))
  for (const [key, raw] of entries) {
    if (!Array.isArray(raw?.answers)) continue
    const saved = merged[key]
    const savedItems = saved ? itemsForAttempt(key, merged) : []
    if (complete(savedItems, saved)) continue
    const incomingItems = itemsForAttempt(key, {...merged, [key]: raw})
    const finishing = complete(incomingItems, raw)
    const items = finishing || !saved ? incomingItems : savedItems
    const {answers} = raw
    // Older clients saved the last checked answer before advancing to the result.
    const index = answers.length === items.length && raw.index === answers.length - 1 ? answers.length : raw.index
    if (!items.length || answers.length > items.length || !Number.isInteger(index) || index < 0 ||
        (index !== answers.length && (index !== answers.length - 1 || answers.length === items.length)) ||
        answers.some((value, i) => !validAnswer(items[i], value))) continue
    const basis = key.endsWith('/review') ? JSON.stringify(merged[key.slice(0, -'/review'.length)]?.answers) : undefined
    if (basis && raw.basis !== undefined && raw.basis !== basis) continue
    // Completing a set offline wins over a divergent partial copy on another device.
    // A result already finalized on the server is handled above and stays locked.
    if (saved && !finishing && (index < saved.index || answers.length < saved.answers.length ||
        saved.answers.some((value, i) => JSON.stringify(value) !== JSON.stringify(answers[i])))) continue
    const checked = index < answers.length
    const draft = checked ? answers[index] : items[index] && validAnswer(items[index], raw.draft, true) ? raw.draft : null
    if (raw.draft !== null && !checked && items[index] && draft === null) continue
    const updatedAt = Number.isSafeInteger(raw.updatedAt) && raw.updatedAt >= 0 && raw.updatedAt <= 8.64e15 ? raw.updatedAt : 0
    if (saved && index === saved.index && answers.length === saved.answers.length && updatedAt <= saved.updatedAt) continue
    merged[key] = {answers, index, draft, updatedAt, itemCount: items.length, ...(basis ? {basis} : {})}
  }
  return merged
}
