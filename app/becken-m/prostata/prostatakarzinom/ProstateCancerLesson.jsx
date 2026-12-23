'use client'

import { readingLines } from '@/components/lesson-template/LessonReading'
import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import Link from 'next/link'
import { isLessonPdfLink } from '@/lib/lessonSourceText'
import { useState } from 'react'
import { useLanguage } from '@/providers/LanguageProvider'
import { PROSTATE_TITLE, PROSTATE_PATH, PROSTATE_SECTIONS, PROSTATE_SOURCES, PROSTATE_CASES, PROSTATE_QUIZ } from '@/data/prostateCancer'
import { ZoneDiagram, PiradsTrainer, MriExamples } from './ProstateTools'
import styles from './page.module.css'

const L = (de, en, fa) => ({ de, en, fa })
const pick = (value, lang) => typeof value === 'string' ? value : value[lang] || value.de
const COPY = {
  head: L('Becken – Mann', 'Pelvis – male', 'لگن مردان'), chapter: L('Prostata', 'Prostate', 'پروستات'),
  subtitle: L('Von der Zone zum Zielherd: mpMRT, PI-RADS v2.1, lokale Ausbreitung und ein klarer Befund.', 'From zone to target: mpMRI, PI-RADS v2.1, local spread and a clear report.', 'از زون تا ضایعه هدف: mpMRI، ‏PI-RADS v2.1، گسترش موضعی و گزارش روشن.'),
  eyebrow: L('Uroradiologie · Prostata', 'Uroradiology · Prostate', 'اورورادیولوژی · پروستات'),
  updated: L('Quellen geprüft: 02.11.2026', 'Sources checked: 2 Nov 2026', 'بازبینی منابع: ۲ نوامبر ۲۰۲۶'),
  duration: L('ca. 40 Min. · 14 Abschnitte', 'About 40 min · 14 sections', 'حدود ۴۰ دقیقه · ۱۴ بخش'),
  path: L('Lernpfad', 'Learning path', 'مسیر یادگیری'), read: L('gelesen', 'read', 'خوانده‌شده'),
  mark: L('Abschnitt als gelesen markieren', 'Mark section as read', 'علامت‌گذاری بخش به‌عنوان خوانده‌شده'),
  marked: L('Abschnitt gelesen', 'Section read', 'بخش خوانده شد'),
  all: L('Ganze Lektion als gelesen markieren', 'Mark full lesson as read', 'علامت‌گذاری کل درس به‌عنوان خوانده‌شده'),
  allDone: L('Ganze Lektion gelesen', 'Full lesson read', 'کل درس خوانده شد'),
  continue: L('Weiter im Lernpfad', 'Continue learning', 'ادامه مسیر یادگیری'),
  local: L('Lesefortschritt auf diesem Gerät gespeichert', 'Reading progress saved on this device', 'پیشرفت مطالعه روی این دستگاه ذخیره می‌شود'),
  key: L('Merke', 'Remember', 'نکته کلیدی'), warning: L('Klinische Priorität', 'Clinical priority', 'اولویت بالینی'),
  sources: L('Quellen', 'Sources', 'منابع'), related: L('Vertiefen', 'Explore further', 'مطالعه بیشتر'),
  mcq: L('12 MCQ üben', 'Practise 12 MCQs', 'تمرین ۱۲ سؤال'), cards: L('12 Flashcards', '12 flashcards', '۱۲ فلش‌کارت'),
  goalsTitle: L('Nach dieser Lektion kannst du …', 'After this lesson you can …', 'پس از این درس می‌توانید …'),
  goals: [L('PZ und TZ sicher lokalisieren und unterschiedlich bewerten.', 'Localise PZ and TZ and apply their different scoring rules.', 'PZ و TZ را مکان‌یابی و قواعد متفاوت آن‌ها را اعمال کنید.'), L('PI-RADS von Histologie und lokalem Staging trennen.', 'Separate PI-RADS from histology and local staging.', 'PI-RADS را از بافت‌شناسی و مرحله‌بندی موضعی تفکیک کنید.'), L('EPE/SVI prüfen und einen biopsietauglichen Befund schreiben.', 'Assess EPE/SVI and write a report that guides biopsy.', 'EPE/SVI را ارزیابی و گزارشی راهنما برای بیوپسی بنویسید.')],

}

