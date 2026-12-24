'use client'


import { readingLines } from '@/components/lesson-template/LessonReading'
import LegacyLessonMigration from '@/components/lesson-template/LegacyLessonMigration'
import { createContext, useContext, useEffect, useState } from 'react'
import { TeachingGroup, TeachingGroups } from '@/components/lesson-template/InteractiveTeachingGroups'
import { LessonTabs } from '../basics/LessonVisuals'
import Image from 'next/image'
import Link from 'next/link'
import { useLanguage } from '@/providers/LanguageProvider'
import { usePersistedSectionProgress } from '@/hooks/usePersistedSectionProgress'
import template from '@/app/andarun/test/page.module.css'
import styles from './page.module.css'
import { COPY, FEATURES, PRESETS, SECTIONS, SOURCES, UI, pick } from './content'

const ID = 'mamma-mrt-kaiser-score'
const PATH = '/mamma/bildgebung/mrt/kaiser-score'
const SECTION_IDS = SECTIONS.map(section => section.id)
const TEMPLATE_COPY = {
  path: { de: 'Lernpfad', en: 'Learning path', fa: 'مسیر یادگیری' },
  close: { de: 'Schließen', en: 'Close', fa: 'بستن' },
  progress: { de: 'gelesen', en: 'read', fa: 'خوانده‌شده' },
  continue: { de: 'Lektion fortsetzen', en: 'Continue lesson', fa: 'ادامه درس' },
  completeLesson: { de: 'Ganze Lektion als gelesen markieren', en: 'Mark full lesson as read', fa: 'علامت‌گذاری کل درس به‌عنوان خوانده‌شده' },
  lessonCompleted: { de: 'Ganze Lektion gelesen', en: 'Full lesson marked as read', fa: 'کل درس خوانده شد' },
  complete: { de: 'Abschnitt als gelesen markieren', en: 'Mark section as read', fa: 'علامت‌گذاری بخش به‌عنوان خوانده‌شده' },
  completed: { de: 'Als gelesen markiert', en: 'Marked as read', fa: 'به‌عنوان خوانده‌شده علامت‌گذاری شد' },
  open: { de: 'Abschnitt öffnen', en: 'Open section', fa: 'باز کردن بخش' },
  mcq: { de: 'MCQ starten', en: 'Start MCQs', fa: 'شروع MCQ' },
}
const LessonTemplateContext = createContext(null)

const OPTIONS = {
  root: ['no', 'yes'],
  curve: ['persistent', 'plateau', 'washout'],
  margin: ['circumscribed', 'irregular'],
  enhancement: ['homogeneous', 'heterogeneous'],
  edema: ['absent', 'present'],
}

function resolvePath(answers) {
  if (!answers.root) return { question: 'root', step: 1 }
  if (!answers.curve) return { question: 'curve', step: 2 }
  if (answers.root === 'no') {
    if (answers.curve === 'persistent') return answers.margin ? { score: answers.margin === 'irregular' ? 3 : 1 } : { question: 'margin', step: 3 }
    if (answers.curve === 'plateau') return answers.margin ? { score: answers.margin === 'irregular' ? 5 : 2 } : { question: 'margin', step: 3 }
    return answers.enhancement ? { score: answers.enhancement === 'heterogeneous' ? 8 : 4 } : { question: 'enhancement', step: 3 }
  }
  if (answers.curve === 'persistent') return { score: 6 }
  if (!answers.edema) return { question: 'edema', step: 3 }
  return { score: answers.curve === 'plateau' ? (answers.edema === 'present' ? 10 : 7) : (answers.edema === 'present' ? 11 : 9) }
}

function riskFor(score) {
  if (score <= 4) return 'low'
  if (score <= 7) return 'intermediate'
  return 'high'
}

function orderedAnswers(answers) {
  return ['root', 'curve', 'margin', 'enhancement', 'edema'].filter(key => answers[key])
}

function CurveGlyph({ type }) {
  const paths = {
    persistent: 'M8 54 C23 50 28 34 42 29 S67 15 88 10',
    plateau: 'M8 54 C23 48 28 24 43 20 S68 21 88 20',
    washout: 'M8 54 C23 48 29 20 44 16 S67 28 88 39',
  }
  return <svg className={styles.curveGlyph} viewBox="0 0 96 64" aria-hidden="true"><path className={styles.curveAxis} d="M7 6v50h83"/><path className={styles.curveLine} d={paths[type]}/><circle cx="8" cy="54" r="2.5"/><circle cx="88" cy={type === 'persistent' ? 10 : type === 'plateau' ? 20 : 39} r="2.5"/></svg>
}

