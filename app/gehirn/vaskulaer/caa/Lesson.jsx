'use client'

import dynamic from 'next/dynamic'

import { lazy } from 'react'
import { useLanguage } from '@/providers/LanguageProvider'
import { CAA_CHAPTERS, CAA_OVERVIEW as COPY, CAA_SOURCES } from '@/data/caaOutline'
import { migrateCAAProgress } from '@/lib/caaProgress.mjs'
import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import LessonTakeHome from '@/components/LessonTakeHome'
import CAAFoundations, { Icon } from './CAAFoundations'
import styles from './page.module.css'

const CAAVisual = lazy(() => import('@/components/caa-reader/Visual'))
const pick = (value, lang) => typeof value === 'string' ? value : value[lang] || value.de;
const L = (de, en, fa) => ({
  de,
  en,
  fa
});
const PATH = '/gehirn/vaskulaer/caa';
const ALIASES = {
  'mrt-def': 'mrt-diagnostik',
  boston: 'mrt-diagnostik',
  pathophysio: 'grundlagen',
  lokalisation: 'grundlagen',
  befund: 'fallbeispiele',
  'caa-case-examples': 'fallbeispiele',
  'take-home': 'takehome'
};
const bostonHref = lang => `/rechner/boston-v2?lang=${lang}`;
export default function Lesson({ restriction, chapters }) {
  const { lang } = useLanguage()
  const withLang = href => lang === 'de' ? href : `${href}${href.includes('?') ? '&' : '?'}lang=${lang}`;
  const c = value => pick(value, lang)
  return <ChapterLesson
    restriction={restriction} lessonId="caa" readerVisual={CAAVisual} lang={lang} className={styles.page}
    title={c(COPY.title)} heroImageSrc="/educational/caa-hero-schematic.webp" heroImageAlt={c(L('Schema der CAA: oberflächliche Gefäße, lobäre Mikroblutungen und Amyloid in der Gefäßwand', 'CAA schematic: superficial vessels, lobar microbleeds and amyloid in the vessel wall', 'شماتیک CAA: عروق سطحی، میکروخونریزی‌های لوبار و رسوب آمیلوئید در دیواره رگ'))}
    subject={c(L('Kopf', 'Head', 'سر'))} subjectHref={withLang('/lernen/gehirn')}
    actions={{
      mcq: { label: 'MCQ', href: withLang(`/ueben/quiz?fach=gehirn&n=23&themen=caa&from=${encodeURIComponent(withLang(PATH))}`) },
      flashcards: { label: 'Flashcards', href: withLang(`/flashcards/caa?mode=practice&from=${encodeURIComponent(withLang(PATH))}`) }
    }}
    hashAliases={ALIASES} migrateProgress={migrateCAAProgress}
    learningPathLinks={[
      { href: bostonHref(lang), label: c(L('Boston-Rechner', 'Boston calculator', 'محاسبه‌گر Boston')), icon: 'chart' },
    ]}
    chapters={CAA_CHAPTERS} renderIcon={name => <Icon name={name} />}
    renderChapter={chapter => chapter.id === 'grundlagen'
      ? <CAAFoundations lang={lang} />
      : chapter.emphasis
        ? <LessonTakeHome points={COPY.takehome} lang={lang} idPrefix="caa-take-home" />
        : chapters?.[chapter.id]}
    sources={<>{CAA_SOURCES.map(source => <a key={source.href} href={source.href} target="_blank" rel="noopener noreferrer">{source.label}</a>)}</>}
  />
}

// The server supplies this slot only when the reader has lesson access.
export const MemberChapters = dynamic(() => import('./MemberChapters'))
