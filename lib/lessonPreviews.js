import previews from '../data/lessonPreviews.json'
import { isLessonInProgress } from '../data/lessonStatus'

export function getLessonPreview(pathname) {
  const path = pathname?.replace(/\/+$/, '')
  return Object.hasOwn(previews, path) && !isLessonInProgress(path) ? previews[path] : null
}

export function lessonPreviewPaths() {
  return Object.keys(previews).filter(path => !isLessonInProgress(path))
}

export const canonicalSite = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.rad-yar.com'