function Arrow() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
}

function Check() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>
}

function SourceLinks({ ids, lang }) {
  return <div className={styles.citations}><span>{pick(COPY.sources, lang)}:</span>{ids.map(id => {
    const source = PROSTATE_SOURCES.find(s => s.id === id)
    if (isLessonPdfLink(source.url)) return <span key={id} lang="en" dir="ltr">{source.title}</span>
    return <a key={id} href={source.url} target="_blank" rel="noopener noreferrer" lang="en" dir="ltr">{source.title}</a>
  })}</div>
}

function Callout({ warning = false, lang, children }) {
  return <aside className={`${styles.callout} ${warning ? styles.warning : ''}`}><strong>{pick(warning ? COPY.warning : COPY.key, lang)}</strong><p>{readingLines(children)}</p></aside>
}

function CasePractice({ lang }) {
  const [selected, setSelected] = useState('pz')
  const [revealed, setRevealed] = useState(false)
  const c = value => pick(value, lang)
  const active = PROSTATE_CASES.find(item => item.id === selected)
  return <div className={styles.casePractice}>
    <div className={styles.toolHeader}><span>01 / {c(L('Falltraining', 'Case practice', 'تمرین کیس'))}</span><h3>{c(L('Welche Kategorie, welcher nächste Schritt?', 'Which category, which next step?', 'کدام دسته و کدام قدم بعدی؟'))}</h3><p>{c(L('Drei fiktive Lehrfälle. Erst entscheiden, dann die Begründung öffnen.', 'Three fictional teaching cases. Decide first, then reveal the reasoning.', 'سه کیس آموزشی فرضی. ابتدا تصمیم بگیرید، سپس توضیح را ببینید.'))}</p></div>
    <fieldset className={styles.caseChoices}><legend className={styles.srOnly}>{c(L('Lehrfall auswählen', 'Choose a teaching case', 'انتخاب کیس آموزشی'))}</legend>{PROSTATE_CASES.map(item => <label key={item.id} className={selected === item.id ? styles.caseSelected : ''}><input type="radio" name="prostate-case" value={item.id} checked={selected === item.id} onChange={() => { setSelected(item.id); setRevealed(false) }} /><span>{c(item.label)}</span></label>)}</fieldset>
    <p className={styles.caseStory}>{c(active.story)}</p>
    <button type="button" className={styles.primaryButton} aria-expanded={revealed} aria-controls="case-reasoning" onClick={() => setRevealed(v => !v)}>{c(revealed ? L('Begründung schließen', 'Hide reasoning', 'بستن توضیح') : L('Vorgehen & Begründung zeigen', 'Show approach & reasoning', 'نمایش اقدام و توضیح'))}<Arrow /></button>
    <div id="case-reasoning" hidden={!revealed} className={styles.caseResult}><strong>{c(active.answer)}</strong><p>{c(active.why)}</p><SourceLinks ids={active.sources} lang={lang} /></div>
  </div>
}

