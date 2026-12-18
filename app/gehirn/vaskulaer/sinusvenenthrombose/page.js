'use client'

import ChapterLesson from '@/components/lesson-template/ChapterLesson'
import { useState } from 'react'
import Image from 'next/image'
import LessonTakeHome from '@/components/LessonTakeHome'
import { useLanguage } from '@/providers/LanguageProvider'
import { SVT_LESSON, SVT_SOURCES } from '@/data/sinusvenenthrombose'
import reference from '@/components/LessonTemplate.module.css'
import styles from './page.module.css'

const L = (value, lang) => value?.[lang] || value?.de || value

function Table({ headers, rows }) {
  return <div className={reference.teachingTableWrap} tabIndex={0}><table className={reference.teachingTable}><thead><tr>{headers.map((h, i) => <th key={`${h}-${i}`} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => j === 0 ? <th key={`${i}-${j}`} scope="row">{cell}</th> : <td key={`${i}-${j}`}>{cell}</td>)}</tr>)}</tbody></table></div>
}
function Cards({ items, lang }) {
  return <div className={styles.cardsGrid}>{items.map(item => <article className={styles.infoCard} key={L(item.title, lang)}><span className={styles.cardIcon} aria-hidden="true">{item.icon}</span><h3>{L(item.title, lang)}</h3><p>{L(item.text, lang)}</p></article>)}</div>
}
function Callout({ label, cave = false, children }) {
  return <aside className={cave ? reference.warning : reference.rememberNote}><span className={reference.calloutLabel}>{cave ? '⚠️' : '✦'} {label}</span><div className={reference.calloutBody}><p>{children}</p></div></aside>
}
function QuickCheck({ lang }) {
  const [selected, setSelected] = useState(null)
  const [checked, setChecked] = useState(false)
  const c = values => L(values, lang)
  const options = [
    { text: { de: 'Die Sinusasymmetrie allein beweist eine Thrombose.', en: 'Sinus asymmetry alone proves thrombosis.', fa: 'عدم تقارن سینوس به‌تنهایی ترومبوز را ثابت می‌کند.' }, correct: false },
    { text: { de: 'Quellbilder und Kontrast-CTV oder -MRV zur Abgrenzung heranziehen.', en: 'Review source images and use contrast CTV or MRV for clarification.', fa: 'تصاویر منبع را بررسی و برای افتراق از CTV یا MRV کنتراست‌دار استفاده کنید.' }, correct: true },
    { text: { de: 'Bei fehlendem Flusssignal die Variantenprüfung auslassen.', en: 'If flow signal is absent, skip the variant check.', fa: 'در صورت نبود سیگنال جریان، بررسی واریانت را کنار بگذارید.' }, correct: false },
  ]
  const labels = {
    de: { title: 'Selbstcheck: Sinusvariante oder Thrombose?', prompt: 'Eine TOF-MRV zeigt links kaum Signal im Sinus transversus. Was ist der nächste radiologische Schritt?', check: 'Antwort prüfen', right: 'Richtig: TOF kann durch langsamen oder ungünstig gerichteten Fluss Signal verlieren. Quellbilder, Anatomie und eine geeignete kontrastgestützte Venografie helfen bei der Einordnung.', wrong: 'Noch nicht: fehlendes TOF-Signal allein beweist keine Thrombose. Prüfe Quellbilder und venöse Anatomie und bestätige den Befund mit geeigneter Venografie.' },
    en: { title: 'Self-check: sinus variant or thrombosis?', prompt: 'TOF-MRV shows little signal in the left transverse sinus. What is the next imaging step?', check: 'Check answer', right: 'Correct: TOF may lose signal because of slow or unfavourably directed flow. Source images, anatomy and suitable contrast venography help resolve the finding.', wrong: 'Not yet: absent TOF signal alone does not prove thrombosis. Review source images and venous anatomy, then confirm with suitable venography.' },
    fa: { title: 'خودآزمایی: واریانت سینوس یا ترومبوز؟', prompt: 'در TOF-MRV سیگنال سینوس عرضی چپ بسیار کم است. گام بعدی تصویربرداری چیست؟', check: 'بررسی پاسخ', right: 'درست است: TOF ممکن است به‌علت جریان آهسته یا جهت نامناسب جریان، افت سیگنال نشان دهد. تصاویر منبع، آناتومی و ونوگرافی کنتراست‌دار مناسب به تفسیر کمک می‌کنند.', wrong: 'هنوز نه: نبود سیگنال در TOF به‌تنهایی ترومبوز را ثابت نمی‌کند. تصاویر منبع و آناتومی وریدی را بررسی و با ونوگرافی مناسب تأیید کنید.' },
  }[lang] || { title: '', prompt: '', check: '', right: '', wrong: '' }
  return <section className={styles.selfCheck} aria-labelledby="svt-self-check-title"><span>{c({ de: 'Selbstcheck', en: 'Self-check', fa: 'خودآزمایی' })}</span><h3 id="svt-self-check-title">{labels.title}</h3><p>{labels.prompt}</p><div role="group" aria-label={labels.prompt} className={styles.selfCheckOptions}>{options.map((option, index) => <button type="button" key={index} className={selected === index ? styles.selectedOption : ''} aria-pressed={selected === index} onClick={() => { setSelected(index); setChecked(false) }}>{c(option.text)}</button>)}</div><button type="button" className={styles.checkButton} disabled={selected === null} onClick={() => setChecked(true)}>{labels.check}</button>{checked && selected !== null && <p className={options[selected].correct ? styles.feedbackCorrect : styles.feedbackWrong} role="status">{options[selected].correct ? labels.right : labels.wrong}</p>}</section>
}

