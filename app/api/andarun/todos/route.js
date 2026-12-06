import { NextResponse } from 'next/server'
import { requireAndarunSession } from '@/lib/andarunPasswordAuth'
import { requireFatimaSession, SHARED_ANDARUN_LOOKUP_OWNER_IDS, SHARED_ANDARUN_OWNER_ID } from '@/lib/fatimaPasswordAuth'
import { isSupabaseAdminConfigured, supabaseAdmin } from '@/lib/supabase/server'

import { parseCalendarNote, timestamp } from '@/lib/calendarSync.mjs'

import { berlinNow, todayEvents } from '@/utils/andarunToday'

const LANES = new Set(['urgent', 'today', 'watch'])
const ITEM_TYPES = new Set(['todo', 'event'])
const META_PREFIX = '[[andarun:todo-meta:'
const META_SUFFIX = ']]'

function unavailable() {
  return NextResponse.json({ error: 'Andarun storage is not available.' }, { status: 503 })
}

async function getAndarunIdentity() {
  const andarun = await requireAndarunSession()
  if (!andarun.error) return andarun
  const fatima = await requireFatimaSession()
  if (!fatima.error) return { ownerId: SHARED_ANDARUN_OWNER_ID, lookupOwnerIds: SHARED_ANDARUN_LOOKUP_OWNER_IDS }
  return andarun
}

function lookupOwnerIds(identity) {
  return Array.isArray(identity.lookupOwnerIds) && identity.lookupOwnerIds.length
    ? identity.lookupOwnerIds
    : [identity.ownerId]
}