function MiniQuiz({ lang }) {
  const [answers, setAnswers] = useState({})
  const [checked, setChecked] = useState({})
  const c = value => pick(value, lang)
  const total = Object.keys(checked).length
  const score = PROSTATE_QUIZ.filter(q => checked[q.id] && answers[q.id] === q.correct).length
  return <div className={styles.quiz}>
    <div className={styles.toolHeader}><span>02 / {c(L('Mini-Check', 'Mini-check', 'آزمون کوتاه'))}</span><h3>{c(L('Zwölf Entscheidungen, die sitzen sollten', 'Twelve decisions to remember', 'دوازده تصمیمی که باید بدانید'))}</h3><p aria-live="polite"><bdi dir="ltr">{total} / {PROSTATE_QUIZ.length}</bdi> {c(L('geprüft', 'checked', 'بررسی‌شده'))} · {score} {c(L('richtig', 'correct', 'درست'))}</p></div>
    {PROSTATE_QUIZ.map((q, index) => <div key={q.id} className={styles.question}>
      <fieldset><legend><span>{String(index + 1).padStart(2, '0')}</span>{c(q.question)}</legend>
        <div className={styles.options}>{q.options.map((option, i) => <label key={i} className={answers[q.id] === i ? styles.optionSelected : ''}><input type="radio" name={`prostate-question-${q.id}`} checked={answers[q.id] === i} onChange={() => { setAnswers(prev => ({ ...prev, [q.id]: i })); setChecked(prev => { const next = { ...prev }; delete next[q.id]; return next }) }} /><span>{c(option)}</span></label>)}</div>
      </fieldset>
      <button type="button" className={styles.checkButton} disabled={answers[q.id] === undefined || !!checked[q.id]} onClick={() => setChecked(prev => ({ ...prev, [q.id]: true }))}>{c(L('Antwort prüfen', 'Check answer', 'بررسی پاسخ'))}</button>
      {checked[q.id] ? <div className={`${styles.feedback} ${answers[q.id] !== q.correct ? styles.feedbackWrong : ''}`} role="status"><strong>{c(answers[q.id] === q.correct ? L('Richtig.', 'Correct.', 'درست است.') : L('Noch nicht. Richtige Antwort:', 'Not quite. Correct answer:', 'درست نیست. پاسخ صحیح:'))} {answers[q.id] !== q.correct ? c(q.options[q.correct]) : ''}</strong><p>{c(q.explanation)}</p></div> : null}
    </div>)}
    {total === PROSTATE_QUIZ.length ? <div className={styles.quizSummary} role="status"><strong>{c(L('Mini-Check abgeschlossen', 'Mini-check complete', 'آزمون کوتاه تمام شد'))} · <bdi dir="ltr">{score} / {PROSTATE_QUIZ.length}</bdi></strong><button type="button" className={styles.checkButton} onClick={() => { setAnswers({}); setChecked({}) }}>{c(L('Erneut üben', 'Practise again', 'تمرین دوباره'))}</button></div> : null}
  </div>
}

