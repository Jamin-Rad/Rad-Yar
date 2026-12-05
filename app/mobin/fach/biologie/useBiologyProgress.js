'use client'

import {useEffect, useRef, useState} from 'react'
import {bindProgressSaveQueue, createProgressSaveQueue} from '../../progressSaveQueue'
import {mergeBiologyProgress} from './progress'

const CACHE = 'mobin-biologie-account-v1'
const OLD_CACHE = 'mobin-biologie-2026-12-07'
const API = '/api/mobin/biologie'
const REFRESH_INTERVAL = 120_000

export default function useBiologyProgress() {
  const [saved, setSaved] = useState(null)
  const [studySeconds, setStudySeconds] = useState(null)
  const [status, setStatus] = useState('loading')
  const current = useRef({})
  const pending = useRef({})
  const queue = useRef(null)
  const legacyImported = useRef(false)

  function persist() {
    try { localStorage.setItem(CACHE, JSON.stringify({saved: current.current, pending: pending.current, legacyImported: legacyImported.current})) } catch {}
  }

  useEffect(() => {
    let live = true
    let reading = false
    let includeStudyTime = true
    let lastSync = -Infinity
    let lastRefresh = -Infinity
    try {
      const cache = JSON.parse(localStorage.getItem(CACHE))
      const cached = mergeBiologyProgress({}, cache?.saved)
      current.current = cached
      pending.current = cache?.pending ?? {}
      if (!cache?.legacyImported) {
        const legacy = JSON.parse(localStorage.getItem(OLD_CACHE))
        current.current = mergeBiologyProgress(cached, legacy)
        for (const [key, record] of Object.entries(current.current)) {
          if (record !== cached[key]) pending.current[key] = record
        }
      }
      legacyImported.current = true
      persist()
    } catch {}
    setSaved(current.current)
    function applyRemote(data) {
      lastSync = Date.now()
      current.current = mergeBiologyProgress(mergeBiologyProgress({}, data.state), pending.current)
      persist()
      if (typeof data.studySeconds === 'number') {
        includeStudyTime = false
        if (live) setStudySeconds(data.studySeconds)
      }
      if (live) {
        setSaved(current.current)
        setStatus(Object.keys(pending.current).length ? 'saving' : 'synced')
      }
    }
    const writer = createProgressSaveQueue(async (snapshot, onExit) => {
      try {
        const response = await fetch(includeStudyTime ? API + '?today' : API, {
          method: 'PATCH',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({state: snapshot}),
          keepalive: onExit,
          signal: AbortSignal.timeout(8000),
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
      if (reading || Date.now() - Math.max(lastSync, lastRefresh) < REFRESH_INTERVAL) return
      lastRefresh = Date.now()
      if (Object.keys(pending.current).length) {
        writer.enqueue({...pending.current})
        setStatus('saving')
        void writer.flush()
        return
      }
      reading = true
      const startedAt = lastSync
      try {
        const response = await fetch(API, {cache: 'no-store', signal: AbortSignal.timeout(6000)})
        if (!response.ok) throw new Error('Read failed')
        const data = await response.json()
        if (live && lastSync === startedAt) applyRemote(data)
      } catch {
        if (live) setStatus('offline')
      } finally {
        reading = false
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
    const record = {...next, updatedAt: Math.max(Date.now(), (current.current[key]?.updatedAt ?? 0) + 1)}
    const nextState = mergeBiologyProgress(current.current, {[key]: record})
    if (nextState[key] === current.current[key]) return false
    current.current = nextState
    pending.current = {...pending.current, [key]: nextState[key]}
    persist()
    setSaved(current.current)
    setStatus('saving')
    queue.current?.enqueue({...pending.current})
    if (urgent) void queue.current?.flush()
    return true
  }

  function flush() { void queue.current?.flush(true) }
  return {saved, status, studySeconds, save, flush}
}
