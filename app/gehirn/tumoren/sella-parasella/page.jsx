'use client'
import { readingLines } from '@/components/lesson-template/LessonReading'
import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import LessonTakeHome from '@/components/LessonTakeHome'

import { useState } from 'react'
import { useLanguage } from '@/providers/LanguageProvider'
import { SELLA_COPY as COPY, SELLA_CHAPTERS as CHAPTERS } from '@/data/gehirnSellaParasellaLesson'
import reference from '@/app/andarun/test/page.module.css'
import styles from './page.module.css'

const c = (value, lang) => value[lang]
function Icon({ name }) {
  const paths = { scan: 'M3 7V3h4m10 0h4v4m0 10v4h-4M7 21H3v-4m2-5h14M12 5v14', compare: 'M3 7h18m-4-4 4 4-4 4M21 17H3m4-4-4 4 4 4', brain: 'M12 4a4 4 0 0 0-7 3 4 4 0 0 0-1 7 4 4 0 0 0 7 4V4m2 0a4 4 0 0 1 7 3 4 4 0 0 1 1 7 4 4 0 0 1-7 4V4', check: 'm4 12 5 5L20 6' }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}
function Table({ lang }) {
  return <div className={styles.tableScroll} role="region" tabIndex={0} aria-label={lang === 'de' ? 'Mustervergleich' : lang === 'en' ? 'Pattern comparison' : 'مقایسه الگوها'}><table><thead><tr><th scope="col">{lang === 'de' ? 'Entität' : lang === 'en' ? 'Entity' : 'موجودیت'}</th><th scope="col">{lang === 'de' ? 'Lage und Zusammensetzung' : lang === 'en' ? 'Location and composition' : 'محل و ترکیب'}</th></tr></thead><tbody>{COPY.rows.map((row, index) => <tr key={index}><th scope="row">{c(row[0], lang)}</th><td>{c(row[1], lang)}</td></tr>)}</tbody></table></div>
}
function SelfCheck({ lang }) {
  const [answer, setAnswer] = useState(null)
  return <section className={styles.quiz} aria-labelledby="sella-self-check"><h3 id="sella-self-check">{c(COPY.quiz, lang)}</h3><p>{c(COPY.check.question, lang)}</p><div className={styles.answers}>{COPY.check.options.map((option, index) => <button type="button" key={index} aria-pressed={answer === index} onClick={() => setAnswer(index)}>{c(option, lang)}</button>)}</div><div aria-live="polite" aria-atomic="true">{answer !== null && <p className={styles.feedback}>{c(COPY.check.feedback[answer], lang)}</p>}</div></section>
}
function ChapterContent({ id, lang }) {
  const text = value => c(value, lang)
  if (id === 'orientation') return <><p className={reference.lead}>{text(COPY.intro)}</p><p>{readingLines(text(COPY.anatomy))}</p><figure className={styles.diagram}><img src="/educational/sella-parasella/hero.svg" alt={text(COPY.heroAlt)} width="840" height="520"/><figcaption>{text(COPY.caption)}</figcaption><div className={styles.legend}><strong>{text(COPY.diagramLegendTitle)}</strong><ol>{COPY.diagramLegend.map((item, index) => <li key={index}>{text(item)}</li>)}</ol></div></figure></>
  if (id === 'patterns') return <><p className={reference.lead}>{lang === 'de' ? 'MRT-Befund systematisch nach Zentrum, Flüssigkeits-/Gewebeanteilen und Kontrastmittelaufnahme vergleichen.' : lang === 'en' ? 'Compare MRI descriptors systematically by centre, fluid/tissue components and enhancement.' : 'توصیف MRI را بر اساس مرکز، اجزای مایع/بافت و enhancement به‌صورت منظم مقایسه کنید.'}</p><Table lang={lang}/><p className={styles.note}>{readingLines(text(COPY.size))}</p></>
  if (id === 'limits') return <><p className={reference.lead}>{readingLines(text(COPY.protocol))}</p><aside className={reference.warning}><span className={reference.calloutLabel}>{lang === 'de' ? 'CAVE' : lang === 'en' ? 'Caution' : 'هشدار'}</span><p>{readingLines(text(COPY.caution))}</p></aside><SelfCheck lang={lang}/></>
  return <LessonTakeHome points={COPY.summary.map(rule => ({ title: c(rule, lang), detail: "" }))} lang={lang} idPrefix="sella-parasella-take-home" />
}

export default function SellaParasellaPage() {
  const { lang } = useLanguage()
  const withLang = href => lang === 'de' ? href : `${href}${href.includes('?') ? '&' : '?'}lang=${lang}`
  return <ChapterLesson
    lessonId="sella-parasellaere-region-anatomie" lang={lang} progressIncludesSummary className={styles.page} lessonTopicId="sella-parasellaere-region-anatomie"
    title={c(COPY.title, lang)} heroImageSrc="/educational/sella-parasella/hero.svg" heroImageAlt={c(COPY.heroAlt, lang)}
    subject={lang === 'de' ? 'Gehirn' : lang === 'en' ? 'Brain' : 'مغز'} subjectHref={withLang('/lernen/gehirn')}
    actions={{
      mcq: { label: 'MCQ', sectionId: 'limits' }
    }}
    chapters={CHAPTERS} renderIcon={name => <Icon name={name} />}
    renderChapter={chapter => <ChapterContent id={chapter.id} lang={lang} />}
    sources={<><p>{lang === 'de' ? 'Gehirn.pdf · PDF-S. 49 (gedruckte S. 48): Themenüberschriften ohne ausgeführten Lehrtext. Die folgenden Bildmuster werden durch die verlinkten Fachquellen ergänzt.' : lang === 'en' ? 'Gehirn.pdf · PDF p. 49 (printed p. 48): topic headings without developed teaching text. The imaging patterns below are supplemented from the linked specialist sources.' : 'Gehirn.pdf · صفحهٔ PDF ۴۹ (صفحهٔ چاپی ۴۸): فقط عنوان موضوع‌ها آمده و متن آموزشی تفصیلی ندارد. الگوهای تصویربرداری زیر با منابع تخصصی پیوندشده تکمیل شده‌اند.'}</p><ul><li><a href="https://doi.org/10.1038/s41574-025-01134-8" target="_blank" rel="noopener noreferrer">Fleseriu et al. · Pituitary Society international consensus · 2025</a></li><li><a href="https://doi.org/10.3174/ajnr.A4387" target="_blank" rel="noopener noreferrer">Park et al. · MRI model for cystic adenoma vs Rathke cleft cyst · AJNR 2015</a></li><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7963600/" target="_blank" rel="noopener noreferrer">Prieto et al. · Craniopharyngioma topography on MRI · AJNR 2017</a></li><li><a href="https://doi.org/10.1007/s00234-023-03120-1" target="_blank" rel="noopener noreferrer">Ugga et al. · Sellar-region imaging/pathology review · 2023</a></li></ul></>}
  />
}
