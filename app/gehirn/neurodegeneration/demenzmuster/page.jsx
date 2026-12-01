'use client'

import { useState } from 'react'
import StandardLessonShell, { LessonSection, LessonSources, TakeHomeList } from '@/components/lesson-template/StandardLessonShell'
import { useLanguage } from '@/providers/LanguageProvider'
import { GEHIRN_DEMENZMUSTER_LESSON as originalLesson } from '@/data/gehirnDemenzMusterLesson'
import Atlas, { Credit, ImageFigure, Tabs, localize } from './Atlas'
import Checks from './Checks'
import { caseUrl, cases, fazekasFigure, mtaFigure } from './caseContent'
import { L, alternatives, copy, patterns, reading, references, reporting, scales, ventricleMeasurements } from './lessonContent'
import styles from './page.module.css'

const route = '/gehirn/neurodegeneration/demenzmuster'
const hero = '/educational/lesson-design/gehirn--neurodegeneration--demenzmuster.webp'
const brain = L('Gehirn', 'Brain', 'مغز')
const heroAlt = L('Schematische Illustration des Gehirns mit MRT-Schnittebenen', 'Teaching illustration of the brain with MRI imaging planes', 'تصویر آموزشی مغز همراه با صفحات برش MRI')
const sourceTitle = L('Quellen und Bildnachweise', 'References and image credits', 'منابع علمی و تصویری')
const relatedCase = L('Passenden MRT-Fall ansehen', 'View matching MRI case', 'مشاهدهٔ کیس MRI مرتبط')

const titles = {
  mrt: copy.protocol,
  alzheimer: L('Mesiotemporal oder posterior?', 'Medial temporal or posterior?', 'تمپورال داخلی یا خلفی؟'),
  ftd: L('Frontotemporale Muster', 'Frontotemporal patterns', 'الگوهای فرونتوتمپورال'),
  lewy: patterns[4].title,
  skalen: copy.scales,
  vascular: copy.vascular,
  atlas: copy.atlas,
  befund: copy.report,
  'self-check': L('Selbstcheck', 'Self-check', 'خودآزمایی'),
  'take-home': L('Take Home Message', 'Take Home Message', 'پیام نهایی'),
}

const icons = {
  mrt: 'M6 3H3v3m15-3h3v3M3 18v3h3m15-3v3h-3M5 12h14M12 5v14',
  alzheimer: 'M3 12c2-7 6-8 9-4 4-3 8 0 9 4-2 7-6 8-9 4-4 3-8 0-9-4z',
  ftd: 'M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4',
  lewy: 'M12 4a4 4 0 0 0-7 3 4 4 0 0 0-1 7 4 4 0 0 0 7 4V4m2 0a4 4 0 0 1 7 3 4 4 0 0 1 1 7 4 4 0 0 1-7 4V4',
  skalen: 'M4 17 17 4l3 3L7 20zM9 12l2 2m1-5 2 2m1-5 2 2',
  vascular: 'M12 21V10m0 1-6-5m6 5 6-5M6 6V3m12 3V3m-6 12-5 3m5-3 5 3',
  atlas: 'M4 7h16v13H4zM7 4h10M4 16l5-4 4 3 3-2 4 4',
  befund: 'M6 3h9l3 3v15H6zM9 10h6m-6 4h6m-6 4h4',
  'self-check': 'm4 12 5 5L20 6',
  'take-home': 'm12 2 1.6 6.4L20 10l-6.4 1.6L12 18l-1.6-6.4L4 10l6.4-1.6L12 2Z',
}
const caseForPattern = { alzheimer: '22196', posterior: '43384', ftd: '92412', semantic: '22224', lewy: '28774' }
const sectionsForLanguage = Object.fromEntries(['de', 'en', 'fa'].map(lang => [lang, Object.entries(titles).map(([id, title]) => ({
  id, icon: id, label: localize(title, lang), emphasis: id === 'take-home',
}))]))
const theme = {
  backgroundImage: '/andarun-galaxy-v3.png',
  accent: '#187e9a', accentStrong: '#165470', accentSoft: '#e0eff5',
  secondary: '#cbb080', secondaryStrong: '#80571f', heroBase: '#102435',
}
const hashAliases = { 'source-pdf': 'skalen', 'ftd-source-pattern': 'ftd', bilder: 'atlas' }
const scaleFigures = { mta: mtaFigure, fazekas: fazekasFigure }
const sourceItems = [
  ...references.map(([title, href, citation]) => ({ title, href, citation, tag: L('Literatur', 'Literature', 'منابع علمی') })),
  ...[...cases, ...Object.values(scaleFigures)].map(item => ({ tag: 'Radiopaedia', title: `rID ${item.id} · ${item.author}`, href: caseUrl(item.id), citation: item.label || item.alt })),
]

