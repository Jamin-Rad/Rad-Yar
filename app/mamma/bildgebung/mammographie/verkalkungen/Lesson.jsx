'use client'

import dynamic from 'next/dynamic'

import CalcificationBasics from './CalcificationBasics'
import { useMemo } from 'react'
import {useLanguage} from '@/providers/LanguageProvider'
import StandardLessonShell,{LessonSources,TakeHomeList} from '@/components/lesson-template/StandardLessonShell'
import styles from './page.module.css'
import {COPY,GERMAN_SECTIONS,L,pick} from './content'
import {translateLesson} from './translations'
const ID='mammographie-mikrokalk',PATH='/mamma/bildgebung/mammographie/verkalkungen'
const TEMPLATE_COPY={
  path:L('Lernpfad','Learning path','مسیر یادگیری'),
  close:L('Schließen','Close','بستن'),
  progress:L('gelesen','read','خوانده‌شده'),
  continue:L('Lektion fortsetzen','Continue lesson','ادامه درس'),
  completeLesson:L('Ganze Lektion als gelesen markieren','Mark full lesson as read','علامت‌گذاری کل درس به‌عنوان خوانده‌شده'),
  lessonCompleted:L('Ganze Lektion gelesen','Full lesson marked as read','کل درس خوانده شد'),
  complete:L('Abschnitt als gelesen markieren','Mark section as read','علامت‌گذاری بخش به‌عنوان خوانده‌شده'),
  completed:L('Als gelesen markiert','Marked as read','به‌عنوان خوانده‌شده علامت‌گذاری شد'),
  open:L('Abschnitt öffnen','Open section','باز کردن بخش'),
  mcq:L('MCQ starten','Start MCQs','شروع MCQ'),
  takeHome:L('Take Home Message','Take Home Message','Take Home Message'),
}
import { Section, SectionIcon } from './Sections'
const REFERENCES=[

  {
    tag:L('Übersicht','Review','مرور'),
    title:'Microcalcification on mammography: approaches to interpretation and biopsy',
    citation:'Wilkinson L, Thomas V, Sharma N. Br J Radiol. 2017;90:20160594. PMID 27648482.',
    scope:L('Pragmatischer Überblick zu Interpretation, Zusatzaufnahmen und Biopsiestrategie.','Practical overview of interpretation, additional views, and biopsy strategy.','مرور کاربردی تفسیر، نماهای تکمیلی و راهبرد بیوپسی.'),
    href:'https://pubmed.ncbi.nlm.nih.gov/27648482/',
  },
  {
    tag:L('Risikostratifikation','Risk stratification','طبقه‌بندی خطر'),
    title:'The positive predictive value of BI-RADS microcalcification descriptors and final assessment categories',
    citation:"Bent CK, Bassett LW, D'Orsi CJ, Sayre JW. AJR. 2010;194:1378–1383. PMID 20410428.",
    scope:L('Positiver Vorhersagewert von Morphologie, Verteilung und BI-RADS-Endkategorie.','Positive predictive value of morphology, distribution, and final BI-RADS category.','ارزش اخباری مثبت مورفولوژی، توزیع و دسته نهایی BI-RADS.'),
    href:'https://pubmed.ncbi.nlm.nih.gov/20410428/',
  },
  {
    tag:L('Scoring-Modell','Scoring model','مدل امتیازدهی'),
    title:'Scoring System to Stratify Malignancy Risks for Mammographic Microcalcifications Based on BI-RADS 5th Edition Descriptors',
    citation:'Youk JH et al. Korean J Radiol. 2019;20:1646–1652. PMID 31854152.',
    scope:L('Grundlage des vereinfachten Morphologie-mal-Verteilung-Modells dieser Lektion.','Basis for the simplified morphology-by-distribution model used in this lesson.','مبنای مدل ساده‌شده مورفولوژی در توزیع در این درس.'),
    href:'https://pubmed.ncbi.nlm.nih.gov/31854152/',
  },
  {
    tag:L('Klassifikation','Classification','طبقه‌بندی'),
    title:'Breast microcalcifications: the UK RCR 5-point breast imaging system or BI-RADS; which is the better predictor of malignancy?',
    citation:"Metaxa L, Healy NA, O'Keeffe SA. Br J Radiol. 2019;92:20190177. PMID 31365279.",
    scope:L('Vergleich der Klassifikationssysteme und Einordnung von Morphologie und Ausdehnung.','Comparison of classification systems and assessment of morphology and extent.','مقایسه سامانه‌های طبقه‌بندی و ارزیابی مورفولوژی و وسعت.'),
    href:'https://pubmed.ncbi.nlm.nih.gov/31365279/',
  },
  {
    tag:L('Systematischer Review','Systematic review','مرور سیستماتیک'),
    title:'MR Imaging for Diagnosis of Malignancy in Mammographic Microcalcifications',
    citation:'Bennani-Baiti B, Baltzer PA. Radiology. 2017;283:692–701. PMID 27788035.',
    scope:L('Diagnostische Leistung der kontrastverstärkten MRT bei mammographischem Mikrokalk.','Diagnostic performance of contrast-enhanced MRI for mammographic microcalcifications.','عملکرد تشخیصی MRI با کنتراست در میکروکلسیفیکاسیون‌های ماموگرافیک.'),
    href:'https://pubmed.ncbi.nlm.nih.gov/27788035/',
  },
  {
    tag:L('Metaanalyse','Meta-analysis','متاآنالیز'),
    title:'Can supplementary contrast-enhanced MRI of the breast avoid needle biopsies in suspicious microcalcifications?',
    citation:'Fueger BJ et al. Breast. 2021;56:53–60. PMID 33618160.',
    scope:L('Evidenz und Grenzen eines MRT-gestützten Biopsieverzichts bei ausgewählten suspekten Verkalkungen.','Evidence and limitations of MRI-supported biopsy avoidance in selected suspicious calcifications.','شواهد و محدودیت‌های صرف‌نظر از بیوپسی با کمک MRI در کلسیفیکاسیون‌های مشکوک منتخب.'),
    href:'https://pubmed.ncbi.nlm.nih.gov/33618160/',
  },
]
export default function Lesson({ restriction, children }){
  const { lang } = useLanguage()
  const t = value => translateLesson(value,lang)
  const tx=value=>pick(value,lang)
  const withLang=href=>lang==='de'?href:`${href}${href.includes('?')?'&':'?'}lang=${lang}`
  const lessonSections=useMemo(()=>GERMAN_SECTIONS.map((section,index)=>({
    ...section,
    label:translateLesson(section.label.de,lang),
    icon:section.id,
    emphasis:index===GERMAN_SECTIONS.length-1,
  })),[lang])
  const labels=useMemo(()=>({
    contents:tx(COPY.contents),
    path:tx(TEMPLATE_COPY.path),
    close:tx(TEMPLATE_COPY.close),
    progress:tx(TEMPLATE_COPY.progress),
    continue:tx(TEMPLATE_COPY.continue),
    completeLesson:tx(TEMPLATE_COPY.completeLesson),
    lessonCompleted:tx(TEMPLATE_COPY.lessonCompleted),
    complete:tx(TEMPLATE_COPY.complete),
    completed:tx(TEMPLATE_COPY.completed),
    open:tx(TEMPLATE_COPY.open),
    takeHome:tx(TEMPLATE_COPY.takeHome),
  }),[lang])
  const breadcrumbs=[
    {label:'RadYar',href:withLang('/')},
    {label:tx(COPY.mamma),href:withLang('/lernen/mamma')},
    {label:tx(COPY.mammography)},
    {label:tx(COPY.title)},
  ]
  const actions={
    mcq:{label:tx(TEMPLATE_COPY.mcq),href:withLang(`/ueben/quiz?fach=mamma&n=10&themen=${ID}&from=${encodeURIComponent(withLang(PATH))}`),trailingIcon:'arrow'},
    flashcards:{label:tx(COPY.flashcards),href:withLang(`/flashcards/${ID}?from=${encodeURIComponent(withLang(PATH))}`)},
  }
  const references=REFERENCES.map(reference=>({
    ...reference,
    tag:pick(reference.tag,lang),
    scope:pick(reference.scope,lang),
  }))

  return <StandardLessonShell
    restriction={restriction} lessonId={ID} heroLessonId={PATH}
    lang={lang}
    title={tx(COPY.title)}
    author="Dr. Zia"
    breadcrumbs={breadcrumbs}
    sections={lessonSections}
    labels={labels}
    actions={actions}
    renderIcon={id=><SectionIcon id={id}/>}
    theme={{
      backgroundImage:'/andarun-galaxy-v3.png',
      heroImage:'/mamma/mammographie/verkalkungen/verkalkungen-hero-v4.png',
      heroImageOpacity:.9,
      accent:'#e45a88',
      accentStrong:'#7a2348',
      accentSoft:'#f4dce6',
      secondary:'#73c5cf',
      secondaryStrong:'#257985',
      heroBase:'#0c0b13',
    }}
    className={lang==='fa'?styles.rtl:''}
    sources={<LessonSources
      title={pick(L('Quellen','Sources','منابع'),lang)}
      items={references}
      note={pick(L('Redaktion und Quellen aktualisiert: 25. Oktober 2026 · Fachliche Freigabe durch Dr. Zia ausstehend.','Editorial and source update: 25 October 2026 · Clinical approval by Dr. Zia pending.','به‌روزرسانی تحریری و منابع: ۲۵ اکتبر ۲۰۲۶ · تأیید علمی Dr. Zia در انتظار است.'),lang)}
    />}
  >
  <Section {...GERMAN_SECTIONS[0]} title={t(GERMAN_SECTIONS[0].label.de)}>
    <CalcificationBasics lang={lang} />
  </Section>
  {children}
  <Section {...GERMAN_SECTIONS[8]} title={t(GERMAN_SECTIONS[8].label.de)}>
    <TakeHomeList items={[
      {title:pick(L("Systematisch beurteilen","Assess systematically","ارزیابی سیستماتیک"),lang),detail:t("Vier Merkmale systematisch beurteilen: Partikelgröße, Morphologie, Verteilung und Gesamtausdehnung. Die Größe allein beweist weder Benignität noch Malignität.")},
      {title:pick(L("Kalkdetails erkennen","Identify calcification details","تشخیص جزئیات کلسیفیکاسیون"),lang),detail:t("2D-Vergrößerungsaufnahmen zeigen die Kalkdetails; DBT ergänzt den räumlichen Kontext. Typisch benigne Muster wie Coarse (klassisch popcornartig), Rim, sekretorische Stäbchen und Layering sicher erkennen.")},
      {title:pick(L("Morphologie × Verteilung","Morphology × distribution","مورفولوژی × توزیع"),lang),detail:t("Morphologie und Verteilung gemeinsam bewerten: Fein pleomorpher oder fein linearer/verzweigter Kalk in linearer oder segmentaler Anordnung ist besonders suspekt.")},
      {title:pick(L("Stabilität","Stability","پایداری"),lang),detail:t("Auch langfristige Stabilität schließt DCIS bei suspekter Morphologie nicht aus.")},
      {title:pick(L("Duktaler Prozess","Ductal process","فرایند مجرایی"),lang),detail:t("Suspekter Mikrokalk kann DCIS oder ein invasives Karzinom mit intraduktaler Komponente begleiten. Das Bild beweist keine bestimmte Histologie.")},
      {title:pick(L("Ultraschall & MRT","Ultrasound & MRI","سونوگرافی و MRI"),lang),detail:t("Ultraschall hilft bei Korrelatsuche und Biopsieplanung; MRT ergänzt Gewebe- und Ausdehnungsbeurteilung. Eine negative MRT schließt DCIS nicht vollständig aus.")},
      {title:pick(L("Individuelle Entscheidung","Individual decision","تصمیم‌گیری فردی"),lang),detail:t("Bei bestätigter mammographischer Kategorie 4 oder 5 bleibt Gewebediagnostik Standard. MRT-gestützter Biopsieverzicht ist eine begrenzte Forschungsfrage; negative MRT allein verordnet keine Herabstufung oder Verlaufskontrolle.")},
    ]}/>
  </Section>
  </StandardLessonShell>
}

// The server supplies this slot only when the reader has lesson access.
export const MemberChapters = dynamic(() => import('./MemberChapters'))