function OptionVisual({ question, option }) {
  if (question === 'curve') return <CurveGlyph type={option}/>
  if (question === 'root') return <span className={`${styles.lesionGlyph} ${styles[option === 'yes' ? 'spiculated' : 'smooth']}`} aria-hidden="true"/>
  if (question === 'margin') return <span className={`${styles.lesionGlyph} ${styles[option === 'irregular' ? 'irregular' : 'smooth']}`} aria-hidden="true"/>
  if (question === 'enhancement') return <span className={`${styles.lesionGlyph} ${styles[option === 'heterogeneous' ? 'rim' : 'filled']}`} aria-hidden="true"/>
  return <span className={`${styles.lesionGlyph} ${styles[option === 'present' ? 'edema' : 'filled']}`} aria-hidden="true"/>
}

function SectionIcon({ name }) {
  const paths = {
    compass: <><circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2.1 4.9-4.9 2.1 2.1-4.9 4.9-2.1Z"/></>,
    features: <><circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></>,
    path: <><circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v3.5c0 1.7 1.3 3 3 3h6c1.7 0 3 1.3 3 3V17M12 13.5V8m0 0-2.2 2.2M12 8l2.2 2.2"/></>,
    gauge: <><path d="M4.2 17.5a8.5 8.5 0 1 1 15.6 0"/><path d="m12 15 4.2-5.1"/><circle cx="12" cy="15" r="1.5"/></>,
    cases: <><path d="M4 7.5h6l1.5-2h4L17 7.5h3v11H4z"/><circle cx="12" cy="13" r="3.2"/><path d="M10.5 4h3"/></>,
    shield: <><path d="M12 3 19 6v5.2c0 4.2-2.8 7.8-7 9.8-4.2-2-7-5.6-7-9.8V6l7-3Z"/><path d="M12 8v5M12 16.5h.01"/></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z"/></>,
  }
  return <svg className={styles.sectionGlyph} viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>
}

function Section({ id, icon, title, children }) {
  const context = useContext(LessonTemplateContext)
  if (!context) return null
  const { lang, openId, readSections, selectSection, toggleSectionRead } = context
  const open = openId === id
  const isRead = readSections.has(id)
  return <section id={id} className={`${template.section} ${open ? template.sectionOpen : ''} ${styles.section}`}>
    <button className={template.sectionHeader} type="button" onClick={() => selectSection(id)} aria-expanded={open} aria-controls={`${id}-panel`}>
      <span className={template.sectionIcon}><SectionIcon name={icon}/></span><span><strong>{title}</strong></span><span className={template.toggle} aria-hidden="true">{open ? '−' : '+'}</span>
    </button>
    <div id={`${id}-panel`} hidden={!open} className={`${template.sectionBody} ${styles.sectionBody}`}>
      {children}
      <button type="button" className={`${template.readButton} ${isRead ? template.readButtonDone : ''}`} aria-pressed={isRead} onClick={() => toggleSectionRead(id)}><SectionIcon name="shield"/>{pick(isRead ? TEMPLATE_COPY.completed : TEMPLATE_COPY.complete, lang)}</button>
    </div>
  </section>
}

function ScoreRail({ score = null, compact = false }) {
  return <div className={`${styles.scoreRailWrap} ${compact ? styles.scoreRailCompact : ''}`}>
    <div className={styles.scoreRail} aria-label={score ? `Kaiser Score ${score}` : 'Kaiser Score 1 bis 11'}>
      {Array.from({ length: 11 }, (_, index) => index + 1).map(value => <span key={value} className={score === value ? styles.scoreActive : ''}>{value}</span>)}
    </div>
    <div className={styles.railLegend} aria-hidden="true"><span>1–4</span><span>5–7</span><span>8–11</span></div>
  </div>
}

function DecisionTrainer({ lang, withLang }) {
  const ui = UI[lang] || UI.de
  const [answers, setAnswers] = useState({})
  const resolution = resolvePath(answers)
  const history = orderedAnswers(answers)
  const score = resolution.score || null
  const risk = score ? riskFor(score) : null

  const choose = value => setAnswers(current => ({ ...current, [resolution.question]: value }))
  const back = () => setAnswers(current => {
    const keys = orderedAnswers(current)
    const next = { ...current }
    delete next[keys[keys.length - 1]]
    return next
  })

  return <div className={styles.trainerShell}>
    <header className={styles.trainerHeader}><div><span>{ui.trainerEyebrow}</span><h3>{ui.trainerTitle}</h3><p>{readingLines(ui.trainerIntro)}</p></div><button type="button" className={styles.resetButton} onClick={() => setAnswers({})}>{ui.reset}</button></header>
    <div className={styles.progressSteps} aria-hidden="true">{[1,2,3].map(step => <span key={step} className={(resolution.step || 3) >= step || score ? styles.progressDone : ''}><b>{step}</b><small>{ui.step} {step}</small></span>)}</div>

    <div className={styles.pathStrip}><span>{ui.path}</span><div>{history.length ? history.map(key => <strong key={key}>{ui.labels[key]}: {ui.options[answers[key]][0]}</strong>) : <em>—</em>}</div></div>

    {!score ? <div className={styles.questionPanel}>
      <div className={styles.questionCopy}><span>{ui.step} {resolution.step} {ui.of}</span><h4>{ui.questions[resolution.question][0]}</h4><p>{ui.questions[resolution.question][1]}</p></div>
      <div className={`${styles.answerGrid} ${OPTIONS[resolution.question].length === 3 ? styles.answerGridThree : ''}`}>{OPTIONS[resolution.question].map(option => <button type="button" key={option} onClick={() => choose(option)}><OptionVisual question={resolution.question} option={option}/><strong>{ui.options[option][0]}</strong><small>{ui.options[option][1]}</small></button>)}</div>
    </div> : <div className={`${styles.resultPanel} ${styles[risk]}`} aria-live="polite">
      <div className={styles.resultScore}><span>{ui.result}</span><strong>{score}</strong><small>Kaiser Score</small></div>
      <div className={styles.resultCopy}><span>{ui.risks[risk][0]}</span><h4>{ui.risks[risk][1]}</h4><p>{ui.risks[risk][2]}</p></div>
      <Link href={withLang('/kaiser-score')}>{ui.openCalculator}<span>↗</span></Link>
    </div>}

    <ScoreRail score={score}/>
    <div className={styles.trainerControls}><button type="button" disabled={!history.length} onClick={back}>{ui.back}</button><span>{score ? `${ui.result}: ${score}` : ui.choose}</span></div>

    <div className={styles.presets}><h4>{ui.presets}</h4><div>{PRESETS.map(preset => <button type="button" key={preset.id} onClick={() => setAnswers(preset.answers)}><span>{preset.score}</span><strong>{pick(preset.title, lang)}</strong><small>{pick(preset.note, lang)}</small><i>{ui.load} →</i></button>)}</div></div>
  </div>
}

