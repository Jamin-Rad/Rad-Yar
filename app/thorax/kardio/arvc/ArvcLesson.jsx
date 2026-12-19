'use client'

import dynamic from 'next/dynamic'

import Definition from './ArvcBasics'

import LessonTakeHome from '@/components/LessonTakeHome'
import StandardLessonShell, { LessonSection, LessonSources } from '@/components/lesson-template/StandardLessonShell'
import { useLanguage } from '@/providers/LanguageProvider'
import { Icon } from './LessonVisuals'
import { CASES, SECTIONS, SOURCES, TAKE_HOME } from './lessonContent'
import { arvcText } from './lessonTranslations'
import styles from './page.module.css'
const HASH_ALIASES = { bilder: 'mrt', muster: 'mrt', tfc: 'kriterien', padua: 'kriterien', merksaetze: 'take-home' }
const THEME = {
  backgroundImage: '/andarun-galaxy-v3.png',
  accent: '#187e9a',
  accentStrong: '#165470',
  accentSoft: '#e0eff5',
  secondary: '#cbb080',
  secondaryStrong: '#80571f',
  heroBase: '#102435',
}
const HERO = '/educational/lesson-design/thorax--kardio--arvc-heart.webp'
const renderIcon = name => <Icon name={name}/>
const SUMMARY = { de: 'Take Home Message', en: 'Take Home Message', fa: 'پیام نهایی' }
const LOCAL_SECTIONS = Object.fromEntries(Object.entries(SUMMARY).map(([lang, label]) => [lang, [
  ...SECTIONS.map(section => ({ ...section, label: arvcText(section.title, lang) })),
  { id: 'take-home', label, icon: 'spark', emphasis: true },
]]))

function ArvcSources({ lang }) {
  const t = value => arvcText(value, lang)
  const items = [
    ...SOURCES.map(source => ({ href: source.url, title: source.label, citation: t(source.title) })),
    ...CASES.filter(item => item.id !== '95633').map(item => ({
      href: item.url,
      tag: 'Radiopaedia',
      title: `rID ${item.id} · ${item.creator}`,
      citation: t(item.title),
    })),
  ]
  return <div>
    <LessonSources lang={lang} title={t('Quellen & Bildnachweise')} items={items}
      note={t('Die MRT-Bilder und das Cine sind Originalaufnahmen. Einblendbare Orientierungspunkte von RadYar liegen separat über den unveränderten Bildern.')} />
  </div>
}

export default function ArvcLesson({ restriction, children }) {
  const { lang } = useLanguage()
  const t = value => arvcText(value, lang)
  const title = t('Arrhythmogene Kardiomyopathie')
  const localPath = href => lang === 'de' ? href : `${href}?lang=${lang}`
  return <StandardLessonShell
    restriction={restriction} lessonId="arvc-de-v4"
    heroLessonId="/thorax/kardio/arvc"
    lang={lang}
    title={title}
    author="Dr. Zia"
    className={styles.page}
    breadcrumbs={[{ label: 'RadYar', href: localPath('/') }, { label: t('Thorax'), href: localPath('/lernen/thorax') }, { label: 'ACM / ARVC' }]}
    actions={{
      mcq: { label: t('MCQ starten'), href: '/ueben/quiz?fach=thorax&n=18&themen=arvc', trailingIcon: 'arrow' },
      flashcards: { label: t('Flashcards'), href: '/flashcards/arvc' },
    }}
    learningPathLinks={[{ label: t('ACM-Rechner'), href: localPath('/padua-rechner'), icon: 'chart' }]}
    sections={LOCAL_SECTIONS[lang] || LOCAL_SECTIONS.de}
    renderIcon={renderIcon}
    theme={THEME}
    heroImageSrc={HERO}
    heroImageAlt={t('Schematische Illustration der arrhythmogenen Kardiomyopathie')}
    syncHashNavigation
    hashAliases={HASH_ALIASES}
    sources={<ArvcSources lang={lang}/>}
  >
    <LessonSection id="definition" bodyClassName={styles.chapterBody}><Definition /></LessonSection>
    {children}
    <LessonSection id="take-home">
      <LessonTakeHome points={TAKE_HOME} lang={lang} idPrefix="acm-takehome"/>
    </LessonSection>
  </StandardLessonShell>
}

// The server supplies this slot only when the reader has lesson access.
export const MemberChapters = dynamic(() => import('./MemberChapters'))
