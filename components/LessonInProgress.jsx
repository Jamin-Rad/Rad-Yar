'use client'

import { useLanguage } from '@/providers/LanguageProvider'
import { LessonChapterIcon } from './lesson-template/LegacyLessonMigration'
import StandardLessonShell, { LessonSection } from './lesson-template/StandardLessonShell'

// Early access is still required for unpublished chapters. The existing
// editorial description is the only lesson text available until approval.
export default function LessonInProgress({ pathname, preview, restriction }) {
  const { lang } = useLanguage()
  const pick = value => value?.[lang] || value?.de || value?.en || value?.fa
  const title = pick(preview.title)
  const overview = { de: 'Überblick', en: 'Overview', fa: 'معرفی درس' }
  const lesson = { de: 'Lektion', en: 'Lesson', fa: 'درس' }
  const headings = preview.headings?.length ? preview.headings : [lesson]
  const sections = [
    { id: 'overview', label: overview[lang] },
    ...headings.map((label, index) => ({ id: 'topic-' + index, label: pick(label) })),
    { id: 'takehome', label: 'Take Home Message', emphasis: true },
  ]
  return <StandardLessonShell restriction={{ ...restriction, draft: true }} lang={lang} lessonId={pathname}
    title={title} theme={{}} heroImageSrc={preview.image} heroImageAlt={pick(preview.imageAlt) || title}
    breadcrumbs={[{ label: 'RadYar', href: '/lernen?lang=' + lang }, { label: title }]}
    sections={sections} renderIcon={id => <LessonChapterIcon id={id} label={sections.find(s => s.id === id)?.label} />}>
    <LessonSection id="overview">
      <p lang={preview.excerpt?.[lang] ? lang : 'de'}>{pick(preview.excerpt) || title}</p>
    </LessonSection>
  </StandardLessonShell>
}
