'use client'
import { readingLines } from '@/components/lesson-template/LessonReading'
import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import LessonTakeHome from '@/components/LessonTakeHome'

import { useState } from 'react'
import { useLanguage } from '@/providers/LanguageProvider'
import { MEDULLO_CHAPTERS as CHAPTERS, MEDULLO_COPY as COPY, MEDULLO_CHECK as CHECK, MEDULLO_PATH as PATH } from '@/data/medulloblastomLesson'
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
  return <section className={styles.quiz} aria-labelledby="medulloblastom-check"><h3 id="medulloblastom-check">{pick(CHAPTERS[2].title, lang)}</h3><p>{pick(CHECK.question, lang)}</p><div className={styles.answers}>{CHECK.options.map((option, index) => <button type="button" key={index} aria-pressed={answer === index} onClick={() => setAnswer(index)}>{pick(option, lang)}</button>)}</div><div aria-live="polite" aria-atomic="true">{answer !== null && <p className={styles.feedback}>{pick(CHECK.feedback[answer], lang)}</p>}</div></section>
}
function Chapter({ id, lang }) {
  const c = value => pick(value, lang)
  if (id === 'location') return <><p className={reference.lead}>{readingLines(c(COPY.basics))}</p><p>{readingLines(c(COPY.location))}</p><p>{c(COPY.obstruction)}</p></>
  if (id === 'pattern') return <><p className={reference.lead}>{readingLines(c(COPY.patternIntro))}</p><figure className={styles.diagram}><img src="/educational/medulloblastom/source-mri.png" alt={c(COPY.figureAlt)} width="1340" height="550" /><figcaption>{c(COPY.figureCaption)}{' '}<a href="https://radiopaedia.org/cases/10997" target="_blank" rel="noopener noreferrer">{c(COPY.sourceLabel)}</a></figcaption></figure><Table headers={COPY.patternHeaders} rows={COPY.patternRows} lang={lang} /><details className={styles.sources}><summary>{c(COPY.ctTitle)}</summary><p>{c(COPY.ct)}</p></details></>
  if (id === 'extent') return <><p className={reference.lead}>{readingLines(c(COPY.extentIntro))}</p><p>{readingLines(c(COPY.limit))}</p><SelfCheck lang={lang} /></>
  return <LessonTakeHome points={COPY.summary.map(rule => ({ title: pick(rule, lang), detail: "" }))} lang={lang} idPrefix="medulloblastom-take-home" />
}

export default function MedulloblastomaPage() {
  const { lang } = useLanguage()
  const withLang = href => lang === 'de' ? href : `${href}${href.includes('?') ? '&' : '?'}lang=${lang}`
  const c = value => pick(value, lang)
  return <ChapterLesson
    lessonId="medulloblastom" lang={lang} progressIncludesSummary className={styles.page}
    title={c(COPY.title)} heroImageSrc="/educational/medulloblastom/hero.svg" heroImageAlt={c(COPY.heroAlt)}
    subject={c({ de: 'Gehirn', en: 'Brain', fa: 'مغز' })} subjectHref={withLang('/lernen/gehirn')}
    actions={{
      mcq: { label: 'MCQ', href: withLang(`/ueben/quiz?fach=gehirn&n=2&themen=medulloblastom&from=${encodeURIComponent(withLang(PATH))}`) },
      flashcards: { label: 'Flashcards', href: withLang(`/flashcards/medulloblastom?from=${encodeURIComponent(withLang(PATH))}`) }
    }}
    chapters={CHAPTERS} renderIcon={name => <Icon name={name} />}
    renderChapter={chapter => <Chapter id={chapter.id} lang={lang} />}
    sources={<><ul>{[['https://pubmed.ncbi.nlm.nih.gov/24831600/', 'Perreault et al. · 2014 · DOI 10.3174/ajnr.A3990'], ['https://pubmed.ncbi.nlm.nih.gov/23521467/', 'Yeom et al. · 2013 · DOI 10.2214/AJR.12.9249'], ['https://pubmed.ncbi.nlm.nih.gov/29545246/', 'Mata-Mbemba et al. · 2018 · DOI 10.3174/ajnr.A5578'], ['https://pubmed.ncbi.nlm.nih.gov/34185076/', 'Louis et al. · 2021 · WHO CNS5']].map(([url,label]) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul></>}
  />
}
