'use client'
import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import LessonTakeHome from '@/components/LessonTakeHome'

import { useState } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/providers/LanguageProvider'
import { FACET_CHAPTERS as CHAPTERS, FACET_COPY as COPY, FACET_CHECK as CHECK, FACET_PATH as PATH } from '@/data/spondylarthroseLesson'
import reference from '@/app/andarun/test/page.module.css'
import styles from './page.module.css'

const pick = (value, lang) => typeof value === 'string' ? value : value[lang]
function Icon({ name }) {
  const paths = { bone: 'M7 5a3 3 0 1 0-4 4l10 10a3 3 0 1 0 4-4L7 5Z', scan: 'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 12h10M12 7v10', compare: 'M3 7h18m-4-4 4 4-4 4M21 17H3m4-4-4 4 4 4', check: 'm4 12 5 5L20 6', arrow: 'M4 12h16m-6-6 6 6-6 6' }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.bone} /></svg>
}
function Table({ headers, rows, lang }) {
  return <div className={styles.tableScroll} role="region" tabIndex={0} aria-label={pick(headers[1], lang)}><table><thead><tr>{headers.map((header, i) => <th scope="col" key={i}>{pick(header, lang)}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => j === 0 ? <th scope="row" key={j}>{pick(cell, lang)}</th> : <td key={j}>{pick(cell, lang)}</td>)}</tr>)}</tbody></table></div>
}
function SelfCheck({ lang }) {
  const [answer, setAnswer] = useState(null)
  return <section className={styles.quiz} aria-labelledby="facet-check"><h3 id="facet-check">{pick(CHAPTERS[2].title, lang)}</h3><p>{pick(CHECK.question, lang)}</p><div className={styles.answers}>{CHECK.options.map((option, index) => <button type="button" key={index} aria-pressed={answer === index} onClick={() => setAnswer(index)}>{pick(option, lang)}</button>)}</div><div aria-live="polite" aria-atomic="true">{answer !== null && <p className={styles.feedback}>{pick(CHECK.feedback[answer], lang)}</p>}</div></section>
}
function Chapter({ id, lang }) {
  const c = value => pick(value, lang)
  if (id === 'structure') return <><p className={reference.lead}>{c(COPY.basics)}</p><Table headers={COPY.headers} rows={COPY.structureRows} lang={lang} /><p>{c(COPY.structuralNote)}</p></>
  if (id === 'activity') return <><p className={reference.lead}>{c(COPY.activityIntro)}</p><Table headers={COPY.activityHeaders} rows={COPY.activityRows} lang={lang} /><aside className={reference.warning}><span className={reference.calloutLabel}>{c(COPY.caution)}</span><p>{c(COPY.clinicalCaution)}</p></aside></>
  if (id === 'space') return <><p className={reference.lead}>{c(COPY.spaceIntro)}</p><figure className={styles.diagram}><img src="/educational/spondylarthrose-schematic.svg" alt={c(COPY.heroAlt)} width="840" height="600" /><figcaption>{c(COPY.diagramCaption)}</figcaption></figure><Table headers={COPY.headers} rows={COPY.spaceRows} lang={lang} /><p>{c(COPY.report)}</p><SelfCheck lang={lang} /></>
  return <LessonTakeHome points={COPY.summary.map(rule => ({ title: pick(rule, lang), detail: "" }))} lang={lang} idPrefix="spondylarthrose-take-home" />
}

export default function FacetArthropathyPage() {
  const { lang } = useLanguage()
  const withLang = href => lang === 'de' ? href : `${href}${href.includes('?') ? '&' : '?'}lang=${lang}`
  const c = value => pick(value, lang)
  return <ChapterLesson
    lessonId="spondylarthrose" lang={lang} progressIncludesSummary className={styles.page}
    title={c(COPY.title)} heroImageSrc="/educational/spondylarthrose-schematic.svg" heroImageAlt={c(COPY.heroAlt)}
    subject={c({ de: 'Wirbelsäule', en: 'Spine', fa: 'ستون فقرات' })} subjectHref={withLang('/lernen/wirbelsaeule')}
    actions={{
      mcq: { label: 'MCQ', href: withLang(`/ueben/quiz?fach=wirbelsaeule&n=2&themen=spondylarthrose&from=${encodeURIComponent(withLang(PATH))}`) },
      flashcards: { label: lang === 'fa' ? 'فلش‌کارت' : lang === 'en' ? 'Flashcards' : 'Karteikarten', href: withLang(`/flashcards/spondylarthrose?from=${encodeURIComponent(withLang(PATH))}`) }
    }}
    chapters={CHAPTERS} renderIcon={name => <Icon name={name} />}
    renderChapter={chapter => <Chapter id={chapter.id} lang={lang} />}
    sources={<details className={styles.sources}><summary>{c(COPY.sources)}</summary><ul>{[['30796571', 'Berg et al. · 2019 · CT / MRI'], ['18923337', 'Kalichman et al. · 2008 · Facet OA / pain']].map(([id, label]) => <li key={id}><a href={`https://pubmed.ncbi.nlm.nih.gov/${id}/`} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul><Link href={withLang('/wirbelsaeule/degenerative')}>{c(COPY.related)}</Link></details>}
  />
}