function Icon({ name }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>
}

function Rows({ rows, lang }) {
  const t = value => localize(value, lang)
  return <dl className={styles.rows}>{rows.map(([label, detail]) => <div key={label.de}>
    <dt>{t(label)}</dt><dd>{t(detail)}</dd>
  </div>)}</dl>
}

const schemePaths = {
  alzheimer: 'M89 85c9-11 25-13 37-6 7 4 3 11-2 11-16-5-26 5-33 5-5 0-6-5-2-10Z',
  posterior: 'M118 33c11-10 37-11 51-4 12 7 18 21 14 29-8 3-14-2-25-3-15-2-23 4-35 2-10-2-13-15-5-24Z',
  ftd: 'M30 43c10-15 33-22 52-20 1 11-3 18-11 23-10 7-16 16-29 19-16 2-20-10-12-22Z',
  semantic: 'M44 76c10-2 24-1 34 3 10 5 16 15 9 21-14 3-31 0-42-5-10-4-11-14-1-19Z',
}

function PatternDiagram({ pattern, lang }) {
  const t = value => localize(value, lang)
  const medial = pattern.id === 'alzheimer' || pattern.id === 'posterior'
  return <figure className={styles.diagram}>
    <svg viewBox="14 12 176 98" aria-hidden="true" focusable="false">
      <path className={styles.brainOutline} d="M25 67C17 54 28 38 38 32c14-11 30-10 43-12 11-2 21-7 34-4 13 3 21 3 33 4 17 1 31 11 36 26 6 18-3 28-14 33-15 6-27 4-40 11-12 6-27 10-39 14-13 4-37 1-47-5-14-8-7-21-19-32Z"/>
      {medial
        ? <path className={styles.brainLines} d="M53 62c13-23 63-31 83-15 8 7 12 13 11 20M69 62c15-12 36-15 50-8 9 5 5 10 0 11M125 68c14-7 22-12 31-23m4-20-8 17m3 13 19 9M92 66c-5 6-7 14-15 17"/>
        : <path className={styles.brainLines} d="M35 42c17-8 27 3 36-3s13-10 26-9m-64 25c15 7 28-5 39-2m24-33c-5 16-3 23-10 34-4 8-11 13-21 17m-23 8c14-2 22-13 35-14 15 0 21 6 40 1 17-5 21-7 41-4m-53-33c7 5 5 14 3 23m18-27c-4 12-2 22 4 26m-68 37c17 3 31-4 43-8 15-5 24-1 36-5"/>}
      <path className={styles.brainRegion} d={schemePaths[pattern.id]}/>
    </svg>
    <div className={styles.orientation} dir="ltr"><span>{t(copy.front)}</span><span>{t(copy.back)}</span></div>
    <figcaption>{t(copy.scheme)}<br/><strong>{t(medial ? copy.medial : copy.lateral)}</strong></figcaption>
  </figure>
}

function PatternExplorer({ items, label, lang, openCase }) {
  const [selected, setSelected] = useState(0)
  const t = value => localize(value, lang)
  return <Tabs items={items} selected={selected} onSelect={setSelected} label={label} lang={lang}>
    {pattern => <div className={styles.patternPanel}>
      <PatternDiagram pattern={pattern} lang={lang}/>
      <div>
        <Rows rows={pattern.rows} lang={lang}/>
        <a className={styles.caseLink} href="#atlas" onClick={() => openCase(caseForPattern[pattern.id])}>{t(relatedCase)} <span aria-hidden="true">↓</span></a>
      </div>
    </div>}
  </Tabs>
}

