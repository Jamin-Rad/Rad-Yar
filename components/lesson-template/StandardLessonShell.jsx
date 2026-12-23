'use client'

import { useAuth } from '@clerk/nextjs'
import RestrictedControls from './RestrictedControls'
import LessonRevision from '@/components/LessonRevision'
import LessonSurface from '@/components/lesson-template/LessonSurface'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { lessonAssessmentActions } from '@/lib/lessonAssessmentLinks'
import { getLessonTopicId } from '@/data/curriculum'
import { useLanguage } from '@/providers/LanguageProvider'
import { isLessonPdfLink, isLessonPdfSource, removeLessonPdfSourceText } from '@/lib/lessonSourceText'
import { lazy, Suspense, createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { usePersistedSectionProgress } from '@/hooks/usePersistedSectionProgress'
import { useLessonReadStatus } from '@/hooks/useLessonReadStatus'
import { useLehrModeActive } from '@/hooks/useLehrModeActive'
import LessonHero from '@/components/LessonHero'
import { LESSON_DESIGN_HEROES } from '@/data/lessonDesignHeroes'
import BookView from '@/components/book-view/BookView'
import BookCheckpoint from '@/components/book-view/BookCheckpoint'
import { LessonViewProvider, LessonViewToggle, useLessonView } from '@/components/book-view/BookViewContext'
import { BOOK_VIEW_PILOTS, questionIdsForSection } from '@/components/book-view/pilots'
import { observeLessonHash } from '@/lib/lessonHashNavigation'
import { formatReading } from './LessonReading'
import reading from '@/components/lesson-template/LessonReading.module.css'
import styles from './StandardLessonShell.module.css'

const LessonShellContext = createContext(null)

const SIGN_IN_LABELS = {
  de: ['Melde dich an, um die Lektion in deinem Lernfortschritt zu speichern.', 'Anmelden'],
  en: ['Sign in to save the lesson to your learning progress.', 'Sign in'],
  fa: ['برای ثبت این درس در پیشرفت یادگیری وارد حساب خود شوید.', 'ورود'],
}

const DEFAULT_LABELS = {
  de: { contents:'Lektionsinhalt', path:'Lernpfad', progress:'gelesen', continue:'Lektion fortsetzen', close:'Schließen', complete:'Abschnitt als gelesen markieren', completed:'Als gelesen markiert', completeLesson:'Ganze Lektion als gelesen markieren', lessonCompleted:'Ganze Lektion gelesen', open:'Abschnitt öffnen', takeHome:'Take Home Message' },
  en: { contents:'Lesson contents', path:'Learning path', progress:'read', continue:'Continue lesson', close:'Close', complete:'Mark section as read', completed:'Marked as read', completeLesson:'Mark whole lesson as read', lessonCompleted:'Whole lesson read', open:'Open section', takeHome:'Take Home Message' },
  fa: { contents:'محتوای درس', path:'مسیر یادگیری', progress:'خوانده‌شده', continue:'ادامهٔ درس', close:'بستن', complete:'علامت‌گذاری بخش به‌عنوان خوانده‌شده', completed:'خوانده‌شده', completeLesson:'علامت‌گذاری کل درس به‌عنوان خوانده‌شده', lessonCompleted:'کل درس خوانده شد', open:'بازکردن بخش', takeHome:'پیام نهایی' },
}


function replaceLessonHash(id) {
  const baseUrl = `${window.location.pathname}${window.location.search}`
  window.history.replaceState(null, '', id ? `${baseUrl}#${id}` : baseUrl)
}

function scrollToLessonSection(id) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }))
}

