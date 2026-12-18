'use client'

import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useLanguage } from '@/providers/LanguageProvider'
import { useLessonSectionScroll } from '@/hooks/useLessonSectionScroll'
import { useLehrModeActive } from '@/hooks/useLehrModeActive'
import LessonTakeHome from '@/components/LessonTakeHome'
import { TeachingGroup, TeachingGroups } from '@/components/lesson-template/InteractiveTeachingGroups'
import { MIGRAINE_CHAPTERS, MIGRAINE_PROGRESS_VERSION, MIGRAINE_TAKE_HOME, resolveMigraineChapter } from '@/data/migraineLayout'
import { migrateMigraineProgress } from '@/lib/migraineProgress.mjs'
import reference from '@/components/LessonTemplate.module.css'
import { MIGRAINE_TITLE, MIGRAINE_PATH, MIGRAINE_SECTIONS, MIGRAINE_SOURCES, MIGRAINE_CASES, MIGRAINE_QUIZ } from '@/data/migraine'
import styles from './page.module.css'
import { MriHotspots, AuraComparison, ProtocolTrainer, PracticalPearl } from './MigraineInteractive'

const summaryLabel = lang => lang === "fa" ? "پیام نهایی" : "Take Home Message"
const L = (de, en, fa) => ({ de, en, fa })
const pick = (value, lang) => typeof value === 'string' ? value : value[lang] || value.de
const topic = id => MIGRAINE_SECTIONS.find(section => section.id === id)
const PROGRESS_KEY = `radyar-lesson-sections:${MIGRAINE_PROGRESS_VERSION}`
function migrateStoredProgress(saved) {
  if (saved.length || window.localStorage.getItem(PROGRESS_KEY) !== null) return saved
  try { return migrateMigraineProgress(JSON.parse(window.localStorage.getItem('radyar-lesson-sections:migraene') || '[]')) } catch { return [] }
}
const COPY = {
  head: L('Kopf', 'Head', 'سر'), chapter: L('Kopfschmerz', 'Headache', 'سردرد'),
  subtitle: L('Eine radiologische Lektion über die richtige Indikation, aussagekräftige MRT-Befunde und die Grenzen der Bildgebung.', 'A radiology lesson on appropriate imaging, meaningful MRI findings, and the limits of the scan.', 'یک درس رادیولوژی درباره اندیکاسیون درست، یافته‌های معنادار MRI و مرزهای تصویربرداری.'),
  eyebrow: L('Neuroradiologie · Kopfschmerz', 'Neuroradiology · Headache', 'نورورادیولوژی · سردرد'),
  updated: L('Quellen geprüft: 15.10.2026', 'Sources checked: 15 Oct 2026', 'بازبینی منابع: ۱۵ اکتبر ۲۰۲۶'),
  duration: L('ca. 25 Min. · 11 Abschnitte', 'About 25 min · 11 sections', 'حدود ۲۵ دقیقه · ۱۱ بخش'),
  path: L('Lernpfad', 'Learning path', 'مسیر یادگیری'), read: L('gelesen', 'read', 'خوانده‌شده'),
  mark: L('Abschnitt als gelesen markieren', 'Mark section as read', 'علامت‌گذاری بخش به‌عنوان خوانده‌شده'),
  marked: L('Abschnitt gelesen', 'Section read', 'بخش خوانده شد'),
  all: L('Alles als gelesen', 'Mark all read', 'ثبت خواندن کل درس'),
  allDone: L('Alles gelesen', 'All read', 'کل درس خوانده شد'),
  continue: L('Lektion fortsetzen', 'Continue lesson', 'ادامه درس'),
  local: L('Lesefortschritt auf diesem Gerät gespeichert', 'Reading progress saved on this device', 'پیشرفت مطالعه روی این دستگاه ذخیره می‌شود'),
  key: L('Merke', 'Remember', 'نکته کلیدی'), warning: L('Klinische Priorität', 'Clinical priority', 'اولویت بالینی'),
  sources: L('Quellen', 'Sources', 'منابع'), related: L('Vertiefen', 'Explore further', 'مطالعه بیشتر'),
  mcq: L('MCQ starten', 'Start MCQs', 'شروع MCQ'), cards: L('Flashcards', 'Flashcards', 'فلش‌کارت‌ها'),
  goalsTitle: L('Nach dieser Lektion kannst du …', 'After this lesson you can …', 'پس از این درس می‌توانید …'),
  goals: [L('Bildgebung gezielt indizieren.', 'Choose when imaging is indicated.', 'اندیکاسیون تصویربرداری را هدفمند تعیین کنید.'), L('Aura, Infarkt und unspezifische WMH einordnen.', 'Interpret aura, infarction, and nonspecific WMHs.', 'اورا، انفارکت و WMH غیراختصاصی را تفسیر کنید.'), L('Einen klaren, klinisch hilfreichen Befund formulieren.', 'Write a clear, clinically useful report.', 'گزارشی روشن و مفید برای بالین بنویسید.')],
}

