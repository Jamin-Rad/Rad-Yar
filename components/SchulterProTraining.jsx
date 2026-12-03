import { SCHULTER_PRO_PATH } from '@/data/schulterProTopics'
import { lessonAssessmentActions } from '@/lib/lessonAssessmentLinks'
import { Action } from './lesson-template/LessonAction'
import styles from './lesson-template/StandardLessonShell.module.css'

export default function SchulterProTraining({ chapter }) {
  const actions = lessonAssessmentActions(SCHULTER_PRO_PATH, 'de')
  function trainingAction(action, label) {
    if (!action) return null
    const url = new URL(action.href, 'https://www.rad-yar.com')
    if (chapter) url.searchParams.set('from', SCHULTER_PRO_PATH + '?lang=de#' + chapter)
    return { ...action, href: url.pathname + url.search, label, documentNavigation: true }
  }

  return <nav aria-label="Schulter Pro trainieren" lang="de" dir="ltr" className={styles.actions}
    style={{ '--lesson-accent-strong': '#075f59' }}>
    <Action action={trainingAction(actions.mcq, 'MCQ')} className={styles.primaryAction} icon="quiz" />
    <Action action={trainingAction(actions.flashcards, 'Karteikarten')} className={styles.secondaryAction} icon="cards" />
  </nav>
}