export function LessonActionIcon({ name }) {
  const paths = {
    lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    list: 'M4 6h1 M9 6h11 M4 12h1 M9 12h11 M4 18h1 M9 18h11',
    check: 'M4 12.5l5 5L20 6.5',
    arrow: 'M5 12h14 M14 7l5 5-5 5',
    down: 'M12 5v14 M7 14l5 5 5-5',
    external: 'M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6',
    chevron: 'M7 9l5 5 5-5',
    close: 'M6 6l12 12 M18 6L6 18',
  }
  const actionIcons = {
    summary: <><path d="M12 2l1.5 5.1L19 9l-5.5 1.9L12 16l-1.5-5.1L5 9l5.5-1.9z"/><path d="m18.5 15 .8 2.7 2.7.8-2.7.8-.8 2.7-.8-2.7-2.7-.8 2.7-.8z"/></>,
    quiz: <><rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M7.2 9.1a2 2 0 1 1 2.8 1.8c-.9.4-1.4.9-1.4 1.8"/><circle cx="8.6" cy="16" r=".55" fill="currentColor" stroke="none"/><path d="M13.5 8.5h3.5M13.5 12h3.5M13.5 15.5h2.5"/></>,
    cards: <><rect x="7" y="5" width="13" height="15" rx="2"/><path d="M7 18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/><path d="M10 9h7M10 13h5"/></>,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{actionIcons[name] || <path d={paths[name]} />}</svg>
}

const Icon = LessonActionIcon

function Action({ action, className, icon }) {
  if (!action) return null
  const label = typeof action.label === 'string' && (icon === 'quiz' || icon === 'cards')
    ? action.label.replace(/[🧠⚡🎯🏹]\uFE0F?/gu, '').trim()
    : action.label
  const content = <><span className={styles.headerActionIcon} aria-hidden="true"><LessonActionIcon name={icon} /></span><span>{label}</span>{action.trailingIcon ? <Icon name={action.trailingIcon} /> : null}</>
  if (action.href) return <Link className={className} href={action.href}>{content}</Link>
  return <button type="button" className={className} onClick={action.onClick} aria-haspopup={action.trailingIcon === 'lock' ? 'dialog' : undefined} aria-disabled={action.disabled || undefined} disabled={action.nativeDisabled}>{content}</button>
}

function ReadMark({ locked }) {
  if (locked) return <span className={styles.accessLock} aria-hidden="true"><Icon name="lock" /></span>
  return <span className={styles.readMark} aria-hidden="true"><Icon name="check" /></span>
}

// Only signed-in readers need the annotation bundle or a sync request.
const LessonReader = lazy(() => import('@/components/caa-reader/CAAReader'))

function IntegratedPath({ readerSlot, context, activeIndex, progress, lessonComplete, toggleLessonComplete, advance, toggleAll }) {
  const { labels, lang, trackedSections, trackedIds, readSections, toggleSectionRead, openId, openSection, showAll, renderIcon, learningPathLinks } = context
  const { guest } = context
  const [mobile, setMobile] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const trigger = useRef(null)
  const drawer = useRef(null)
  const allLabel = lang === 'fa' ? (showAll ? 'فقط فصل انتخاب‌شده' : 'نمایش همهٔ فصل‌ها') : lang === 'en' ? (showAll ? 'Selected chapter only' : 'Show all chapters') : (showAll ? 'Nur aktuelles Kapitel' : 'Alle Kapitel anzeigen')
  const nextLabel = lang === 'de' ? 'Nächstes Kapitel' : lang === 'fa' ? 'فصل بعد' : 'Next chapter'
  const active = trackedSections[activeIndex]
  const count = <bdi dir="ltr">{readSections.size}/{trackedIds.length}</bdi>

  useEffect(() => {
    const query = window.matchMedia('(max-width: 940px)')
    const update = () => {
      setExpanded(false)
      setMobile(query.matches)
    }
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!expanded || (!readerSlot && !guest)) return
    const dismiss = event => {
      if (!trigger.current?.parentElement?.contains(event.target) || event.target.closest('[data-reader-tools]')) setExpanded(false)
    }
    document.addEventListener('click', dismiss)
    return () => document.removeEventListener('click', dismiss)
  }, [expanded, readerSlot, guest])

  const close = () => {
    drawer.current?.close()
    setExpanded(false)
    trigger.current?.focus({ preventScroll: true })
  }
  const toggle = () => {
    if (expanded) return close()
    if (drawer.current) {
      drawer.current.showModal()
      drawer.current.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
    }
    setExpanded(true)
  }

  const chapters = <nav id="integrated-chapters" className={styles.chapters} aria-label={labels.path}>
    <div className={styles.chapterRail} aria-hidden="true">
      {trackedIds.map(id => <span key={id} data-read={readSections.has(id) || undefined} data-current={id === openId || undefined} />)}
    </div>
    <ol className={styles.chapterList}>
      {trackedSections.map(section => {
        const read = readSections.has(section.id)
        return <li key={section.id} data-current={openId === section.id || undefined}>
          <button type="button" className={styles.chapterLink} aria-current={openId === section.id ? 'location' : undefined}
            aria-haspopup={guest && section.id !== trackedIds[0] ? 'dialog' : undefined}
            onClick={() => { close(); openSection(section.id) }}>
            <span className={styles.chapterIcon} aria-hidden="true">{renderIcon(section.icon || section.id)}</span>
            <span>{section.label}</span>
            {guest && section.id !== trackedIds[0] && <ReadMark locked />}
          </button>
          {!guest && trackedIds.includes(section.id) && <button type="button" className={styles.chapterCheck}
            aria-label={labels.complete + ' · ' + section.label} aria-pressed={read}
            title={read ? labels.completed : labels.complete} onClick={() => toggleSectionRead(section.id)}>
            <ReadMark />
          </button>}
        </li>
      })}
    </ol>
    <div className={styles.pathFooter}>
      {learningPathLinks.map(link => <Link key={link.href} href={link.href}>{renderIcon(link.icon)}{link.label}</Link>)}
      <button type="button" aria-pressed={guest ? undefined : lessonComplete} aria-haspopup={guest ? "dialog" : undefined} onClick={() => { if (guest) close(); toggleLessonComplete() }}>
        <ReadMark locked={guest} />{lessonComplete ? labels.lessonCompleted : labels.completeLesson}
      </button>
    </div>
  </nav>

  return <div className={styles.integratedPath} onKeyDown={event => {
    if (expanded && event.key === 'Escape') { event.preventDefault(); close() }
  }}>
    <span className={styles.pathRing} role="progressbar" aria-valuemin={0} aria-valuemax={trackedIds.length} aria-valuenow={readSections.size} style={{'--read': progress + '%'}} aria-label={labels.progress} aria-live="polite">{count}</span>
    <div className={styles.pathTitle}><strong>{labels.path}</strong></div>
    <button type="button" ref={trigger} className={styles.pathToggle} aria-expanded={expanded}
      aria-haspopup={mobile ? 'dialog' : undefined} aria-controls="integrated-chapters" onClick={toggle}>
      <span className={styles.pathCaption}><small>{labels.path}</small><strong>{context.summaryOpen && !showAll ? 'Take Home Message' : active?.label || labels.path}</strong></span><i className={styles.pathChevron} aria-hidden="true" />
    </button>
    {guest ? <div className={styles.readerSlot}>{guest.tools}</div> : readerSlot && <div ref={readerSlot} className={styles.readerSlot} />}
    <button type="button" className={styles.allChapters} title={allLabel} aria-label={allLabel} aria-pressed={showAll} onClick={() => { setExpanded(false); toggleAll() }}>
      <Icon name="list" /><span>{allLabel}</span>
    </button>
    <button type="button" className={styles.pathContinue} aria-haspopup={guest ? "dialog" : undefined} title={nextLabel} aria-label={nextLabel} onClick={() => { setExpanded(false); advance() }} disabled={activeIndex === trackedSections.length - 1}>
      <span>{nextLabel}</span><Icon name="arrow" />{guest && <i className={styles.nextLock}><Icon name="lock" /></i>}
    </button>
    {mobile ? <dialog ref={drawer} className={styles.drawer} aria-label={labels.path}
      onClose={() => setExpanded(false)} onClick={event => {
        if (event.target !== event.currentTarget) return
        const rect = event.currentTarget.getBoundingClientRect()
        if (event.clientX < rect.left || event.clientX > rect.right) close()
      }}>
      <div className={styles.drawerTitle}>
        <strong>{labels.path}</strong><span aria-live="polite">{count}</span>
        <button type="button" aria-label={labels.close} onClick={close}><Icon name="close" /></button>
      </div>
      {chapters}
    </dialog> : <div className={styles.fold} aria-hidden={!expanded}>{chapters}</div>}
  </div>
}

