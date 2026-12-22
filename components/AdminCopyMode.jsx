'use client'

import { useEffect, useState } from 'react'
import { useAuth, useUser } from '@clerk/nextjs'
import { hasCopyAllowedEmail } from '@/lib/copyPermission'

const storageKey = 'radyar.copy-permission.v2'
const lifetime = 5 * 60_000

export default function AdminCopyMode() {
  const { isLoaded, user } = useUser()
  const { isLoaded: authLoaded, sessionId } = useAuth()
  const userId = user?.id ?? null
  const [adminHint, setAdminHint] = useState(false)
  const emails = (user?.emailAddresses || []).map(entry =>
    JSON.stringify([entry.emailAddress, entry.verification?.status])).sort()
  const identity = adminHint || (userId && sessionId) ? JSON.stringify([sessionId, userId, emails, adminHint]) : null
  const fallback = Boolean(userId && sessionId && hasCopyAllowedEmail(user?.emailAddresses))
  const [verified, setVerified] = useState(null)
  const canCopy = fallback || Boolean(verified?.identity === identity && verified?.expires > Date.now() && verified.canCopy)

  useEffect(() => {
    if (!isLoaded || !authLoaded) return
    if (!identity) {
      try { sessionStorage.removeItem(storageKey) } catch {}
      setVerified(null)
      return
    }
    let active = true
    let pending = false
    let cached
    let expiryTimer
    try {
      cached = JSON.parse(sessionStorage.getItem(storageKey))
      if (cached?.identity !== identity) sessionStorage.removeItem(storageKey)
    } catch {}
    function display(entry) {
      setVerified(entry)
      clearTimeout(expiryTimer)
      expiryTimer = setTimeout(() => {
        setVerified(null)
        if (entry.adminSession) check()
      }, entry.expires - Date.now())
    }
    async function check() {
      if (cached?.identity === identity && typeof cached.canCopy === 'boolean' &&
          cached.expires > Date.now() && cached.expires <= Date.now() + lifetime) {
        display(cached)
        return
      }
      if (pending) return
      pending = true
      try {
        const response = await fetch('/api/copy-permission', { cache: 'no-store', signal: AbortSignal.timeout(10000) })
        if (!response.ok) return
        const data = await response.json()
        if (!active || data.userId !== userId || typeof data.canCopy !== 'boolean') return
        cached = { identity, expires: Date.now() + lifetime, canCopy: data.canCopy, adminSession: data.adminSession }
        try {
          if (adminHint || data.adminSession) sessionStorage.removeItem(storageKey)
          else sessionStorage.setItem(storageKey, JSON.stringify(cached))
        } catch {}
        display(cached)
      } catch { /* The existing local email rule applies until verification succeeds. */ }
      finally { pending = false }
    }
    check()
    window.addEventListener('focus', check)
    document.addEventListener('copy', check)
    return () => {
      active = false
      clearTimeout(expiryTimer)
      window.removeEventListener('focus', check)
      document.removeEventListener('copy', check)
    }
  }, [isLoaded, authLoaded, identity, userId, adminHint])

  useEffect(() => {
    function syncAdminSession() {
      setAdminHint(document.cookie.split('; ').includes('admin_copy_hint=1'))
    }
    syncAdminSession()
    window.addEventListener('admin-session-change', syncAdminSession)
    window.addEventListener('focus', syncAdminSession)
    return () => {
      window.removeEventListener('admin-session-change', syncAdminSession)
      window.removeEventListener('focus', syncAdminSession)
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('admin-copy-enabled', canCopy)

    function blockRestrictedCopy(event) {
      if (canCopy) return
      // Fatima's private notebook needs text selection for personal highlights.
      // Keep the existing copy/cut policy and other site pages unchanged.
      const target = event.target instanceof Element ? event.target : event.target?.parentElement
      if (target?.closest('[data-annotation-editor] textarea')) return
      if (event.type === 'selectstart' && target?.closest('[data-annotation-root][data-marking] [data-lesson-chapter]')) return
      if (event.type === 'selectstart' && target?.closest('[data-mhba-learning] [data-highlight-root]')) return
      event.preventDefault()
      window.getSelection?.()?.removeAllRanges()
    }

    document.addEventListener('copy', blockRestrictedCopy)
    document.addEventListener('cut', blockRestrictedCopy)
    document.addEventListener('selectstart', blockRestrictedCopy)

    return () => {
      document.removeEventListener('copy', blockRestrictedCopy)
      document.removeEventListener('cut', blockRestrictedCopy)
      document.removeEventListener('selectstart', blockRestrictedCopy)
      document.documentElement.classList.remove('admin-copy-enabled')
    }
  }, [canCopy])

  return null
}
