import { getLessonStatus, normalizeLessonPath } from '../data/lessonStatus'
import { getLessonPreview } from './lessonPreviews'

const foundations = { de: 'Grundlagen', en: 'Foundations', fa: 'مبانی' }
const titles = {
  '/gehirn/vaskulaer/caa': foundations,
  '/mamma/bildgebung/mammographie/verkalkungen': { ...foundations, en: 'Fundamentals' },
  '/msk/knie/meniskus': { de: 'Anatomie und Vaskularisation', en: 'Anatomy and vascular supply', fa: 'آناتومی و خون‌رسانی' },
  '/thorax/kardio/arvc': { ...foundations, en: 'Fundamentals' },
  '/thorax/kardio/myokardinfarkt-differentialdiagnosen': {
    de: 'Vorgehen bei erhöhtem Troponin', en: 'Approach to elevated troponin', fa: 'رویکرد به افزایش تروپونین',
  },
}

export function publicLessonChapter(pathname) {
  const path = normalizeLessonPath(pathname)
  if (!getLessonPreview(path)?.gated || getLessonStatus(path) !== 'complete') return null
  return Object.hasOwn(titles, path) ? { path, title: titles[path] } : null
}
