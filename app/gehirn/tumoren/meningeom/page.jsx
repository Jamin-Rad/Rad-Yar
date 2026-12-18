'use client'
import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import LessonTakeHome from '@/components/LessonTakeHome'

import { useState } from 'react'
import { useLanguage } from '@/providers/LanguageProvider'
import { MENING_CHAPTERS as CHAPTERS, MENING_COPY as COPY, MENING_CHECK as CHECK, MENING_PATH as PATH } from '@/data/gehirnMeningeomLesson'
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
  return <section className={styles.quiz} aria-labelledby="meningeom-check"><h3 id="meningeom-check">{pick(CHAPTERS[2].title, lang)}</h3><p>{pick(CHECK.question, lang)}</p><div className={styles.answers}>{CHECK.options.map((option, index) => <button type="button" key={index} aria-pressed={answer === index} onClick={() => setAnswer(index)}>{pick(option, lang)}</button>)}</div><div aria-live="polite" aria-atomic="true">{answer !== null && <p className={styles.feedback}>{pick(CHECK.feedback[answer], lang)}</p>}</div></section>
}
function CaseFigure({ lang }) {
  const c = value => pick(value, lang)
  return <figure className={styles.caseFigure}>
    <figcaption><strong>{c(COPY.caseTitle)}</strong><br />{c(COPY.caseCaption)}</figcaption>
    <div className={styles.caseImages}>
      <section><h3>Sagittal T1 C+</h3><img src="/educational/meningeom/case-50810/t1c-sagittal.jpg" width="557" height="630" loading="lazy" alt={c(COPY.caseSagittalAlt)} /></section>
      <section><h3>Coronal T1 C+</h3><img src="/educational/meningeom/case-50810/t1c-coronal.jpg" width="630" height="621" loading="lazy" alt={c(COPY.caseCoronalAlt)} /></section>
    </div>
    <p>{c(COPY.caseNote)}</p>
    <a href="https://radiopaedia.org/cases/meningioma-56?lang=gb" target="_blank" rel="noopener noreferrer">Radiopaedia · rID 50810</a>
  </figure>
}
function Chapter({ id, lang }) {
  const c = value => pick(value, lang)
  if (id === 'location') return <><p className={reference.lead}>{c(COPY.basics)}</p><p>{c(COPY.scope)}</p><p>{c(COPY.location)}</p><Table headers={COPY.headers} rows={COPY.locationRows} lang={lang} /><figure className={styles.diagram}><img src="/educational/meningeom/hero.svg" alt={c(COPY.heroAlt)} width="840" height="520" /><figcaption>{c(COPY.diagramCaption)}</figcaption></figure><details className={styles.sources}><summary>{c(COPY.extraTitle)}</summary><p>{c(COPY.extra)}</p></details></>
  if (id === 'pattern') return <><p className={reference.lead}>{c(COPY.patternIntro)}</p><Table headers={COPY.headers} rows={COPY.patternRows} lang={lang} /><CaseFigure lang={lang} /><details className={styles.sources}><summary>{c(COPY.advancedTitle)}</summary><Table headers={COPY.headers} rows={COPY.advancedRows} lang={lang} /></details></>
  if (id === 'limits') return <><p className={reference.lead}>{c(COPY.limitsIntro)}</p><p>{c(COPY.diffusion)}</p><p>{c(COPY.mediaLimit)}</p><SelfCheck lang={lang} /></>
  return <LessonTakeHome points={COPY.summary.map(rule => ({ title: pick(rule, lang), detail: "" }))} lang={lang} idPrefix="meningeom-take-home" />
}

export default function MeningiomaPage() {
  const { lang } = useLanguage()
  const withLang = href => lang === 'de' ? href : `${href}${href.includes('?') ? '&' : '?'}lang=${lang}`
  const c = value => pick(value, lang)
  return <ChapterLesson
    lessonId="meningeom" lang={lang} progressIncludesSummary className={styles.page}
    title={c(COPY.title)} heroImageSrc="/educational/meningeom/hero.svg" heroImageAlt={c(COPY.heroAlt)}
    subject={c({ de: 'Gehirn', en: 'Brain', fa: 'مغز' })} subjectHref={withLang('/lernen/gehirn')}
    actions={{
      mcq: { label: 'MCQ', href: withLang(`/ueben/quiz?fach=gehirn&n=2&themen=meningeom&from=${encodeURIComponent(withLang(PATH))}`) },
      flashcards: { label: lang === 'fa' ? 'فلش‌کارت' : lang === 'en' ? 'Flashcards' : 'Karteikarten', href: withLang(`/flashcards/meningeom?from=${encodeURIComponent(withLang(PATH))}`) }
    }}
    chapters={CHAPTERS} renderIcon={name => <Icon name={name} />}
    renderChapter={chapter => <Chapter id={chapter.id} lang={lang} />}
    sources={<details className={styles.sources}><summary>{c(COPY.sources)}</summary><ul>{[['https://pubmed.ncbi.nlm.nih.gov/25238986/', 'Wen et al. · 2014 · Dural tail pathology'], ['https://pubmed.ncbi.nlm.nih.gov/7800128/', '1994 · Enhanced dura and pathology'], ['https://pubmed.ncbi.nlm.nih.gov/26410100/', 'Schwyzer et al. · 2015 · ADC overlap'], ['https://pubmed.ncbi.nlm.nih.gov/22406780/', 'Goyal et al. · 2012 · Bone invasion'], ['https://pubmed.ncbi.nlm.nih.gov/12684713/', 'Majós et al. · 2003 · MRS'], ['https://pubmed.ncbi.nlm.nih.gov/18641997/', '2008 · MRS interpretation'], ['https://pubmed.ncbi.nlm.nih.gov/27208870/', '2016 · Diffusion/perfusion study'], ['https://pubmed.ncbi.nlm.nih.gov/34185076/', 'Louis et al. · 2021 · WHO CNS5']].map(([url,label]) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul></details>}
  />
}
