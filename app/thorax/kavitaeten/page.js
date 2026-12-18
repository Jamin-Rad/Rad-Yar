'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useLanguage } from '@/providers/LanguageProvider'
import StandardLessonShell, { LessonSection, LessonSources } from '@/components/lesson-template/StandardLessonShell'
import { THORAX_CAVITIES as lesson } from '@/data/thoraxCavities'
import styles from '../lungenoedem/page.module.css'
import mediaStyles from './page.module.css'

const L = (de, en, fa) => ({ de, en, fa })
const pick = (value, lang) => typeof value === 'string' ? value : value?.[lang] || value?.de || ''
const labels = {
  contents: L('Lektionsinhalt', 'Lesson contents', 'محتوای درس'), path: L('Lernpfad', 'Learning path', 'مسیر یادگیری'), progress: L('gelesen', 'read', 'خوانده‌شده'),
  continue: L('Weiter', 'Continue', 'ادامه'), completeLesson: L('Ganze Lektion als gelesen markieren', 'Mark the full lesson as read', 'علامت‌گذاری کل درس به‌عنوان خوانده‌شده'),
  retry: L('Erneut versuchen', 'Try again', 'تلاش دوباره'),
  lessonCompleted: L('Ganze Lektion gelesen', 'Full lesson read', 'کل درس خوانده شد'), complete: L('Abschnitt als gelesen markieren', 'Mark section as read', 'علامت‌گذاری بخش به‌عنوان خوانده‌شده'), completed: L('Gelesen', 'Read', 'خوانده‌شده'),
  open: L('Abschnitt öffnen', 'Open section', 'بازکردن بخش'), close: L('Abschnitt schließen', 'Close section', 'بستن بخش'), takeHome: L('Vier Regeln merken', 'Four rules to remember', 'چهار نکته برای یادآوری'),
}
const titleThorax = L('Thorax', 'Thorax', 'قفسه سینه')
const chapterName = L('Kavitäten und Hohlräume', 'Cavities and cyst-like spaces', 'حفره‌ها و فضاهای کیست‌مانند')
const iconPaths = { start: 'M12 3v18M3 12h18', sequence: 'M4 5h12m0 0-3-3m3 3-3 3M20 12H8m0 0 3-3m-3 3 3 3M4 19h12', case: 'M4 12h16M12 4v16', summary: 'M5 5h14M5 12h14M5 19h14' }
function Icon({ id }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[id] || iconPaths.sequence}/></svg> }

function FeatureTable({ rows, lang }) {
  return <div className={styles.tableWrap}><table><thead><tr><th scope="col">{pick(L('Muster', 'Pattern', 'الگو'), lang)}</th><th scope="col">{pick(L('Bildgebende Einordnung', 'Imaging interpretation', 'تفسیر تصویربرداری'), lang)}</th></tr></thead><tbody>{rows.map(([label, value], i) => <tr key={i}><th scope="row">{pick(label, lang)}</th><td>{pick(value, lang)}</td></tr>)}</tbody></table></div>
}

function Check({ lang, item, name }) {
  const [answer, setAnswer] = useState(null)
  const text = key => pick(labels[key], lang)
  return <div className={styles.check}>
    <h3>{pick(item.title, lang)}</h3><p>{pick(item.prompt, lang)}</p>
    <fieldset><legend>{pick(L('Eine Antwort wählen', 'Choose one answer', 'یک پاسخ را انتخاب کنید'), lang)}</legend>{item.options.map((option, i) => <label key={i}><input type="radio" name={name} checked={answer === i} onChange={() => setAnswer(i)}/><span>{pick(option, lang)}</span></label>)}</fieldset>
    {answer !== null ? <div role="status" className={styles.feedback}><strong>{pick(answer === item.answerIndex ? L('Richtig. ', 'Correct. ', 'درست است. ') : L('Noch einmal prüfen. ', 'Try again. ', 'دوباره بررسی کنید. '), lang)}</strong>{pick(answer === item.answerIndex ? item.correct : item.retry, lang)}{answer !== item.answerIndex ? <button type="button" onClick={() => setAnswer(null)}>{text('retry')}</button> : null}</div> : null}
  </div>
}

