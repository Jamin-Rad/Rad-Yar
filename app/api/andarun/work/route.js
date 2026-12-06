import { NextResponse } from 'next/server'
import { sanitizeSavedFinding } from '@/lib/findingCollection'
import { requireAndarunSession } from '@/lib/andarunPasswordAuth'
import { requireFatimaSession } from '@/lib/fatimaPasswordAuth'
import { isSupabaseAdminConfigured, supabaseAdmin } from '@/lib/supabase/server'

const STATE_ID = 'andarun:work'

const EMPTY_STATE = {
  shifts: [],
  findings: [],
  findingTimers: [],
}

function unavailable() {
  return NextResponse.json({ error: 'Andarun work storage is not available.' }, { status: 503 })
}

function normalizeShifts(value) {
  const shifts = Array.isArray(value) ? value : []
  const normalizedShifts = shifts.map(item => {
    const date = cleanDate(item?.date)
    const model = cleanText(item?.model, 20)
    return { ...item, id: canonicalShiftId(date, model) }
  })
  return [...new Map(normalizedShifts.map(item => [shiftKey(item), item])).values()]
}

function normalizeState(value) {
  const state = value && typeof value === 'object' ? value : {}
  return {
    shifts: normalizeShifts(state.shifts),
    findings: Array.isArray(state.findings) ? state.findings : [],
    findingTimers: Array.isArray(state.findingTimers) ? state.findingTimers : [],
  }
}

function cleanText(value, maxLength = 500) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function cleanDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ''
}

function cleanTime(value) {
  return typeof value === 'string' && /^\d{2}:\d{2}$/.test(value) ? value : ''
}

function isAbsenceModel(model) {
  return model === 'U' || model === 'K' || model === 'F' || model === 'TZ'
}

function canonicalShiftId(date, model) {
  return isAbsenceModel(model) ? `absence-${model}-${date}` : `shift-${date}`
}

function shiftKey(shift) {
  return `${shift?.date || ''}:${isAbsenceModel(shift?.model) ? shift.model : 'service'}`
}

const workViews = new Map([
  ['shifts', ['shifts']],
  ['schedule', ['shifts', 'findingTimers']],
  ['findings', ['findings']],
])

function fieldsFor(request) {
  return request?.url && workViews.get(new URL(request.url).searchParams.get('view'))
}

async function readState(fields) {
  const { data, error } = await supabaseAdmin
    .from('admin_budget_state')
    .select(fields ? fields.map(key => `${key}:store->${key}`).join(',') : 'store')
    .eq('id', STATE_ID)
    .maybeSingle()

  if (error) throw error
  if (fields) {
    const state = normalizeState(data)
    return Object.fromEntries(fields.map(key => [key, state[key]]))
  }
  return normalizeState(data?.store || EMPTY_STATE)
}

async function writeState(state) {
  const store = normalizeState(state)
  const payload = {
    id: STATE_ID,
    store,
    updated_at: new Date().toISOString(),
  }
  const result = await supabaseAdmin
    .from('admin_budget_state')
    .upsert(payload, { onConflict: 'id' })
    .select('store')
    .single()

  if (!result.error) return normalizeState(result.data?.store || store)

  const text = `${result.error?.message || ''} ${result.error?.details || ''} ${result.error?.hint || ''} ${result.error?.code || ''}`
  if (!/updated_at|schema cache|PGRST204/i.test(text)) throw result.error

  const fallback = await supabaseAdmin
    .from('admin_budget_state')
    .upsert({ id: STATE_ID, store }, { onConflict: 'id' })
    .select('store')
    .single()

  if (fallback.error) throw fallback.error
  return normalizeState(fallback.data?.store || store)
}

async function requireAccess() {
  const identity = await requireAndarunSession()
  if (identity.error) return { response: NextResponse.json({ error: identity.error }, { status: identity.status }) }
  if (!isSupabaseAdminConfigured || !supabaseAdmin) return { response: unavailable() }
  return {}
}

async function requireReadAccess() {
  const andarun = await requireAndarunSession()
  if (!andarun.error) {
    if (!isSupabaseAdminConfigured || !supabaseAdmin) return { response: unavailable() }
    return {}
  }

  const fatima = await requireFatimaSession()
  if (!fatima.error) {
    if (!isSupabaseAdminConfigured || !supabaseAdmin) return { response: unavailable() }
    return {}
  }

  return { response: NextResponse.json({ error: andarun.error }, { status: andarun.status }) }
}