function LessonContent({ section, lang, withLang }) {
  const c = value => pick(value, lang)
  if (section.kind === 'training') return <><CasePractice lang={lang} /><MiniQuiz lang={lang} /></>
  if (section.kind === 'take-home') return <ol className={styles.takeHome}>{section.points.map((point, i) => <li key={i}><span>{String(i + 1).padStart(2, '0')}</span><strong>{c(point)}</strong></li>)}</ol>
  if (section.kind === 'sources') return <><p className={styles.lead}>{c(L('Stand der Quellenprüfung: 2. November 2026. Die Jahreszahl der jeweiligen Leitlinie bleibt sichtbar; ein neues Abrufdatum bedeutet keine neue Leitlinienversion. Protokoll und Fallbeispiele sind eine didaktische Synthese, kein validierter Entscheidungsrechner.', 'Sources checked on 2 November 2026. Each guideline retains its publication year; a new access date does not imply a new edition. The protocol and cases are educational synthesis, not a validated decision calculator.', 'منابع در ۲ نوامبر ۲۰۲۶ بررسی شدند. سال انتشار هر راهنما مشخص است؛ تاریخ بازبینی جدید به معنی نسخه جدید راهنما نیست. پروتکل و کیس‌ها جمع‌بندی آموزشی‌اند، نه ابزار تصمیم‌گیری اعتبارسنجی‌شده.'))}</p><ol className={styles.sourceList}>{PROSTATE_SOURCES.map(source => <li key={source.id}>{isLessonPdfLink(source.url) ? <span lang="en" dir="ltr">{source.title}</span> : <a href={source.url} target="_blank" rel="noopener noreferrer" lang="en" dir="ltr">{source.title}<Arrow /></a>}<p>{c(source.note)}</p></li>)}</ol></>
  return <>
    {section.lead ? <p className={styles.lead}>{readingLines(c(section.lead))}</p> : null}
    {section.id === 'grundlagen' ? <div className={styles.goals}><h3>{c(COPY.goalsTitle)}</h3><ul>{COPY.goals.map((g, i) => <li key={i}>{c(g)}</li>)}</ul></div> : null}
    {section.cards ? <div className={styles.learningRows}>{section.cards.map((card, i) => <div className={styles.learningRow} key={i}><span className={styles.rowNumber}>{String(i + 1).padStart(2, '0')}</span><div><h3>{c(card.title)}</h3><p>{readingLines(c(card.text))}</p></div></div>)}</div> : null}
    {section.id === 'anatomie' ? <ZoneDiagram lang={lang} /> : null}
    {section.id === 'bildmuster' ? <MriExamples lang={lang} /> : null}
    {section.id === 'pirads' ? <PiradsTrainer lang={lang} /> : null}
    {section.rows ? <div className={styles.tableWrap} role="region" aria-label={c(section.short)} tabIndex={0}><table><caption className={styles.srOnly}>{c(section.title)}</caption><thead><tr>{section.headers.map((h, i) => <th key={i} scope="col">{c(h)}</th>)}</tr></thead><tbody>{section.rows.map((row, r) => <tr key={r}>{row.map((cell, col) => col === 0 ? <th key={col} scope="row">{c(cell)}</th> : <td key={col}>{c(cell)}</td>)}</tr>)}</tbody></table></div> : null}
    {section.headers?.length > 2 ? <p className={styles.tableHint}>{c(L('Tabelle seitlich bewegen, um alle Spalten zu sehen.', 'Scroll the table sideways to see all columns.', 'برای دیدن همه ستون‌ها، جدول را افقی حرکت دهید.'))}</p> : null}
    {section.reports ? section.reports.map((report, i) => <div className={styles.report} key={i}><h3>{c(report.title)}</h3><blockquote>{c(report.text)}</blockquote></div>) : null}
    {section.warning ? <Callout warning lang={lang}>{c(section.warning)}</Callout> : null}
    {section.note ? <Callout lang={lang}>{c(section.note)}</Callout> : null}
    {section.related ? <nav className={styles.related} aria-label={c(COPY.related)}><span>{c(COPY.related)}</span>{section.related.map(link => <Link key={link.path} href={withLang(link.path)}>{c(link.label)}<Arrow /></Link>)}</nav> : null}
    {section.sources ? <SourceLinks ids={section.sources} lang={lang} /> : null}
  </>
}

export default function ProstateCancerLesson() {
  const { lang } = useLanguage()
  const withLang = path => lang === 'de' ? path : `${path}${path.includes('?') ? '&' : '?'}lang=${lang}`
  const c = value => pick(value, lang)
  return <ChapterLesson
    lessonId="prostatakarzinom" lang={lang} progressIncludesSummary
    title={c(PROSTATE_TITLE)} generatedHero heroImageSrc="/prostata/prostate-mri-glass.webp"
    subject={c(COPY.head)} subjectHref={withLang('/lernen/becken-m')}
    actions={{
      mcq: { label: 'MCQ', href: withLang(`/ueben/quiz?fach=becken-m&n=12&themen=prostatakarzinom&from=${encodeURIComponent(withLang(PROSTATE_PATH))}`) },
      flashcards: { label: 'Flashcards', href: withLang(`/flashcards/prostatakarzinom?from=${encodeURIComponent(withLang(PROSTATE_PATH))}`) }
    }}
    chapters={PROSTATE_SECTIONS.filter(section => section.kind !== 'sources')}
    sources={<LessonContent section={PROSTATE_SECTIONS.find(section => section.kind === 'sources')} lang={lang} withLang={withLang} />}
    renderChapter={chapter => <div className={styles.content}>
      {chapter === PROSTATE_SECTIONS[0] && <><p>{c(COPY.eyebrow)}</p><p>{c(COPY.subtitle)}</p><small>{c(COPY.duration)} · {c(COPY.updated)}</small></>}
      <LessonContent section={chapter} lang={lang} withLang={withLang} />
    </div>}
  />
}
