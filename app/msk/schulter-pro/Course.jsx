'use client'

import SchulterProTraining from '@/components/SchulterProTraining'
import { schulterProTopicId } from '@/data/schulterProTopics'
import { useLessonReadStatus } from '@/hooks/useLessonReadStatus'
import Reader from './Reader'
import styles from './reader.module.css'

function ReadControl({ chapter }) {
  const { isRead, toggleRead, authError } = useLessonReadStatus(schulterProTopicId(chapter))
  return <div className={styles.completion}>
    <button type="button" aria-pressed={isRead} onClick={toggleRead}>{isRead ? '✓ Kapitel gelesen' : 'Kapitel als gelesen markieren'}</button>
    {authError && <p role="status">Zum Speichern bitte anmelden.</p>}
  </div>
}

export default function Course() {
  return <Reader Training={SchulterProTraining} ReadControl={ReadControl} />
}
