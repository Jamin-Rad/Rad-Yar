import { readingLines } from '@/components/lesson-template/LessonReading'
import styles from './CAAPoints.module.css'

const pick = (text, lang) => typeof text === 'string' ? text : text[lang] || text.de

export default function CAAPoints({ values, lang, className }) {
  if (values.length < 2) return values.length ? <p className={className}>{readingLines(pick(values[0], lang))}</p> : null
  return <ul className={styles.points}>
    {values.map((text, index) => <li key={index}>{readingLines(pick(text, lang))}</li>)}
  </ul>
}

export function CAATermList({ items, lang }) {
  return <dl className={styles.terms}>
    {items.map(({ label, text }, index) => <div key={index}>
      <dt>{pick(label, lang)}</dt>
      <dd>{readingLines(pick(text, lang))}</dd>
    </div>)}
  </dl>
}
