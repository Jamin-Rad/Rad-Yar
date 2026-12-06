'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { berlinNow, loadTodaySources, TODAY_SOURCES } from '@/utils/andarunToday'

const sourceKeys = Object.keys(TODAY_SOURCES)
const loadingSources = () => Object.fromEntries(sourceKeys.map(key => [key, { status: 'loading', data: null }]))

export default function useTodayDashboard(initialNow) {
  const [now, setNow] = useState(initialNow)
  const [sources, setSources] = useState(loadingSources)
  const [refreshing, setRefreshing] = useState(false)
  const refreshRef = useRef(null)
  const dateRef = useRef(initialNow.date)

  useEffect(() => {
    let active = true
    let controller
    let timeout
    let lastRefresh = -Infinity
    function refresh() {
      lastRefresh = performance.now()
      controller?.abort()
      clearTimeout(timeout)
      controller = new AbortController()
      const request = controller
      const nextNow = berlinNow()
      const pending = new Set(sourceKeys)
      setNow(nextNow)
      if (nextNow.date !== dateRef.current) setSources(loadingSources())
      dateRef.current = nextNow.date
      setRefreshing(true)
      const requestTimeout = setTimeout(() => {
        request.abort()
        if (active && controller === request) setSources(current => Object.fromEntries(Object.entries(current).map(([key, source]) => [key,
          pending.has(key) ? { status: 'error', data: null } : source,
        ])))
      }, 15000)
      timeout = requestTimeout
      loadTodaySources(fetch, request.signal, (key, result) => {
        pending.delete(key)
        if (active && !request.signal.aborted) setSources(current => ({ ...current, [key]: result }))
      }).finally(() => {
        clearTimeout(requestTimeout)
        if (active && controller === request) setRefreshing(false)
      })
    }
    function visibleRefresh() {
      if (document.visibilityState === 'visible' && performance.now() - lastRefresh >= 100) refresh()
    }
    refreshRef.current = refresh
    visibleRefresh()
    const poll = setInterval(visibleRefresh, 5 * 60_000)
    const clockTick = setInterval(() => {
      if (document.visibilityState !== 'visible') return
      const clock = berlinNow()
      if (clock.date !== dateRef.current) refresh()
      else setNow(clock)
    }, 60_000)
    window.addEventListener('focus', visibleRefresh)
    window.addEventListener('pageshow', visibleRefresh)
    document.addEventListener('visibilitychange', visibleRefresh)
    return () => {
      active = false
      controller?.abort()
      clearTimeout(timeout)
      clearInterval(clockTick)
      clearInterval(poll)
      window.removeEventListener('focus', visibleRefresh)
      window.removeEventListener('pageshow', visibleRefresh)
      document.removeEventListener('visibilitychange', visibleRefresh)
      refreshRef.current = null
    }
  }, [])

  const refresh = useCallback(() => refreshRef.current?.(), [])
  return { now, sources, refresh, loading: refreshing || Object.values(sources).some(source => source.status === 'loading') }
}
