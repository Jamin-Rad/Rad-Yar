'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { emptyState, readState, mergeState, STORAGE_KEY, LEGACY_STORAGE_KEY } from './courseEngine'

const endpoint = '/api/andarun/english'
const pollInterval = 5 * 60_000
const saveDelay = 700
const equal = (left, right) => JSON.stringify(left) === JSON.stringify(right)

export default function useEnglishProgress() {
  const [state, setState] = useState(emptyState)
  const [loaded, setLoaded] = useState(false)
  const [syncStatus, setSyncStatus] = useState('loading')
  const [storageWarning, setStorageWarning] = useState('')
  const actions = useRef(null)
  const update = useCallback(change => actions.current?.update(change), [])
  const sync = useCallback(() => actions.current?.refresh(), [])

  useEffect(() => {
    let current = emptyState()
    let remote = null
    let pending = false
    let busy = false
    let mounted = true
    let saveTimer, wakeTimer, pollTimer
    let retryDelay = 2000
    const visible = () => document.visibilityState === 'visible'

    function readLocal() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY)
        return raw ? readState(JSON.parse(raw)) : null
      } catch {
        setStorageWarning('Local progress could not be read. Checking your online copy.')
        return null
      }
    }

    function persist(next) {
      if (equal(next, current)) return
      current = next
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        setStorageWarning('')
      } catch {
        setStorageWarning('Local storage is unavailable. Please check your online save status.')
      }
      setState(next)
    }

    function scheduleSave(delay) {
      clearTimeout(saveTimer)
      if (mounted && visible() && navigator.onLine) saveTimer = setTimeout(() => synchronize(false), delay)
    }

    async function synchronize(refresh) {
      if (!mounted || busy || (!refresh && !pending)) return
      if (!navigator.onLine) { setSyncStatus('offline'); return }
      clearTimeout(saveTimer)
      busy = true
      setSyncStatus('saving')
      try {
        if (refresh || !remote) {
          const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(10000) })
          if (!response.ok) throw Error('Read failed')
          remote = await response.json()
        }
        for (let writes = 0; mounted; writes++) {
          // Include edits from this tab, other tabs, and the latest server revision.
          const cached = readLocal()
          const local = cached ? mergeState(cached, current) : current
          persist(mergeState(local, remote.state))
          pending = !equal(current, readState(remote.state))
          if (!pending) {
            retryDelay = 2000
            setSyncStatus('saved')
            return
          }
          if (writes === 3) throw Error('Save needs a retry')
          const body = JSON.stringify({ state: current, revision: remote.revision })
          const response = await fetch(endpoint, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' }, body,
            keepalive: new Blob([body]).size <= 60 * 1024, signal: AbortSignal.timeout(10000),
          })
          if (!response.ok && response.status !== 409) throw Error('Save failed')
          // Both a successful write and a conflict return the current server snapshot.
          remote = await response.json()
        }
      } catch {
        if (mounted) {
          setSyncStatus('offline')
          if (pending) {
            scheduleSave(retryDelay)
            retryDelay = Math.min(60_000, retryDelay * 2)
          }
        }
      } finally { busy = false }
    }

    function edit(change) {
      const cached = readLocal()
      const base = cached ? mergeState(cached, current) : current
      const next = typeof change === 'function' ? change(base) : mergeState(base, change)
      persist(next)
      if (equal(next, base)) return
      pending = true
      setSyncStatus(navigator.onLine ? 'pending' : 'offline')
      scheduleSave(saveDelay)
    }

    const flush = () => synchronize(false)
    function foreground() {
      clearTimeout(wakeTimer)
      if (!visible()) {
        clearInterval(pollTimer)
        pollTimer = undefined
        clearTimeout(saveTimer)
        void flush()
        return
      }
      if (pollTimer === undefined) pollTimer = setInterval(() => {
        if (visible()) void synchronize(true)
      }, pollInterval)
      // A single tab return often raises both focus and visibilitychange.
      wakeTimer = setTimeout(() => { if (visible()) void synchronize(true) }, 50)
    }

    current = readLocal() || current
    setState(current)
    setLoaded(true)
    actions.current = { update: edit, refresh: () => synchronize(true) }
    foreground()
    document.addEventListener('visibilitychange', foreground)
    window.addEventListener('focus', foreground)
    window.addEventListener('online', foreground)
    window.addEventListener('pagehide', flush)
    return () => {
      clearTimeout(wakeTimer)
      clearTimeout(saveTimer)
      clearInterval(pollTimer)
      document.removeEventListener('visibilitychange', foreground)
      window.removeEventListener('focus', foreground)
      window.removeEventListener('online', foreground)
      window.removeEventListener('pagehide', flush)
      void flush()
      mounted = false
      actions.current = null
    }
  }, [])
  return { state, update, loaded, syncStatus, storageWarning, sync }
}
