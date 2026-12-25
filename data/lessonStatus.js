import { SHOULDER_MRI_PATH } from './shoulderMriChapter.mjs'

const NON_LESSON_PATH_PREFIXES = [
  '/mamma/rechner',
]

const COMPLETED_LESSON_PATHS = new Set([
  SHOULDER_MRI_PATH,
  '/becken-m/prostata/prostatakarzinom',
  '/thorax/kardio/arvc',
  '/gehirn/vaskulaer/caa',
  '/mamma/bildgebung/mammographie/verkalkungen',
  '/msk/knie/meniskus',
  '/thorax/kardio/myokardinfarkt-differentialdiagnosen',
])

function normalizePathname(pathname) {
  if (!pathname || pathname === '/') return pathname || ''
  return pathname.replace(/\/+$/, '')
}

export function isLessonInProgress(pathname) {
  return getLessonStatus(pathname) === 'in_progress'
}

export function getContentStatus(topic) {
  const hasPage = !!topic?.link || !!topic?.sub?.some(subtopic => subtopic.link)
  if (!hasPage) return 'planned'
  if (topic?.link) {
    return COMPLETED_LESSON_PATHS.has(normalizePathname(topic.link.split('?')[0])) ? 'complete' : 'in_progress'
  }
  if (topic?.sub?.length) {
    const availableSubtopics = topic.sub.filter(subtopic => subtopic.link)
    if (
      availableSubtopics.length &&
      availableSubtopics.every(subtopic => (
        COMPLETED_LESSON_PATHS.has(normalizePathname(subtopic.link.split('?')[0]))
      ))
    ) return 'complete'
  }
  return 'in_progress'
}

export function getLessonStatus(pathname) {
  const normalizedPathname = normalizePathname(pathname)
  const isNonLesson = NON_LESSON_PATH_PREFIXES.some(prefix => (
    normalizedPathname === prefix || normalizedPathname.startsWith(`${prefix}/`)
  ))
  if (isNonLesson) return 'public'
  // Topic-local quizzes are Pro training surfaces, not unfinished lesson pages.
  if (normalizedPathname.endsWith('/mcq')) return 'complete'
  return COMPLETED_LESSON_PATHS.has(normalizedPathname) ? 'complete' : 'in_progress'
}

export function normalizeLessonPath(pathname) {
  return normalizePathname(pathname)
}