function MobileLearningPath() {
  const context = useContext(LessonShellContext)
  const [panelOpen, setPanelOpen] = useState(false)
  if (!context) return null

  const { labels, openId, readSections, trackedSections, trackedIds, openSection, renderIcon, learningPathLinks } = context
  const activeSection = trackedSections.find(section => section.id === openId) || trackedSections[0]
  const progress = trackedIds.length ? (readSections.size / trackedIds.length) * 360 : 0
  const selectFromPanel = id => {
    openSection(id)
    setPanelOpen(false)
  }

  return <div className={styles.mobileLearningPath}>
    {panelOpen ? <section id="standard-mobile-learning-path-panel" className={styles.mobilePathPanel} role="dialog" aria-label={labels.path}>
      <header><div><small>{labels.progress}</small><strong><bdi dir="ltr">{readSections.size} / {trackedIds.length}</bdi></strong></div><button type="button" onClick={() => setPanelOpen(false)} aria-label={labels.close}><Icon name="close" /></button></header>
      <nav>{trackedSections.map(section => <button type="button" key={section.id} className={openId === section.id ? styles.mobilePathCurrent : ''} onClick={() => selectFromPanel(section.id)} aria-current={openId === section.id ? 'location' : undefined}>
        <span className={styles.mobilePathItemIcon}>{renderIcon(section.icon || section.id)}</span>
        <span><strong>{section.label}</strong></span>
        <i aria-hidden="true">{readSections.has(section.id) ? '✓' : ''}</i>
      </button>)}{learningPathLinks.map(link => <Link key={link.href} href={link.href} className={styles.mobilePathLink} onClick={() => setPanelOpen(false)}>
        <span className={styles.mobilePathItemIcon}>{renderIcon(link.icon)}</span>
        <span><strong>{link.label}</strong></span>
      </Link>)}</nav>
    </section> : null}
    <button type="button" className={styles.mobilePathButton} onClick={() => setPanelOpen(value => !value)} aria-expanded={panelOpen} aria-controls="standard-mobile-learning-path-panel">
      <span dir="ltr" className={styles.mobileProgressRing} style={{ '--mobile-progress': `${progress}deg` }}><b>{readSections.size}</b><small>/{trackedIds.length}</small></span>
      <span className={styles.mobileCurrentIcon}>{renderIcon(activeSection?.icon || activeSection?.id)}</span>
      <span className={styles.mobilePathLabel}><strong>{labels.path}</strong><small>{activeSection?.label}</small></span>
    </button>
  </div>
}

