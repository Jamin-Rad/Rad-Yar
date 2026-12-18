'use client'

import { usePathname } from 'next/navigation'
import { lessonPalette } from './lessonPalette.mjs'
import styles from './LessonSurface.module.css'

export default function LessonSurface({ className, style, ...props }) {
  const path = usePathname() || props['data-lesson-shell']
  return <main {...props} className={`${styles.surface} ${className}`} style={{ ...style, ...lessonPalette(path) }} />
}
