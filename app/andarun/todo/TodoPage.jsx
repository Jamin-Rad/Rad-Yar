'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getBadenWuerttembergCalendarEntriesInRange } from '@/utils/germanPublicHolidays'
import { parseIcsEvents } from '@/utils/icsImport'
import CalendarReminders from './CalendarReminders'
import CalendarDay from './CalendarDay'
import EventNoteFields from './EventNoteFields'
import { splitEventNote, combineEventNote } from '@/utils/eventLocation'
import styles from './page.module.css'
import NotesPanel from './NotesPanel'

const STORAGE_KEY = 'andarun_todos_fallback_v1'

const LANES = [
  {
    id: 'urgent',
    title: 'Heute',
    subtitle: 'faellig oder wichtig',
    color: 'red',
  },
  {
    id: 'today',
    title: 'Diese Woche',
    subtitle: 'bis Sonntag',
    color: 'gold',
  },
  {
    id: 'watch',
    title: 'Im Blick',
    subtitle: 'spaeter, aber sichtbar',
    color: 'violet',
  },
]

function ToolbarIcon({ name }) {
  const paths = {
    add: <><path d="M12 5v14M5 12h14" /></>,
    upload: <><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" /><path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    left: <path d="m15 18-6-6 6-6" />,
    right: <path d="m9 18 6-6-6-6" />,
  }

  return (
    <svg aria-hidden="true" className={styles.toolbarIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  )
}

function makeId() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function readLocalTodos() {
  try {
    const local = localStorage.getItem(STORAGE_KEY)
    const parsed = local ? JSON.parse(local) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function clearLocalTodos() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {}
}

function todoPayload(todo) {
  return {
    cancelled: Boolean(todo.cancelled),
    done: Boolean(todo.done),
    title: todo.title || '',
    note: todo.note || '',
    lane: todo.lane || laneFromDeadline(todo.deadline),
    deadline: todo.deadline || '',
    itemType: todo.itemType || 'todo',
    eventTime: todo.itemType === 'event' && !todo.allDay ? todo.eventTime || '' : '',
    endDate: todo.itemType === 'event' && todo.allDay ? todo.endDate || todo.deadline || '' : '',
    endTime: todo.itemType === 'event' && !todo.allDay ? todo.endTime || '' : '',
    allDay: todo.itemType === 'event' ? Boolean(todo.allDay) : false,
  }
}

function todayValue() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDeadline(value) {
  if (!value) return ''
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
}

function formatEventMeta(todo) {
  if (todo?.itemType !== 'event') return ''
  if (todo.allDay) {
    const range = todo.endDate && todo.endDate !== todo.deadline ? ` · bis ${formatDeadline(todo.endDate)}` : ''
    return `Ganztag${range}`
  }
  if (todo.eventTime && todo.endTime) return `${todo.eventTime}-${todo.endTime}`
  return todo.eventTime || 'ohne Uhrzeit'
}

function formatMonthTitle(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  return new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, 1))
}

function workDutyLabel(shift) {
  if (shift?.model === 'N') return 'Nacht'
  if (shift?.model === 'T') return shift.assignment || 'T'
  if (shift?.model === 'S') return 'Spät'
  if (shift?.model === 'U') return 'Urlaub'
  if (shift?.model === 'K') return 'Krank'
  if (shift?.model === 'BD') return 'BD'
  return shift?.duty || ''
}

function workDutyClass(shift) {
  if (shift?.model === 'N') return styles.workNight
  if (shift?.model === 'S') return styles.workLate
  if (shift?.model === 'BD') return styles.workWeekend
  if (shift?.model === 'U' || shift?.model === 'K') return styles.workAbsence
  return styles.workDay
}