function Icon({
  name
}) {
  const paths = {
    brain: <><path d="M12 5a3.5 3.5 0 0 0-6 2 4 4 0 0 0-2 7 4 4 0 0 0 7 4V6M12 5a3.5 3.5 0 0 1 6 2 4 4 0 0 1 2 7 4 4 0 0 1-7 4V6" /><path d="M6 10h3M15 10h3M7 15l2-1M17 15l-2-1" /></>,
    scan: <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5M10.5 7v7M7 10.5h7" /></>,
    vessel: <path d="M12 21V11L7 6V3M12 11l5-5V3M9 15l-4 4M15 15l4 4" />,
    clinical: <path d="M3 12h4l3-7 4 14 3-7h4" />,
    chart: <path d="M4 20V10M10 20V4M16 20v-7M2 20h20" />,
    case: <path d="M6 4h12v17H6zM9 4V2h6v2M9 9h6M9 13h6M9 17h4" />,
    quiz: <><rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M7.2 9.1a2 2 0 1 1 2.8 1.8c-.9.4-1.4.9-1.4 1.8"/><circle cx="8.6" cy="16" r=".55" fill="currentColor" stroke="none"/><path d="M13.5 8.5h3.5M13.5 12h3.5M13.5 15.5h2.5"/></>,
    flashcards: <><rect x="7" y="5" width="13" height="15" rx="2"/><path d="M7 18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/><path d="M10 9h7M10 13h5"/></>,
    spark: <><path d="M12 2l1.5 5.1L19 9l-5.5 1.9L12 16l-1.5-5.1L5 9l5.5-1.9z"/><path d="m18.5 15 .8 2.7L22 18.5l-2.7.8-.8 2.7-.8-2.7-2.7-.8 2.7-.8z"/></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="m7 12 3 3 7-7" /></>,
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
    decision: <><path d="M12 3v6m0 0-6 5m6-5 6 5M6 14v7m12-7v7" /><path d="M3 18h6m6 0h6" /></>,
    warning: <path d="m12 3 10 18H2zM12 9v5M12 17v1" />
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Arrow() { return <Icon name="arrow" /> }
function Check() { return <Icon name="check" /> }

function SourceLinks({ ids, lang }) {
  return <div className={styles.citations}><span>{pick(COPY.sources, lang)}:</span>{ids.map(id => {
    const source = MIGRAINE_SOURCES.find(s => s.id === id)
    return <a key={id} href={source.url} target="_blank" rel="noopener noreferrer" lang="en" dir="ltr">{source.title}</a>
  })}</div>
}

function Callout({ warning = false, lang, children }) {
  return <aside className={warning ? reference.warning : reference.rememberNote}><span className={reference.calloutLabel}><Icon name={warning ? 'warning' : 'spark'} />{pick(warning ? COPY.warning : COPY.key, lang)}</span><div className={reference.calloutBody}><p>{children}</p></div></aside>
}

function CasePractice({ lang }) {
  const [selected, setSelected] = useState('stable')
  const [revealed, setRevealed] = useState(false)
  const c = value => pick(value, lang)
  const active = MIGRAINE_CASES.find(item => item.id === selected)
  return <div className={styles.casePractice}>
    <div className={styles.toolHeader}><h4>{c(L('Welche Untersuchung passt?', 'Which examination fits?', 'کدام بررسی مناسب است؟'))}</h4><p>{c(L('Vier Lehrfälle. Erst entscheiden, dann die Begründung öffnen.', 'Four teaching cases. Decide first, then reveal the reasoning.', 'چهار کیس آموزشی. ابتدا تصمیم بگیرید، سپس توضیح را ببینید.'))}</p></div>
    <fieldset className={styles.caseChoices}><legend className={styles.srOnly}>{c(L('Lehrfall auswählen', 'Choose a teaching case', 'انتخاب کیس آموزشی'))}</legend>{MIGRAINE_CASES.map(item => <label key={item.id} className={selected === item.id ? styles.caseSelected : ''}><input type="radio" name="migraine-case" value={item.id} checked={selected === item.id} onChange={() => { setSelected(item.id); setRevealed(false) }} /><span>{c(item.label)}</span></label>)}</fieldset>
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
  const score = MIGRAINE_QUIZ.filter(q => checked[q.id] && answers[q.id] === q.correct).length
  return <div className={styles.quiz}>
    <div className={styles.toolHeader}><h4>{c(L('Acht Entscheidungen, die sitzen sollten', 'Eight decisions to remember', 'هشت تصمیمی که باید بدانید'))}</h4><p aria-live="polite"><bdi dir="ltr">{total} / 8</bdi> {c(L('geprüft', 'checked', 'بررسی‌شده'))} · {score} {c(L('richtig', 'correct', 'درست'))}</p></div>
    {MIGRAINE_QUIZ.map((q, index) => <div key={q.id} className={styles.question}>
      <fieldset><legend><span>{String(index + 1).padStart(2, '0')}</span>{c(q.question)}</legend>
        <div className={styles.options}>{q.options.map((option, i) => <label key={i} className={answers[q.id] === i ? styles.optionSelected : ''}><input type="radio" name={`migraine-question-${q.id}`} checked={answers[q.id] === i} onChange={() => { setAnswers(prev => ({ ...prev, [q.id]: i })); setChecked(prev => { const next = { ...prev }; delete next[q.id]; return next }) }} /><span>{c(option)}</span></label>)}</div>
      </fieldset>
      <button type="button" className={styles.checkButton} disabled={answers[q.id] === undefined || !!checked[q.id]} onClick={() => setChecked(prev => ({ ...prev, [q.id]: true }))}>{c(L('Antwort prüfen', 'Check answer', 'بررسی پاسخ'))}</button>
      {checked[q.id] ? <div className={`${styles.feedback} ${answers[q.id] !== q.correct ? styles.feedbackWrong : ''}`} role="status"><strong>{c(answers[q.id] === q.correct ? L('Richtig.', 'Correct.', 'درست است.') : L('Noch nicht. Richtige Antwort:', 'Not quite. Correct answer:', 'درست نیست. پاسخ صحیح:'))} {answers[q.id] !== q.correct ? c(q.options[q.correct]) : ''}</strong><p>{c(q.explanation)}</p></div> : null}
    </div>)}
    {total === 8 ? <div className={styles.quizSummary} role="status"><strong>{c(L('Mini-Check abgeschlossen', 'Mini-check complete', 'آزمون کوتاه تمام شد'))} · <bdi dir="ltr">{score} / 8</bdi></strong><button type="button" className={styles.checkButton} onClick={() => { setAnswers({}); setChecked({}) }}>{c(L('Erneut üben', 'Practise again', 'تمرین دوباره'))}</button></div> : null}
  </div>
}

function LessonContent({ section, lang, withLang }) {
  const c = value => pick(value, lang)
  if (section.kind === 'training') return <><CasePractice lang={lang} /><MiniQuiz lang={lang} /></>
  if (section.kind === 'take-home') return <LessonTakeHome points={MIGRAINE_TAKE_HOME} lang={lang} idPrefix="migraine-take-home" />
  if (section.kind === 'sources') return <><p className={reference.lead}>{c(L('Stand der Quellenprüfung: 15. Oktober 2026. Die Jahreszahl der jeweiligen Leitlinie bleibt sichtbar; ein neues Abrufdatum bedeutet keine neue Leitlinienversion. Protokoll und Fallbeispiele sind eine didaktische Synthese, kein validierter Entscheidungsrechner.', 'Sources checked on 15 October 2026. Each guideline retains its publication year; a new access date does not imply a new edition. The protocol and cases are educational synthesis, not a validated decision calculator.', 'منابع در ۱۵ اکتبر ۲۰۲۶ بررسی شدند. سال انتشار هر راهنما مشخص است؛ تاریخ بازبینی جدید به معنی نسخه جدید راهنما نیست. پروتکل و کیس‌ها جمع‌بندی آموزشی‌اند، نه ابزار تصمیم‌گیری اعتبارسنجی‌شده.'))}</p><ol className={styles.sourceList}>{MIGRAINE_SOURCES.map(source => <li key={source.id}><a href={source.url} target="_blank" rel="noopener noreferrer" lang="en" dir="ltr">{source.title}<Arrow /></a><p>{c(source.note)}</p></li>)}</ol></>
  return <>
    {section.lead ? <p className={styles.paragraph}>{c(section.lead)}</p> : null}
    {section.id === 'grundlagen' ? <div className={styles.goals}><h4>{c(COPY.goalsTitle)}</h4><ul>{COPY.goals.map((g, i) => <li key={i}>{c(g)}</li>)}</ul></div> : null}
    {section.cards ? <dl className={styles.teachingList}>{section.cards.map((card, i) => <div key={i}><dt>{c(card.title)}</dt><dd>{c(card.text)}</dd></div>)}</dl> : null}
    {section.id === 'bildmuster' ? <MriHotspots lang={lang} /> : null}
    {section.id === 'protokoll' ? <ProtocolTrainer lang={lang} /> : null}
    {section.id === 'stroke-mimic' ? <AuraComparison lang={lang} /> : null}
    {section.rows && section.id !== 'stroke-mimic' ? <div className={styles.tableWrap} role="region" aria-label={c(section.short)} tabIndex={0}><table><caption className={styles.srOnly}>{(section.emphasis || section.id === "takehome" ? summaryLabel(lang) : c(section.title))}</caption><thead><tr>{section.headers.map((h, i) => <th key={i} scope="col">{c(h)}</th>)}</tr></thead><tbody>{section.rows.map((row, r) => <tr key={r}>{row.map((cell, col) => col === 0 ? <th key={col} scope="row">{c(cell)}</th> : <td key={col}>{c(cell)}</td>)}</tr>)}</tbody></table></div> : null}
    {section.headers?.length > 2 && section.id !== 'stroke-mimic' ? <p className={styles.tableHint}>{c(L('Tabelle seitlich bewegen, um alle Spalten zu sehen.', 'Scroll the table sideways to see all columns.', 'برای دیدن همه ستون‌ها، جدول را افقی حرکت دهید.'))}</p> : null}
    {section.reports ? section.reports.map((report, i) => <div className={styles.report} key={i}><h4>{c(report.title)}</h4><blockquote>{c(report.text)}</blockquote></div>) : null}
    {section.warning ? <Callout warning lang={lang}>{c(section.warning)}</Callout> : null}
    {section.note ? <Callout lang={lang}>{c(section.note)}</Callout> : null}
    {section.related ? <nav className={styles.related} aria-label={c(COPY.related)}><span>{c(COPY.related)}</span>{section.related.map(link => <Link key={link.path} href={withLang(link.path)}>{c(link.label)}<Arrow /></Link>)}</nav> : null}
    <PracticalPearl id={section.id} lang={lang} />
    {section.sources ? <SourceLinks ids={section.sources} lang={lang} /> : null}
  </>
}

function ChapterContent({ chapter, lang, withLang }) {
  const c = value => pick(value, lang)
  if (chapter.emphasis) return <LessonTakeHome points={MIGRAINE_TAKE_HOME} lang={lang} idPrefix="migraine-take-home" />
  if (chapter.id === 'training') return <TeachingGroups direction={lang === 'fa' ? 'rtl' : 'ltr'}>
    <TeachingGroup id="migraine-case-training" title={c(L('Falltraining', 'Case practice', 'تمرین کیس'))}><div className={styles.groupBody}><CasePractice lang={lang} /><PracticalPearl id="training" lang={lang} /></div></TeachingGroup>
    <TeachingGroup id="migraine-mini-check" title={c(L('Mini-Check', 'Mini-check', 'آزمون کوتاه'))} tone="secondary"><div className={styles.groupBody}><MiniQuiz lang={lang} /><PracticalPearl id="quiz" lang={lang} /></div></TeachingGroup>
  </TeachingGroups>
  return <TeachingGroups direction={lang === 'fa' ? 'rtl' : 'ltr'}>{chapter.topics.map((id, index) => {
    const section = topic(id)
    return <TeachingGroup key={id} id={`migraine-${id}`} title={c(section.short)} tone={index % 2 ? 'secondary' : undefined}><div className={`${styles.groupBody} ${id === 'grundlagen' ? styles.foundationBody : ''}`}><LessonContent section={section} lang={lang} withLang={withLang} /></div></TeachingGroup>
  })}</TeachingGroups>
}

const aliases = Object.fromEntries([...MIGRAINE_SECTIONS.map(({ id }) => [id, resolveMigraineChapter(id)]), ['takehome', 'take-home']])

export default function MigraineLesson() {
  const { lang } = useLanguage()
  const withLang = path => lang === 'de' ? path : `${path}${path.includes('?') ? '&' : '?'}lang=${lang}`
  const c = value => pick(value, lang)
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const lehrMode = useLehrModeActive()
  const scrollToSection = useLessonSectionScroll()
  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.slice(1)
      if (hash === 'quellen') { setSourcesOpen(true); scrollToSection('quellen'); return }
      if (aliases[hash] && aliases[hash] !== hash && topic(hash)) scrollToSection(`migraine-${hash}-heading`)
    }
    syncHash()
    window.addEventListener('hashchange', syncHash)
    return () => window.removeEventListener('hashchange', syncHash)
  }, [scrollToSection])
  return <ChapterLesson
    lessonId={MIGRAINE_PROGRESS_VERSION} lessonTopicId="migraene" lang={lang} className={styles.page}
    title={c(MIGRAINE_TITLE)} heroImageSrc="/educational/migraine-hero-schematic.png" heroImageAlt={c(L('Illustratives Migräne-Schema: intakte Hirnrinde mit einer symbolischen Welle für Aura, kein MRT-Befund', 'Illustrative migraine schematic: intact cortex with a symbolic aura wave, not an MRI finding', 'شماتیک آموزشی میگرن: قشر سالم مغز با موج نمادین اورا، نه یافته MRI'))}
    subject={c(COPY.head)} subjectHref={withLang('/lernen/gehirn')}
    actions={{
      mcq: { label: 'MCQ', href: withLang(`/ueben/quiz?fach=gehirn&n=8&themen=migraene&from=${encodeURIComponent(withLang(MIGRAINE_PATH))}`) },
      flashcards: { label: lang === 'fa' ? 'فلش‌کارت' : lang === 'en' ? 'Flashcards' : 'Karteikarten', href: withLang(`/flashcards/migraene?mode=practice&from=${encodeURIComponent(withLang(MIGRAINE_PATH))}`) }
    }}
    hashAliases={aliases} migrateProgress={migrateStoredProgress}
    chapters={MIGRAINE_CHAPTERS} renderIcon={name => <Icon name={name} />}
    renderChapter={chapter => <ChapterContent chapter={chapter} lang={lang} withLang={withLang} />}
    sources={<details id="quellen" className={styles.sources} open={sourcesOpen || lehrMode} onToggle={event => setSourcesOpen(event.currentTarget.open)}><summary>{c(COPY.sources)} · {c(COPY.updated)}</summary><LessonContent section={topic('quellen')} lang={lang} withLang={withLang} /></details>}
  />
}
