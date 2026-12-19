'use client'
import { LessonSection } from '@/components/lesson-template/StandardLessonShell'
import styles from './page.module.css'
const SECTION_ICON_PATHS={
  grundlagen:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  groesse:'M4 8v8 M20 8v8 M4 12h16 M8 9l-4 3 4 3 M16 9l4 3-4 3',
  morphologie:'M6 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M15 4l5 3-2 5-5-2z M6 16l3-2 3 4-4 3z M16 17l4 3',
  verteilung:'M5 4v5l7 5v6 M19 4v5l-7 5 M12 3v11',
  ausdehnung:'M9 4H4v5 M15 4h5v5 M4 15v5h5 M20 15v5h-5 M8 12h8 M12 8v8',
  kombination:'M4 4h16v16H4z M4 10h16 M10 4v16 M15 14v4 M13 16h4',
  benigne:'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z M8 12l3 3 5-6',
  ultraschall:'M3 5h18v13H3z M8 21h8 M12 18v3 M5 12h3l2-4 4 7 2-3h3',
  technik:'M3 5h18v14H3z M7 9h10 M7 13h6 M8 22h8',
  kontext:'M12 4v16 M4 12h16 M7 7l10 10 M17 7L7 17',
  algorithmus:'M6 4h14v17H6z M3 8h5 M3 13h5 M3 18h5 M11 12l2 2 4-5',
  warnung:'M12 3L2 21h20z M12 9v5 M12 17v1',
  merke:'M6 3.5h12v17l-6-3.8-6 3.8z M9 8h6 M9 11.5h4',
}
export function SectionIcon({id}){return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={SECTION_ICON_PATHS[id]||SECTION_ICON_PATHS.ultraschall}/></svg>}
export function Section({id,title,children}){return <LessonSection id={id} title={title} icon={id} bodyClassName={`${styles.sectionBody} ${styles.templateSectionBody}`}>{children}</LessonSection>}
