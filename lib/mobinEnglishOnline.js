import { readEnglishHistory, saveEnglishHistory } from './mobinEnglishProgress'
import { englishHistoryForUpload, mergeEnglishHistory, normalizeEnglishHistory } from './mobinEnglishSync'

async function request(options = {}) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12000)
  try {
    const response = await fetch('/api/mobin/english', { cache: 'no-store', ...options, signal: controller.signal })
    if (!response.ok) throw new Error('English progress unavailable')
    const payload = await response.json()
    if (!payload.state || typeof payload.state !== 'object') throw new Error('Invalid progress')
    return normalizeEnglishHistory(payload.state)
  } finally { clearTimeout(timeout) }
}

export async function syncEnglishHistory(history) {
  // The endpoint merges modes independently and limits each request to 60 KB.
  const chunks = [{}]
  let bytes = 0
  for (const [id, entry] of Object.entries(englishHistoryForUpload(history))) {
    const size = new TextEncoder().encode(JSON.stringify({ [id]: entry })).length
    if (bytes && bytes + size > 55000) { chunks.push({}); bytes = 0 }
    chunks.at(-1)[id] = entry
    bytes += size
  }
  let state
  for (const chunk of chunks) {
    state = await request({ method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state: chunk }), keepalive: true })
  }
  const merged = mergeEnglishHistory(readEnglishHistory(), state)
  saveEnglishHistory(merged)
  return merged
}

export async function loadEnglishHistory() {
  const local = readEnglishHistory()
  const remote = await request()
  const merged = mergeEnglishHistory(remote, local)
  saveEnglishHistory(merged)
  return JSON.stringify(englishHistoryForUpload(merged)) === JSON.stringify(englishHistoryForUpload(remote)) ? merged : syncEnglishHistory(merged)
}
