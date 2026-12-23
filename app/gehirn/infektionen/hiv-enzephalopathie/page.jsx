'use client'
import { readingLines } from '@/components/lesson-template/LessonReading'
import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import LessonTakeHome from '@/components/LessonTakeHome'

import { useState } from 'react'
import { useLanguage } from '@/providers/LanguageProvider'
import { HIV_COPY as COPY, HIV_CHAPTERS as CHAPTERS } from '@/data/gehirnHivEnzephalopathieLesson'
import reference from '@/app/andarun/test/page.module.css'
import styles from './page.module.css'

const c = (value, lang) => value[lang]
function Icon({ name }) {
  const path = { scan: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z', brain: 'M12 4a4 4 0 0 0-7 3 4 4 0 0 0-1 7 4 4 0 0 0 7 4V4m2 0a4 4 0 0 1 7 3 4 4 0 0 1 1 7 4 4 0 0 1-7 4V4', compare: 'M3 7h18m-4-4 4 4-4 4M21 17H3m4-4-4 4 4 4', check: 'm4 12 5 5L20 6' }[name]
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>
}
function SelfCheck({ lang }) {
  const [answer, setAnswer] = useState(null)
  const question = COPY.check
  return <section className={styles.quiz} aria-labelledby="hiv-check"><h3 id="hiv-check">{c(CHAPTERS[2].title, lang)}</h3><p>{c(question.question, lang)}</p><div className={styles.answers}>{question.options.map((option, index) => <button type="button" key={index} aria-pressed={answer === index} onClick={() => setAnswer(index)}>{c(option, lang)}</button>)}</div><div aria-live="polite" aria-atomic="true">{answer !== null && <p className={styles.feedback}>{c(question.feedback[answer], lang)}</p>}</div></section>
}
function LessonContent({ id, lang }) {
  const strings = value => c(value, lang)
  if (id === 'approach') return <><p className={reference.lead}>{readingLines(strings(COPY.intro))}</p><p>{strings(COPY.scope)}</p><p className={styles.prompt}>{strings(COPY.questions)}</p><figure className={styles.diagram}><img src="/educational/hiv-enzephalopathie/hero.svg" alt={strings(COPY.heroAlt)} width="840" height="520"/><figcaption>{strings(COPY.diagramCaption)}</figcaption></figure></>
  if (id === 'findings') return <><div className={styles.findings}>{COPY.findings.map((item, index) => <section key={index}><h3>{strings(item.title)}</h3><p>{readingLines(strings(item.text))}</p></section>)}</div><figure className={styles.case}><img src="/educational/hiv-enzephalopathie/pdf-case.png" alt={strings(COPY.caseCaption)} width="590" height="620"/><figcaption>{strings(COPY.caseCaption)}</figcaption></figure></>
  if (id === 'limits') return <><aside className={reference.warning}><span className={reference.calloutLabel}>{lang === 'de' ? 'CAVE' : lang === 'en' ? 'Caution' : 'هشدار'}</span><p>{readingLines(strings(COPY.warning))}</p></aside><SelfCheck lang={lang}/></>
  return <LessonTakeHome points={COPY.summary.map(rule => ({ title: c(rule, lang), detail: "" }))} lang={lang} idPrefix="hiv-enzephalopathie-take-home" />
}

export default function HivEncephalopathyPage() {
  const { lang } = useLanguage()
  const withLang = href => lang === 'de' ? href : `${href}${href.includes('?') ? '&' : '?'}lang=${lang}`
  return <ChapterLesson
    lessonId="hiv-enzephalopathie" lang={lang} progressIncludesSummary className={styles.page}
    title={c(COPY.title, lang)} heroImageSrc="/educational/hiv-enzephalopathie/hero.svg" heroImageAlt={c(COPY.heroAlt, lang)}
    subject={lang === 'de' ? 'Gehirn' : lang === 'en' ? 'Brain' : 'مغز'} subjectHref={withLang('/lernen/gehirn')}
    actions={{
      mcq: { label: 'MCQ', sectionId: 'limits' }
    }}
    chapters={CHAPTERS} renderIcon={name => <Icon name={name} />}
    renderChapter={chapter => <LessonContent id={chapter.id} lang={lang} />}
    sources={<><p>{lang === 'de' ? 'Gehirn.pdf · PDF-S. 63–64.' : lang === 'en' ? 'Gehirn.pdf · PDF pp. 63–64.' : 'Gehirn.pdf · صفحات PDF ۶۳–۶۴.'}</p><ul><li><a href="https://link.springer.com/article/10.1186/s42466-026-00519-y" target="_blank" rel="noopener noreferrer">Hahn et al. · DGN-Leitlinie HIV-1-assoziierte neurologische Erkrankungen · 2026</a></li><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5619320/" target="_blank" rel="noopener noreferrer">Haziot et al. · Neuroimaging of HIV-associated neurocognitive disorders · 2015</a></li></ul></>}
  />
}
