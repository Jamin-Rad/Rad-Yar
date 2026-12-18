'use client'

import dynamic from 'next/dynamic'
import { useLanguage } from '@/providers/LanguageProvider'
import reading from '@/components/lesson-template/LessonReading.module.css'
import styles from './LessonPublicPreview.module.css'

// Import only the standalone opening chapters. Never import full lesson pages
// or mount the member shell (hash navigation, progress, quizzes) for guests.
const openings = {
  '/gehirn/vaskulaer/caa': dynamic(() => import('@/app/gehirn/vaskulaer/caa/CAAFoundations')),
  '/mamma/bildgebung/mammographie/verkalkungen': dynamic(() => import('@/app/mamma/bildgebung/mammographie/verkalkungen/CalcificationBasics')),
  '/msk/knie/meniskus': dynamic(() => import('@/app/msk/knie/meniskus/MeniscusAnatomy').then(module => module.AnatomyWithLead)),
  '/thorax/kardio/arvc': dynamic(() => import('@/app/thorax/kardio/arvc/ArvcBasics')),
  '/thorax/kardio/myokardinfarkt-differentialdiagnosen': dynamic(() => import('@/app/thorax/kardio/myokardinfarkt-differentialdiagnosen/TroponinApproach')),
}

export default function PublicFirstChapter({ path, title }) {
  const { lang } = useLanguage()
  const Opening = openings[path]
  if (!Opening) return null
  return <section className={`${styles.opening} ${reading.reading}`} aria-labelledby="first-chapter-title" data-public-chapter="">
    <h2 id="first-chapter-title">{title[lang] || title.de}</h2>
    <Opening lang={lang} />
  </section>
}