function monthKeyFromDate(value = new Date()) {
  const date = typeof value === 'string' ? new Date(`${value}T00:00:00`) : value
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

function shiftMonth(monthKey, delta) {
  const [year, month] = monthKey.split('-').map(Number)
  const date = new Date(year, month - 1 + delta, 1)
  return monthKeyFromDate(date)
}

function buildMonthDays(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  const first = new Date(year, month - 1, 1)
  const last = new Date(year, month, 0)
  const offset = (first.getDay() + 6) % 7
  const days = []
  for (let i = 0; i < offset; i += 1) days.push(null)
  for (let day = 1; day <= last.getDate(); day += 1) {
    days.push(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`)
  }
  while (days.length % 7 !== 0) days.push(null)
  return days
}

function datesBetween(startValue, endValue) {
  if (!startValue) return []
  const start = new Date(`${startValue}T00:00:00`)
  const end = endValue ? new Date(`${endValue}T00:00:00`) : start
  if (Number.isNaN(start.getTime())) return []
  const finalDate = Number.isNaN(end.getTime()) || end < start ? start : end
  const days = []
  for (const date = new Date(start); date <= finalDate; date.setDate(date.getDate() + 1)) {
    days.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`)
  }
  return days
}

function daysUntil(value) {
  if (!value) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return null
  return Math.round((date - today) / 86400000)
}

function isInCurrentWeek(value) {
  if (!value) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const weekEnd = new Date(today)
  const daysToSunday = (7 - today.getDay()) % 7
  weekEnd.setDate(today.getDate() + daysToSunday)
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return false
  return date > today && date <= weekEnd
}

function laneFromDeadline(value) {
  const diff = daysUntil(value)
  if (diff === null) return 'today'
  if (diff <= 0) return 'urgent'
  if (isInCurrentWeek(value)) return 'today'
  return 'watch'
}

function nextSundayValue() {
  const date = new Date()
  const daysToSunday = (7 - date.getDay()) % 7
  date.setDate(date.getDate() + daysToSunday)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function deadlineForLane(laneId, currentDeadline) {
  if (laneId === 'urgent') return todayValue()
  if (laneId === 'today') {
    return currentDeadline && isInCurrentWeek(currentDeadline) ? currentDeadline : nextSundayValue()
  }
  if (laneId === 'watch') return ''
  return currentDeadline || ''
}

function emptyForm() {
  const deadline = todayValue()
  return {
    title: '',
    note: '',
    location: '',
    lane: laneFromDeadline(deadline),
    deadline,
    itemType: 'todo',
    eventTime: '',
    endDate: deadline,
    endTime: '',
    allDay: false,
  }
}

function eventFormForDate(deadline = todayValue()) {
  return {
    title: '',
    note: '',
    location: '',
    lane: laneFromDeadline(deadline),
    deadline,
    itemType: 'event',
    eventTime: '',
    endDate: deadline,
    endTime: '',
    allDay: false,
  }
}

function formFromTodo(todo) {
  const fields = todo?.itemType === 'event' ? splitEventNote(todo.note) : { note: todo?.note || '', location: '' }
  return {
    title: todo?.title || '',
    ...fields,
    lane: todo?.lane || laneFromDeadline(todo?.deadline),
    deadline: todo?.deadline || '',
    itemType: todo?.itemType || 'todo',
    eventTime: todo?.eventTime || '',
    endDate: todo?.endDate || todo?.deadline || todayValue(),
    endTime: todo?.endTime || '',
    allDay: Boolean(todo?.allDay),
  }
}

function effectiveLane(todo) {
  if (!todo?.deadline || todo.done) return todo?.lane || 'today'
  return laneFromDeadline(todo.deadline)
}

function displayLane(todo) {
  if (!todo?.deadline || todo.done) return todo?.lane || 'today'
  const diff = daysUntil(todo.deadline)
  if (diff !== null && diff <= 0) return 'urgent'
  return LANES.some(lane => lane.id === todo.lane) ? todo.lane : effectiveLane(todo)
}

export default function TodoPage({ apiBase = '/api/andarun/todos', homeHref = '/andarun', homeLabel = 'Jaminova', theme = 'dark', showHomeLink = true, showNotes = false, view = 'all', title }) {
  const [todos, setTodos] = useState([])
  const [workShifts, setWorkShifts] = useState([])
  const [workMessage, setWorkMessage] = useState('')
  const [form, setForm] = useState(() => view === 'events' ? eventFormForDate() : emptyForm())
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [storageMode, setStorageMode] = useState('online')
  const [message, setMessage] = useState('')
  const [completedOpen, setCompletedOpen] = useState(false)
  const [monthView, setMonthView] = useState(() => monthKeyFromDate())
  const [detailId, setDetailId] = useState(null)
  const [detailForm, setDetailForm] = useState(() => emptyForm())
  const [newEventOpen, setNewEventOpen] = useState(false)
  const [selectedDay, setSelectedDay] = useState(null)
  const closeDay = useCallback(() => setSelectedDay(null), [])
  const [newEventForm, setNewEventForm] = useState(() => eventFormForDate())
  const [draggingId, setDraggingId] = useState(null)
  const [dropLaneId, setDropLaneId] = useState(null)
  const importInputRef = useRef(null)
  const pendingMutations = useRef(new Set())
  const syncRevision = useRef(0)
  const initialListFresh = useRef(false)
  const showWorkPlan = apiBase === '/api/andarun/todos'
  const showTodos = view !== 'events'
  const showEvents = view !== 'todos'

  function resetComposer() {
    setForm(view === 'events' ? eventFormForDate() : emptyForm())
  }

  useEffect(() => {
    let active = true

    async function loadTodos() {
      const localTodos = readLocalTodos()

      try {
        const response = await fetch(apiBase, { cache: 'no-store' })
        if (!response.ok) throw new Error('Online storage is not ready yet.')
        const payload = await response.json()
        if (!active) return
        const onlineTodos = Array.isArray(payload.todos) ? payload.todos : []
        const unsyncedTodos = localTodos.filter(todo => String(todo.id || '').startsWith('local-'))

        if (!unsyncedTodos.length) {
          clearLocalTodos()
          setTodos(onlineTodos)
          initialListFresh.current = true
          setStorageMode('online')
          return
        }

        setTodos([...unsyncedTodos, ...onlineTodos])
        setStorageMode('online')
        setMessage('Lokale ToDos werden mit dem Online-Speicher synchronisiert...')

        const syncedTodos = []
        for (const todo of unsyncedTodos) {
          const syncResponse = await fetch(apiBase, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(todoPayload(todo)),
          })
          if (!syncResponse.ok) throw new Error('Could not sync local ToDos online.')
          const syncPayload = await syncResponse.json()
          if (syncPayload.todo) syncedTodos.push(syncPayload.todo)
        }

        if (!active) return
        clearLocalTodos()
        setTodos([...syncedTodos, ...onlineTodos])
        setMessage('')
      } catch (error) {
        if (!active) return
        setTodos(localTodos)
        setStorageMode('local')
        setMessage(error.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadTodos()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (loading) return
    const reuseInitialList = initialListFresh.current
    initialListFresh.current = false
    if (!showEvents || saving || detailId || newEventOpen || storageMode !== 'online') return
    let active = true
    let fetching = false
    const controller = new AbortController()
    async function refreshCalendar() {
      if (!active || fetching || document.visibilityState !== 'visible' || pendingMutations.current.size) return
      fetching = true
      const revision = syncRevision.current
      try {
        const response = await fetch(apiBase, { cache: 'no-store', signal: controller.signal })
        if (!response.ok) return
        const payload = await response.json()
        if (active && revision === syncRevision.current && !pendingMutations.current.size && Array.isArray(payload.todos)) setTodos(payload.todos)
      } catch { /* Keep the last known calendar and any open draft. */ }
      finally { fetching = false }
    }
    const timer = setInterval(refreshCalendar, 60_000)
    window.addEventListener('focus', refreshCalendar)
    document.addEventListener('visibilitychange', refreshCalendar)
    if (!reuseInitialList) refreshCalendar()
    return () => {
      active = false; controller.abort(); clearInterval(timer)
      window.removeEventListener('focus', refreshCalendar)
      document.removeEventListener('visibilitychange', refreshCalendar)
    }
  }, [apiBase, showEvents, loading, saving, detailId, newEventOpen, storageMode])

  useEffect(() => {
    if (!showWorkPlan) return
    let active = true

    async function loadWorkPlan() {
      try {
        const response = await fetch('/api/andarun/work?view=shifts', { cache: 'no-store' })
        if (!response.ok) throw new Error('Dienstplan konnte nicht geladen werden.')
        const payload = await response.json()
        if (!active) return
        setWorkShifts(Array.isArray(payload.shifts) ? payload.shifts : [])
        setWorkMessage('')
      } catch (error) {
        if (!active) return
        setWorkMessage(error.message)
      }
    }

    loadWorkPlan()
    return () => {
      active = false
    }
  }, [showWorkPlan])

  useEffect(() => {
    if (storageMode === 'local' && !loading) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    }
  }, [todos, storageMode, loading])

  const stats = useMemo(() => {
    const taskTodos = todos.filter(todo => todo.itemType !== 'event')
    const open = taskTodos.filter(todo => !todo.done)
    return {
      open: open.length,
      done: taskTodos.length - open.length,
      dueToday: open.filter(todo => daysUntil(todo.deadline) === 0).length,
    }
  }, [todos])

  const grouped = useMemo(() => {
    const result = Object.fromEntries(LANES.map(lane => [lane.id, []]))
    const visibleTodos = todos.filter(todo => todo.itemType !== 'event' && !todo.done)
    for (const todo of visibleTodos) {
      const lane = result[displayLane(todo)] ? displayLane(todo) : 'today'
      result[lane].push(todo)
    }
    result.watch.sort((a, b) => {
      if (!a.deadline && !b.deadline) return 0
      if (!a.deadline) return 1
      if (!b.deadline) return -1
      return a.deadline.localeCompare(b.deadline)
    })
    return result
  }, [todos])

  const completedGroups = useMemo(() => {
    const groups = new Map()
    const completed = todos
      .filter(todo => todo.itemType !== 'event' && todo.done)
      .sort((a, b) => new Date(b.completedAt || b.updatedAt || 0) - new Date(a.completedAt || a.updatedAt || 0))

    for (const todo of completed) {
      const stamp = todo.completedAt || todo.updatedAt || new Date().toISOString()
      const date = new Date(stamp)
      const key = Number.isNaN(date.getTime()) ? 'Unknown date' : date.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(todo)
    }

    return [...groups.entries()].map(([date, items]) => ({ date, items }))
  }, [todos])

  async function createTodo(event) {
    event.preventDefault()
    const title = form.title.trim()
    if (!title) return

    setSaving(true)
    setMessage('')
    const optimistic = {
      id: makeId(),
      title,
      note: form.itemType === 'event' ? combineEventNote(form.location, form.note) : form.note.trim(),
      lane: form.lane,
      deadline: form.deadline,
      itemType: form.itemType,
      eventTime: form.itemType === 'event' && !form.allDay ? form.eventTime : '',
      endDate: form.itemType === 'event' && form.allDay ? form.endDate || form.deadline : '',
      endTime: form.itemType === 'event' && !form.allDay ? form.endTime : '',
      allDay: form.itemType === 'event' ? form.allDay : false,
      done: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    if (storageMode === 'local') {
      setTodos(prev => [optimistic, ...prev])
      resetComposer()
      setSaving(false)
      return
    }

    try {
      const response = await fetch(apiBase, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, note: optimistic.note }),
      })
      if (!response.ok) throw new Error('Could not save online.')
      const payload = await response.json()
      setTodos(prev => [payload.todo, ...prev])
      resetComposer()
    } catch (error) {
      setTodos(prev => [optimistic, ...prev])
      setStorageMode('local')
      setMessage(`${error.message} Saved locally for now.`)
      resetComposer()
    } finally {
      setSaving(false)
    }
  }

  async function saveNewEvent(event) {
    event.preventDefault()
    const title = newEventForm.title.trim()
    if (!title) return

    setSaving(true)
    setMessage('')
    const optimistic = {
      id: makeId(),
      title,
      note: combineEventNote(newEventForm.location, newEventForm.note),
      lane: laneFromDeadline(newEventForm.deadline),
      deadline: newEventForm.deadline,
      itemType: 'event',
      eventTime: newEventForm.allDay ? '' : newEventForm.eventTime,
      endDate: newEventForm.allDay ? newEventForm.endDate || newEventForm.deadline : '',
      endTime: newEventForm.allDay ? '' : newEventForm.endTime,
      allDay: Boolean(newEventForm.allDay),
      done: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    if (storageMode === 'local') {
      setTodos(prev => [optimistic, ...prev])
      setMonthView(monthKeyFromDate(newEventForm.deadline))
      closeNewEvent()
      setSaving(false)
      return
    }

    try {
      const response = await fetch(apiBase, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newEventForm,
          title,
          note: optimistic.note,
          lane: laneFromDeadline(newEventForm.deadline),
          itemType: 'event',
          eventTime: newEventForm.allDay ? '' : newEventForm.eventTime,
          endDate: newEventForm.allDay ? newEventForm.endDate || newEventForm.deadline : '',
          endTime: newEventForm.allDay ? '' : newEventForm.endTime,
        }),
      })
      if (!response.ok) throw new Error('Could not save online.')
      const payload = await response.json()
      setTodos(prev => [payload.todo, ...prev])
      setMonthView(monthKeyFromDate(newEventForm.deadline))
      closeNewEvent()
    } catch (error) {
      setTodos(prev => [optimistic, ...prev])
      setStorageMode('local')
      setMessage(`${error.message} Saved locally for now.`)
      setMonthView(monthKeyFromDate(newEventForm.deadline))
      closeNewEvent()
    } finally {
      setSaving(false)
    }
  }

  async function importCalendarFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setMessage('')
    try {
      const imported = parseIcsEvents(await file.text())
      const preview = imported.slice(0, 3).map(item => `${item.deadline}${item.eventTime ? ` ${item.eventTime}` : ' ganztägig'} · ${item.title}`).join('\n')
      const more = imported.length > 3 ? `\n… und ${imported.length - 3} weitere` : ''
      if (!window.confirm(`${imported.length} Termin(e) importieren?\n\n${preview}${more}`)) return

      setSaving(true)
      const results = await Promise.all(imported.map(async item => {
        const note = [item.location ? `Ort: ${item.location}` : '', item.note].filter(Boolean).join('\n')
        const payload = {
          ...item,
          note,
          lane: laneFromDeadline(item.deadline),
        }
        const response = await fetch(apiBase, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!response.ok) throw new Error(`„${item.title}“ konnte nicht importiert werden.`)
        return (await response.json()).todo
      }))

      setTodos(previous => [...results, ...previous])
      setMonthView(monthKeyFromDate(results[0]?.deadline || imported[0].deadline))
      setMessage(`${results.length} Termin(e) wurden importiert.`)
    } catch (error) {
      setMessage(error.message || 'Die Kalenderdatei konnte nicht importiert werden.')
    } finally {
      setSaving(false)
    }
  }

  const monthDays = useMemo(() => buildMonthDays(monthView), [monthView])

  const calendarMarkersByDate = useMemo(() => {
    const map = new Map()
    const entries = getBadenWuerttembergCalendarEntriesInRange(`${monthView}-01`, `${monthView}-31`)
    for (const item of entries) {
      const days = item.endDate && item.endDate !== item.date ? datesBetween(item.date, item.endDate) : [item.date]
      for (const day of days) {
        if (!day.startsWith(monthView)) continue
        if (!map.has(day)) map.set(day, [])
        map.get(day).push(item)
      }
    }
    return map
  }, [monthView])

  const workByDate = useMemo(() => {
    const map = new Map()
    for (const shift of workShifts) {
      if (shift?.date?.startsWith(monthView)) map.set(shift.date, shift)
    }
    return map
  }, [workShifts, monthView])

  const eventsByDate = useMemo(() => {
    const map = new Map()
    for (const todo of todos) {
      if (todo.itemType !== 'event' || !todo.deadline) continue
      const eventDays = todo.allDay ? datesBetween(todo.deadline, todo.endDate) : [todo.deadline]
      for (const day of eventDays) {
        if (!day.startsWith(monthView)) continue
        if (!map.has(day)) map.set(day, [])
        map.get(day).push(todo)
      }
    }
    for (const items of map.values()) {
      items.sort((a, b) => {
        if (a.allDay && !b.allDay) return -1
        if (!a.allDay && b.allDay) return 1
        return (a.eventTime || '').localeCompare(b.eventTime || '')
      })
    }
    return map
  }, [todos, monthView])

  async function patchTodo(id, patch) {
    if (pendingMutations.current.has(id)) return false
    const previous = todos
    const saved = previous.find(todo => todo.id === id)
    const normalizedPatch = typeof patch.done === 'boolean'
      ? { ...patch, completedAt: patch.done ? new Date().toISOString() : null }
      : patch
    setTodos(prev => prev.map(todo => todo.id === id ? { ...todo, ...normalizedPatch, updatedAt: new Date().toISOString() } : todo))

    if (storageMode === 'local' || id.startsWith('local-')) return true
    pendingMutations.current.add(id); syncRevision.current += 1
    try {
      const response = await fetch(apiBase, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...patch, ...(saved?.updatedAt ? { expectedUpdatedAt: saved.updatedAt } : {}) }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || 'Could not update online.')
      setTodos(prev => prev.map(todo => todo.id === id ? payload.todo : todo))
      return true
    } catch (error) {
      setTodos(prev => prev.map(todo => todo.id === id && saved ? saved : todo))
      setMessage(error.message)
      return false
    } finally { pendingMutations.current.delete(id); syncRevision.current += 1 }
  }

  function moveTodoToLane(todo, laneId) {
    if (!todo || !LANES.some(lane => lane.id === laneId) || todo.lane === laneId) return
    const deadline = deadlineForLane(laneId, todo.deadline)
    patchTodo(todo.id, { lane: laneId, deadline })
  }

  async function deleteTodo(id) {
    if (pendingMutations.current.has(id)) return
    syncRevision.current += 1
    const previous = todos
    setTodos(prev => prev.filter(todo => todo.id !== id))

    if (storageMode === 'local' || id.startsWith('local-')) return

    pendingMutations.current.add(id)
    try {
      const response = await fetch(`${apiBase}?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Could not delete online.')
    } catch (error) {
      setTodos(previous)
      setMessage(error.message)
    } finally { pendingMutations.current.delete(id); syncRevision.current += 1 }
  }

  function openDetail(todo) {
    setDetailId(todo.id)
    setDetailForm(formFromTodo(todo))
  }

  function openNewEvent(day) {
    if (!day) return
    setDetailId(null)
    setNewEventForm(eventFormForDate(day))
    setNewEventOpen(true)
  }

  function closeNewEvent() {
    setNewEventOpen(false)
    setNewEventForm(eventFormForDate())
  }

  function closeDetail() {
    setDetailId(null)
    setDetailForm(emptyForm())
  }

  function handleDragStart(event, todo) {
    setDraggingId(todo.id)
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', todo.id)
  }

  function handleDragEnd() {
    setDraggingId(null)
    setDropLaneId(null)
  }

  function handleDragOver(event, laneId) {
    if (!draggingId) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    setDropLaneId(laneId)
  }

  function handleDrop(event, laneId) {
    event.preventDefault()
    const id = event.dataTransfer.getData('text/plain') || draggingId
    const todo = todos.find(item => item.id === id)
    moveTodoToLane(todo, laneId)
    handleDragEnd()
  }

  async function saveDetail(event) {
    event.preventDefault()
    const title = detailForm.title.trim()
    if (!detailId || !title) return

    const patch = {
      title,
      note: detailForm.itemType === 'event' ? combineEventNote(detailForm.location, detailForm.note) : detailForm.note.trim(),
      deadline: detailForm.deadline,
      lane: laneFromDeadline(detailForm.deadline),
      itemType: detailForm.itemType,
      allDay: detailForm.itemType === 'event' ? detailForm.allDay : false,
      eventTime: detailForm.itemType === 'event' && !detailForm.allDay ? detailForm.eventTime : '',
      endDate: detailForm.itemType === 'event' && detailForm.allDay ? detailForm.endDate || detailForm.deadline : '',
      endTime: detailForm.itemType === 'event' && !detailForm.allDay ? detailForm.endTime : '',
    }

    if (!(await patchTodo(detailId, patch))) return
    if (patch.itemType === 'event' && patch.deadline) setMonthView(monthKeyFromDate(patch.deadline))
    closeDetail()
  }

  async function deleteDetail() {
    if (!detailId) return
    if (!window.confirm('Diesen Eintrag endgültig löschen? Zum Behalten bitte „Termin absagen“ verwenden.')) return
    await deleteTodo(detailId)
    closeDetail()
  }

  const detailTodo = detailId ? todos.find(todo => todo.id === detailId) : null

  return (
    <main dir="ltr" className={`${styles.page} ${view === 'events' ? styles.eventsPage : ''} ${theme === 'light' ? styles.lightPage : ''}`}>
      <section className={styles.hero}>
        {showHomeLink && <Link href={homeHref} className={styles.backLink}>← {homeLabel}</Link>}
        {view === 'events' ? (
          <div className={styles.heroTitle}>
            <h1>Termine</h1>
            <p>Persönlicher Kalender</p>
          </div>
        ) : (
          <div>
            <span className={styles.kicker}>Private Planung</span>
            <h1>{title || 'ToDos'}</h1>
          </div>
        )}
        {view === 'events' ? (
          <button className={styles.heroAddBtn} type="button" onClick={() => openNewEvent(todayValue())}>
            <ToolbarIcon name="add" />
            Neuer Termin
          </button>
        ) : <div className={styles.stats}>
          <span><strong>{stats.open}</strong> offen</span>
          <span><strong>{stats.dueToday}</strong> heute</span>
          <span><strong>{stats.done}</strong> fertig</span>
          <button className={styles.completedToggle} type="button" onClick={() => setCompletedOpen(true)}>
            Archiv
          </button>
        </div>}
      </section>

      {message && <div className={styles.message}>{message}</div>}

      {showTodos && <section className={styles.composer}>
        <form onSubmit={createTodo} className={styles.form}>
          <label className={styles.titleField}>
            {view === 'events' ? 'Termin' : 'Aufgabe'}
            <input value={form.title} onChange={event => setForm(prev => ({ ...prev, title: event.target.value }))} placeholder={view === 'events' ? 'Welcher Termin steht an?' : 'Was ist zu erledigen?'} required />
          </label>
          <label>
            Datum
            <input type="date" value={form.deadline} onChange={event => {
              const deadline = event.target.value
              setForm(prev => ({ ...prev, deadline, lane: laneFromDeadline(deadline) }))
              if (deadline) setMonthView(monthKeyFromDate(deadline))
            }} min={todayValue()} />
          </label>
          {form.itemType === 'event' && !form.allDay && (
            <label className={styles.timeField}>
              Beginn
              <input
                type="time"
                value={form.eventTime}
                onChange={event => setForm(prev => ({ ...prev, eventTime: event.target.value }))}
              />
            </label>
          )}
          {form.itemType === 'event' && !form.allDay && (
            <label className={styles.timeField}>
              Ende
              <input type="time" value={form.endTime} onChange={event => setForm(prev => ({ ...prev, endTime: event.target.value }))} />
            </label>
          )}
          {form.itemType === 'event' && form.allDay && (
            <label>
              Bis
              <input type="date" value={form.endDate || form.deadline} min={form.deadline} onChange={event => setForm(prev => ({ ...prev, endDate: event.target.value }))} />
            </label>
          )}
          <EventNoteFields form={form} setForm={setForm} />
          <div className={styles.formActions}>
            {view === 'all' && <label className={`${styles.eventToggle} ${form.itemType === 'event' ? styles.eventToggleActive : ''}`}>
              <input
                type="checkbox"
                checked={form.itemType === 'event'}
                onChange={event => setForm(prev => ({
                  ...prev,
                  itemType: event.target.checked ? 'event' : 'todo',
                  allDay: event.target.checked ? prev.allDay : false,
                  eventTime: event.target.checked ? prev.eventTime : '',
                  endDate: event.target.checked ? prev.endDate || prev.deadline : '',
                  endTime: event.target.checked ? prev.endTime : '',
                }))}
              />
              <span>Termin</span>
            </label>}
            {form.itemType === 'event' && (
              <label className={styles.eventToggle}>
                <input
                  type="checkbox"
                  checked={form.allDay}
                  onChange={event => setForm(prev => ({
                    ...prev,
                    allDay: event.target.checked,
                    eventTime: event.target.checked ? '' : prev.eventTime,
                    endDate: event.target.checked ? prev.endDate || prev.deadline : '',
                    endTime: event.target.checked ? '' : prev.endTime,
                  }))}
                />
                <span>Ganztag</span>
              </label>
            )}
            <button className={styles.addBtn} type="submit" disabled={saving || !form.title.trim()}>
              {saving ? 'Speichert...' : form.itemType === 'event' ? 'Termin anlegen' : 'ToDo anlegen'}
            </button>
          </div>
        </form>
      </section>}

      {showTodos && <section className={styles.board} aria-label="ToDo board">
        {LANES.map(lane => (
          <article
            className={`${styles.column} ${styles[lane.color]} ${dropLaneId === lane.id ? styles.dropActive : ''}`}
            key={lane.id}
            onDragOver={event => handleDragOver(event, lane.id)}
            onDragLeave={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) setDropLaneId(null)
            }}
            onDrop={event => handleDrop(event, lane.id)}
          >
            <header className={styles.columnHeader}>
              <div>
                <h2>{lane.title}</h2>
                <p>{lane.subtitle}</p>
              </div>
              <strong>{grouped[lane.id].length}</strong>
            </header>

            <div className={styles.cards}>
              {grouped[lane.id].length ? grouped[lane.id].map(todo => {
                const deadlineDiff = daysUntil(todo.deadline)
                const isSoon = deadlineDiff !== null && deadlineDiff <= 2 && deadlineDiff >= 0 && !todo.done
                return (
                  <div
                    className={`${styles.card} ${todo.done ? styles.done : ''} ${draggingId === todo.id ? styles.dragging : ''}`}
                    key={todo.id}
                    draggable
                    onDragStart={event => handleDragStart(event, todo)}
                    onDragEnd={handleDragEnd}
                    onClick={() => openDetail(todo)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={event => (event.key === 'Enter' || event.key === ' ') && openDetail(todo)}
                  >
                    <div className={styles.cardTop}>
                      <button type="button" className={styles.checkBtn} onClick={event => { event.stopPropagation(); patchTodo(todo.id, { done: !todo.done }) }} aria-label={todo.done ? 'Mark open' : 'Mark done'}>
                        {todo.done ? '✓' : ''}
                      </button>
                      <strong>{todo.title}</strong>
                    </div>
                    {todo.note && <p>{todo.note}</p>}
                    <div className={styles.cardFooter}>
                      {todo.deadline ? (
                        <span className={`${styles.deadline} ${isSoon ? styles.soon : ''}`}>
                          {todo.itemType === 'event' ? `${formatDeadline(todo.deadline)} · ${formatEventMeta(todo)}` : formatDeadline(todo.deadline)}
                        </span>
                      ) : <span />}
                      <div className={styles.cardActions}>
                        <button type="button" onClick={event => { event.stopPropagation(); openDetail(todo) }}>Edit</button>
                      </div>
                    </div>
                  </div>
                )
              }) : (
                <p className={styles.empty}>Alles ruhig.</p>
              )}
            </div>
          </article>
        ))}
      </section>}

      {showNotes ? <NotesPanel /> : null}
      {showEvents && <section className={styles.monthPanel} aria-label="Termin month view">
        <header className={styles.monthHeader}>
          <div className={styles.monthNavigation}>
            <button type="button" onClick={() => setMonthView(prev => shiftMonth(prev, -1))} aria-label="Vorheriger Monat">
              <ToolbarIcon name="left" />
            </button>
            <button type="button" onClick={() => setMonthView(prev => shiftMonth(prev, 1))} aria-label="Nächster Monat">
              <ToolbarIcon name="right" />
            </button>
            <h2>{formatMonthTitle(monthView)}</h2>
            <button className={styles.todayButton} type="button" onClick={() => setMonthView(monthKeyFromDate())}>Heute</button>
          </div>
          <div className={styles.monthControls}>
            <input
              ref={importInputRef}
              type="file"
              accept="text/calendar,.ics"
              onChange={importCalendarFile}
              hidden
            />
            <button type="button" onClick={() => importInputRef.current?.click()} disabled={saving}>
              <ToolbarIcon name="upload" />
              .ics importieren
            </button>
            {showWorkPlan && <CalendarReminders />}
          </div>
        </header>

        {showWorkPlan && workMessage && <p className={styles.workPlanNotice}>{workMessage}</p>}
        <div className={styles.calendarScroller}>
        <div className={styles.monthGrid}>
          {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(day => (
            <div className={styles.weekday} key={day}>{day}</div>
          ))}
          {monthDays.map((day, index) => {
            const events = day ? eventsByDate.get(day) || [] : []
            const calendarMarkers = day ? calendarMarkersByDate.get(day) || [] : []
            const shift = day ? workByDate.get(day) : null
            const isToday = day === todayValue()
            const weekday = day ? new Date(`${day}T12:00:00Z`).getUTCDay() : -1
            const restDay = weekday === 0 || weekday === 6 || calendarMarkers.some(marker => marker.itemType === 'holiday')
            return (
              <div
                className={`${styles.monthCell} ${!day ? styles.monthCellEmpty : ''} ${isToday ? styles.monthCellToday : ''} ${restDay ? styles.monthCellRest : ''}`}
                key={day || `empty-${index}`}
                onClick={() => day && setSelectedDay(day)}
                onKeyDown={event => {
                  if (!day || (event.key !== 'Enter' && event.key !== ' ')) return
                  event.preventDefault()
                  setSelectedDay(day)
                }}
                role={day ? 'button' : undefined}
                tabIndex={day ? 0 : undefined}
                aria-label={day ? `Tagesansicht für ${formatDeadline(day)} öffnen` : undefined}
                aria-current={isToday ? 'date' : undefined}
              >
                {day && <span className={styles.monthDay}>{Number(day.slice(-2))}</span>}
                {shift && (
                  <span className={`${styles.workBadge} ${styles.monthWorkBadge} ${workDutyClass(shift)}`}>
                    {workDutyLabel(shift)}
                  </span>
                )}
                {calendarMarkers.map(marker => (
                  <span
                    className={marker.itemType === 'schoolHoliday' ? styles.monthSchoolHoliday : styles.monthHoliday}
                    title={marker.itemType === 'schoolHoliday' ? 'Schulferien in Baden-Württemberg' : 'Gesetzlicher Feiertag in Baden-Württemberg'}
                    key={marker.id}
                  >
                    <strong>{marker.itemType === 'schoolHoliday' ? 'Schulferien' : 'Feiertag'}</strong>
                    <span>{marker.title}</span>
                  </span>
                ))}
                {events.map(event => (
                  <div className={styles.monthEventRow} key={event.id}>
                    <button
                      className={`${styles.monthEvent} ${event.done ? styles.monthEventDone : ''} ${event.cancelled ? styles.monthEventCancelled : ''}`}
                      type="button"
                      onClick={clickEvent => { clickEvent.stopPropagation(); openDetail(event) }}
                      onKeyDown={keyEvent => keyEvent.stopPropagation()}
                      title={event.cancelled ? 'Abgesagt · Termin bearbeiten' : 'Termin bearbeiten'}
                    >
                      {!event.cancelled && !event.allDay && <strong>{formatEventMeta(event)}</strong>}
                      <span>{event.title}</span>
                    </button>
                    {!event.cancelled && <button
                      type="button"
                      className={`${styles.eventCheck} ${event.done ? styles.eventCheckDone : ''}`}
                      aria-label={`${event.title}: ${event.done ? 'Wieder öffnen' : 'Als erledigt markieren'}`}
                      aria-pressed={Boolean(event.done)}
                      onKeyDown={keyEvent => keyEvent.stopPropagation()}
                      onClick={clickEvent => { clickEvent.stopPropagation(); patchTodo(event.id, { done: !event.done }) }}
                    >{event.done ? '✓' : ''}</button>}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
        </div>
      </section>}

      {selectedDay && !newEventOpen && !detailId && <CalendarDay
        day={selectedDay}
        events={eventsByDate.get(selectedDay) || []}
        markers={calendarMarkersByDate.get(selectedDay) || []}
        duty={workByDate.get(selectedDay) ? workDutyLabel(workByDate.get(selectedDay)) : ''}
        formatEventMeta={formatEventMeta}
        onClose={closeDay}
        onAdd={openNewEvent}
        onEdit={openDetail}
        onToggle={event => patchTodo(event.id, { done: !event.done })}
      />}

      {completedOpen && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={() => setCompletedOpen(false)}>
          <section className={styles.completedModal} role="dialog" aria-modal="true" aria-labelledby="completed-title" onMouseDown={event => event.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div>
                <span className={styles.kicker}>Archive</span>
                <h2 id="completed-title">Completed</h2>
              </div>
              <button type="button" className={styles.modalClose} onClick={() => setCompletedOpen(false)} aria-label="Close completed tasks">×</button>
            </header>

            {completedGroups.length ? (
              <div className={styles.completedList}>
                {completedGroups.map(group => (
                  <article className={styles.completedGroup} key={group.date}>
                    <h3>{group.date}</h3>
                    <div className={styles.completedItems}>
                      {group.items.map(todo => (
                        <div className={styles.completedItem} key={todo.id}>
                          <div>
                            <strong>{todo.title}</strong>
                            {todo.note && <p>{todo.note}</p>}
                          </div>
                          <button type="button" onClick={() => patchTodo(todo.id, { done: false })}>Reopen</button>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className={styles.emptyCompleted}>No completed tasks yet.</p>
            )}
          </section>
        </div>
      )}

      {newEventOpen && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={closeNewEvent}>
          <section className={styles.detailModal} role="dialog" aria-modal="true" aria-labelledby="new-event-title" onMouseDown={event => event.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div>
                <span className={styles.kicker}>{formatDeadline(newEventForm.deadline)}</span>
                <h2 id="new-event-title">Neuer Termin</h2>
              </div>
              <button type="button" className={styles.modalClose} onClick={closeNewEvent} aria-label="Close new event">x</button>
            </header>

            <form className={styles.detailForm} onSubmit={saveNewEvent}>
              <label>
                Titel
                <input value={newEventForm.title} onChange={event => setNewEventForm(prev => ({ ...prev, title: event.target.value }))} placeholder="Was steht an?" required autoFocus />
              </label>
              <label>
                Datum
                <input type="date" value={newEventForm.deadline} onChange={event => {
                  const deadline = event.target.value
                  setNewEventForm(prev => ({
                    ...prev,
                    deadline,
                    endDate: !prev.endDate || prev.endDate < deadline ? deadline : prev.endDate,
                    lane: laneFromDeadline(deadline),
                  }))
                }} />
              </label>

              {newEventForm.allDay && (
                <label>
                  Bis
                  <input type="date" value={newEventForm.endDate || newEventForm.deadline} min={newEventForm.deadline} onChange={event => setNewEventForm(prev => ({ ...prev, endDate: event.target.value }))} />
                </label>
              )}

              <div className={styles.detailScheduleRow}>
                {!newEventForm.allDay && (
                  <>
                    <label>
                      Uhrzeit
                      <input
                        type="time"
                        value={newEventForm.eventTime}
                        onChange={event => setNewEventForm(prev => ({ ...prev, eventTime: event.target.value }))}
                      />
                    </label>
                    <label>
                      Ende
                      <input
                        type="time"
                        value={newEventForm.endTime}
                        onChange={event => setNewEventForm(prev => ({ ...prev, endTime: event.target.value }))}
                      />
                    </label>
                  </>
                )}
                <label className={styles.detailAllDayToggle}>
                  <input
                    type="checkbox"
                    checked={newEventForm.allDay}
                    onChange={event => setNewEventForm(prev => ({
                      ...prev,
                      allDay: event.target.checked,
                      eventTime: event.target.checked ? '' : prev.eventTime,
                      endDate: event.target.checked ? prev.endDate || prev.deadline : '',
                      endTime: event.target.checked ? '' : prev.endTime,
                    }))}
                  />
                  <span>Ganztag</span>
                </label>
              </div>

              <EventNoteFields form={newEventForm} setForm={setNewEventForm} />

              <div className={styles.newEventActions}>
                <button className={styles.detailGhostBtn} type="button" onClick={closeNewEvent}>Abbrechen</button>
                <button className={styles.addBtn} type="submit" disabled={saving || !newEventForm.title.trim()}>
                  {saving ? 'Saving...' : 'Termin speichern'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {detailTodo && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={closeDetail}>
          <section className={styles.detailModal} role="dialog" aria-modal="true" aria-labelledby="detail-title" onMouseDown={event => event.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div>
                <span className={styles.kicker}>{detailForm.itemType === 'event' ? 'Termin' : 'ToDo'}</span>
                <h2 id="detail-title">{detailForm.itemType === 'event' ? 'Termin' : 'ToDo'}</h2>
              </div>
              <button type="button" className={styles.modalClose} onClick={closeDetail} aria-label="Close detail">×</button>
            </header>

            <form className={styles.detailForm} onSubmit={saveDetail}>
              <label>
                Titel
                <input value={detailForm.title} onChange={event => setDetailForm(prev => ({ ...prev, title: event.target.value }))} required />
              </label>
              <label>
                Datum
                <input type="date" value={detailForm.deadline} onChange={event => {
                  const deadline = event.target.value
                  setDetailForm(prev => ({
                    ...prev,
                    deadline,
                    endDate: !prev.endDate || prev.endDate < deadline ? deadline : prev.endDate,
                    lane: laneFromDeadline(deadline),
                  }))
                }} />
              </label>

              {detailForm.itemType === 'event' && (
                <>
                {detailForm.allDay && (
                  <label>
                    Bis
                    <input type="date" value={detailForm.endDate || detailForm.deadline} min={detailForm.deadline} onChange={event => setDetailForm(prev => ({ ...prev, endDate: event.target.value }))} />
                  </label>
                )}
                <div className={styles.detailScheduleRow}>
                  {!detailForm.allDay && (
                    <>
                      <label>
                        Uhrzeit
                        <input
                          type="time"
                          value={detailForm.eventTime}
                          onChange={event => setDetailForm(prev => ({ ...prev, eventTime: event.target.value }))}
                        />
                      </label>
                      <label>
                        Ende
                        <input
                          type="time"
                          value={detailForm.endTime}
                          onChange={event => setDetailForm(prev => ({ ...prev, endTime: event.target.value }))}
                        />
                      </label>
                    </>
                  )}
                  <label className={styles.detailAllDayToggle}>
                    <input
                      type="checkbox"
                      checked={detailForm.allDay}
                      onChange={event => setDetailForm(prev => ({
                        ...prev,
                        allDay: event.target.checked,
                        eventTime: event.target.checked ? '' : prev.eventTime,
                        endDate: event.target.checked ? prev.endDate || prev.deadline : '',
                        endTime: event.target.checked ? '' : prev.endTime,
                      }))}
                    />
                    <span>Ganztag</span>
                  </label>
                </div>
                </>
              )}

              <EventNoteFields form={detailForm} setForm={setDetailForm} />

              <div className={`${styles.detailActions} ${detailForm.itemType === 'event' ? styles.detailActionsEvent : ''}`}>
                <button className={styles.detailDeleteBtn} type="button" onClick={deleteDetail}>Löschen</button>
                {detailForm.itemType === 'event' && <button className={styles.detailGhostBtn} type="button" onClick={() => patchTodo(detailId, { cancelled: !detailTodo.cancelled }).then(closeDetail)}>
                  {detailTodo.cancelled ? 'Termin wieder aktivieren' : 'Termin absagen'}
                </button>}
                {!detailTodo.cancelled && <button className={styles.detailGhostBtn} type="button" onClick={() => patchTodo(detailId, { done: !detailTodo.done }).then(closeDetail)}>
                  {detailTodo.done ? 'Wieder öffnen' : 'Erledigt'}
                </button>}
                <button className={styles.addBtn} type="submit">Speichern</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}
