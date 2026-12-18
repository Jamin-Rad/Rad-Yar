'use client'
import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import LessonTakeHome from '@/components/LessonTakeHome'

import { useState } from 'react'
import Footer from '@/components/Footer'
import { useLanguage } from '@/providers/LanguageProvider'
import { RECIST_CHAPTERS as CHAPTERS, RECIST_COPY as COPY, RECIST_CHECK as CHECK, RECIST_PATH as PATH } from '@/data/recist11Lesson'
import reference from '@/app/andarun/test/page.module.css'
import styles from './page.module.css'

const pick = (value, lang) => typeof value === 'string' ? value : value[lang]
function Icon({ name }) {
  const paths = { chart: 'M4 3v18h17M7 14l5-5 4 3 5-7', brain: 'M12 5a4 4 0 0 0-7 3 4 4 0 0 0-1 7 4 4 0 0 0 7 4V5m2 0a4 4 0 0 1 7 3 4 4 0 0 1 1 7 4 4 0 0 1-7 4V5', bone: 'M7 5a3 3 0 1 0-4 4l10 10a3 3 0 1 0 4-4L7 5Z', scan: 'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 12h10M12 7v10', compare: 'M3 7h18m-4-4 4 4-4 4M21 17H3m4-4-4 4 4 4', check: 'm4 12 5 5L20 6', arrow: 'M4 12h16m-6-6 6 6-6 6' }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.bone} /></svg>
}
function Table({ headers, rows, lang }) {
  return <div className={styles.tableScroll} role="region" tabIndex={0} aria-label={pick(headers[1], lang)}><table><thead><tr>{headers.map((header, i) => <th scope="col" key={i}>{pick(header, lang)}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => j === 0 ? <th scope="row" key={j}>{pick(cell, lang)}</th> : <td key={j}>{pick(cell, lang)}</td>)}</tr>)}</tbody></table></div>
}
function SelfCheck({ lang }) {
  const [answer, setAnswer] = useState(null)
  return <section className={styles.quiz} aria-labelledby="recist-1-1-check"><h3 id="recist-1-1-check">{pick(CHAPTERS[2].title, lang)}</h3><p>{pick(CHECK.question, lang)}</p><div className={styles.answers}>{CHECK.options.map((option, index) => <button type="button" key={index} aria-pressed={answer === index} onClick={() => setAnswer(index)}>{pick(option, lang)}</button>)}</div><div aria-live="polite" aria-atomic="true">{answer !== null && <p className={styles.feedback}>{pick(CHECK.feedback[answer], lang)}</p>}</div></section>
}
function Chapter({ id, lang }) {
  const c = value => pick(value, lang)
  if (id === 'selection') return <><p className={reference.lead}>{c(COPY.basics)}</p><p>{c(COPY.targets)}</p><Table headers={COPY.selectionHeaders} rows={COPY.selectionRows} lang={lang} /><details className={styles.sources}><summary>{c(COPY.scopeTitle)}</summary><Table headers={COPY.scopeHeaders} rows={COPY.scopeRows} lang={lang} /></details></>
  if (id === 'reference') return <><p className={reference.lead}>{c(COPY.referenceIntro)}</p><Table headers={COPY.responseHeaders} rows={COPY.responseRows} lang={lang} /><figure className={styles.diagram}><img src="/educational/recist-1-1-schematic.svg" alt={c(COPY.heroAlt)} width="840" height="520" /><figcaption>{c(COPY.diagramCaption)}</figcaption></figure></>
  if (id === 'overall') return <><p className={reference.lead}>{c(COPY.overallIntro)}</p><Table headers={COPY.overallHeaders} rows={COPY.overallRows} lang={lang} /><SelfCheck lang={lang} /></>
  return <LessonTakeHome points={COPY.summary.map(rule => ({ title: pick(rule, lang), detail: "" }))} lang={lang} idPrefix="recist-1-1-take-home" />
}

export default function RecistPage() {
  const { lang } = useLanguage()
  const withLang = href => lang === 'de' ? href : `${href}${href.includes('?') ? '&' : '?'}lang=${lang}`
  const c = value => pick(value, lang)
  return <><ChapterLesson
    lessonId="recist-1-1" lang={lang} progressIncludesSummary className={styles.page}
    title={c(COPY.title)} heroImageSrc="/educational/recist-1-1-schematic.svg" heroImageAlt={c(COPY.heroAlt)}
    subject={c({ de: 'Technik', en: 'Technique', fa: 'تکنیک' })} subjectHref={withLang('/lernen/technik')}
    actions={{
      mcq: { label: 'MCQ', href: withLang(`/ueben/quiz?fach=technik&n=3&themen=recist-1-1&from=${encodeURIComponent(withLang(PATH))}`) },
      flashcards: { label: lang === 'fa' ? 'فلش‌کارت' : lang === 'en' ? 'Flashcards' : 'Karteikarten', href: withLang(`/flashcards/recist-1-1?from=${encodeURIComponent(withLang(PATH))}`) }
    }}
    chapters={CHAPTERS} renderIcon={name => <Icon name={name} />}
    renderChapter={chapter => <Chapter id={chapter.id} lang={lang} />}
    sources={<details className={styles.sources}><summary>{c(COPY.sources)}</summary><p><span>Eisenhauer et al. · RECIST 1.1 · 2009 · §§3.1–3.2, 4.2–4.4 · DOI 10.1016/j.ejca.2008.10.026</span></p></details>}
  /><Footer /></>
}
