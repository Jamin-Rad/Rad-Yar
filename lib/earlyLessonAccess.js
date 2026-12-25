import lessons from '../data/lessonRevisionIndex.json'
import { getLessonStatus, normalizeLessonPath } from '../data/lessonStatus'
import { getProAccess, hasEarlyAccess } from '../utils/subscription'

// Use the full route inventory, including lessons without editorial previews.
export function isEarlyLesson(pathname) {
  const path = normalizeLessonPath(pathname)
  return Object.hasOwn(lessons, path) && getLessonStatus(path) === 'in_progress'
}

export function canReadEarlyLesson(user, pathname) {
  return !!user && getProAccess(user).active && hasEarlyAccess(user, normalizeLessonPath(pathname))
}