function ScaleExplorer({ lang }) {
  const [selected, setSelected] = useState(0)
  const t = value => localize(value, lang)
  const figure = scaleFigures[scales[selected].id]
  return <Tabs items={scales} selected={selected} onSelect={setSelected} label={copy.scales} lang={lang}>
    {scale => <div className={styles.scaleContent}>
      <div className={styles.scaleHeader}><h3>{scale.title}</h3><span dir="ltr">{scale.range}</span></div>
      <p>{t(scale.method)}</p>
      <ol className={styles.grades} start={0}>{scale.grades.map((grade, index) => <li key={grade.de}>
        <span aria-hidden="true">{new Intl.NumberFormat(lang).format(index)}</span><p>{t(grade)}</p>
      </li>)}</ol>
      {figure && <ImageFigure src={figure.src} alt={t(figure.alt)} caption={t(figure.caption)}
        credit={<Credit item={figure}/>} lang={lang} unframed/>}
      {scale.id === 'koedam' && <a className={styles.external} href={caseUrl('43384')} target="_blank" rel="noreferrer">Radiopaedia · rID 43384 ↗</a>}
      {scale.id === 'fazekas' && <a className={styles.external} href={caseUrl('203694')} target="_blank" rel="noreferrer">Radiopaedia · rID 203694 ↗</a>}
    </div>}
  </Tabs>
}

export default function DementiaPatternsPage() {
  const { lang } = useLanguage()
  const t = value => localize(value, lang)
  const [caseIndex, setCaseIndex] = useState(0)
  const openCase = id => setCaseIndex(cases.findIndex(item => item.id === id))
  const localPath = href => lang === 'de' ? href : `${href}?lang=${lang}`
  return <StandardLessonShell lessonId={originalLesson.id} heroLessonId={route} lang={lang} title={t(originalLesson.title)} author="Dr. Zia"
    breadcrumbs={[{ label: 'RadYar', href: localPath('/') }, { label: t(brain), href: localPath('/lernen/gehirn') }, { label: t(originalLesson.title) }]}
    sections={sectionsForLanguage[lang] || sectionsForLanguage.de} renderIcon={name => <Icon name={name}/>}
    className={styles.page} theme={theme} heroImageSrc={hero} heroImageAlt={t(heroAlt)} syncHashNavigation hashAliases={hashAliases}
    sources={<LessonSources title={sourceTitle} items={sourceItems} lang={lang}/>}>
    <LessonSection id="mrt" bodyClassName={styles.chapter}>
      <p className={styles.lead}>{t(copy.intro)}</p>
      <a className={styles.caseLink} href="#atlas">{t(copy.atlas)} <span aria-hidden="true">↓</span></a>
      <Rows rows={reading} lang={lang}/>
    </LessonSection>
    <LessonSection id="alzheimer" bodyClassName={styles.chapter}>
      <PatternExplorer items={patterns.slice(0, 2)} label={titles.alzheimer} lang={lang} openCase={openCase}/>
    </LessonSection>
    <LessonSection id="ftd" bodyClassName={styles.chapter}>
      <PatternExplorer items={patterns.slice(2, 4)} label={titles.ftd} lang={lang} openCase={openCase}/>
    </LessonSection>
    <LessonSection id="lewy" bodyClassName={styles.chapter}>
      <Rows rows={patterns[4].rows} lang={lang}/>
      <a className={styles.caseLink} href="#atlas" onClick={() => openCase(caseForPattern.lewy)}>{t(relatedCase)} <span aria-hidden="true">↓</span></a>
    </LessonSection>
    <LessonSection id="skalen" bodyClassName={styles.chapter}>
      <ScaleExplorer lang={lang}/>
    </LessonSection>
    <LessonSection id="vascular" bodyClassName={styles.chapter}>
      <Rows rows={alternatives} lang={lang}/>
      <h3 className={styles.measureHeading}>{t(L('Messung der Ventrikelweite', 'Measuring ventricular enlargement', 'اندازه‌گیری بزرگی بطن‌ها'))}</h3>
      <Rows rows={ventricleMeasurements} lang={lang}/>
    </LessonSection>
    <LessonSection id="atlas" bodyClassName={styles.chapter}>
      <p className={styles.lead}>{t(copy.atlasIntro)}</p>
      <Atlas lang={lang} label={copy.atlas} selected={caseIndex} onSelect={setCaseIndex}/>
    </LessonSection>
    <LessonSection id="befund" bodyClassName={styles.chapter}>
      <Rows rows={reporting} lang={lang}/>
    </LessonSection>
    <LessonSection id="self-check" bodyClassName={styles.chapter}><Checks lang={lang}/></LessonSection>
    <LessonSection id="take-home">
      <TakeHomeList items={originalLesson.takeaways.map(item => ({ title: t(item.title), detail: t(item.detail) }))}/>
    </LessonSection>
  </StandardLessonShell>
}
