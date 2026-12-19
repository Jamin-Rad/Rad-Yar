'use client'
import { LessonSection } from '@/components/lesson-template/StandardLessonShell'
import styles from './page.module.css'
export const L = (de, en, fa) => ({ de, en, fa })
export const pick = (value, lang) => typeof value === 'string' ? value : value?.[lang] || value?.de || ''
export const SECTIONS = [
  { id: 'ausgangspunkt', label: L('Vorgehen bei erhöhtem Troponin', 'Approach to elevated troponin', 'رویکرد به افزایش تروپونین') },
  { id: 'lge-muster', label: L('Late Gadolinium Enhancement (LGE)', 'Late gadolinium enhancement (LGE)', 'Late Gadolinium Enhancement (LGE)') },
  { id: 'minoca', label: L('MINOCA', 'MINOCA', 'MINOCA') },
  { id: 'takotsubo', label: L('Takotsubo-Syndrom', 'Takotsubo syndrome', 'سندروم تاکوتسوبو') },
  { id: 'myokarditis', label: L('Myokarditis', 'Myocarditis', 'میوکاردیت') },
  { id: 'sarkoidose', label: L('Kardiale Sarkoidose', 'Cardiac sarcoidosis', 'سارکوئیدوز قلبی') },
  { id: 'infarkt', label: L('Akuter vs. chronischer Infarkt', 'Acute vs. chronic infarction', 'انفارکت حاد در برابر مزمن') },
  { id: 'algorithmus', label: L('Take Home Message', 'Take Home Message', 'پیام نهایی'), emphasis: true },
]
export const SECTION_LABELS = Object.fromEntries(SECTIONS.map(section => [section.id, section.label]))

const ICONS = {
  ausgangspunkt: 'M4 12h4l2-5 4 10 2-5h4 M5 4h14v16H5z',
  'lge-muster': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v10 M7 12h10',
  infarkt: 'M3 12h4l2-6 5 12 3-7h4 M12 3v3 M12 18v3',
  minoca: 'M5 5h14v14H5z M8 9h8 M8 13h5 M8 17h3',
  takotsubo: 'M12 21s-7-4.3-7-10.1C5 7.6 7.2 5 10 5c1.2 0 2 .6 2 1.5C12 5.6 12.8 5 14 5c2.8 0 5 2.6 5 5.9C19 16.7 12 21 12 21z',
  myokarditis: 'M12 3c4 3 6 6 6 10a6 6 0 0 1-12 0c0-4 2-7 6-10 M9 13h6',
  sarkoidose: 'M7 7h.01 M12 4h.01 M17 8h.01 M8 13h.01 M15 15h.01 M12 20h.01',
  algorithmus: 'M6 4h12v4H6z M6 16h12v4H6z M12 8v8 M9 13l3 3 3-3',
  mcq: 'M5 4h14v16H5z M8 8h8 M8 12h5 M8 16h3 M17 15l1 1 2-3',
  flashcards: 'M5 6h12v14H5z M8 3h11v14 M9 10h4 M11 8v4',
  takehome: 'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z M8 12l3 3 5-6',
}

export function SectionIcon({ id }) {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[id] || ICONS['lge-muster']} /></svg>
}

export function Section({ id, title, children }) {
  return <LessonSection id={id} title={title} icon={id} bodyClassName={styles.sectionBody}>{children}</LessonSection>
}
