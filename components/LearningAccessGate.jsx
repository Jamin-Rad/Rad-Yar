import { headers } from 'next/headers'
import { getLessonStatus } from '@/data/lessonStatus'
import { hasChapterPermissions } from '@/lib/lessonAccessPaths'
import { lessonRestriction } from '@/lib/lessonRestriction'
import LearningAccessPanel from './LearningAccessPanel'
import { getLessonPreview } from '@/lib/lessonPreviews'
import LessonInProgress from './LessonInProgress'

export default async function LearningAccessGate({ children, checkLessonStatus = true, showContentBehind = false }) {
  const pathname = (await headers()).get('x-radyar-pathname') || ''
  const lessonStatus = checkLessonStatus ? getLessonStatus(pathname) : 'complete'
  if (lessonStatus === 'public' || (checkLessonStatus && hasChapterPermissions(pathname))) return children

  const restriction = await lessonRestriction(pathname, lessonStatus === 'in_progress')
  if (!restriction) return children
  const preview = checkLessonStatus && getLessonPreview(pathname)
  if (preview) return <LessonInProgress pathname={pathname} preview={preview} restriction={restriction} />
  return <LearningAccessPanel {...restriction} pathname={pathname} showContentBehind={showContentBehind}>
    {showContentBehind ? children : null}
  </LearningAccessPanel>
}
