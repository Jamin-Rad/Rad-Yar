'use client'

import {useEffect, useRef, useState} from 'react'
import {bindProgressSaveQueue, createProgressSaveQueue} from '../../progressSaveQueue'
import {canSaveGeographyAttempt, geographyRoundForAttempt, isGeographyRoundComplete, mergeGeographyProgress, migrateGeographyProgress, normalizeGeographyProgress} from './progress'

const CACHE = 'mobin-geographie-account-v1'
const OLD_CACHE = 'mobin-geographie-2026-12-03'
const API = '/api/mobin/geographie'

export default function useGeographyProgress() {
  const [saved, setSaved] = useState(null)
  const [status, setStatus] = useState('loading')
  const current = useRef({})
  const confirmed = useRef({})
  const pending = useRef({})
  const queue = useRef(null)

  function persist() {
    try { localStorage.setItem(CACHE, JSON.stringify({saved: current.current, pending: pending.current})) } catch {}
  }

  useEffect(() => {
    let live = true
    try {
      const cache = JSON.parse(localStorage.getItem(CACHE))
      const legacy = cache ? {} : migrateGeographyProgress(JSON.parse(localStorage.getItem(OLD_CACHE)))
      current.current = mergeGeographyProgress(normalizeGeographyProgress(cache?.saved), legacy)
      pending.current = mergeGeographyProgress(normalizeGeographyProgress(cache?.pending, current.current), legacy)
      persist()
    } catch {}
    function applyRemote(data) {
      const remote = normalizeGeographyProgress(data.state)
      confirmed.current = mergeGeographyProgress(confirmed.current, remote)
      current.current = mergeGeographyProgress(confirmed.current, pending.current, true)
      persist()
      if (live) {
        setSaved(current.current)
        setStatus(Object.keys(pending.current).length ? 'saving' : 'synced')
      }
    }
    const writer = createProgressSaveQueue(async (snapshot, onExit) => {
      try {
        const response = await fetch(API, {
          method: 'PATCH',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({state: snapshot}),
          keepalive: onExit,
        })
        if (!response.ok) throw new Error('Save failed')
        const data = await response.json()
        for (const [key, attempt] of Object.entries(snapshot)) {
          if (pending.current[key] === attempt) delete pending.current[key]
        }
        applyRemote(data)
      } catch (error) {
        if (live) setStatus('offline')
        throw error
      }
    })
    queue.current = writer
    const unbind = bindProgressSaveQueue(writer)

    async function refresh() {
      try {
        const response = await fetch(API, {cache: 'no-store', signal: AbortSignal.timeout(6000)})
        if (!response.ok) throw new Error('Read failed')
        const data = await response.json()
        if (live) applyRemote(data)
      } catch {
        if (live) {
          setSaved(current.current)
          setStatus('offline')
        }
      } finally {
        if (live && Object.keys(pending.current).length) {
          writer.enqueue({...pending.current})
          void writer.flush()
        }
      }
    }

    void refresh()
    window.addEventListener('focus', refresh)
    return () => {
      live = false
      window.removeEventListener('focus', refresh)
      unbind()
      queue.current = null
    }
  }, [])

  function save(key, next, urgent) {
    if (!canSaveGeographyAttempt(key, current.current)) return
    const record = {...next, updatedAt: Math.max(Date.now(), (current.current[key]?.updatedAt ?? 0) + 1)}
    current.current = {...current.current, [key]: record}
    pending.current = {...pending.current, [key]: record}
    persist()
    setSaved(current.current)
    setStatus('saving')
    queue.current?.enqueue({...pending.current})
    if (urgent) void queue.current?.flush(true)
  }

  function flush() { void queue.current?.flush(true) }
  return {saved, status, save, flush}
}

export function geographyAttempts(saved) {
  return Object.entries(saved || {}).map(([key, record]) => {
    const round = geographyRoundForAttempt(key, saved)
    return {key, round, record, finished: isGeographyRoundComplete(round, record)}
  }).filter(item => item.finished || canSaveGeographyAttempt(item.key, saved))
    .sort((a, b) => b.record.updatedAt - a.record.updatedAt)
}
