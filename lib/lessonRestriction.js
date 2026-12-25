import { currentUser } from '@clerk/nextjs/server'
import { getLearningAccess, getProAccess, getProRequestKind, hasEarlyAccess } from '@/utils/subscription'

// Return only the access decision, never the Clerk user. Member chapters are
// server-selected React slots, so a client-side hash cannot unlock them.
export async function lessonRestriction(pathname, earlyAccess = false) {
  return restrictionFor(await currentUser(), pathname, earlyAccess)
}

export function restrictionFor(user, pathname, earlyAccess = false) {
  if (!user) return { kind: 'sign_in' }
  if (!getProAccess(user).active) {
    return { kind: 'pro', requestKind: getProRequestKind(user), requestStatus: getLearningAccess(user).proRequest?.status || null }
  }
  if (earlyAccess && !hasEarlyAccess(user, pathname)) {
    return { kind: 'early_access', requestStatus: getLearningAccess(user).earlyAccessRequests[pathname]?.status || null }
  }
  return null
}
