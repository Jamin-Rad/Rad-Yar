'use client'

import dynamic from 'next/dynamic'

import Link from 'next/link'
import { useLanguage } from '@/providers/LanguageProvider'
import LegacyLessonMigration from '@/components/lesson-template/LegacyLessonMigration'
import LessonTakeHome from '@/components/LessonTakeHome'
import MeniscusAnatomy, { anatomyCopy, styles } from './MeniscusAnatomy'
import { outline } from './outline'

const TAKE_HOME_COPY = {
  de: {
    sectionLabel: 'Take home message',
    title: 'Take home message',
    lead: 'Die wichtigsten Merksätze der Lektion auf einen Blick.',
    itemTitles: {
      anatomy: 'Merke: Innenmeniskus-Mobilität',
      vascular: 'Merke: Kapselnähe und Heilung',
      gradingTear: 'Merke: Rissdiagnose im MRT',
      discoid: 'Merke: Discoider Meniskus',
      therapy: 'Merke: Save the Meniscus',
    },
    discoidDefinition: 'Kurze Definition: Ein discoider Meniskus ist eine angeborene Formvariante, meist des Außenmeniskus, mit verbreitertem, scheibenförmigem Meniskuskorpus.',
  },
  en: {
    sectionLabel: 'Take home message',
    title: 'Take home message',
    lead: 'The key points of this lesson at a glance.',
    itemTitles: {
      anatomy: 'Key point: medial meniscus mobility',
      vascular: 'Key point: capsular proximity and healing',
      gradingTear: 'Key point: tear diagnosis on MRI',
      discoid: 'Key point: discoid meniscus',
      therapy: 'Key point: Save the Meniscus',
    },
    discoidDefinition: 'Short definition: a discoid meniscus is a congenital shape variant, usually of the lateral meniscus, with a widened disc-like meniscal body.',
  },
  fa: {
    sectionLabel: 'Take home message',
    title: 'Take home message',
    lead: 'مهم‌ترین نکات این درس برای مرور سریع.',
    itemTitles: {
      anatomy: 'نکته: تحرک منیسک داخلی',
      vascular: 'نکته: نزدیکی به کپسول و ترمیم',
      gradingTear: 'نکته: تشخیص پارگی در MRI',
      discoid: 'نکته: منیسک دیسکوئید',
      therapy: 'نکته: Save the Meniscus',
    },
    discoidDefinition: 'تعریف کوتاه: منیسک دیسکوئید یک واریانت مادرزادی است، معمولاً در منیسک خارجی دیده می‌شود و تنه منیسک پهن و دیسک‌مانند است.',
  },
}
const SOURCES = [
  { label: 'ESSR · MRI of the knee practice recommendations (2024)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11399221/' },
  { label: 'AAOS · Acute Isolated Meniscal Pathology guideline (2024)', href: 'https://www.aaos.org/quality/quality-programs/acute-isolated-meniscal-pathology/' },
  { label: 'Greenaway et al. · Meniscal ramp lesions: MRI criteria and surgical correlation (2020)', href: 'https://pubmed.ncbi.nlm.nih.gov/32875293/' },
  { label: 'Kim et al. · Meniscal flounce: MRI and surgical correlation (2000)', href: 'https://pubmed.ncbi.nlm.nih.gov/10992813/' },
  { label: 'Meniscal flounce and associated tears: original MRI cohort (2020)', href: 'https://pubmed.ncbi.nlm.nih.gov/32206830/' },
  { label: 'Kise et al. · Exercise therapy versus arthroscopic partial meniscectomy (BMJ, 2016; randomized trial)', href: 'https://www.bmj.com/content/354/bmj.i3740' },
  { label: 'Rohren et al. · Discoid lateral meniscus and the frequency of meniscal tears (Skeletal Radiology, 2001)', href: 'https://pubmed.ncbi.nlm.nih.gov/11465771/' },
  { label: 'Yu et al. · Meniscal flounce MR imaging (Radiology, 1997)', href: 'https://pubs.rsna.org/doi/10.1148/radiology.203.2.9114114' },
  { label: 'MRI study of medial meniscus degeneration · Jerosch grades 0–4 (2022)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9054988/' },
  { label: 'Dillon et al. · Clinical significance of stage 2 meniscal abnormalities (1990)', href: 'https://pubmed.ncbi.nlm.nih.gov/2392029/' },
  { label: 'Simonetta et al. · Meniscus tears treatment: patterns and practical guide (2023)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10122773/' },
  { label: 'Magnetic resonance imaging of the knee (2020)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7571514/' },
  { label: 'Crues et al. · Meniscal tears of the knee: accuracy of MR imaging (Radiology, 1987)', href: 'https://pubmed.ncbi.nlm.nih.gov/3602385/' },
  { label: 'De Smet & Tuite · Two-slice-touch rule (AJR, 2006)', href: 'https://pubmed.ncbi.nlm.nih.gov/16985134/' },
  { label: 'Dorsay & Helms · Bucket-handle tear MRI signs (Skeletal Radiology, 2003)', href: 'https://pubmed.ncbi.nlm.nih.gov/12719929/' },
  { label: 'Haramati et al. · The flipped meniscus sign (Skeletal Radiology, 1993)', href: 'https://pubmed.ncbi.nlm.nih.gov/8316871/' },
  { label: 'Venkatanarasimha et al. · Potential pitfalls of a double PCL sign (2009)', href: 'https://pubmed.ncbi.nlm.nih.gov/19234702/' },
  { label: 'Nguyen et al. · MR Imaging–based Diagnosis and Classification of Meniscal Tears (RadioGraphics, 2014)', href: 'https://pubs.rsna.org/doi/10.1148/rg.344125202' },
  { label: "Samoto et al. · MRI criteria for discoid lateral meniscus", href: 'https://pubmed.ncbi.nlm.nih.gov/11973030/' },
  { label: 'SSR consensus · Standardized MRI nomenclature for knee meniscal lesions (2026)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13424353/' },
  { label: 'Allaire et al. · Biomechanical consequences of a medial posterior root tear (2008)', href: null },
  { label: 'Kim et al. · Discoid lateral meniscus: diagnosis and treatment (review)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7550551/' },
  { label: 'Radiopaedia case rID 75168 · Discoid lateral meniscus', href: 'https://radiopaedia.org/cases/75168' },
  { label: 'Radiopaedia case rID 14060 · Lateral discoid meniscus', href: 'https://radiopaedia.org/cases/14060' },
]

