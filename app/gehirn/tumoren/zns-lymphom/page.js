'use client'
import { readingLines } from '@/components/lesson-template/LessonReading'
import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import LessonTakeHome from '@/components/LessonTakeHome'

import { useState } from 'react'
import { useLanguage } from '@/providers/LanguageProvider'
import { PCNSL_CHAPTERS as CHAPTERS, PCNSL_COPY as COPY, PCNSL_CHECK as CHECK, PCNSL_PATH as PATH } from '@/data/pcnslLesson'
import reference from '@/app/andarun/test/page.module.css'
import styles from './page.module.css'

const pick = (value, lang) => typeof value === 'string' ? value : value[lang]
function Icon({ name }) {
  const paths = { brain: 'M12 5a4 4 0 0 0-7 3 4 4 0 0 0-1 7 4 4 0 0 0 7 4V5m2 0a4 4 0 0 1 7 3 4 4 0 0 1 1 7 4 4 0 0 1-7 4V5', bone: 'M7 5a3 3 0 1 0-4 4l10 10a3 3 0 1 0 4-4L7 5Z', scan: 'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 12h10M12 7v10', compare: 'M3 7h18m-4-4 4 4-4 4M21 17H3m4-4-4 4 4 4', check: 'm4 12 5 5L20 6', arrow: 'M4 12h16m-6-6 6 6-6 6' }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.bone} /></svg>
}
function Table({ headers, rows, lang }) {
  return <div className={styles.tableScroll} role="region" tabIndex={0} aria-label={pick(headers[1], lang)}><table><thead><tr>{headers.map((header, i) => <th scope="col" key={i}>{pick(header, lang)}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => j === 0 ? <th scope="row" key={j}>{pick(cell, lang)}</th> : <td key={j}>{pick(cell, lang)}</td>)}</tr>)}</tbody></table></div>
}
function SelfCheck({ lang }) {
  const [answer, setAnswer] = useState(null)
  return <section className={styles.quiz} aria-labelledby="pcnsl-check"><h3 id="pcnsl-check">{pick(CHAPTERS[2].title, lang)}</h3><p>{pick(CHECK.question, lang)}</p><div className={styles.answers}>{CHECK.options.map((option, index) => <button type="button" key={index} aria-pressed={answer === index} onClick={() => setAnswer(index)}>{pick(option, lang)}</button>)}</div><div aria-live="polite" aria-atomic="true">{answer !== null && <p className={styles.feedback}>{pick(CHECK.feedback[answer], lang)}</p>}</div></section>
}
function CaseFigure({ lang }) {
  const c = value => pick(value, lang)
  return <figure className={styles.caseFigure}>
    <figcaption>{c(COPY.caseTitle)}<br />{c(COPY.caseCaption)}</figcaption>
    <div className={styles.caseImages}>
      <section><h3>T1 C+</h3><img src="/educational/pcnsl/case-59537/t1c-axial.png" width="448" height="448" loading="lazy" alt={c(COPY.caseT1Alt)} /></section>
      <section><h3>DWI</h3><img src="/educational/pcnsl/case-59537/dwi-axial.png" width="448" height="448" loading="lazy" alt={c(COPY.caseDwiAlt)} /></section>
      <section><h3>ADC</h3><img src="/educational/pcnsl/case-59537/adc-axial.png" width="448" height="448" loading="lazy" alt={c(COPY.caseAdcAlt)} /></section>
    </div>
    <p>{readingLines(c(COPY.caseNote))}</p>
    <a href="https://radiopaedia.org/cases/primary-diffuse-large-b-cell-lymphoma-of-the-cns?lang=gb" target="_blank" rel="noopener noreferrer">Radiopaedia · rID 59537</a>
  </figure>
}
function Chapter({ id, lang }) {
  const c = value => pick(value, lang)
  if (id === 'location') return <><p className={reference.lead}>{readingLines(c(COPY.basics))}</p><p>{readingLines(c(COPY.location))}</p><figure className={styles.diagram}><img src="/educational/pcnsl-schematic.svg" alt={c(COPY.heroAlt)} width="840" height="600" /><figcaption>{c(COPY.diagramCaption)}</figcaption></figure><p>{c(COPY.immuneContext)}</p></>
  if (id === 'pattern') return <><p className={reference.lead}>{c(COPY.patternIntro)}</p><Table headers={COPY.patternHeaders} rows={COPY.patternRows} lang={lang} /><CaseFigure lang={lang} /><details className={styles.sources}><summary>{c(COPY.advanced)}</summary><Table headers={COPY.patternHeaders} rows={COPY.advancedRows} lang={lang} /></details></>
  if (id === 'differentials') return <><p className={reference.lead}>{readingLines(c(COPY.differentialIntro))}</p><Table headers={COPY.patternHeaders} rows={COPY.differentialRows} lang={lang} /><aside className={reference.warning}><span className={reference.calloutLabel}>{c(COPY.caution)}</span><p>{readingLines(c(COPY.warning))}</p></aside><SelfCheck lang={lang} /></>
  return <LessonTakeHome points={COPY.summary.map(rule => ({ title: pick(rule, lang), detail: "" }))} lang={lang} idPrefix="zns-lymphom-take-home" />
}

export default function PrimaryCnsLymphomaPage() {
  const { lang } = useLanguage()
  const withLang = href => lang === 'de' ? href : `${href}${href.includes('?') ? '&' : '?'}lang=${lang}`
  const c = value => pick(value, lang)
  return <ChapterLesson
    lessonId="lymphom-zns" lang={lang} progressIncludesSummary className={styles.page} lessonTopicId="lymphom-zns"
    title={c(COPY.title)} heroImageSrc="/educational/pcnsl-schematic.svg" heroImageAlt={c(COPY.heroAlt)}
    subject={c({ de: 'Gehirn', en: 'Brain', fa: 'مغز' })} subjectHref={withLang('/lernen/gehirn')}
    actions={{
      mcq: { label: 'MCQ', href: withLang(`/ueben/quiz?fach=gehirn&n=2&themen=lymphom-zns&from=${encodeURIComponent(withLang(PATH))}`) },
      flashcards: { label: 'Flashcards', href: withLang(`/flashcards/lymphom-zns?from=${encodeURIComponent(withLang(PATH))}`) }
    }}
    chapters={CHAPTERS} renderIcon={name => <Icon name={name} />}
    renderChapter={chapter => <Chapter id={chapter.id} lang={lang} />}
    sources={<><ul>{[['https://link.springer.com/article/10.1186/1470-7330-14-22', 'Mansour et al. · 2014 · PCNSL MRI'], ['https://pubmed.ncbi.nlm.nih.gov/22697326/', 'Sutherland et al. · 2012 · MRI variability'], ['https://pubmed.ncbi.nlm.nih.gov/16947010/', 'Schroeder et al. · 2006 · ADC overlap']].map(([url, label]) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul></>}
  />
}