function toClient(row) {
  const parsedNote = parseStoredNote(row.note || '')
  const itemType = parsedNote.itemType === 'event' ? 'event' : row.item_type || 'todo'
  return {
    id: row.id,
    title: row.title,
    note: parsedNote.note,
    lane: row.lane,
    deadline: row.deadline || '',
    itemType,
    eventTime: row.event_time ? String(row.event_time).slice(0, 5) : parsedNote.eventTime,
    endDate: parsedNote.endDate,
    endTime: parsedNote.endTime,
    allDay: itemType === 'event' ? (row.all_day != null ? Boolean(row.all_day) : parsedNote.allDay) : false,
    done: Boolean(row.done),
    cancelled: itemType === 'event' && parsedNote.cancelled,
    completedAt: row.completed_at || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function cleanText(value, maxLength = 240) {
  return typeof value === 'string' ? [...new Intl.Segmenter('de', { granularity: 'grapheme' }).segment(value.trim())].slice(0, maxLength).map(item => item.segment).join('') : ''
}

function cleanDeadline(value) {
  if (typeof value !== 'string' || !value) return null
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null
}

function cleanTime(value) {
  if (typeof value !== 'string' || !value) return null
  return /^\d{2}:\d{2}$/.test(value) ? value : null
}

function parseStoredNote(value) {
  const fallback = { note: value || '', itemType: 'todo', eventTime: '', endDate: '', endTime: '', allDay: false, cancelled: false }
  if (typeof value !== 'string' || !value.startsWith(META_PREFIX)) return fallback
  const end = value.indexOf(META_SUFFIX)
  if (end < 0) return fallback
  try {
    const meta = JSON.parse(value.slice(META_PREFIX.length, end))
    const note = value.slice(end + META_SUFFIX.length).replace(/^\n/, '')
    return {
      note,
      itemType: ITEM_TYPES.has(meta.itemType) ? meta.itemType : 'todo',
      eventTime: cleanTime(meta.eventTime) || '',
      endDate: cleanDeadline(meta.endDate) || '',
      endTime: cleanTime(meta.endTime) || '',
      allDay: Boolean(meta.allDay),
      cancelled: meta.cancelled === true,
    }
  } catch {
    return fallback
  }
}

function encodeStoredNote(note, itemType, eventTime, allDay, endDate = '', endTime = '', cancelled = false, preservedMeta = {}) {
  if (itemType !== 'event') return note || null
  const meta = JSON.stringify({
    ...preservedMeta,
    itemType,
    eventTime: allDay ? '' : eventTime || '',
    endDate: allDay ? endDate || '' : '',
    endTime: allDay ? '' : endTime || '',
    allDay: Boolean(allDay),
    cancelled: Boolean(cancelled),
  })
  return `${META_PREFIX}${meta}${META_SUFFIX}${note ? `\n${note}` : ''}`
}

function normalizeEndDate(deadline, endDate, allDay) {
  if (!allDay || !deadline || !endDate) return ''
  return endDate >= deadline ? endDate : deadline
}

function missingEventColumns(error) {
  const text = `${error?.message || ''} ${error?.details || ''} ${error?.hint || ''}`
  return /item_type|event_time|all_day|schema cache/i.test(text)
}

function todayDate() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

function laneFromDeadline(deadline, fallback = 'today') {
  if (!deadline) return fallback
  const today = todayDate()
  const date = new Date(`${deadline}T00:00:00`)
  if (Number.isNaN(date.getTime())) return fallback
  const diff = Math.round((date - today) / 86400000)
  if (diff <= 0) return 'urgent'
  if (diff === 1) return 'today'
  return 'watch'
}

async function readTodayEvents(identity) {
  const { date } = berlinNow()
  const todos = []
  const pageSize = 500
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabaseAdmin.from('andarun_todos').select('*')
      .in('owner_id', lookupOwnerIds(identity)).not('done', 'is', true)
      .lte('deadline', date).or(`deadline.eq.${date},note.like.*endDate*`)
      .order('id').range(offset, offset + pageSize - 1)
    if (error) return NextResponse.json({ error: error.message }, { status: 503 })
    for (const event of todayEvents(data.map(toClient), date)) {
      const { id, title, itemType, deadline, eventTime, endDate, endTime, allDay } = event
      todos.push({ id, title, itemType, deadline, eventTime, endDate, endTime, allDay })
    }
    if (data.length < pageSize) break
  }
  return NextResponse.json({ todos }, { headers: { 'Cache-Control': 'private, no-store' } })
}

export async function GET(request) {
  const identity = await getAndarunIdentity()
  if (identity.error) return NextResponse.json({ error: identity.error }, { status: identity.status })
  if (!isSupabaseAdminConfigured || !supabaseAdmin) return unavailable()

  if (request?.url && new URL(request.url).searchParams.get('view') === 'today') return readTodayEvents(identity)

  const { data, error } = await supabaseAdmin
    .from('andarun_todos')
    .select('*')
    .in('owner_id', lookupOwnerIds(identity))
    .order('done', { ascending: true })
    .order('updated_at', { ascending: false })

  if (error) {
    console.error('[andarun-todos] GET failed', error)
    return NextResponse.json({ error: error.message }, { status: 503 })
  }

  return NextResponse.json({ todos: (data || []).map(toClient) })
}

export async function POST(request) {
  const identity = await getAndarunIdentity()
  if (identity.error) return NextResponse.json({ error: identity.error }, { status: identity.status })
  if (!isSupabaseAdminConfigured || !supabaseAdmin) return unavailable()

  let body = {}
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const title = cleanText(body.title)
  const note = cleanText(body.note, 500)
  const deadline = cleanDeadline(body.deadline)
  const itemType = ITEM_TYPES.has(body.itemType) ? body.itemType : 'todo'
  const allDay = itemType === 'event' ? Boolean(body.allDay) : false
  const eventTime = itemType === 'event' && !allDay ? cleanTime(body.eventTime) : null
  const endDate = normalizeEndDate(deadline, cleanDeadline(body.endDate), allDay)
  const endTime = itemType === 'event' && !allDay ? cleanTime(body.endTime) : null
  const lane = laneFromDeadline(deadline, LANES.has(body.lane) ? body.lane : 'today')
  if (!title) return NextResponse.json({ error: 'Title is required.' }, { status: 400 })

  const { data, error } = await supabaseAdmin
    .from('andarun_todos')
    .insert({
      owner_id: identity.ownerId,
      title,
      note: itemType === 'event' ? encodeStoredNote(note, itemType, eventTime, allDay, endDate, endTime, body.cancelled === true) : note || null,
      lane,
      deadline,
      item_type: itemType,
      event_time: eventTime,
      all_day: allDay,
      done: body.done === true,
      completed_at: body.done === true ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .select('*')
    .single()

  if (error) {
    if (missingEventColumns(error)) {
      const fallback = await supabaseAdmin
        .from('andarun_todos')
        .insert({
          owner_id: identity.ownerId,
          title,
          note: encodeStoredNote(note, itemType, eventTime, allDay, endDate, endTime, body.cancelled === true),
          lane,
          deadline,
          done: body.done === true,
          completed_at: body.done === true ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .select('*')
        .single()

      if (!fallback.error) return NextResponse.json({ todo: toClient(fallback.data) })
      console.error('[andarun-todos] POST fallback failed', fallback.error)
      return NextResponse.json({ error: fallback.error.message }, { status: 503 })
    }
    console.error('[andarun-todos] POST failed', error)
    return NextResponse.json({ error: error.message }, { status: 503 })
  }

  return NextResponse.json({ todo: toClient(data) })
}

export async function PATCH(request) {
  const identity = await getAndarunIdentity()
  if (identity.error) return NextResponse.json({ error: identity.error }, { status: identity.status })
  if (!isSupabaseAdminConfigured || !supabaseAdmin) return unavailable()

  let body = {}
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const id = cleanText(body.id, 80)
  if (!id) return NextResponse.json({ error: 'ID is required.' }, { status: 400 })

  const existing = await supabaseAdmin.from('andarun_todos').select('*')
    .eq('id', id).in('owner_id', lookupOwnerIds(identity)).maybeSingle()
  if (existing.error) return unavailable()
  if (!existing.data) return NextResponse.json({ error: 'Todo not found.' }, { status: 404 })
  if (body.expectedUpdatedAt !== undefined && (!timestamp(body.expectedUpdatedAt) || timestamp(body.expectedUpdatedAt) !== timestamp(existing.data.updated_at))) {
    return NextResponse.json({ error: 'Dieser Termin wurde auf einem anderen Gerät geändert. Dein Entwurf bleibt geöffnet. Bitte den aktuellen Termin erneut öffnen und vergleichen.' }, { status: 409 })
  }
  const saved = toClient(existing.data)
  const doneChanged = typeof body.done === 'boolean'
  body = { ...saved, ...body }

  const update = { updated_at: new Date().toISOString() }
  if (typeof body.title === 'string') update.title = cleanText(body.title)
  if (typeof body.lane === 'string' && LANES.has(body.lane)) update.lane = body.lane
  if (typeof body.itemType === 'string' && ITEM_TYPES.has(body.itemType)) update.item_type = body.itemType
  if (typeof body.allDay === 'boolean') update.all_day = body.allDay
  if (typeof body.eventTime === 'string') update.event_time = cleanTime(body.eventTime)
  if (typeof body.deadline === 'string') {
    update.deadline = cleanDeadline(body.deadline)
    if (!update.lane) update.lane = laneFromDeadline(update.deadline, 'today')
  }
  if (typeof body.note === 'string') {
    const itemType = update.item_type || (ITEM_TYPES.has(body.itemType) ? body.itemType : 'todo')
    const allDay = typeof update.all_day === 'boolean' ? update.all_day : Boolean(body.allDay)
    const deadline = update.deadline || cleanDeadline(body.deadline)
    const eventTime = itemType === 'event' && !allDay ? cleanTime(body.eventTime) : null
    const endDate = normalizeEndDate(deadline, cleanDeadline(body.endDate), allDay)
    const endTime = itemType === 'event' && !allDay ? cleanTime(body.endTime) : null
    update.note = itemType === 'event'
      ? encodeStoredNote(cleanText(body.note, 500), itemType, eventTime, allDay, endDate, endTime, body.cancelled === true, parseCalendarNote(existing.data.note || '').meta)
      : cleanText(body.note, 500) || null
  }
  if (update.item_type === 'todo') {
    update.event_time = null
    update.all_day = false
  }
  if (update.all_day) update.event_time = null
  if (doneChanged) update.done = body.done
  if (doneChanged) {
    update.completed_at = body.done ? new Date().toISOString() : null
  }

  if (update.title === '') return NextResponse.json({ error: 'Title is required.' }, { status: 400 })

  const { data, error } = await supabaseAdmin
    .from('andarun_todos')
    .update(update)
    .eq('id', id)
    .in('owner_id', lookupOwnerIds(identity))
    .eq('updated_at', existing.data.updated_at)
    .select('*')
    .maybeSingle()

  if (error) {
    if (missingEventColumns(error)) {
      const fallbackUpdate = { updated_at: new Date().toISOString() }
      const itemType = ITEM_TYPES.has(body.itemType) ? body.itemType : null
      const allDay = itemType === 'event' ? Boolean(body.allDay) : false
      const eventTime = itemType === 'event' && !allDay ? cleanTime(body.eventTime) : null
      const endDate = normalizeEndDate(cleanDeadline(body.deadline), cleanDeadline(body.endDate), allDay)
      const endTime = itemType === 'event' && !allDay ? cleanTime(body.endTime) : null

      if (typeof body.title === 'string') fallbackUpdate.title = cleanText(body.title)
      if (typeof body.note === 'string') fallbackUpdate.note = encodeStoredNote(cleanText(body.note, 500), itemType || 'todo', eventTime, allDay, endDate, endTime, body.cancelled === true, parseCalendarNote(existing.data.note || '').meta)
      if (typeof body.lane === 'string' && LANES.has(body.lane)) fallbackUpdate.lane = body.lane
      if (typeof body.deadline === 'string') {
        fallbackUpdate.deadline = cleanDeadline(body.deadline)
        if (!fallbackUpdate.lane) fallbackUpdate.lane = laneFromDeadline(fallbackUpdate.deadline, 'today')
      }
      if (doneChanged) {
        fallbackUpdate.done = body.done
        fallbackUpdate.completed_at = body.done ? new Date().toISOString() : null
      }
      if (fallbackUpdate.title === '') return NextResponse.json({ error: 'Title is required.' }, { status: 400 })

      const fallback = await supabaseAdmin
        .from('andarun_todos')
        .update(fallbackUpdate)
        .eq('id', id)
        .in('owner_id', lookupOwnerIds(identity))
        .eq('updated_at', existing.data.updated_at)
        .select('*')
        .maybeSingle()

      if (!fallback.error && fallback.data) return NextResponse.json({ todo: toClient(fallback.data) })
      if (!fallback.error && !fallback.data) return NextResponse.json({ error: 'Der Termin wurde inzwischen geändert. Bitte neu laden.' }, { status: 409 })
      console.error('[andarun-todos] PATCH fallback failed', fallback.error)
      return NextResponse.json({ error: fallback.error.message }, { status: 503 })
    }
    console.error('[andarun-todos] PATCH failed', error)
    return NextResponse.json({ error: error.message }, { status: 503 })
  }
  if (!data) return NextResponse.json({ error: 'Der Termin wurde inzwischen geändert. Bitte neu laden.' }, { status: 409 })

  return NextResponse.json({ todo: toClient(data) })
}

export async function DELETE(request) {
  const identity = await getAndarunIdentity()
  if (identity.error) return NextResponse.json({ error: identity.error }, { status: identity.status })
  if (!isSupabaseAdminConfigured || !supabaseAdmin) return unavailable()

  const { searchParams } = new URL(request.url)
  const id = cleanText(searchParams.get('id'), 80)
  if (!id) return NextResponse.json({ error: 'ID is required.' }, { status: 400 })

  const { error } = await supabaseAdmin
    .from('andarun_todos')
    .delete()
    .eq('id', id)
    .in('owner_id', lookupOwnerIds(identity))

  if (error) {
    console.error('[andarun-todos] DELETE failed', error)
    return NextResponse.json({ error: error.message }, { status: 503 })
  }

  return NextResponse.json({ ok: true })
}
