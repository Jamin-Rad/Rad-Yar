import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { sanitizeSavedFinding } from '../lib/findingCollection.js'

function workRoute(initial, allowed = true) {
  let store = structuredClone(initial)
  let projection
  const table = {
    select(columns) { projection = columns; return this }, eq() { return this },
    async maybeSingle() {
      assert.ok(['store', 'shifts:store->shifts', 'shifts:store->shifts,findingTimers:store->findingTimers', 'findings:store->findings'].includes(projection))
      return { data: projection === 'store' ? { store } : Object.fromEntries(projection.split(',').map(column => { const key = column.split(':')[0]; return [key, store[key]] })) }
    },
    upsert(payload) { store = structuredClone(payload.store); return this },
    async single() { return { data: { store } } },
  }
  const source = readFileSync(new URL('../app/api/andarun/work/route.js', import.meta.url), 'utf8')
    .replace(/^import .*\r?\n/gm, '').replaceAll('export async function', 'async function')
  const auth = async () => allowed ? {} : { error: 'Not allowed', status: 403 }
  return new Function('NextResponse', 'requireAndarunSession', 'requireFatimaSession', 'isSupabaseAdminConfigured', 'supabaseAdmin', 'sanitizeSavedFinding', source + '\nreturn { GET, POST };')(
    { json: (data, init) => Response.json(data, init) }, auth, auth, true, { from: () => table }, sanitizeSavedFinding,
  )
}

const initial = {
  shifts: [{ id: 'shift-2026-10-28', date: '2026-10-28', model: 'T', actualStart: '08:00' }],
  findingTimers: [{ id: 'timer', date: '2026-10-28', modality: 'CT', durationMs: 600000 }],
  findings: [
    { id: 'case', type: 'case', name: 'Archiv', diagnosis: 'Vorhandener Fall' },
    { id: 'control', type: 'question', name: 'Kontrolle', status: 'erledigt', dueDate: '2024-01-01' },
  ],
}

test('calendar reads only shifts and preserves the full view’s legacy shift normalization', async () => {
  const request = new Request('https://example.test/api/andarun/work?view=shifts')
  for (const shifts of [null, [], [...initial.shifts, { date: '2026-10-28', model: 'T', id: 'old' }, { date: '2026-10-28', model: 'U' }]]) {
    const route = workRoute({ ...initial, shifts })
    const full = await (await route.GET()).json()
    const calendar = await (await route.GET(request)).json()
    assert.deepEqual(calendar, { shifts: full.shifts })
    assert.deepEqual(full.findings, initial.findings)
  }
  assert.equal((await workRoute(initial, false).GET(request)).status, 403)
})

test('each work screen receives only the selected collections', async () => {
  const route = workRoute(initial)
  for (const [view, keys] of [['schedule', ['shifts', 'findingTimers']], ['findings', ['findings']]]) {
    const request = new Request('https://example.test/api/andarun/work?view=' + view)
    assert.deepEqual(await (await route.GET(request)).json(), Object.fromEntries(keys.map(key => [key, initial[key]])))
    assert.equal((await workRoute(initial, false).GET(request)).status, 403)
  }
})

test('reference-only control save keeps archived cases, previous controls, shifts and timer history', async () => {
  const route = workRoute(initial)
  const response = await route.POST({ json: async () => ({ type: 'finding', finding: { id: 'new', type: 'question', name: 'Später ansehen' } }) })
  assert.equal(response.status, 200)
  const saved = await response.json()
  assert.deepEqual(saved.shifts, initial.shifts)
  assert.deepEqual(saved.findingTimers, initial.findingTimers)
  for (const record of initial.findings) assert.deepEqual(saved.findings.find(item => item.id === record.id), record)
  const control = saved.findings.find(item => item.id === 'new')
  for (const key of ['dueDate', 'status', 'priority']) assert.equal(control[key], '')
  assert.equal((await (await route.GET()).json()).findings.length, 3)
})

test('an empty finding is rejected and unauthorized requests cannot modify records', async () => {
  const valid = workRoute(initial)
  assert.equal((await valid.POST({ json: async () => ({ type: 'finding', finding: {} }) })).status, 400)
  assert.equal((await (await valid.GET()).json()).findings.length, 2)
  const denied = workRoute(initial, false)
  assert.equal((await denied.GET()).status, 403)
  assert.equal((await denied.POST({ json: async () => ({}) })).status, 403)
})
