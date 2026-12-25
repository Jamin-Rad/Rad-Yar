import { getLessonLinkForFlashcard } from '../data/curriculum'
import { getLessonStatus, normalizeLessonPath } from '../data/lessonStatus'
import { canReadEarlyLesson } from './earlyLessonAccess'
import { lessonPaths } from './assessmentLessonPaths'

const paths = lessonPaths()

export function assessmentPath(topicId) {
  const link = paths.get(topicId) || getLessonLinkForFlashcard('/flashcards/' + topicId)
  return normalizeLessonPath(link?.split(/[?#]/)[0])
}

// Each request gets a fresh policy. Never use a caller-supplied return URL
// or a saved review record to decide which lesson owns an assessment.
export function assessmentAccess(user) {
  const decisions = new Map()
  function allowed(topicId) {
    if (!decisions.has(topicId)) {
      const path = assessmentPath(topicId)
      decisions.set(topicId, !!path && (getLessonStatus(path) === 'complete' || canReadEarlyLesson(user, path)))
    }
    return decisions.get(topicId)
  }
  return allowed
}