export function LessonSection({ id, title, icon, children, bodyClassName = '', presentationQuestion = false }) {
  const context = useContext(LessonShellContext)
  if (!context) throw new Error('LessonSection must be rendered inside StandardLessonShell')

  const copy = useMemo(() => presentationQuestion ? children : formatReading(children), [children, presentationQuestion])
  if (context.guest && id !== context.trackedIds[0] && !context.sections.some(s => s.id === id && s.emphasis)) return null
  if (context.reviewIds && !context.reviewIds.has(id)) return null
  const { labels, trackedIds, openId, openSection, summaryOpen, toggleSummary, readSections, toggleSectionRead, sections, renderIcon, lehrMode, book, presentationEnabled } = context
  const section = sections.find(item => item.id === id)
  const emphasis = Boolean(section?.emphasis)
  const summaryTitle = context.lang === 'fa' && !context.integratedPath ? 'پیام نهایی' : 'Take Home Message'
  const open = book || lehrMode || context.showAll || (emphasis ? summaryOpen : openId === id)
  const nextId = context.trackedSections[context.trackedSections.indexOf(section) + 1]?.id
  const staticHeading = context.integratedPath && !book
  const isRead = readSections.has(id)

  const hidden = staticHeading && (!open || (summaryOpen && !emphasis && !context.showAll && !lehrMode))

  const readControl = !context.reviewIds && !book && trackedIds.includes(id) ? <button type="button" className={`${styles.readButton} ${isRead ? styles.readButtonDone : ''}`} aria-pressed={context.guest ? undefined : isRead} aria-haspopup={context.guest ? "dialog" : undefined} onClick={() => toggleSectionRead(id)}>{staticHeading ? <ReadMark locked={context.guest} /> : <Icon name="check" />}{isRead ? labels.completed : labels.complete}</button> : null
  return <><section id={id} data-lesson-chapter="" hidden={hidden} data-book-section={presentationEnabled ? '' : undefined} data-book-question={presentationEnabled && presentationQuestion ? id : undefined} className={`${styles.section} ${open ? styles.sectionOpen : ''} ${emphasis ? styles.takeHomeSection : ''}`}>
    {staticHeading ? <h2 className={styles.chapterHeading}><span className={styles.sectionIcon}>{renderIcon(icon || section?.icon || id)}</span>{emphasis ? summaryTitle : (title || section?.label)}</h2> : <button type="button" data-book-heading={presentationEnabled ? '' : undefined} className={styles.sectionHeader} onClick={() => { if (!lehrMode && !book) (emphasis ? toggleSummary() : openSection(id)) }} aria-expanded={open} aria-controls={`${id}-panel`} data-lehr-section-managed>
      <span className={styles.sectionIcon}>{renderIcon(icon || section?.icon || id)}</span>
      <span><strong>{emphasis ? summaryTitle : (title || section?.label)}</strong></span>
      <span className={`${styles.toggle} ${open ? styles.toggleOpen : ''}`} aria-hidden="true"><Icon name="chevron" /></span>
    </button>}
    <div id={`${id}-panel`} data-book-body={presentationEnabled ? '' : undefined} hidden={!open} className={`${styles.sectionBody} ${emphasis || presentationQuestion ? '' : reading.reading} ${bodyClassName}`}>
      {emphasis ? children : copy}
      {emphasis && context.guest && <a className={styles.returnLink} href={'#' + trackedIds[0]}>
        {context.lang === 'fa' ? 'بازگشت به فصل اول' : context.lang === 'en' ? 'Back to the first chapter' : 'Zurück zum ersten Kapitel'}
      </a>}
      {!staticHeading && readControl}
    </div>
    {presentationEnabled && context.presentationQuestions ? <BookCheckpoint questions={context.presentationQuestions} questionIds={questionIdsForSection(context.lessonId, id, context.lang)} lang={context.lang} /> : null}
  </section>
    {staticHeading && !hidden && readControl && <div className={styles.chapterActions}>{readControl}
      {staticHeading && !context.showAll && !emphasis && nextId && <button className={styles.nextChapter} aria-haspopup={context.guest ? "dialog" : undefined} type="button" onClick={() => { openSection(nextId); if (!context.guest) scrollToLessonSection(nextId) }}>{context.lang === 'fa' ? 'فصل بعد' : context.lang === 'en' ? 'Next chapter' : 'Nächstes Kapitel'}<Icon name={context.guest ? "lock" : "arrow"} /></button>}
    </div>}
  </>
}