function CurveExample({ lang }) {
  const [active, setActive] = useState(0)
  const curves = [
    [30, { de: 'I · Persistierend', en: 'I · Persistent', fa: '۱ · افزایشی' }, { de: 'Das Signal steigt auch in der Spätphase weiter an.', en: 'The signal continues to rise in the delayed phase.', fa: 'شدت سیگنال در فاز تأخیری همچنان افزایش می‌یابد.' }],
    [78, { de: 'II · Plateau', en: 'II · Plateau', fa: '۲ · پلاتو' }, { de: 'Nach dem ersten Anstieg bleibt das Signal nahezu konstant.', en: 'The signal levels off after the initial rise.', fa: 'پس از افزایش اولیه، شدت سیگنال تقریباً ثابت می‌ماند.' }],
    [132, { de: 'III · Wash-out', en: 'III · Washout', fa: '۳ · Wash-out' }, { de: 'Nach dem frühen Maximum fällt das Signal wieder ab.', en: 'The signal decreases after the early peak.', fa: 'پس از رسیدن به اوج در فاز زودرس، شدت سیگنال کاهش می‌یابد.' }],
  ]
  const [end, label, explanation] = curves[active]
  return <figure className={styles.featureExample}>
    <svg className={styles.kinetics} viewBox="0 0 360 224" role="img" aria-label={pick(label, lang)}>
      <path d="M22 37V178H339" stroke="currentColor" fill="none"/>
      <path d="M126 45V178M22 78H329" stroke="currentColor" strokeDasharray="4 5" opacity=".35"/>
      <text x="68" y="24">{pick({ de: 'Signal', en: 'Signal', fa: 'شدت سیگنال' }, lang)}</text>
      <text x="126" y="205">{pick({ de: 'Frühphase', en: 'Early', fa: 'فاز زودرس' }, lang)}</text>
      <text x="301" y="205">{pick({ de: 'Spätphase', en: 'Delayed', fa: 'فاز تأخیری' }, lang)}</text>
      <path d="M25 165 C75 165 66 78 126 78" stroke="currentColor" strokeWidth="4" fill="none"/>
      <path d={`M126 78 C190 78 243 ${end} 327 ${end}`} stroke="var(--text-accent)" strokeWidth="5" fill="none"/>
      <circle cx="126" cy="78" r="5" fill="var(--text-accent)"/>
      <circle cx="327" cy={end} r="5" fill="var(--text-accent)"/>
    </svg>
    <div className={styles.types}>
      {curves.map(([y, name], i) => <button key={y} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>{pick(name, lang)}</button>)}
    </div>
    <figcaption aria-live="polite">{pick(explanation, lang)}</figcaption>
  </figure>
}

function FeatureExample({ feature, lang }) {
  const [expanded, setExpanded] = useState(false)
  if (feature.id === 'curve') return <CurveExample lang={lang}/>
  return <figure className={styles.featureExample}>
    <button className={styles.scans} type="button" aria-expanded={expanded} data-no-zoom
      aria-label={pick(expanded ? { de: 'Bild verkleinern', en: 'Reduce image size', fa: 'کوچک‌نمایی تصویر' } : COPY.zoom, lang)}
      onClick={() => setExpanded(value => !value)}>
      <Image src={`/mamma/mrt/kaiser-score/${feature.id}.png`} width={1254} height={1254}
        sizes={expanded ? '544px' : '336px'} alt={pick(feature.title, lang)}/>
    </button>
    <figcaption>
      <strong>{pick({ de: 'Im Bild', en: 'In this image', fa: 'در تصویر' }, lang)}</strong>{' '}
      {pick(feature.example, lang)}
      <small>{pick({ de: 'KI-generiertes Lehrbild · keine Patientenaufnahme', en: 'AI-generated teaching illustration · no patient data', fa: 'تصویر آموزشی ساخته‌شده با هوش مصنوعی، بدون استفاده از تصویر بیمار' }, lang)}</small>
    </figcaption>
  </figure>
}