function sanitizeShift(value) {
  const date = cleanDate(value?.date)
  const model = cleanText(value?.model, 20)
  return {
    id: canonicalShiftId(date, model),
    date,
    model,
    duty: cleanText(value?.duty, 20),
    plannedStart: cleanTime(value?.plannedStart),
    plannedEnd: cleanTime(value?.plannedEnd),
    actualStart: cleanTime(value?.actualStart),
    actualEnd: cleanTime(value?.actualEnd),
    assignment: cleanText(value?.assignment, 40),
    note: cleanText(value?.note, 280),
    updatedAt: new Date().toISOString(),
  }
}

function sanitizeFindingTimer(value) {
  const durationMs = Number(value?.durationMs)
  const count = Number(value?.count)
  return {
    id: cleanText(value?.id, 80) || `finding-timer-${Date.now()}`,
    date: cleanDate(value?.date),
    modality: cleanText(value?.modality, 40),
    examArea: cleanText(value?.examArea, 80),
    note: cleanText(value?.note, 180),
    count: Number.isFinite(count) && count > 0 ? Math.min(Math.round(count), 20) : 1,
    durationMs: Number.isFinite(durationMs) && durationMs > 0 ? Math.round(durationMs) : 0,
    createdAt: value?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export async function GET(request) {
  const access = await requireReadAccess()
  if (access.response) return access.response

  try {
    return NextResponse.json(await readState(fieldsFor(request)))
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 })
  }
}

async function savedResponse(next, request) {
  const saved = await writeState(next)
  const fields = fieldsFor(request)
  return NextResponse.json(fields ? Object.fromEntries(fields.map(key => [key, saved[key]])) : saved)
}

export async function POST(request) {
  const access = await requireAccess()
  if (access.response) return access.response

  let body = {}
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  try {
    const state = await readState()

    if (body.type === 'shift') {
      const shift = sanitizeShift(body.shift)
      if (!shift.date || !shift.model) return NextResponse.json({ error: 'Dienst und Datum fehlen.' }, { status: 400 })
      const next = {
        ...state,
        shifts: [shift, ...state.shifts.filter(item => shiftKey(item) !== shiftKey(shift))]
          .sort((a, b) => String(a.date).localeCompare(String(b.date))),
      }
      return await savedResponse(next, request)
    }

    if (body.type === 'shiftRange') {
      const shifts = Array.isArray(body.shifts) ? body.shifts.map(sanitizeShift).filter(shift => shift.date && shift.model) : []
      if (!shifts.length) return NextResponse.json({ error: 'Zeitraum fehlt.' }, { status: 400 })
      const keys = new Set(shifts.map(shiftKey))
      const next = {
        ...state,
        shifts: [...shifts, ...state.shifts.filter(item => !keys.has(shiftKey(item)))]
          .sort((a, b) => String(a.date).localeCompare(String(b.date))),
      }
      return await savedResponse(next, request)
    }

    if (body.type === 'finding') {
      const finding = sanitizeSavedFinding(body.finding)
      if (!finding.name && !finding.examDate && !finding.question && !finding.diagnosis && !finding.reviewReason) {
        return NextResponse.json({ error: 'Befunddaten fehlen.' }, { status: 400 })
      }
      const next = {
        ...state,
        findings: [finding, ...state.findings.filter(item => item.id !== finding.id)]
          .sort((a, b) => String(b.examDate || b.createdAt).localeCompare(String(a.examDate || a.createdAt))),
      }
      return await savedResponse(next, request)
    }

    if (body.type === 'findingTimer') {
      const timer = sanitizeFindingTimer(body.timer)
      if (!timer.date || !timer.modality || !timer.durationMs) {
        return NextResponse.json({ error: 'Timerdaten fehlen.' }, { status: 400 })
      }
      const next = {
        ...state,
        findingTimers: [timer, ...state.findingTimers.filter(item => item.id !== timer.id)]
          .sort((a, b) => String(b.date || b.createdAt).localeCompare(String(a.date || a.createdAt))),
      }
      return await savedResponse(next, request)
    }

    return NextResponse.json({ error: 'Unknown type.' }, { status: 400 })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request) {
  const access = await requireAccess()
  if (access.response) return access.response

  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')
  const id = cleanText(searchParams.get('id'), 80)
  if (!type || !id) return NextResponse.json({ error: 'Typ und ID fehlen.' }, { status: 400 })

  try {
    const state = await readState()
    const next = type === 'finding'
      ? { ...state, findings: state.findings.filter(item => item.id !== id) }
      : type === 'findingTimer'
        ? { ...state, findingTimers: state.findingTimers.filter(item => item.id !== id) }
        : { ...state, shifts: state.shifts.filter(item => item.id !== id) }
    return await savedResponse(next, request)
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