export function TakeHomeList({ items }) {
  const lehrMode = useLehrModeActive()
  const book = useLessonView()?.mode === 'book'
  const [openItems, setOpenItems] = useState(() => new Set())
  const toggle = index => setOpenItems(previous => {
    const next = new Set(previous)
    if (next.has(index)) next.delete(index)
    else next.add(index)
    return next
  })

  return <ol className={styles.takeHomeList}>{items.map((item, index) => {
    const open = book || lehrMode || openItems.has(index)
    const genericTitle = /^(?:Regel|Rule|قاعده[ٔ‌]*)\s*[0-9۰-۹٠-٩]+[.:]?$/iu.test(String(item.title).trim())
    if (genericTitle && item.detail) return <li key={`${index}-${item.title}`}><div className={styles.takeHomeStatic}><span className={styles.takeHomeNumber}>{String(index + 1).padStart(2, '0')}</span><strong>{item.detail}</strong></div></li>
    if (!item.detail || item.detail === item.title) return <li key={`${index}-${item.title}`}><div className={styles.takeHomeStatic}><span className={styles.takeHomeNumber}>{String(index + 1).padStart(2, '0')}</span><strong>{item.title}</strong></div></li>
    return <li key={`${index}-${item.title}`} className={open ? styles.takeHomeItemOpen : ''}>
      <button type="button" onClick={() => { if (!lehrMode) toggle(index) }} aria-expanded={open} aria-controls={`take-home-detail-${index}`} data-lehr-section-managed>
        <span className={styles.takeHomeNumber}>{String(index + 1).padStart(2, '0')}</span>
        <strong>{item.title}</strong>
        <span className={`${styles.takeHomeChevron} ${open ? styles.takeHomeChevronOpen : ''}`}><Icon name="chevron" /></span>
      </button>
      <div id={`take-home-detail-${index}`} className={styles.takeHomeDetail} hidden={!open}><p>{item.detail}</p></div>
    </li>
  })}</ol>
}

const creditsCopy = {
  de: ['Quellen und Bildnachweise', 'Mit KI erstellt'],
  en: ['Sources and image credits', 'Created with AI'],
  fa: ['منابع و اعتبار تصاویر', 'ساخته‌شده با هوش مصنوعی'],
}

// Some older lessons only cite studies and cases inline. Index their links
// when the reader opens the credits, retaining the original figure captions.
function inlineReferences(article) {
  const links = new Map()
  for (const link of article?.querySelectorAll('a[href]') || []) {
    if (!['https:', 'http:'].includes(link.protocol) || link.origin === window.location.origin || isLessonPdfLink(link.href)) continue
    const text = link.textContent.replace(/↗/g, '').trim()
    const label = link.hostname.endsWith('radiopaedia.org')
      ? 'Radiopaedia · ' + link.pathname.split('/').filter(part => part && part !== 'play').at(-1)?.replace(/-/g, ' ')
      : text || link.hostname
    links.set(link.href, label)
  }
  return [...links]
}