function FeatureAtlas({ lang }) {
  const title = pick({ de: 'Die fünf Merkmale', en: 'The five features', fa: 'پنج ویژگی' }, lang)
  const choices = FEATURES.map(feature => ({ ...feature, key: feature.id, label: pick(feature.title, lang) }))
  return <TeachingGroup id="kaiser-features" title={title}>
    <div id="merkmale" className={styles.atlas}>
      <LessonTabs label={title} choices={choices}>
        {feature => <div className={styles.featureDetail}>
          <dl>
            <div>
              <dt>{pick({ de: 'Sequenz', en: 'Sequence', fa: 'سکانس' }, lang)}</dt>
              <dd>{pick(feature.sequence, lang)}</dd>
            </div>
            <div>
              <dt>{pick({ de: 'Worauf achten?', en: 'What to look for', fa: 'به چه نکته‌ای توجه کنیم؟' }, lang)}</dt>
              <dd>{pick(feature.focus, lang)}</dd>
            </div>
          </dl>
          <FeatureExample key={feature.id} feature={feature} lang={lang}/>
        </div>}
      </LessonTabs>
    </div>
  </TeachingGroup>
}

function MobileLearningPath({ lang, openId, readSections, onSelect }) {
  const [panelOpen, setPanelOpen] = useState(false)
  const activeSection = SECTIONS.find(section => section.id === openId) || SECTIONS[0]
  const progress = (readSections.size / SECTIONS.length) * 360
  const selectFromPanel = id => {
    onSelect(id)
    setPanelOpen(false)
  }

  return <div className={template.mobileLearningPath}>
    {panelOpen && <section id="kaiser-mobile-learning-path-panel" className={template.mobilePathPanel} role="dialog" aria-label={pick(TEMPLATE_COPY.path, lang)}>
      <header><div><small>{pick(TEMPLATE_COPY.progress, lang)}</small><strong>{readSections.size} / {SECTIONS.length}</strong></div><button type="button" onClick={() => setPanelOpen(false)} aria-label={pick(TEMPLATE_COPY.close, lang)}>×</button></header>
      <nav>{SECTIONS.map(section => <button type="button" key={section.id} className={openId === section.id ? template.mobilePathCurrent : ''} onClick={() => selectFromPanel(section.id)} aria-current={openId === section.id ? 'location' : undefined}>
        <span className={template.mobilePathItemIcon}><SectionIcon name={section.icon}/></span>
        <span><strong>{pick(section.label, lang)}</strong><small>{pick(section.label, lang)}</small></span>
        <i aria-hidden="true">{readSections.has(section.id) ? '✓' : ''}</i>
      </button>)}</nav>
    </section>}
    <button type="button" className={template.mobilePathButton} onClick={() => setPanelOpen(value => !value)} aria-expanded={panelOpen} aria-controls="kaiser-mobile-learning-path-panel">
      <span className={template.mobileProgressRing} style={{ '--mobile-progress': `${progress}deg` }}><b>{readSections.size}</b><small>/{SECTIONS.length}</small></span>
      <span className={template.mobileCurrentIcon}><SectionIcon name={activeSection.icon}/></span>
      <span className={template.mobilePathLabel}><strong>{pick(TEMPLATE_COPY.path, lang)}</strong><small>{pick(activeSection.label, lang)}</small></span>
    </button>
  </div>
}

