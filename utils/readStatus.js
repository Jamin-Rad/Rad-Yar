import { activateUserCache, getUserCacheToken, isUserCacheCurrent } from './progressCache.js'
import { mergeReadState } from './readProgressStore.js'

// Share the lesson, global sync and reader request. Scope both results and
// pending requests to the cache generation, including A -> B -> A.
export const READ_FRESH_MS = 120000
const inFlight = new Map()
let recent

export function readSnapshot(userId, token, maxAgeMs = 0) {
  if (!token || !isUserCacheCurrent(userId, token)) return Promise.resolve(null)
  const key = userId + ':' + token
  if (inFlight.has(key)) return inFlight.get(key)
  const age = Date.now() - recent?.at
  if (recent?.key === key && age >= 0 && age < maxAgeMs) return Promise.resolve(recent)
  const at = Date.now()
  const request = fetch('/api/progress/read-status', {
    cache: 'no-store', headers: { 'X-Radyar-User-Id': userId, 'X-Radyar-Read-View': 'lessons' },
  }).then(async response => {
    if (!response.ok) throw new Error('Read status HTTP ' + response.status)
    const data = await response.json()
    if (!isUserCacheCurrent(userId, token)) return null
    recent = { key, at, data }
    return recent
  }).finally(() => inFlight.delete(key))
  inFlight.set(key, request)
  return request
}

export async function pullReadStatusFromServer(userId, maxAgeMs = 0) {
  if (!userId) return null
  activateUserCache(userId)
  const token = getUserCacheToken(userId)
  const snapshot = await readSnapshot(userId, token, maxAgeMs)
  if (!snapshot || !isUserCacheCurrent(userId, token)) return null
  return mergeReadState(userId, snapshot.data)
}

// Only a complete, successful index can prove a book is empty. If it is
// unavailable the reader falls back to the existing per-lesson endpoint.
export async function emptyBookCheckedAt(userId, lessonId, lang) {
  const token = getUserCacheToken(userId)
  const snapshot = await readSnapshot(userId, token, READ_FRESH_MS).catch(() => null)
  const books = snapshot?.data?.books
  return isUserCacheCurrent(userId, token) && Array.isArray(books) &&
    !books.includes(lang + ':' + lessonId) ? snapshot.at : 0
}
