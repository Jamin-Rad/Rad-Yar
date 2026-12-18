'use client'
import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import LessonTakeHome from '@/components/LessonTakeHome'

import { useState } from 'react'
import { useLanguage } from '@/providers/LanguageProvider'
import { BONE_INFARCT_CHAPTERS as CHAPTERS, BONE_INFARCT_COPY as COPY, BONE_INFARCT_CHECK as CHECK, BONE_INFARCT_PATH as PATH } from '@/data/knocheninfarktLesson'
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
  return <section className={styles.quiz} aria-labelledby="infarct-check"><h3 id="infarct-check">{pick(CHAPTERS[2].title, lang)}</h3><p>{pick(CHECK.question, lang)}</p><div className={styles.answers}>{CHECK.options.map((option, index) => <button type="button" key={index} aria-pressed={answer === index} onClick={() => setAnswer(index)}>{pick(option, lang)}</button>)}</div><div aria-live="polite" aria-atomic="true">{answer !== null && <p className={styles.feedback}>{pick(CHECK.feedback[answer], lang)}</p>}</div></section>
}
function Chapter({ id, lang }) {
  const c = value => pick(value, lang)
  if (id === 'location') return <><p className={reference.lead}>{c(COPY.basics)}</p><Table headers={COPY.locationHeaders} rows={COPY.locationRows} lang={lang} /><p>{c(COPY.risks)}</p></>
  if (id === 'pattern') return <><p className={reference.lead}>{c(COPY.patternIntro)}</p><Table headers={COPY.patternHeaders} rows={COPY.patternRows} lang={lang} /><figure className={styles.sourceCase}><p><strong>{c(COPY.imageTask)}</strong></p><div className={styles.radiographs}>{['Image1261', 'Image1262'].map((image, index) => <img key={image} className={index === 1 ? styles.sourceMirror : undefined} src={`/educational/knocheninfarkt/pdf-p123-${image}.jpg`} alt={c(COPY.imageAlt[index])} width={index ? 371 : 270} height={index ? 475 : 497} loading="lazy" />)}</div><figcaption>{c(COPY.imageCaption)}</figcaption></figure></>
  if (id === 'mimics') return <><p className={reference.lead}>{c(COPY.mimicIntro)}</p><Table headers={COPY.mimicHeaders} rows={COPY.mimicRows} lang={lang} /><aside className={reference.warning}><span className={reference.calloutLabel}>{c(COPY.caution)}</span><p>{c(COPY.warning)}</p></aside><p>{c(COPY.report)}</p><SelfCheck lang={lang} /></>
  return <LessonTakeHome points={COPY.summary.map(rule => ({ title: pick(rule, lang), detail: "" }))} lang={lang} idPrefix="knocheninfarkt-take-home" />
}

export default function BoneInfarctPage() {
  const { lang } = useLanguage()
  const withLang = href => lang === 'de' ? href : `${href}${href.includes('?') ? '&' : '?'}lang=${lang}`
  const c = value => pick(value, lang)
  return <ChapterLesson
    lessonId="knocheninfarkt" lang={lang} progressIncludesSummary className={styles.page}
    title={c(COPY.title)} heroImageSrc="/educational/knocheninfarkt-schematic.svg" heroImageAlt={c(COPY.heroAlt)}
    subject="MSK" subjectHref={withLang('/lernen/msk')}
    actions={{
      mcq: { label: 'MCQ', href: withLang(`/ueben/quiz?fach=msk&n=3&themen=knocheninfarkt&from=${encodeURIComponent(withLang(PATH))}`) },
      flashcards: { label: lang === 'fa' ? 'فلش‌کارت' : lang === 'en' ? 'Flashcards' : 'Karteikarten', href: withLang(`/flashcards/knocheninfarkt?from=${encodeURIComponent(withLang(PATH))}`) }
    }}
    chapters={CHAPTERS} renderIcon={name => <Icon name={name} />}
    renderChapter={chapter => <Chapter id={chapter.id} lang={lang} />}
    sources={<details className={styles.sources}><summary>{c(COPY.sources)}</summary><p>Radiopaedia · rID 99068</p><ul>{[['8508844', 'Duda et al. · 1993 · Double-line sign'], ['10745133', 'Umans et al. · 2000 · Infarct / osteomyelitis'], ['9754342', 'Champsaur & Laredo · 1997 · Infarct / chondroma'], ['30944730', 'Barakat et al. · 2019 · Early MRI appearance']].map(([id, label]) => <li key={id}><a href={`https://pubmed.ncbi.nlm.nih.gov/${id}/`} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul></details>}
  />
}
