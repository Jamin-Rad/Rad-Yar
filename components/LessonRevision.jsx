import { lessonRevisions } from '@/data/lessonRevisions'
import styles from './LessonRevision.module.css'

export default function LessonRevision({ path, lang }) {
  const date = lessonRevisions[path?.replace(/\/+$/, '')]
  if (!date) return null
  const label = { de: 'Stand', en: 'Updated', fa: 'ویرایش' }[lang]
  const formatted = new Intl.DateTimeFormat({ de: 'de-DE', en: 'en-GB', fa: 'fa-IR' }[lang], {
    calendar: 'gregory', timeZone: 'UTC', year: 'numeric',
    month: lang === 'de' ? '2-digit' : 'short', day: '2-digit',
  }).format(new Date(date))
  return <span className={styles.revision} lang={lang} dir={lang === 'fa' ? 'rtl' : 'ltr'}>
    {label} <time dateTime={date}>{formatted}</time>
  </span>
}