function TopographyDiagram({ lang }) {
  const copy = {
    title: L('Topographie: Beispiele für die Verteilung', 'Topography: examples of distribution', 'توپوگرافی: نمونه‌هایی از توزیع'),
    desc: L('Schematische Lungenansichten: oberlappenbetonte Läsion, periphere Noduli mit keilförmigem Herd und multiple Noduli. Die Skizze zeigt Verteilungsmuster, keine Diagnose.', 'Schematic lung views: upper-lobe lesion, peripheral nodules with a wedge-shaped focus, and multiple nodules. The sketch shows distribution patterns, not a diagnosis.', 'نمای شماتیک ریه: ضایعه با غلبهٔ لوب فوقانی، ندول‌های محیطی همراه کانون گوه‌ای، و ندول‌های متعدد. طرح فقط الگوی توزیع را نشان می‌دهد، نه تشخیص.'),
    upper: L('Oberlappen', 'Upper lobe', 'لوب فوقانی'),
    peripheral: L('Periphere Noduli', 'Peripheral nodules', 'ندول‌های محیطی'),
    multiple: L('Multiple Noduli', 'Multiple nodules', 'ندول‌های متعدد'),
    schematic: L('Schematische Orientierung · keine diagnostische CT', 'Schematic orientation · not diagnostic CT', 'نمای شماتیک · CT تشخیصی نیست'),
  }
  const text = key => pick(copy[key], lang)
  const lung = 'M0 4 C-24 10 -30 34 -28 57 C-27 75 -16 89 -3 84 C4 81 5 67 5 56 L5 16 C5 8 4 3 0 4 Z'
  return <figure className={mediaStyles.locationFigure}>
    <svg className={mediaStyles.locationSvg} viewBox="0 0 840 252" role="img" aria-labelledby={`topography-title-${lang} topography-desc-${lang}`}>
      <title id={`topography-title-${lang}`}>{text('title')}</title><desc id={`topography-desc-${lang}`}>{text('desc')}</desc>
      {[0, 280, 560].map((x, i) => <g key={x} transform={`translate(${x + 10} 8)`}>
        <rect className={mediaStyles.locationCard} x="0" y="0" width="260" height="228" rx="14"/>
        <text className={mediaStyles.locationHeading} x="130" y="28" textAnchor="middle">{text(['upper','peripheral','multiple'][i])}</text>
        <g className={mediaStyles.lungOutline} transform="translate(130 52)">
          <path d={lung} transform="translate(-8 0)"/><path d={lung} transform="scale(-1 1) translate(-8 0)"/>
          <path d="M0 -3 V20 M-4 12 L-19 25 M4 12 L19 25"/>
        </g>
        {i === 0 ? <circle className={mediaStyles.locationMark} cx="130" cy="76" r="8"/> : null}
        {i === 1 ? <><circle className={mediaStyles.locationMark} cx="92" cy="105" r="7"/><circle className={mediaStyles.locationMark} cx="168" cy="112" r="7"/><path className={mediaStyles.locationWedge} d="M60 119 L87 101 L95 131 Z"/></> : null}
        {i === 2 ? <><circle className={mediaStyles.locationMark} cx="101" cy="82" r="6"/><circle className={mediaStyles.locationMark} cx="155" cy="100" r="6"/><circle className={mediaStyles.locationMark} cx="91" cy="137" r="6"/><circle className={mediaStyles.locationMark} cx="164" cy="151" r="6"/></> : null}
      </g>)}
    </svg>
    <figcaption>{text('schematic')}</figcaption>
  </figure>
}

