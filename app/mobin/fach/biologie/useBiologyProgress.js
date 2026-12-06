'use client'

import {useEffect, useRef, useState} from 'react'
import {bindProgressSaveQueue, createProgressSaveQueue} from '../../progressSaveQueue'
import {mergeBiologyProgress} from './progress'

const CACHE = 'mobin-biologie-account-v1'
const OLD_CACHE = 'mobin-biologie-2026-12-07'
const API = '/api/mobin/biologie'
const REFRESH_INTERVAL = 120_000
const RETRY_INTERVAL = 15_000

async function requestProgress(options = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch(API, {cache: 'no-store', ...options, signal: controller.signal})
    if (!response.ok) throw new Error('Progress sync failed')
    return await response.json()
  } finally { clearTimeout(timer) }
}

function confirmed(remote, local) {
  return remote && remote.index >= local.index && remote.answers.length >= local.answers.length &&
    local.answers.every((answer, index) => JSON.stringify(answer) === JSON.stringify(remote.answers[index]))
}

function completed(record) {
  return record && record.itemCount > 0 && record.answers.length === record.itemCount
}

function settledElsewhere(remote, local) {
  return completed(remote) ||
    Boolean(remote && !completed(local) && !local.answers.slice(0, remote.answers.length)
      .every((answer, index) => JSON.stringify(answer) === JSON.stringify(remote.answers[index])))
}

export default function useBiologyProgress() {
  const [saved, setSaved] = useState(null)
  const [status, setStatus] = useState('loading')
  const current = useRef({})
  const pending = useRef({})
  const queue = useRef(null)

  function persist() {
    try { localStorage.setItem(CACHE, JSON.stringify({saved: current.current, pending: pending.current})) } catch {}
  }

  useEffect(() => {
    let live = true
    let reading = false
    let initialRead = true
    let lastSync = -Infinity
    let lastRefresh = -Infinity
    let retryTimer
    try {
      const cache = JSON.parse(localStorage.getItem(CACHE))
      const cached = mergeBiologyProgress({}, cache?.saved)
      current.current = cached
      pending.current = cache?.pending ?? {}
      // An older tab may have saved more answers after this account cache was created.
      const legacy = JSON.parse(localStorage.getItem(OLD_CACHE))
      current.current = mergeBiologyProgress(cached, legacy)
      for (const [key, record] of Object.entries(current.current)) {
        if (record !== cached[key]) pending.current[key] = record
      }
      persist()
    } catch {}
    setSaved(current.current)
    function applyRemote(data, statusOverride) {
      lastSync = Date.now()
      current.current = mergeBiologyProgress(mergeBiologyProgress({}, data.state), pending.current)
      persist()
      if (live) {
        setSaved(current.current)
        setStatus(statusOverride ?? (Object.keys(pending.current).length ? 'saving' : 'synced'))
      }
    }
    const writer = createProgressSaveQueue(async (snapshot, onExit) => {
      try {
        const data = await requestProgress({
          method: 'PATCH',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({state: snapshot}),
          keepalive: onExit,
        })
        clearTimeout(retryTimer)
        retryTimer = undefined
        let unconfirmed = false
        let resolved = false
        for (const [key, attempt] of Object.entries(snapshot)) {
          if (pending.current[key] !== attempt) continue
          const remote = data.state?.[key]
          if (confirmed(remote, attempt)) delete pending.current[key]
          else if (settledElsewhere(remote, attempt)) {
            delete pending.current[key]
            resolved = true
          }
          else unconfirmed = true
        }
        applyRemote(data, unconfirmed ? 'unconfirmed' : resolved ? 'accountResult' : undefined)
        if (unconfirmed) {
          throw new Error('Progress was not confirmed')
        }
      } catch (error) {
        if (live && error.message !== 'Progress was not confirmed') {
          setStatus('offline')
          if (retryTimer === undefined && navigator.onLine) {
            retryTimer = setTimeout(() => { void writer.flush(true) }, RETRY_INTERVAL)
          }
        }
        throw error
      }
    })
    queue.current = writer
    const unbind = bindProgressSaveQueue(writer)

    async function refresh() {
      if (!initialRead && Object.keys(pending.current).length) {
        if (Date.now() - lastRefresh < RETRY_INTERVAL) return
        lastRefresh = Date.now()
        retryPending()
        return
      }
      if (reading || Date.now() - Math.max(lastSync, lastRefresh) < REFRESH_INTERVAL) return
      initialRead = false
      lastRefresh = Date.now()
      reading = true
      const startedAt = lastSync
      try {
        const data = await requestProgress()
        if (live && lastSync === startedAt) {
          const remote = mergeBiologyProgress({}, data.state)
          const finished = Object.fromEntries(Object.entries(current.current).filter(([, record]) => completed(record)))
          const recovered = mergeBiologyProgress(remote, finished)
          for (const [key, record] of Object.entries(recovered)) {
            if (remote[key] !== record && !pending.current[key]) pending.current[key] = record
          }
          applyRemote(data)
          if (Object.keys(pending.current).length) retryPending()
        }
      } catch {
        if (live && Object.keys(pending.current).length) retryPending()
        else if (live) setStatus('offline')
      } finally {
        reading = false
      }
    }

    function retryPending() {
      writer.enqueue({...pending.current})
      setStatus('saving')
      void writer.flush(true)
    }

    function visible() { if (document.visibilityState === 'visible') void refresh() }
    void refresh()
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', visible)
    return () => {
      live = false
      clearTimeout(retryTimer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', visible)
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
    if (urgent) void queue.current?.flush(true)
    return true
  }

  function flush() { void queue.current?.flush(true) }
  return {saved, status, save, flush}
}