const path = '/msk/knie/meniskus'
export default function Lesson({ restriction, chapters, evidence }) {
  const { lang } = useLanguage()
  const meta = outline[lang]
  const { anatomy, vascular } = anatomyCopy[lang]
  const summary = TAKE_HOME_COPY[lang]
  const labels = summary.itemTitles
  const points = [
    { title: summary.lead },
    { title: labels.anatomy, detail: anatomy.key },
    { title: labels.vascular, detail: vascular.key },
    { title: labels.gradingTear, detail: meta.gradingKey },
    { title: labels.discoid, detail: summary.discoidDefinition + '\n' + meta.discoidKey },
    { title: labels.therapy, detail: meta.therapyKey },
  ]
  const from = encodeURIComponent(lang === 'de' ? path : path + '?lang=' + lang)
  return <LegacyLessonMigration lessonId="meniskus" lessonRoute={path} lang={lang} restriction={restriction}
    lessonSources={<ol>{SOURCES.map(source => <li key={source.href || evidence}><a href={source.href || evidence} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}</ol>}>
    <header>
      <h1>{meta.title}</h1>
      <Link href={'/ueben/quiz?fach=msk&n=24&themen=meniskus&from=' + from}>MCQ</Link>
      <Link href={'/flashcards/meniskus?from=' + from}>Flashcards</Link>
    </header>
    <section id="anatomie" title={anatomy.title} lead={anatomy.lead} migrationChapter><MeniscusAnatomy lang={lang} /></section>
    {['mrt','grading','risstypen','discoider','therapie','lernvideo'].map(id =>
      <section key={id} id={id} migrationChapter title={id === 'therapie' ? <>{meta.therapie}: <span className={styles.greenTitle}>{meta.save}</span></> : meta[id]}>
        {chapters?.[id]}
      </section>)}
    <section id="takehome" title={summary.title} migrationChapter><LessonTakeHome lang={lang} points={points} /></section>
  </LegacyLessonMigration>
}

// The server supplies this slot only when the reader has lesson access.
export const MemberChapters = dynamic(() => import('./MemberChapters'))