export default function PulmonaryCavitiesPage() {
  const { lang } = useLanguage()
  const rtl = lang === 'fa'
  const label = key => pick(labels[key], lang)
  const route = href => {
    const [path, hash] = href.split('#', 2)
    const localizedPath = lang === 'de' ? path : `${path}${path.includes('?') ? '&' : '?'}lang=${lang}`
    return hash ? `${localizedPath}#${hash}` : localizedPath
  }
  const lessonReturn = route('/thorax/kavitaeten#infection-patterns')
  const sectionList = [
    { id: 'start', label: pick(L('Hohlraum einordnen', 'Classify the space', 'نوع فضا را مشخص کنید'), lang), icon: 'start' },
    ...lesson.chapters.map(chapter => ({ id: chapter.id, label: pick(chapter.title, lang), icon: chapter.icon })),
    { id: 'check', label: pick(lesson.check.title, lang), icon: 'case' },
    { id: 'take-home', label: label('takeHome'), icon: 'summary', emphasis: true },
  ]
  const sourceTags = {
    'fleichner-glossary': L('Begriffsstandard', 'Terminology standard', 'استاندارد اصطلاح‌شناسی'),
    'pdf-case-image': L('CT-Fallbild · Radiopaedia', 'CT case image · Radiopaedia', 'تصویر کیس CT · Radiopaedia'),
    'cavity-thickness-study': L('Primärstudie · Wanddicke', 'Primary study · wall thickness', 'مطالعهٔ اولیه · ضخامت دیواره'),
    'abscess-ct': L('CT-Bildgebung · Abszess', 'CT imaging · abscess', 'تصویربرداری CT · آبسه'),
    'acr-pneumonia': L('Angemessenheitskriterien · ACR', 'Appropriateness criteria · ACR', 'معیارهای تناسب · ACR'),
    'cdc-tb': L('Diagnostik · CDC', 'Diagnosis · CDC', 'تشخیص · CDC'),
    'abscess-case': L('Fallbeispiel · Abszess', 'Case example · abscess', 'نمونه‌کیس · آبسه'),
    'tb-case': L('Fallbeispiel · TB', 'Case example · TB', 'نمونه‌کیس · سل'),
    'lung-cancer-study': L('Bildgebende Kohorte · Malignität', 'Imaging cohort · malignancy', 'مطالعهٔ تصویربرداری · بدخیمی'),
    'aspergilloma-guideline': L('Fachleitlinie · IDSA', 'Practice guideline · IDSA', 'راهنمای تخصصی · IDSA'),
    'aspergilloma-ers': L('Fachleitlinie · ERS', 'Practice guideline · ERS', 'راهنمای تخصصی · ERS'),
    'septic-embolism-cohort': L('Kohortenstudie · septische Embolien', 'Cohort study · septic emboli', 'مطالعهٔ کوهورت · آمبولی سپتیک'),
    'gpa-cavitary-cohort': L('Bildgebungsstudie · GPA', 'Imaging study · GPA', 'مطالعهٔ تصویربرداری · GPA'),
    'klebs-necrosis-study': L('CT-Serie · Klebsiella', 'CT series · Klebsiella', 'سری CT · کلبسیلا'),
    'cavitary-infarct-review': L('Fallbericht · seltener Infarkt', 'Case report · uncommon infarction', 'گزارش مورد · انفارکت غیرشایع'),
    'multiple-cavities-cohort': L('CT-Kohorte · multiple Kavitäten', 'CT cohort · multiple cavities', 'کوهورت CT · کاویتی‌های متعدد'),
  }
  const sourceNotes = {
    'fleichner-glossary': L('Begriffsstandard; morphologische Benennung, keine Ätiologiediagnose.', 'Terminology standard; morphologic naming, not an aetiologic diagnosis.', 'استاندارد اصطلاح‌شناسی؛ توصیف مورفولوژیک است، نه تشخیص علت.'),
    'pdf-case-image': L('Im Thorax.pdf S. 25 wiederverwendeter und beschnittener CT-Ausschnitt. Im Ausschnitt sichtbar: rID 16033; Website und Mitwirkende sind nicht unabhängig verifiziert. Projekt-Bildnutzung wurde vom Nutzer bestätigt.', 'Cropped CT image reused from Thorax.pdf p. 25. The crop visibly shows rID 16033; site and contributor are not independently verified. The user confirmed image reuse permission for the project.', 'برش CT از Thorax.pdf صفحهٔ ۲۵ بازاستفاده و بریده شده است. در برش فقط rID 16033 دیده می‌شود؛ وب‌سایت و نام مشارکت‌کننده مستقلاً تأیید نشده‌اند. کاربر استفادهٔ پروژه از تصویر را تأیید کرده است.'),
    'cavity-thickness-study': L('Retrospektive Kohorte mit 96 solitären Kavitäten; untersuchte Cut-offs sind keine universelle Regel und werden hier nicht gelehrt.', 'Retrospective cohort of 96 solitary cavities; its cut-offs are not universal rules and are not taught here.', 'کوهورت گذشته‌نگر ۹۶ کاویتی منفرد؛ آستانه‌های آن قانون همگانی نیستند و در این درس آموزش داده نمی‌شوند.'),
    'abscess-ct': L('Radiologischer Vergleich von parenchymalem Abszess und Empyem; beschriebene Zeichen einzeln nicht absolut.', 'Radiologic comparison of parenchymal abscess and empyema; individual signs are not absolute.', 'مقایسهٔ رادیولوژیک آبسهٔ پارانشیمی و آمپیم؛ نشانه‌های منفرد قطعی نیستند.'),
    'acr-pneumonia': L('Aktuelle Angemessenheitskriterien für Bildgebung bei akuter respiratorischer Erkrankung.', 'Current appropriateness criteria for imaging acute respiratory illness.', 'معیارهای جاری تناسب تصویربرداری در بیماری حاد تنفسی.'),
    'cdc-tb': L('Radiologische Befunde können TB nahelegen, stellen aber keine definitive Diagnose.', 'Radiographic findings may suggest TB but do not establish a definitive diagnosis.', 'یافته‌های رادیوگرافیک می‌توانند سل را مطرح کنند، اما تشخیص قطعی نیستند.'),
    'abscess-case': L('Fallbeispiel, kein allgemeines Kriterium. Originalserie über die Radiopaedia-Fallseite ansehen.', 'Case example, not a universal criterion. View the original series on the Radiopaedia case page.', 'نمونه‌کیس است، نه معیار همگانی. سری اصلی را از صفحهٔ کیس Radiopaedia ببینید.'),
    'tb-case': L('Mikrobiologisch bestätigter Fall; keine universelle Verteilung. Originalserie auf Radiopaedia.', 'Microbiologically confirmed case; distribution is not universal. Original series on Radiopaedia.', 'کیس با تأیید میکروبی؛ توزیع همگانی نیست. سری اصلی در Radiopaedia.'),
    'lung-cancer-study': L('Retrospektive HRCT-Kohorte zum Vergleich kavitierender Adenokarzinome und Plattenepithelkarzinome; keine allgemeine Diagnosegrenze.', 'Retrospective HRCT cohort comparing cavitating adenocarcinoma and squamous cell carcinoma; no general diagnostic threshold.', 'کوهورت گذشته‌نگر HRCT برای مقایسهٔ آدنوکارسینوم و کارسینوم سلول سنگفرشی کاویتاری؛ آستانهٔ تشخیصی همگانی نیست.'),
    'aspergilloma-guideline': L('Quelle für fungal-ball-Morphologie; Befund in den klinischen Rahmen einordnen.', 'Source for fungal-ball morphology; interpret in clinical context.', 'منبع مورفولوژی تودهٔ قارچی؛ یافته را در زمینهٔ بالینی تفسیر کنید.'),
    'aspergilloma-ers': L('Quelle zur Mobilität des Pilzballs zwischen Rücken- und Bauchlage.', 'Source for mobility of a fungal ball between supine and prone positions.', 'منبع حرکت تودهٔ قارچی بین وضعیت طاق‌باز و دمر.'),
    'septic-embolism-cohort': L('Retrospektive Intensivkohorte; periphere Noduli, teils kavitierend, und keilförmige Opazitäten sind Kontextzeichen, keine alleinige Diagnose.', 'Retrospective ICU cohort; peripheral nodules, sometimes cavitating, and wedge-shaped opacities are contextual clues, not a diagnosis by themselves.', 'کوهورت گذشته‌نگر ICU؛ ندول‌های محیطی، گاهی کاویتاری، و اپاسیته‌های گوه‌ای سرنخ‌های زمینه‌ای‌اند، نه تشخیص مستقل.'),
    'gpa-cavitary-cohort': L('Klinische Bildgebungskohorte; GPA kann kavitäre Noduli verursachen, deren Erscheinungsbild andere Erkrankungen nachahmt.', 'Clinical imaging cohort; GPA can cause cavitary nodules whose appearance overlaps with other diseases.', 'کوهورت تصویربرداری بالینی؛ GPA می‌تواند ندول‌های کاویتاری ایجاد کند که با بیماری‌های دیگر هم‌پوشانی دارند.'),
    'klebs-necrosis-study': L('Kleine retrospektive Serie komplizierter Infektionen; Nekrose und Kavitation sind möglich, aber keine topographische Erregerdiagnose.', 'Small retrospective series of complicated infection; necrosis and cavitation can occur, but location does not identify the organism.', 'سری گذشته‌نگر کوچک از عفونت‌های پیچیده؛ نکروز و کاویتاسیون ممکن‌اند، اما محل عامل را مشخص نمی‌کند.'),
    'cavitary-infarct-review': L('Einzelfall mit Literaturüberblick; stützt nur, dass Kavitation bei Lungeninfarkt selten, aber möglich ist.', 'Single case with literature review; supports only that cavitation in pulmonary infarction is rare but possible.', 'گزارش یک مورد همراه مرور منابع؛ فقط نشان می‌دهد کاویتاسیون در انفارکت ریه نادر اما ممکن است.'),
    'multiple-cavities-cohort': L('102-Patienten-Studie zu multiplen Kavitäten; mehrere Ursachen überlappen, der klinische Kontext bleibt wesentlich.', '102-patient study of multiple cavities; several causes overlap, so clinical context remains essential.', 'مطالعهٔ ۱۰۲ بیمار با کاویتی‌های متعدد؛ علل مختلف هم‌پوشانی دارند، بنابراین زمینهٔ بالینی ضروری است.'),
  }
  const sources = lesson.references.map(item => ({
    tag: pick(sourceTags[item.id], lang),
    title: pick(item.label, lang), href: item.url,
    citation: pick(sourceNotes[item.id], lang),
  }))
  return <StandardLessonShell lessonId={lesson.id} lang={lang} title={pick(lesson.title, lang)} author="Dr. Zia"
    breadcrumbs={[{ label: 'RadYar', href: route('/') }, { label: pick(titleThorax, lang), href: route('/lernen/thorax') }]}
    sections={sectionList} labels={Object.fromEntries(Object.keys(labels).map(key => [key, label(key)]))} actions={{
      mcq: { label: pick(L('Abszess und Empyem üben', 'Practise abscess vs empyema', 'تمرین افتراق آبسه و آمپیم'), lang), href: route(`/ueben/quiz?fach=thorax&n=1&themen=lungenabszess&from=${encodeURIComponent(lessonReturn)}`) },
      flashcards: { label: pick(L('Lernkarte zu Abszess und Empyem', 'Abscess and empyema flashcard', 'فلش‌کارت آبسه و آمپیم'), lang), href: route(`/flashcards/lungenabszess?from=${encodeURIComponent(lessonReturn)}`) },
    }} renderIcon={id => <Icon id={id}/>}
    theme={{ backgroundImage: '/andarun-galaxy-v3.png', heroImage: lesson.heroImage, heroImageOpacity: .75, accent: '#70bdc8', accentStrong: '#216a78', accentSoft: '#e1f3f5', secondary: '#9678c5', secondaryStrong: '#63428e', heroBase: '#172c3b' }}
    heroImageAlt={pick(lesson.alt, lang)} className={styles.page} syncHashNavigation
    sources={<LessonSources title={pick(L('Quellen und Geltungsbereich', 'Sources and scope', 'منابع و محدوده'), lang)} items={sources} note={pick(lesson.notice, lang)}/>}
  >
    <LessonSection id="start" icon="start" title={pick(chapterName, lang)}>
      <div className={styles.body}>
        <p>{pick(L('Beginne mit der Morphologie: Liegt der Hohlraum innerhalb einer Gewebeläsion oder handelt es sich um einen glatt begrenzten, dünnwandigen Luftraum?\nDanach Inhalt und Umgebung betrachten.', 'Start with morphology: is the space within a tissue lesion, or is it a smooth, thin-walled airspace?\nThen assess its contents and surroundings.', 'از مورفولوژی شروع کنید: فضای خالی درون ضایعهٔ بافتی قرار دارد یا فضای هوایی صاف و نازک‌دیواره است؟\nسپس محتوا و بافت اطراف را بررسی کنید.'), lang)}</p>
        <img className={styles.diagram} src={lesson.heroImage} alt={pick(lesson.alt, lang)}/>
        <ol className={styles.visualLegend}>{[
          L('Unregelmäßiger Hohlraum innerhalb einer Läsion: Kavität', 'Irregular space within a lesion: cavity', 'فضای نامنظم درون ضایعه: کاویتی'),
          L('Glatt begrenzter, dünnwandiger Luftraum: morphologisch zystisch', 'Smooth, thin-walled airspace: cystic morphology', 'فضای هوایی صاف و نازک‌دیواره: مورفولوژی کیستیک'),
          L('Skizze zur Begriffsbildung; kein diagnostisches Bild', 'Concept sketch; not a diagnostic image', 'طرح مفهومی؛ تصویر تشخیصی نیست'),
        ].map((item, i) => <li key={i}><span>{i + 1}</span>{pick(item, lang)}</li>)}</ol>
        <figure className={mediaStyles.caseFigure}><img className={mediaStyles.caseImage} src={lesson.caseImage} alt={pick(lesson.caseImageAlt, lang)}/><figcaption>{pick(lesson.caseImageCaption, lang)}{' '}<a href="https://radiopaedia.org/cases/16033" target="_blank" rel="noreferrer">{pick(L('Mögliche Fallseite zur sichtbaren ID öffnen (nicht unabhängig verifiziert)', 'Open candidate case page for the visible ID (not independently verified)', 'بازکردن صفحهٔ احتمالی کیس برای شناسهٔ دیده‌شده (تأیید مستقل نشده)'), lang)}</a></figcaption></figure>
        <p className={styles.scope}>{pick(L('Die Wanddicke hilft, ist aber kein alleiniger Grenzwert für die Ursache.\nBeschreibe die Morphologie und nutze die gesamte Verteilung sowie Vergleichsaufnahmen.', 'Wall thickness helps, but it is not a stand-alone threshold for cause.\nDescribe the morphology and use the full distribution and prior imaging.', 'ضخامت دیواره کمک‌کننده است، اما آستانهٔ مستقلی برای تعیین علت نیست.\nمورفولوژی، توزیع کامل و تصاویر قبلی را در نظر بگیرید.'), lang)}</p>
      </div>
    </LessonSection>
    {lesson.chapters.map(chapter => <LessonSection key={chapter.id} id={chapter.id} icon={chapter.icon} title={pick(chapter.title, lang)}><div className={styles.body}><p>{pick(chapter.lead, lang)}</p><FeatureTable rows={chapter.rows} lang={lang}/>{chapter.id === 'read-the-space' ? <TopographyDiagram lang={lang}/> : null}<p className={styles.scope}>{pick(chapter.note, lang)}</p><small>{pick(L('Thorax.pdf, PDF S. 25–26. Begriffe und diagnostische Einordnung ergänzt mit den verlinkten Quellen.', 'Thorax.pdf, PDF pp. 25–26. Terminology and diagnostic context supplemented by the linked sources.', 'Thorax.pdf، صفحات PDF ۲۵–۲۶. اصطلاحات و تفسیر تشخیصی با منابع پیوندشده تکمیل شده‌اند.'), lang)}</small></div></LessonSection>)}
    <LessonSection id="check" icon="case" title={pick(lesson.check.title, lang)}><div className={styles.body}><Check lang={lang} item={lesson.check} name="thorax-cavities-check"/><Check lang={lang} item={lesson.locationCheck} name="thorax-cavities-location-check"/><p className={styles.scope}>{pick(L('Der CT-Ausschnitt aus dem PDF ist eingebettet und nur mit der sichtbaren ID (rID 16033) gekennzeichnet; externe Website und Mitwirkende wurden nicht unabhängig verifiziert. Die separaten Radiopaedia-Referenzen zu Abszess und TB sind Links, keine eingebetteten Fälle.', 'The PDF-supplied CT crop is embedded and labeled only with the visible ID (rID 16033); its external site/contributor attribution was not independently verified. The separate abscess and TB Radiopaedia references below are links, not embedded cases.', 'برش CT برگرفته از PDF در صفحه درج شده و فقط با شناسهٔ قابل‌مشاهدهٔ rID 16033 مشخص شده است؛ وب‌سایت و مشارکت‌کنندهٔ بیرونی مستقلاً تأیید نشده‌اند. پیوندهای جداگانهٔ Radiopaedia برای آبسه و سل، لینک هستند و تصویر کیس را جاسازی نمی‌کنند.'), lang)}</p><nav aria-label={pick(L('Verwandte Lektionen', 'Related lessons', 'درس‌های مرتبط'), lang)}><ul><li><Link href={route('/thorax/tuberkulose-muster')}>{pick(L('Tuberkulose-Muster', 'Tuberculosis patterns', 'الگوهای سل'), lang)}</Link></li><li><Link href={route('/thorax/pneumonie-muster')}>{pick(L('Pneumoniemuster', 'Pneumonia patterns', 'الگوهای پنومونی'), lang)}</Link></li><li><Link href={route('/thorax/hrct/dichteminderung')}>{pick(L('HRCT: Dichteminderung', 'HRCT: decreased attenuation', 'HRCT: کاهش دانسیته'), lang)}</Link></li></ul></nav></div></LessonSection>
    <LessonSection id="take-home" icon="summary" title={label('takeHome')}><ol className={styles.rules}>{lesson.takeHome.map((rule, i) => <li key={i}>{pick(rule, lang)}</li>)}</ol></LessonSection>
  </StandardLessonShell>
}