function Sources({ sources, lang }) {
  return <details className={styles.sources}><summary>{L({de:'Quellen & Einordnung',en:'Sources & context',fa:'منابع و محدوده درس'}, lang)}</summary><ul>{sources.map(source => <li key={source.href}><a href={source.href} target="_blank" rel="noopener noreferrer">{L(source.label, lang)}</a><p>{L(source.note, lang)}</p></li>)}</ul></details>
}

export default function SinusvenenthrombosePage() {
  const { lang } = useLanguage()
  const withLang = href => lang === 'de' ? href : (href.includes('?') ? `${href}&lang=${lang}` : `${href}?lang=${lang}`)
  const c = value => L(value, lang)
  const route = '/gehirn/vaskulaer/sinusvenenthrombose'
  const rows = value => value.map(row => row.map(c))
  const body = {
    grundlagen: <><Table headers={SVT_LESSON.grundlagen.headers.map(c)} rows={rows(SVT_LESSON.grundlagen.rows)} /><figure className={styles.drainageFigure}><Image src="/sinusvenenthrombose/venous-drainage.svg" alt={c(L({de:'Vereinfachte Orientierung: oberflächliche Sinus, tiefe venöse Drainage und Abfluss in die Transversus-/Sigmoideus-Sinus',en:'Simplified orientation: superficial sinuses, deep venous drainage and outflow into the transverse/sigmoid sinuses',fa:'نمای ساده‌شده: سینوس‌های سطحی، تخلیه وریدی عمقی و خروج به سینوس‌های عرضی و سیگموئید'}, lang))} width={720} height={380} /><figcaption>{c(L({de:'Mittellinie: Sinus sagittalis superior; kurze zentrale Paare: tiefe Venen; seitliche Abgänge: Sinus transversi; nach unten gekrümmte Enden: Abfluss über die Sinus sigmoidei. Orientierungsschema, keine patientenbezogene Gefäßdarstellung.',en:'Midline: superior sagittal sinus; short central paired branches: deep veins; lateral branches: transverse sinuses; downward-curving ends: sigmoid outflow. Orientation schematic, not patient-specific vascular imaging.',fa:'خط میانی: سینوس ساژیتال فوقانی؛ شاخه‌های کوتاه مرکزی: وریدهای عمقی؛ شاخه‌های طرفی: سینوس‌های عرضی؛ انتهای خمیده رو به پایین: خروج از سینوس‌های سیگموئید. شماتیک جهت‌یابی است، نه تصویربرداری عروقی بیمار.'}, lang))}</figcaption></figure><Callout label={c(SVT_LESSON.keyLabel)}>{c(SVT_LESSON.grundlagen.key)}</Callout></>,
    risiko: <><Cards items={SVT_LESSON.risiko.items} lang={lang} /><Callout label={c(SVT_LESSON.caveLabel)} cave>{c(SVT_LESSON.risiko.cave)}</Callout></>,
    klinik: <><Cards items={SVT_LESSON.klinik.items} lang={lang} /><Callout label={c(SVT_LESSON.keyLabel)}>{c(SVT_LESSON.klinik.key)}</Callout></>,
    pathophysiologie: <><Cards items={SVT_LESSON.pathophysiologie.items} lang={lang} /></>,
    ct: <><Table headers={SVT_LESSON.ct.headers.map(c)} rows={rows(SVT_LESSON.ct.rows)} /><Callout label={c(SVT_LESSON.caveLabel)} cave>{c(SVT_LESSON.ct.cave)}</Callout></>,
    mrt: <><h3 className={styles.tableHeading}>{c(SVT_LESSON.mrt.stageTitle)}</h3><Table headers={SVT_LESSON.mrt.headers.map(c)} rows={rows(SVT_LESSON.mrt.rows)} /><h3 className={styles.tableHeading}>{c(SVT_LESSON.mrt.sequenceTitle)}</h3><Table headers={SVT_LESSON.mrt.sequenceHeaders.map(c)} rows={rows(SVT_LESSON.mrt.sequenceRows)} /><Callout label={c(SVT_LESSON.caveLabel)} cave>{c(SVT_LESSON.mrt.signalCave)}</Callout><Callout label={c(SVT_LESSON.keyLabel)}>{c(SVT_LESSON.mrt.key)}</Callout></>,
    fallstricke: <><Table headers={SVT_LESSON.fallstricke.headers.map(c)} rows={rows(SVT_LESSON.fallstricke.rows)} /><Callout label={c(SVT_LESSON.caveLabel)} cave>{c(SVT_LESSON.fallstricke.cave)}</Callout><QuickCheck lang={lang} /><Sources sources={SVT_SOURCES} lang={lang} /></>,
    therapie: <><Cards items={SVT_LESSON.therapie.items} lang={lang} /><Callout label={c(SVT_LESSON.caveLabel)} cave>{c(SVT_LESSON.therapie.cave)}</Callout></>,
    takehome: <><LessonTakeHome points={SVT_LESSON.takehome.items.map(item => ({title:item.title,detail:item.text}))} lang={lang} idPrefix="svt-take-home" /></>,
  }
  return <ChapterLesson
    lessonId="sinusvenenthrombose" lang={lang} className={styles.page}
    title={c(SVT_LESSON.title)} heroImageSrc="/sinusvenenthrombose/hero-generated-v2.webp" heroImageAlt={c(L({de:'Nichtdiagnostische schematische Darstellung der zerebralen Venensinus und des venösen Abflusses',en:'Non-diagnostic schematic of cerebral venous sinuses and venous drainage',fa:'نمای شماتیک غیرتشخیصی از سینوس‌های وریدی مغز و مسیر تخلیه وریدی'}, lang))}
    subject={c({de:'Kopf',en:'Head',fa:'سر'})} subjectHref={withLang('/lernen/gehirn')}
    actions={{
      mcq: { label: 'MCQ', href: withLang(`/ueben/quiz?fach=gehirn&n=12&themen=sinusvenenthrombose&from=${encodeURIComponent(withLang(route))}`) },
      flashcards: { label: lang === 'fa' ? 'فلش‌کارت' : lang === 'en' ? 'Flashcards' : 'Karteikarten', href: withLang(`/flashcards/sinusvenenthrombose?from=${encodeURIComponent(withLang(route))}`) }
    }}
    chapters={SVT_LESSON.sections.map(section => ({ ...section, title: SVT_LESSON[section.id].title || section.label }))}
    renderChapter={chapter => <>{SVT_LESSON[chapter.id].lead && <p className={reference.lead}>{c(SVT_LESSON[chapter.id].lead)}</p>}{body[chapter.id]}</>}
  />
}
