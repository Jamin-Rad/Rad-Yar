import { readingLines } from './LessonReading'
import styles from './TeachingRows.module.css'

// Labels and boundaries belong to the author, including in translations.
export default function TeachingRows({ rows, scale = false }) {
  return <dl className={scale ? styles.scale : styles.rows}>
    {rows.map(([label, explanation]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{readingLines(explanation)}</dd>
      </div>
    ))}
  </dl>
}