export default function KaiserScoreLessonPage() {
  const { lang } = useLanguage()
  const tx = value => pick(value, lang)
  const [openId, setOpenId] = useState(SECTIONS[0].id)
  const [readSections, setReadSections] = usePersistedSectionProgress(ID, SECTION_IDS)
  const withLang = href => lang === 'de' ? href : `${href}${href.includes('?') ? '&' : '?'}lang=${lang}`
  const activeIndex = SECTIONS.findIndex(section => section.id === openId)

  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (SECTIONS.some(section => section.id === hash)) setOpenId(hash)
  }, [])

  const selectSection = id => {
    const nextId = openId === id ? null : id
    setOpenId(nextId)
    const baseUrl = `${window.location.pathname}${window.location.search}`
    window.history.replaceState(null, '', nextId ? `${baseUrl}#${nextId}` : baseUrl)
    if (nextId) requestAnimationFrame(() => document.getElementById(nextId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const advance = () => {
    const nextIndex = activeIndex < 0 ? 0 : Math.min(activeIndex + 1, SECTIONS.length - 1)
    selectSection(SECTIONS[nextIndex].id)
  }
  const toggleSectionRead = id => setReadSections(previous => {
    const next = new Set(previous)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })
  const lessonComplete = readSections.size === SECTIONS.length
  const toggleLessonComplete = () => setReadSections(lessonComplete ? new Set() : new Set(SECTIONS.map(section => section.id)))
  const context = { lang, openId, readSections, selectSection, toggleSectionRead }

  return <LegacyLessonMigration className={`${template.page} ${styles.page} ${lang === 'fa' ? styles.rtl : ''}`} data-lesson-progress-managed="true" dir={lang === 'fa' ? 'rtl' : 'ltr'} lang={lang} lessonRoute="/mamma/bildgebung/mrt/kaiser-score" lessonId={ID} summarySectionId="fallstricke">
    <div className={template.ambient} aria-hidden="true"><span/><span/><span/></div>
    <header className={template.header}>
      <div className={template.topline}>
        <nav className={template.breadcrumb} aria-label={tx(COPY.contents)}><Link href={withLang('/')}>RadYar</Link><span>/</span><Link href={withLang('/lernen/mamma')}>{tx(COPY.mamma)}</Link><span>/</span><span>{tx(COPY.breastMri)}</span><span>/</span><strong>{tx(COPY.title)}</strong></nav>
        <span className={template.author}>Dr. Zia</span>
      </div>
      <div className={template.hero}>
        <div className={template.heroCopy}><h1>{tx(COPY.title)}</h1><div className={template.actions}><Link className={template.primaryAction} href={withLang(`/ueben/quiz?fach=mamma&n=15&themen=${ID}&from=${encodeURIComponent(withLang(PATH))}`)}>{tx(TEMPLATE_COPY.mcq)}<span aria-hidden="true">→</span></Link><Link className={template.secondaryAction} href={withLang(`/flashcards/${ID}?from=${encodeURIComponent(withLang(PATH))}`)}><SectionIcon name="path"/>{tx(COPY.flashcards)}</Link></div></div>
      </div>
      <div className={template.progressBar}><div className={template.progressTrack}><i style={{ width: `${(readSections.size / SECTIONS.length) * 100}%` }}/></div><span>{readSections.size} / {SECTIONS.length} {tx(TEMPLATE_COPY.progress)}</span><div className={template.progressActions}><button type="button" className={`${template.lessonCompleteButton} ${lessonComplete ? template.lessonCompleteButtonDone : ''}`} aria-pressed={lessonComplete} onClick={toggleLessonComplete}><SectionIcon name="shield"/>{tx(lessonComplete ? TEMPLATE_COPY.lessonCompleted : TEMPLATE_COPY.completeLesson)}</button><button type="button" className={template.continueButton} onClick={advance} disabled={activeIndex === SECTIONS.length - 1}>{tx(TEMPLATE_COPY.continue)}<span aria-hidden="true">→</span></button></div></div>
    </header>

    <div className={template.layout}>
      <aside className={template.sidebar}><h2>{tx(TEMPLATE_COPY.path)}</h2><nav>{SECTIONS.map(section => <button key={section.id} type="button" className={openId === section.id ? template.activeSideItem : ''} onClick={() => selectSection(section.id)} aria-current={openId === section.id ? 'location' : undefined} aria-label={`${tx(TEMPLATE_COPY.open)}: ${tx(section.label)}`}><span className={template.sideIcon}><SectionIcon name={section.icon}/></span><strong>{tx(section.label)}</strong></button>)}</nav></aside>
      <article className={template.lesson}>
        <LessonTemplateContext.Provider value={context}>
        <Section id="orientierung" icon={SECTIONS[0].icon} title={tx(SECTIONS[0].label)} migrationChapter>
          <div className={styles.intro}>
            <TeachingGroups direction={lang === 'fa' ? 'rtl' : 'ltr'}>
              <TeachingGroup id="kaiser-purpose" title={tx({ de: 'Was der Kaiser Score leistet', en: 'What the Kaiser score does', fa: 'کاربرد امتیاز کایزر' })}>
                <p>{tx({ de: 'In der Mamma-MRT fällt ein Bereich auf, der nach der Kontrastmittelgabe heller wird. Eine solche Anreicherung kommt sowohl bei gutartigen als auch bei bösartigen Veränderungen vor.', en: 'An area of the breast appears brighter on MRI after contrast injection. Both benign and malignant lesions can show this enhancement.', fa: 'در MRI پستان، ناحیه‌ای پس از تزریق مادهٔ حاجب روشن‌تر می‌شود. این افزایش سیگنال هم در ضایعات خوش‌خیم دیده می‌شود و هم در ضایعات بدخیم.' })}</p>
                <p className={styles.definition}>{tx({ de: 'Wie verdächtig ist dieser Befund? Der Kaiser Score hilft, das Risiko einer bösartigen Veränderung einzuschätzen. Dazu führt dich ein Entscheidungsbaum mit zwei oder drei Fragen durch die MRT-Bilder.', en: 'How suspicious is this finding? The Kaiser score estimates the risk of malignancy. A decision tree guides you through two or three questions about the MRI findings.', fa: 'این یافته چقدر مشکوک است؟ امتیاز کایزر به برآورد احتمال بدخیمی کمک می‌کند. برای تعیین آن، در یک درخت تصمیم به دو یا سه پرسش دربارهٔ یافته‌های MRI پاسخ می‌دهید.' })}</p>
                <dl>
                  <div>
                    <dt>{tx({ de: 'Was wird beurteilt?', en: 'What do you assess?', fa: 'چه چیزی را بررسی می‌کنیم؟' })}</dt>
                    <dd>{tx({ de: 'Zunächst prüfst du, ob vom Rand der Läsion feine strahlenförmige Ausläufer ausgehen (Root Sign). Dann vergleichst du die frühen und späten Aufnahmen. Nimmt das Signal weiter zu, bleibt es gleich oder fällt es ab?', en: 'First, look for fine spikes extending from the lesion margin (root sign). Then compare early and late images. Does the signal continue to rise, level off or fall?', fa: 'ابتدا حاشیهٔ ضایعه را از نظر زوائد باریک و شعاعی (Root sign) بررسی کنید. سپس تصاویر زودرس و تأخیری را مقایسه کنید. آیا شدت سیگنال بیشتر می‌شود، ثابت می‌ماند یا کاهش می‌یابد؟' })}</dd>
                  </div>
                  <div>
                    <dt>{tx({ de: 'Wie entsteht der Wert?', en: 'How is the score assigned?', fa: 'امتیاز چگونه تعیین می‌شود؟' })}</dt>
                    <dd>{tx({ de: 'Jede Antwort führt zum nächsten Ast. Je nach Verlauf prüfst du noch den Rand, die Verteilung der Anreicherung innerhalb der Läsion oder ein Ödem. Am Ende des Pfads liest du den Wert direkt ab. Du zählst keine Punkte zusammen.', en: 'Each answer leads to the next branch. Depending on the path, you may also assess the margin, the pattern of enhancement within the lesion or oedema. Read the score at the end of the path. There are no points to add up.', fa: 'هر پاسخ مسیر بعدی را مشخص می‌کند. بسته به مسیر، ممکن است لازم باشد حاشیهٔ ضایعه، الگوی جذب مادهٔ حاجب درون ضایعه یا ادم را هم بررسی کنید. امتیاز در انتهای مسیر مشخص است و نیازی به جمع‌زدن امتیازها نیست.' })}</dd>
                  </div>
                  <div className={styles.example}>
                    <dt>{tx({ de: 'Ein Beispiel', en: 'Example', fa: 'مثال' })}</dt>
                    <dd>{tx({ de: 'Die Läsion hat keine strahlenförmigen Ausläufer. Das Signal steigt bis zur Spätphase weiter an. Ist der Rand glatt und klar begrenzt, führt dieser Pfad zum Kaiser Score 1.', en: 'There are no spikes and the signal continues to rise into the late phase. If the margin is smooth and well defined, this path leads to a Kaiser score of 1.', fa: 'ضایعه زوائد شعاعی ندارد و شدت سیگنال تا فاز تأخیری افزایش می‌یابد. اگر حاشیهٔ ضایعه صاف و مشخص باشد، این مسیر به امتیاز ۱ می‌رسد.' })}</dd>
                  </div>
                  <div>
                    <dt>{tx({ de: 'Was bedeutet der Wert?', en: 'What does the score mean?', fa: 'امتیاز چه معنایی دارد؟' })}</dt>
                    <dd>{tx({ de: 'Die Skala reicht von 1 bis 11. Je höher der Wert, desto größer ist der Verdacht auf Brustkrebs. Der Wert gibt keine Prozentzahl an.', en: 'The scale runs from 1 to 11. Higher scores indicate greater suspicion of breast cancer. The score is not a percentage.', fa: 'امتیاز بین ۱ تا ۱۱ است. هرچه امتیاز بالاتر باشد، احتمال بدخیمی بیشتر است. این عدد بیانگر درصد احتمال بدخیمی نیست.' })}</dd>
                  </div>
                </dl>
                <aside className={styles.caution}>
                  <strong>{tx({ de: 'Wichtig', en: 'Important', fa: 'توجه' })}</strong>
                  <p>{tx({
                    de: 'Der Score setzt voraus, dass sich Form und Kontrastmittelaufnahme zuverlässig beurteilen lassen. Für das weitere Vorgehen zählen auch die Beschwerden, frühere Untersuchungen und gegebenenfalls das Ergebnis einer Gewebeprobe.',
                    en: 'The lesion’s appearance and enhancement must be reliably assessable. Decisions about further care also depend on symptoms, previous examinations and any biopsy results.',
                    fa: 'برای تعیین امتیاز باید بتوان شکل ضایعه و جذب مادهٔ حاجب را به‌درستی ارزیابی کرد. در تصمیم‌گیری برای اقدام بعدی، علائم بیمار، بررسی‌های قبلی و نتیجهٔ نمونه‌برداری در صورت وجود نیز اهمیت دارند.',
                  })}</p>
                </aside>
              </TeachingGroup>
              <FeatureAtlas lang={lang}/>
            </TeachingGroups>
          </div>
        </Section>

        <Section id="trainer" icon={SECTIONS[1].icon} title={tx(SECTIONS[1].label)} migrationChapter><DecisionTrainer lang={lang} withLang={withLang}/></Section>

        <Section id="interpretation" icon={SECTIONS[2].icon} title={tx(SECTIONS[2].label)} migrationChapter>
          <ScoreRail/>
          <div className={styles.riskGrid}><article className={styles.low}><strong>1–4</strong><h3>BI-RADS 2/3</h3><p>{tx({ de: 'Minimaler bis niedriger Risikobereich im Modell; keine routinemäßige Biopsie allein aufgrund des Kaiser Scores.', en: 'Minimal-to-low risk range in the model; no routine biopsy based on the Kaiser Score alone.', fa: "محدوده حداقل تا کم‌خطر در مدل؛ صرفاً بر اساس امتیاز کایزر بیوپسی روتین مطرح نیست." })}</p></article><article className={styles.intermediate}><strong>5–7</strong><h3>BI-RADS 4</h3><p>{tx({ de: 'Intermediärer Bereich; ab Score 5 sieht der Entscheidungsbaum eine histologische Abklärung vor.', en: 'Intermediate range; the decision tree indicates histological verification from score 5.', fa: 'محدوده میانی؛ از امتیاز ۵ به بالا درخت تصمیم بررسی بافت‌شناسی را مطرح می‌کند.' })}</p></article><article className={styles.high}><strong>8–11</strong><h3>BI-RADS 5</h3><p>{tx({ de: 'Hoher Risikobereich; ein benignes Biopsieergebnis erfordert besonders sorgfältige Konkordanzprüfung.', en: 'High-risk range; a benign biopsy result requires particularly careful concordance review.', fa: 'محدوده پرخطر؛ نتیجه خوش‌خیم بیوپسی نیازمند بررسی بسیار دقیق تطابق است.' })}</p></article></div>
          <div className={styles.threshold}><span>4</span><div><strong>{tx({ de: 'Entscheidende Schwelle', en: 'Decision threshold', fa: 'آستانه تصمیم‌گیری' })}</strong><p>{tx({ de: 'Scores unter 5 gelten im Modell als benigne; ab 5 ist die Läsion biopsiepflichtig. Das ist eine Regel des Modells, kein Ersatz für die individuelle Indikationsstellung.', en: 'Scores below 5 are considered benign in the model; from 5, biopsy is indicated. This is a model rule, not a substitute for individual clinical indication.', fa: 'در مدل، امتیاز کمتر از ۵ خوش‌خیم و از ۵ به بالا نیازمند بیوپسی محسوب می‌شود. این قانون مدل است و جایگزین تصمیم‌گیری فردی بالینی نیست.' })}</p></div><span>5</span></div>
        </Section>

        <Section id="faelle" icon={SECTIONS[3].icon} title={tx(SECTIONS[3].label)} migrationChapter>
          <p className={styles.lead}>{tx({ de: 'Lade die Beispiele im Entscheidungsweg und gehe rückwärts: Welche einzelne Änderung würde die Läsion über oder unter die Schwelle 5 bringen?', en: 'Load these examples in the decision path and reason backwards: which single change would move the lesion across the threshold of 5?', fa: 'مثال‌ها را در مسیر تصمیم بارگذاری و معکوس استدلال کنید: تغییر کدام ویژگی منفرد ضایعه را از آستانه ۵ عبور می‌دهد؟' })}</p>
          <div className={styles.caseGrid}>{PRESETS.map((preset, index) => <article key={preset.id}><span>{String(index + 1).padStart(2, '0')}</span><div className={styles.caseScore}>{preset.score}</div><h3>{tx(preset.title)}</h3><p>{tx(preset.note)}</p><dl>{Object.entries(preset.answers).map(([key, value]) => <div key={key}><dt>{(UI[lang] || UI.de).labels[key]}</dt><dd>{(UI[lang] || UI.de).options[value][0]}</dd></div>)}</dl><button type="button" onClick={() => selectSection('trainer')}>{tx({ de: 'Im Trainer nachvollziehen', en: 'Explore in trainer', fa: 'بررسی در مربی تعاملی' })} ↑</button></article>)}</div>
        </Section>

        <Section id="fallstricke" icon={SECTIONS[4].icon} title={tx(SECTIONS[4].label)} migrationChapter>
          <div className={styles.pitfallGrid}><article><strong>01</strong><h3>{tx({ de: 'Unsicher ≠ positiv', en: 'Uncertain ≠ positive', fa: 'نامطمئن ≠ مثبت' })}</h3><p>{tx({ de: 'Eine vermutete Spikula oder ein fraglicher Wash-out durch Bewegung darf nicht zum suspekteren Ast zwingen.', en: 'A suspected spicule or questionable wash-out caused by motion must not force the more suspicious branch.', fa: "اسپیکول احتمالی یا واش‌اوت مشکوک ناشی از حرکت نباید شما را به شاخه مشکوک‌تر ببرد." })}</p></article><article><strong>02</strong><h3>{tx({ de: 'Kontext kann überstimmen', en: 'Context can override', fa: 'زمینه می‌تواند تصمیم را تغییر دهد' })}</h3><p>{tx({ de: 'Blutige Sekretion, suspekte Verkalkungen, Palpabilität oder Diskordanz können trotz Score ≤ 4 eine Abklärung erfordern.', en: 'Bloody discharge, suspicious calcifications, palpability or discordance may require work-up despite a score ≤ 4.', fa: 'ترشح خونی، کلسیفیکاسیون مشکوک، لمس‌پذیری یا عدم تطابق ممکن است با وجود امتیاز ≤۴ نیازمند بررسی باشند.' })}</p></article><article><strong>03</strong><h3>{tx({ de: 'ADC ist komplementär', en: 'ADC is complementary', fa: 'ADC مکمل است' })}</h3><p>{tx({ de: 'DWI/ADC kann die Plausibilität unterstützen, verändert aber nicht automatisch den ursprünglichen Kaiser-Pfad und besitzt keinen universellen Grenzwert.', en: 'DWI/ADC can support plausibility but does not automatically alter the original Kaiser path and has no universal threshold.', fa: 'DWI/ADC می‌تواند از تفسیر حمایت کند، اما مسیر اصلی Kaiser را خودکار تغییر نمی‌دهد و آستانه جهانی واحدی ندارد.' })}</p></article><article><strong>04</strong><h3>{tx({ de: 'Mass und NME', en: 'Mass and NME', fa: 'توده و NME' })}</h3><p>{tx({ de: 'Der Score kann auf beide angewendet werden. Bei NME müssen Rand und internes Muster BI-RADS-konform auf die Läsion übertragen werden.', en: 'The score can be applied to both. For NME, margin and internal pattern must be translated in a BI-RADS-consistent manner.', fa: 'امتیاز برای هر دو قابل استفاده است. در NME باید حاشیه و الگوی داخلی مطابق BI-RADS روی ضایعه اعمال شوند.' })}</p></article></div>
          <div className={styles.takeHome}><span>{tx({ de: 'Take-Home Message', en: 'Take-home message', fa: 'پیام نهایی' })}</span><h3>Root → Curve → {tx({ de: 'relevantes drittes Merkmal', en: 'relevant third feature', fa: 'ویژگی سوم مرتبط' })}</h3><p>{tx({ de: 'Der Kaiser Score ist ein Pfad, keine Summe: sichere Merkmale konsequent von oben nach unten bewerten, die Schwelle 5 kennen und das Ergebnis immer mit Klinik, Voraufnahmen und radiologisch-pathologischer Konkordanz verbinden.', en: 'The Kaiser Score is a path, not a sum: assess definite features consistently from top to bottom, know the threshold of 5, and always integrate the result with clinical context, priors and radiology–pathology concordance.', fa: "امتیاز کایزر یک مسیر است، نه جمع امتیازها: ویژگی‌های قطعی را از بالا به پایین ارزیابی کنید، آستانه ۵ را بشناسید و نتیجه را همیشه با زمینه بالینی، تصاویر قبلی و تطابق رادیولوژی–پاتولوژی ادغام کنید." })}</p><div className={styles.takeHomeSteps}><strong>{tx({ de: 'Sicher statt vermutet', en: 'Definite, not suspected', fa: 'قطعی، نه مشکوک' })}</strong><strong>{tx({ de: 'Ab 5 abklären', en: 'Verify from 5', fa: 'از ۵ بررسی بافتی' })}</strong><strong>{tx({ de: 'Kontext entscheidet mit', en: 'Context still matters', fa: 'زمینه همچنان مهم است' })}</strong></div></div>
        </Section>

        <Section id="quellen" icon={SECTIONS[5].icon} title={tx(SECTIONS[5].label)} migrationChapter>
          <div className={styles.sources}>
            <p className={styles.lead}>{tx({ de: 'Primärliteratur zur Entwicklung und externen Validierung des Kaiser Scores.', en: 'Primary literature on the development and external validation of the Kaiser Score.', fa: 'منابع اصلی درباره توسعه و اعتبارسنجی خارجی امتیاز کایزر.' })}</p>
            {SOURCES.map(source => <a key={source.href} href={source.href} target="_blank" rel="noreferrer"><span aria-hidden="true">↗</span>{source.label}</a>)}
          </div>
        </Section>
        </LessonTemplateContext.Provider>
      </article>
    </div>
    <MobileLearningPath lang={lang} openId={openId} readSections={readSections} onSelect={selectSection}/>
  </LegacyLessonMigration>
}