function LessonCredits({ article, lang, children, generated, expanded }) {
  const [title, aiCredit] = creditsCopy[lang] || creditsCopy.de
  const disclosure = useRef(null)
  const [links, setLinks] = useState([])
  useEffect(() => {
    const element = disclosure.current
    const update = () => {
      if (!element.open) return
      const authored = element.querySelector('[data-authored-sources]')
      setLinks(authored.textContent.trim() || authored.querySelector('a') ? [] : inlineReferences(article.current))
    }
    update()
    element.addEventListener('toggle', update)
    return () => element.removeEventListener('toggle', update)
  }, [article, lang, children])
  useEffect(() => {
    const reveal = () => {
      const id = window.location.hash.slice(1)
      if (!['quellen', 'sources', 'lesson-sources-panel', 'references', 'further-reading'].includes(id)) return
      disclosure.current.open = true
      scrollToLessonSection('quellen')
    }
    reveal()
    window.addEventListener('hashchange', reveal)
    return () => window.removeEventListener('hashchange', reveal)
  }, [])
  return <details className={styles.sources} id="quellen" ref={disclosure} open={expanded} data-lesson-credits="">
    <summary className={styles.sourcesToggle}>{title}<Icon name="chevron" /></summary>
    <div className={styles.creditsBody} id="lesson-sources-panel">
      <div data-authored-sources="">{children}</div>
      {links.length > 0 && <ul>{links.map(([href, label]) => <li key={href}><a href={href} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>}
      {generated && <p data-ai-credit="">{aiCredit}</p>}
    </div>
  </details>
}

export function LessonSources({ items, note, lang: requestedLang }) {
  const { lang: currentLang } = useLanguage()
  const sourceLang = requestedLang || currentLang || 'de'
  const localize = value => value && typeof value === 'object' && !value.$$typeof && ('de' in value || 'en' in value || 'fa' in value) ? (value[sourceLang] || value.de || value.en || value.fa) : value
  items = items.map(item => ({
    ...item,
    href: isLessonPdfLink(item.href) ? undefined : item.href,
    title: localize(item.title),
    citation: removeLessonPdfSourceText(localize(item.citation)),
    scope: removeLessonPdfSourceText(localize(item.scope)),
    tag: localize(item.tag),
  })).filter(item => !isLessonPdfSource(item.title, item.tag))
  note = removeLessonPdfSourceText(localize(note))
  if (!items.length && !note) return null
  return <div className={styles.sourcesPanel}>
      <ol>{items.map((item, index) => <li key={item.href || item.id || index}>
        <span className={styles.sourceNumber}>{String(index + 1).padStart(2, '0')}</span>
        <div><small>{item.tag}</small>{item.href ? <a href={item.href} target="_blank" rel="noreferrer"><strong>{item.title}</strong><Icon name="external" /></a> : <strong>{item.title}</strong>}<p>{item.citation}</p>{item.scope ? <em>{item.scope}</em> : null}</div>
      </li>)}</ol>
      {note ? <p className={styles.sourcesNote}>{note}</p> : null}
  </div>
}

export default function StandardLessonShell(props) {
  const trackedIds = useTrackedIds(props.sections, props.progressIncludesSummary)
  if (props.restriction) return <RestrictedControls restriction={props.restriction} lang={props.lang} firstId={trackedIds[0]}>
    {guest => <LessonShell {...props} guest={guest} progressState={guestProgress} trackedIds={trackedIds} />}
  </RestrictedControls>
  const presentationEnabled = BOOK_VIEW_PILOTS.has(props.lessonId)
  if (!presentationEnabled) return <MemberLesson {...props} trackedIds={trackedIds} />
  return <LessonViewProvider lessonId={props.lessonId}><MemberLesson {...props} trackedIds={trackedIds} presentationEnabled /></LessonViewProvider>
}

const guestProgress = { readSections: new Set(), isRead: false }

function MemberLesson(props) {
  const { lessonId, sections, lessonTopicId, heroLessonId = lessonId, trackedIds, lessonRead, migrateProgress } = props
  const pathname = usePathname()
  const topicId = lessonTopicId ?? getLessonTopicId(pathname) ?? getLessonTopicId(heroLessonId)
  const { isRead, setLessonRead, authError } = useLessonReadStatus(topicId)
  const [readSections, setReadSections] = usePersistedSectionProgress(lessonId, trackedIds, topicId ? isRead : lessonRead, migrateProgress)
  return <LessonShell {...props} progressState={{ topicId, isRead, setLessonRead, authError, readSections, setReadSections }} />
}

function useTrackedIds(sections, progressIncludesSummary) {
  return useMemo(() => sections.filter(section => !section.optional && (!section.emphasis || progressIncludesSummary)).map(section => section.id), [sections, progressIncludesSummary])
}

function LessonShell({
  guest,
  progressState,
  trackedIds,
  lessonId,
  lang,
  title,
  author,
  breadcrumbs,
  sections,
  labels: suppliedLabels,
  actions = {},
  learningPathLinks = [],
  renderIcon,
  theme,
  className = '',
  children,
  sources,
  heroImageAlt,
  heroImageSrc,
  generatedHero = false,
  heroVisual,
  heroLessonId = lessonId,
  progressIncludesSummary = false,
  integratedPath = true,
  syncHashNavigation = true,
  hashAliases,
  presentationEnabled = false,
  presentationQuestions,
  readerVisual,
}) {
  const lessonView = useLessonView()
  const book = presentationEnabled && lessonView?.mode === 'book'
  const { isLoaded, userId } = useAuth()
  const canAnnotate = !guest && isLoaded && userId && integratedPath && !book
  const pathname = usePathname()
  const { topicId, isRead, setLessonRead, authError, readSections, setReadSections } = progressState
  const assessmentActions = lessonAssessmentActions(pathname, lang, actions)
  const labels = { ...(DEFAULT_LABELS[lang] || DEFAULT_LABELS.de), ...Object.fromEntries(Object.entries(suppliedLabels || {}).filter(([, value]) => value !== undefined && value !== null)) }
  const trackedSections = useMemo(() => sections.filter(section => !section.emphasis), [sections])
  const lehrMode = useLehrModeActive()
  const chapterIds = useMemo(() => trackedSections.map(section => section.id), [trackedSections])
  const [openId, setOpenId] = useState(trackedSections[0]?.id || sections[0]?.id || null)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [readerSlot, setReaderSlot] = useState(null)
  const [review, setReview] = useState(false)
  useEffect(() => { setReview(false) }, [userId,lessonId,book])
  const [showAll, setShowAll] = useState(false)
  const activeIndex = trackedSections.findIndex(section => section.id === openId)
  const restricted = Boolean(guest)
  const draft = Boolean(guest?.draft)
  const summarySection = sections.find(section => section.emphasis)

  useEffect(() => {
    if (!presentationEnabled) return
    const restore = event => {
      const id = event.target.closest('[data-book-section]')?.id
      if (!sections.some(section => section.id === id)) return
      if (id === summarySection?.id) setSummaryOpen(true)
      else setOpenId(id)
      scrollToLessonSection(id)
    }
    document.addEventListener('book:restore', restore)
    return () => document.removeEventListener('book:restore', restore)
  }, [presentationEnabled, sections, summarySection?.id])

  useEffect(() => {
    if (syncHashNavigation) {
      return observeLessonHash({
        target: window,
        trackedIds: chapterIds,
        summaryId: summarySection?.id,
        hashAliases,
        onChange: ({ openId: nextOpenId, summaryOpen: nextSummaryOpen }) => {
          setReview(false)
          if (nextOpenId) setOpenId(restricted ? chapterIds[0] : nextOpenId)
          setSummaryOpen(!draft && nextSummaryOpen)
        },
      })
    }
    const hash = window.location.hash.slice(1)
    if (hash === summarySection?.id) setSummaryOpen(true)
    else if (!restricted && trackedSections.some(section => section.id === hash)) setOpenId(hash)
  }, [summarySection?.id, chapterIds, trackedSections, syncHashNavigation, hashAliases, restricted, draft])

  const openSection = id => {
    if (guest && (guest.draft || id !== chapterIds[0])) return guest.request('chapter', id)
    setReview(false)
    if (book) { lessonView.navigate(id); return }
    if (!chapterIds.includes(id)) return
    if (integratedPath) { setShowAll(false); setSummaryOpen(false) }
    setOpenId(id)
    replaceLessonHash(id)
    if (!integratedPath || guest) scrollToLessonSection(id)
  }

  const openSummary = () => {
    if (guest?.draft) return guest.request('draft')
    if (guest && summaryOpen) return openSection(chapterIds[0])
    setReview(false)
    if (!summarySection) return
    if (book) { lessonView.navigate(summarySection.id); return }
    setShowAll(false)
    setSummaryOpen(true)
    replaceLessonHash(summarySection.id)
    scrollToLessonSection(summarySection.id)
  }

  const toggleSummary = () => {
    if (!summarySection) return
    const next = !summaryOpen
    setSummaryOpen(next)
    replaceLessonHash(next ? summarySection.id : openId)
    if (next) scrollToLessonSection(summarySection.id)
  }

  const advance = () => {
    const nextIndex = activeIndex < 0 ? 0 : Math.min(activeIndex + 1, trackedSections.length - 1)
    openSection(trackedSections[nextIndex].id)
  }

  const sectionsComplete = trackedIds.length > 0 && readSections.size === trackedIds.length
  const lessonComplete = topicId ? isRead : sectionsComplete

  useEffect(() => {
    if (topicId && sectionsComplete && !isRead) setReadSections(new Set())
  }, [topicId, sectionsComplete, isRead, setReadSections])

  const toggleSectionRead = id => {
    if (guest) return guest.request('progress', id)
    const next = new Set(isRead ? trackedIds : readSections)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    const complete = next.size === trackedIds.length
    if (topicId && isRead !== complete && !setLessonRead(complete)) return
    setReadSections(next)
  }

  const toggleLessonComplete = () => {
    if (guest) return guest.request('progress')
    const next = !lessonComplete
    if (topicId && !setLessonRead(next)) return
    setReadSections(next ? new Set(trackedIds) : new Set())
  }
  const progress = trackedIds.length ? (readSections.size / trackedIds.length) * 100 : 0
  const context = { guest, integratedPath, showAll, lang, progressIncludesSummary, labels, trackedIds, openId, openSection, summaryOpen, toggleSummary, readSections, toggleSectionRead, sections, trackedSections, learningPathLinks, renderIcon, lehrMode, book, presentationEnabled, presentationQuestions, lessonId }
  const shellStyle = {
    '--lesson-background-image': `url("${!theme.backgroundImage || theme.backgroundImage === '/andarun-galaxy-v3.png' ? '/lesson-galaxy.webp' : theme.backgroundImage}")`,
    '--lesson-hero-image': theme.heroImage ? `url("${theme.heroImage}")` : 'none',
    '--lesson-hero-image-opacity': theme.heroImageOpacity ?? .42,
  }

  const summaryLabel = integratedPath ? 'Take Home Message' : labels.takeHome
  const quizAction = integratedPath && assessmentActions.mcq
    ? { ...assessmentActions.mcq, label: 'MCQ', trailingIcon: null,
        ...(assessmentActions.mcq.sectionId && { onClick: () => {
          openSection(assessmentActions.mcq.sectionId)
          scrollToLessonSection(assessmentActions.mcq.sectionId)
        } }) }
    : assessmentActions.mcq
  const summaryAction = summarySection ? { label: summaryLabel, onClick: openSummary, trailingIcon: draft ? 'lock' : 'down' } : null
  const practice = action => guest && action
    ? { label: action.label, onClick: () => guest.request('practice'), trailingIcon: 'lock' }
    : action
  const isAtLastTrackedSection = activeIndex === trackedSections.length - 1
  const [signInHint, signInLabel] = SIGN_IN_LABELS[lang] || SIGN_IN_LABELS.de

  const generated = Boolean(LESSON_DESIGN_HEROES[pathname] || generatedHero)
  const article = useRef(null)
  const credits = guest && !sources && !generated ? null : <LessonCredits article={article} lang={lang} generated={generated} expanded={book || lehrMode}>{sources}</LessonCredits>
  const lessonArticle = reviewIds => <article className={styles.lesson} ref={article} data-annotation-root={lessonId}><LessonShellContext.Provider value={reviewIds ? {...context,reviewIds,showAll:true} : context}>{children}</LessonShellContext.Provider></article>
  const lessonContent = <>
    {canAnnotate && <Suspense fallback={null}><LessonReader key={userId+':'+lessonId+':'+lang}
      userId={userId} lessonId={lessonId} Visual={readerVisual} article={article} slot={readerSlot} lang={lang} sections={sections}
      lesson={lessonArticle} review={review} setReview={setReview} showAll={showAll} renderIcon={renderIcon}
      selectView={mode => {
        setReview(mode === 'review')
        if (mode !== 'review') {
          setShowAll(mode === 'all')
          setSummaryOpen(false)
          replaceLessonHash(openId)
        }
      }}
      openChapter={id => id === summarySection?.id ? openSummary() : openSection(id)} /></Suspense>}
    {(!canAnnotate || !review) && lessonArticle()}
    {presentationEnabled ? <div className={styles.presentationSources} data-book-slide>{credits}</div> : credits}
  </>

  return <LessonSurface className={`${styles.page} ${integratedPath ? styles.atlas : ''} ${className} ${book ? styles.presentationPage : ''}`} style={shellStyle} data-lesson-shell={heroLessonId} data-lesson-progress-managed="true" data-lehr-sections-managed="true" dir={lang === 'fa' ? 'rtl' : 'ltr'} lang={lang}>
    {guest?.dialog}
    <header className={styles.header}>
      <div className={styles.topline}>
        <nav className={styles.breadcrumb} aria-label={labels.contents}>{breadcrumbs.map((item, index) => <span key={`${item.label}-${index}`}>{index ? <i aria-hidden="true">/</i> : null}{item.href ? <Link href={item.href}>{item.label}</Link> : <strong>{item.label}</strong>}</span>)}</nav>
        {integratedPath ? (
          <span className={styles.author} dir="ltr" lang="en">
            <img className={styles.signature} src="/meniskus/dr-zia.svg" width="115" height="36" alt="Dr. Zia" />
            <LessonRevision path={pathname === '/lesson-preview' ? heroLessonId : pathname || heroLessonId} lang={lang} />
          </span>
        ) : <span className={styles.author}>{author}</span>}
      </div>
      <div className={styles.masthead}>
        <div className={styles.semanticHero}><LessonHero lessonId={heroLessonId} title={title} imageSrc={heroImageSrc || theme.heroImage} imageAlt={heroImageAlt || title} visual={heroVisual} lang={lang} /></div>
        <div className={styles.actions}>
          <Action action={summaryAction} className={styles.takeHomeJump} icon="summary" />
          <Action action={practice(quizAction)} className={styles.primaryAction} icon="quiz" />
          <Action action={practice(assessmentActions.flashcards)} className={styles.secondaryAction} icon="cards" />
          {presentationEnabled ? <LessonViewToggle lang={lang} variant="action" /> : null}
        </div>
      </div>
      {integratedPath ? <IntegratedPath readerSlot={canAnnotate ? setReaderSlot : null} context={context} activeIndex={activeIndex} progress={progress}
        lessonComplete={lessonComplete} toggleLessonComplete={toggleLessonComplete} advance={advance}
        toggleAll={() => { if (guest) return guest.request('chapter'); setReview(false); setShowAll(value => !value); setSummaryOpen(false) }} />
        : <div className={styles.progressBar}>
        <div className={styles.progressTrack} role="progressbar" aria-label={labels.progress} aria-valuemin={0} aria-valuemax={trackedIds.length} aria-valuenow={readSections.size}><i style={{ width: `${progress}%` }} /></div>
        <span><bdi dir="ltr">{readSections.size} / {trackedIds.length}</bdi> {labels.progress}</span>
        <div className={styles.progressActions}>
          <button type="button" className={styles.continueButton} onClick={advance} disabled={isAtLastTrackedSection}>{labels.continue}<Icon name="arrow" /></button>
          <button type="button" className={`${styles.lessonCompleteButton} ${lessonComplete ? styles.lessonCompleteButtonDone : ''}`} aria-pressed={lessonComplete} disabled={!trackedIds.length} onClick={toggleLessonComplete}><Icon name="check" />{lessonComplete ? labels.lessonCompleted : labels.completeLesson}</button>
        </div>
      </div>}
      {authError ? <p role="status">{signInHint} <Link href={`/sign-in?lang=${lang}&redirect_url=${encodeURIComponent(`${pathname}?lang=${lang}`)}`}>{signInLabel}</Link></p> : null}
    </header>

    <div className={styles.layout} style={integratedPath ? { gridTemplateColumns: 'minmax(0,1fr)' } : undefined}>
      {!integratedPath && <aside className={styles.sidebar}>
        <h2>{labels.path}</h2>
        <nav>{trackedSections.map(section => <button type="button" key={section.id} className={openId === section.id ? styles.activeSideItem : ''} onClick={() => openSection(section.id)} aria-current={openId === section.id ? 'location' : undefined} aria-label={`${labels.open}: ${section.label}`}><span className={styles.sideIcon}>{renderIcon(section.icon || section.id)}</span><strong>{section.label}</strong></button>)}
          {learningPathLinks.map(link => <Link key={link.href} href={link.href} className={styles.sidePathLink}>
            <span className={styles.sideIcon}>{renderIcon(link.icon)}</span><strong>{link.label}</strong>
          </Link>)}
        </nav>
      </aside>}
      <div className={styles.lessonColumn}>
        {presentationEnabled ? <BookView title={title} sections={sections.map(section => ({ id: section.id, title: section.label }))} lang={lang}>{lessonContent}</BookView> : lessonContent}
      </div>
    </div>
    {!book && !integratedPath ? <LessonShellContext.Provider value={context}><MobileLearningPath /></LessonShellContext.Provider> : null}
  </LessonSurface>
}
