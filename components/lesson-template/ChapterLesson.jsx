'use client'

import { usePathname } from 'next/navigation'
import { LessonChapterIcon } from './LegacyLessonMigration'
import StandardLessonShell, { LessonSection } from './StandardLessonShell'

const theme = { backgroundImage: '/andarun-galaxy-v3.png' }

export default function ChapterLesson({ lang, title, subject, subjectHref, chapters, renderChapter, renderIcon, ...props }) {
  const pathname = usePathname()
  const localize = value => typeof value === 'string' ? value : value?.[lang] || value?.de
  const sections = chapters.map(chapter => ({
    id: chapter.id,
    label: localize(chapter.title || chapter.label || chapter.short),
    icon: renderIcon ? chapter.icon : chapter.id,
    emphasis: chapter.emphasis || chapter.id === 'takehome' || chapter.id === 'take-home' || chapter.kind === 'take-home',
  }))
  return <StandardLessonShell {...props} lang={lang} title={title} theme={theme} heroLessonId={pathname}
    breadcrumbs={[{ label: 'RadYar', href: '/lernen?lang=' + lang }, { label: subject, href: subjectHref }, { label: title }]}
    sections={sections} renderIcon={renderIcon || (id => <LessonChapterIcon id={id} label={sections.find(section => section.id === id)?.label} />)}>
    {chapters.map(chapter => <LessonSection key={chapter.id} id={chapter.id}>{renderChapter(chapter)}</LessonSection>)}
  </StandardLessonShell>
}
