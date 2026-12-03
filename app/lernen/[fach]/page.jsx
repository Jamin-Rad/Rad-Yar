'use client'
import { useState, useEffect, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useAuth } from '@clerk/nextjs'
import { CURRICULUM, getFach, getFachTitle, getKapitelTitle, getThemaTitle } from '@/data/curriculum'
import { getContentStatus } from '@/data/lessonStatus'
import { filterLessonTopics } from '@/utils/lessonFilters'
import { pullReadStatusFromServer } from '@/utils/readStatus'
import { activateUserCache } from '@/utils/progressCache'
import { loadReadState, projectReadState } from '@/utils/readProgressStore'
import { CONTRAST_GROUPS } from '@/data/contrastMedia'
import SchulterProTraining from '@/components/SchulterProTraining'
import { ChapterIcon } from '@/components/ChapterIcons'
import { useLanguage } from '@/providers/LanguageProvider'
import styles from './page.module.css'

const T = {
  de: { contentStatus:'Inhaltsstatus', learningStatus:'Lernstatus', planned:'Geplant', in_progress:'Frühzugriff', emptyFiltered:'Keine Themen für diese Kombination. Passe den Inhalts- oder Lernstatus an.', back:'← Körperregionen', search:'Thema suchen…', readNow:'Artikel öffnen', noResult:'Kein Treffer für', themen:'Themen', available:'Verfügbar', complete:'Fertig', inProgress:'Frühzugriff', unread:'Noch nicht gelernt', read:'Gelernt', all:'Alle', mcq:'MCQ', flash:'Flashcards', fall:'Fallbeispiele', building:'Geplant', emptyAvailable:'Für dieses Fachgebiet sind noch keine Lektionen verfügbar.', emptyUnread:'Alle verfügbaren Lektionen in diesem Fachgebiet sind bereits gelernt.', emptyRead:'Du hast in diesem Fachgebiet noch nichts als gelesen markiert.', emptyAllFach:'Dieses Fachgebiet ist noch im Aufbau – schau bald wieder vorbei.', showAll:'Alle Themen anzeigen', lessonsTitle:'Hauptthemen', lessonsLead:'Thema wählen und Lektionen öffnen', close:'Schließen', backToModalities:'Zurück zu den Verfahren', chooseModality:'Verfahren auswählen', subtopics:'Unterthemen' },
  en: { contentStatus:'Content status', learningStatus:'Learning status', planned:'Planned', in_progress:'Early access', emptyFiltered:'No topics match this combination. Adjust the content or learning status.', back:'← Body regions', search:'Search topic…', readNow:'Open article', noResult:'No results for', themen:'Topics', available:'Available', complete:'Complete', inProgress:'Early access', unread:'Not learned yet', read:'Learned', all:'All', mcq:'MCQ', flash:'Flashcards', fall:'Cases', building:'Planned', emptyAvailable:'No lessons are available in this specialty yet.', emptyUnread:'All available lessons in this specialty have already been learned.', emptyRead:"You haven't marked anything as read in this specialty yet.", emptyAllFach:'This specialty is still being built – check back soon.', showAll:'Show all topics', lessonsTitle:'Main topics', lessonsLead:'Choose a topic and open its lessons', close:'Close', backToModalities:'Back to modalities', chooseModality:'Choose a modality', subtopics:'Subtopics' },
  fa: { contentStatus:'وضعیت محتوا', learningStatus:'وضعیت یادگیری', planned:'برنامه‌ریزی‌شده', in_progress:'دسترسی زودهنگام', emptyFiltered:'موضوعی با این ترکیب پیدا نشد. وضعیت محتوا یا یادگیری را تغییر بده.', back:'ناحیه‌های بدن →', search:'جستجوی موضوع…', readNow:'مطالعه کنید', noResult:'نتیجه‌ای برای', themen:'موضوع', available:'موجود', complete:'کامل', inProgress:'دسترسی زودهنگام', unread:'هنوز یاد نگرفته‌ام', read:'یاد گرفته‌ام', all:'همه', mcq:'MCQ', flash:'فلش‌کارت', fall:'کیس', building:'برنامه‌ریزی‌شده', emptyAvailable:'هنوز هیچ درسی از این سرفصل در دسترس نیست.', emptyUnread:'همه درس‌های موجود در این تخصص مطالعه شده‌اند.', emptyRead:'هنوز چیزی را در این تخصص خوانده‌شده علامت نزده‌ای.', emptyAllFach:'این تخصص هنوز در حال آماده‌سازی است – بزودی برمی‌گردیم.', showAll:'نمایش همه موضوعات', lessonsTitle:'موضوعات اصلی', lessonsLead:'موضوع را انتخاب کنید و درس‌ها را ببینید', close:'بستن', backToModalities:'بازگشت به روش‌ها', chooseModality:'انتخاب روش تصویربرداری', subtopics:'زیرعنوان' },
}

const MSK_JOINT_CHAPTERS = ['msk-schulter', 'msk-knie', 'msk-hand', 'msk-fuss', 'msk-ellenbogen', 'msk-huefte']
const MSK_JOINT_TITLE = { de: 'Wichtige Gelenke', en: 'Major joints', fa: 'مفاصل مهم' }

// Gruppiert Themen anhand thema.group (Reihenfolge wie in den Daten):
// aufeinanderfolgende Themen mit derselben group-Breadcrumb bilden einen
// Abschnitt mit neutraler Sub-Überschrift; Themen ohne group laufen ohne
// Header in der Original-Reihenfolge.
function groupThemen(themen) {
  const sections = []
  let current = null
  for (const th of themen) {
    const key = th.group ? th.group.join(' / ') : ''
    if (!current || current.key !== key) {
      current = { key, overview: th.groupOverview, items: [] }
      sections.push(current)
    }
    current.items.push(th)
  }
  return sections
}

function withoutLeadingNumber(title) {
  return title.replace(/^[\d\u06F0-\u06F9\u0660-\u0669]+[.)،.]?\s*/, '')
}

function isRead(th, readArticles) {
  if ((readArticles[th.id] || 0) >= 1) return true
  return !!th.sub?.some(s => (readArticles[s.id] || 0) >= 1)
}

function getKapitelThemen(kapitel) {
  if (kapitel.id === 'msk-schulter') return kapitel.themen.filter(topic => topic.course === 'schulter-pro')
  if (kapitel.id !== 'technik-kontrastmittel') return kapitel.themen

  return CONTRAST_GROUPS.map(group => ({
    id: group.readId,
    title: group.title,
    tags: group.tags || (group.id === 'roentgen' ? ['Röntgen', 'CT'] : group.id === 'mrt' ? ['MRT'] : ['CT', 'MRT']),
    diff: 2,
    link: `/technik/kontrastmittel/${group.id}`,
    updatedAt: '2026-09-01',
  }))
}

function JointChapters({ entries, color, lang, topicLabel, onSelect }) {
  return (
    <section className={styles.jointSection} style={{ '--topic-color': color }} aria-labelledby="msk-joint-title">
      <h2 id="msk-joint-title">{MSK_JOINT_TITLE[lang] ?? MSK_JOINT_TITLE.de}</h2>
      <ul className={styles.jointGrid}>
        {entries.map(({ kapitel, themen }) => (
          <li key={kapitel.id}>
            <button type="button" className={styles.jointCard} aria-haspopup="dialog" onClick={() => onSelect(kapitel.id)}>
              <span className={styles.jointIcon}>
                <ChapterIcon fachId="msk" kapitel={kapitel} className={styles.jointIconSvg} />
              </span>
              <span className={styles.jointText}>
                <strong>{withoutLeadingNumber(getKapitelTitle(kapitel, lang))}</strong>
                <small>{themen.length} {topicLabel}</small>
              </span>
              <span className={styles.jointArrow} dir="ltr" aria-hidden="true">{lang === 'fa' ? '‹' : '›'}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function MammaModalityIcon({ id, className }) {
  const common = {
    className,
    viewBox: '0 0 48 48',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  if (id === 'mammographie') return (
    <svg {...common}>
      <path d="M13 8h22v7H13z" /><path d="M17 15v22h18" /><path d="M17 32h13a5 5 0 0 0 5-5v-4" />
      <path d="M23 19c5 0 9 4 9 9v4H17v-4c0-5 2-9 6-9Z" /><path d="M12 39h25" />
    </svg>
  )
  if (id === 'mamma-sonographie') return (
    <svg {...common}>
      <path d="M11 10h18v9H11z" /><path d="M20 19v6" /><path d="M16 27c0-2 1.8-3.5 4-3.5s4 1.5 4 3.5v3h-8z" />
      <path d="M30 17c5 3 8 8 8 14" /><path d="M30 23c3 2 5 5 5 9" /><path d="M30 29c1 .8 2 2 2 4" /><path d="M12 38h25" />
    </svg>
  )
  if (id === 'mamma-mrt') return (
    <svg {...common}>
      <rect x="7" y="8" width="34" height="32" rx="8" /><circle cx="24" cy="24" r="9" />
      <circle cx="24" cy="24" r="3" /><path d="M24 11v4M24 33v4M11 24h4M33 24h4" />
    </svg>
  )
  if (id === 'bi-rads') return (
    <svg {...common}>
      <path d="M14 7h20a4 4 0 0 1 4 4v30H10V11a4 4 0 0 1 4-4Z" /><path d="M16 16h16M16 23h8" />
      <circle cx="19" cy="32" r="4" /><path d="m29 33 3 3 6-7" />
    </svg>
  )
  return (
    <svg {...common}>
      <rect x="8" y="8" width="13" height="13" rx="3" /><rect x="27" y="8" width="13" height="13" rx="3" />
      <rect x="8" y="27" width="13" height="13" rx="3" /><rect x="27" y="27" width="13" height="13" rx="3" />
    </svg>
  )
}

// Sub-thema expandable (for Knie etc.)
function SubThemen({ sub, fachColor, lang }) {
  const [open, setOpen] = useState(false)

  const getSubTitle = (item) => getThemaTitle(item, lang)

  const withLang = (href) => {
    if (!href) return null
    return lang === 'de' ? href : `${href}?lang=${lang}`
  }

  const labels = T[lang] || T.de
  const renderActions = (item) => {
    if (!item.mcqLink && !item.flashcardLink && !item.fallStatus) return null
    return (
      <div className={styles.subLearningActions}>
        {item.mcqLink && <Link href={withLang(item.mcqLink)} className={`${styles.subLearningBtn} ${styles.subLearningMcq}`}>{labels.mcq}</Link>}
        {item.fallStatus && <span className={`${styles.subLearningBtn} ${styles.subLearningFall}`} aria-disabled="true">{labels.fall} · {labels.building}</span>}
        {item.flashcardLink && <Link href={withLang(item.flashcardLink)} className={`${styles.subLearningBtn} ${styles.subLearningFlash}`}>{labels.flash}</Link>}
      </div>
    )
  }

  return (
    <div className={styles.subWrap}>
      <button className={styles.subToggle} onClick={() => setOpen(o => !o)}
        style={{ color: fachColor }}>
        {open ? '▼' : '▶'} {sub.length}
      </button>
      {open && (
        <div className={styles.subList}>
          {sub.map(s => {
            const contentStatus = getContentStatus(s)
            const content = (
              <>
                <span className={styles.subDot} style={{ background: fachColor }} />
                <span>{getSubTitle(s)}</span>
                <span className={`${styles.topicRowStatus} ${contentStatus === 'complete' ? styles.topicRowStatusReady : contentStatus === 'in_progress' ? styles.topicRowStatusProgress : ''}`}>
                  {contentStatus === 'complete' ? labels.complete : contentStatus === 'in_progress' ? labels.inProgress : labels.building}
                </span>
              </>
            )
            const href = withLang(s.link)

            return (
              <div key={s.id} className={styles.subItemRow}>
                {href ? (
                  <Link href={href} className={`${styles.subItem} ${styles.subItemLink}`}>
                    {content}
                  </Link>
                ) : (
                  <div className={styles.subItem}>{content}</div>
                )}
                {renderActions(s)}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function LernenFachPage() {
  const params = useParams()
  const { isLoaded, userId } = useAuth()
  const { lang } = useLanguage()
  const t = T[lang] || T.de
  const isRTL = lang === 'fa'
  const fach = getFach(params?.fach)
  const isMsk = fach?.id === 'msk'

  const [selectedKapitel, setSelectedKapitel] = useState(null)
  const [selectedThema, setSelectedThema] = useState(null)
  const [mounted, setMounted] = useState(false)
  const [contentFilter, setContentFilter] = useState(isMsk ? 'all' : 'complete')
  const [learningFilter, setLearningFilter] = useState('all')
  const [readArticles, setReadArticles] = useState({})

  const visibleKapitel = useMemo(() => {
    if (!fach) return []
    return fach.kapitel
      .map(k => ({ kapitel: k, themen: filterLessonTopics(getKapitelThemen(k), contentFilter, learningFilter, readArticles) }))
      .filter(({ themen }) => (contentFilter === 'all' && learningFilter === 'all') || themen.length > 0)
  }, [fach, contentFilter, learningFilter, readArticles])

  useEffect(() => {
    setMounted(true)
    if (fach) {
      setSelectedKapitel(null)
      setSelectedThema(null)
      const topics = fach.kapitel.flatMap(getKapitelThemen)
      const defaultStatus = isMsk ? 'all' : ['complete', 'in_progress'].find(status => (
        filterLessonTopics(topics, status, 'all', {}).length > 0
      ))
      setContentFilter(defaultStatus || 'all')
      setLearningFilter('all')
    }
  }, [fach, isMsk])

  // Lesefortschritt vom Server holen (geräteübergreifend) und mergen
  useEffect(() => {
    if (!isLoaded) return
    activateUserCache(userId)
    try { setReadArticles(projectReadState(loadReadState(userId)).articles) } catch { setReadArticles({}) }
    if (!userId) return
    let cancelled = false
    pullReadStatusFromServer(userId)
      .then(result => {
        if (cancelled || !result) return
        setReadArticles(result.articles)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [isLoaded, userId])

  useEffect(() => {
    const update = event => { if (event.detail?.userId === userId) setReadArticles(event.detail.articles) }
    window.addEventListener('radyar:read-updated', update)
    return () => window.removeEventListener('radyar:read-updated', update)
  }, [userId])

  useEffect(() => {
    if (!visibleKapitel.some(({ kapitel }) => kapitel.id === selectedKapitel)) setSelectedKapitel(null)
  }, [visibleKapitel, selectedKapitel])

  useEffect(() => {
    if (!selectedKapitel) return
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        if (selectedThema) setSelectedThema(null)
        else setSelectedKapitel(null)
      }
    }
    document.addEventListener('keydown', closeOnEscape)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [selectedKapitel, selectedThema])

  if (!fach) return (
    <div className={styles.notFound}>
      <p>Nicht gefunden.</p>
      <Link href="/lernen">← Körperregionen</Link>
    </div>
  )

  const fachName = getFachTitle(fach, lang)
  const selectedEntry = visibleKapitel.find(({ kapitel }) => kapitel.id === selectedKapitel)
  const modalLang = selectedKapitel === 'msk-schulter' ? 'de' : lang
  const modalText = T[modalLang] || t
  const selectedTopic = selectedEntry?.themen.find(thema => thema.id === selectedThema)
  const jointEntries = isMsk
    ? MSK_JOINT_CHAPTERS.map(id => visibleKapitel.find(({ kapitel }) => kapitel.id === id)).filter(Boolean)
    : []
  const mainEntries = isMsk
    ? visibleKapitel.filter(({ kapitel }) => !MSK_JOINT_CHAPTERS.includes(kapitel.id))
    : visibleKapitel

  const withPageLang = (href) => {
    if (!href || lang === 'de') return href
    return href.includes('?') ? `${href}&lang=${lang}` : `${href}?lang=${lang}`
  }

  return (
    <div className={styles.page}>

      {/* ── TOPBAR ── */}
      <div className={styles.topBar}>
        <div className={styles.topBarInner}>
          <Link href="/lernen" className={styles.back}>{t.back}</Link>
          <div className={styles.topCenter}>
            <div className={styles.topIcon}>
              <Image src={`/fach/${fach.imageId || fach.id}.png`} alt={fachName} width={36} height={36} style={{objectFit:'contain'}}/>
            </div>
            <div className={styles.topHeading}>
              <h1 className={styles.topTitle} style={{ color: fach.color }}>{fachName}</h1>
              <span className={styles.topSubtitle}>{t.lessonsTitle} · {t.lessonsLead}</span>
            </div>
          </div>
        </div>
        <div className={styles.filters}>
          {[
            { label: t.contentStatus, value: contentFilter, setValue: setContentFilter, options: ['all', 'complete', 'in_progress', 'planned'] },
            { label: t.learningStatus, value: learningFilter, setValue: setLearningFilter, options: ['all', 'read', 'unread'] },
          ].map(({ label, value, setValue, options }) => (
            <div key={label} className={styles.filterBar} role="group" aria-label={label}>
              <span className={styles.filterLabel}>{label}</span>
              {options.map(option => (
                <button key={option}
                  className={`${styles.filterBtn} ${value === option ? styles.filterBtnActive : ''}`}
                  style={value === option ? { color: fach.color, borderColor: fach.color, background: fach.color + '12' } : {}}
                  aria-pressed={value === option}
                  onClick={() => setValue(option)}>
                  {t[option]}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className={`${styles.content} ${mounted ? styles.contentIn : ''}`}>
        <div className={styles.contentLayout}>
          <main className={styles.chapterContent}>

        {visibleKapitel.length === 0 ? (
          <div className={styles.emptyState}>
            <p>
              {fach.kapitel.length === 0 ? t.emptyAllFach : t.emptyFiltered}
            </p>
            {fach.kapitel.length > 0 && (contentFilter !== 'all' || learningFilter !== 'all') && (
              <button className={styles.emptyStateBtn} onClick={() => { setContentFilter('all'); setLearningFilter('all') }}>{t.showAll}</button>
            )}
          </div>
        ) : (
          <>
            <div className={styles.mainTopicGrid}>
              {jointEntries.length > 0 && (
                <JointChapters entries={jointEntries} color={fach.color} lang={lang} topicLabel={t.themen} onSelect={setSelectedKapitel} />
              )}
              {mainEntries.map(({ kapitel: k, themen }) => {
                const active = selectedKapitel === k.id
                const isFeatured = fach.id === 'msk' && k.id === 'msk-trauma'
                const isMammaImaging = fach.id === 'mamma' && k.id === 'mamma-bildgebung'
                const isThoraxHeart = fach.id === 'thorax' && k.id === 'thorax-kardio'
                const count = themen.reduce((sum, th) => sum + 1 + (th.sub?.length || 0), 0)
                if (isMammaImaging) return (
                  <article key={k.id} className={`${styles.mainTopicCard} ${styles.mammaImagingCard}`}
                    style={{ '--topic-color': fach.color }}>
                    <button className={styles.mainTopicCardButton} onClick={() => {
                      setSelectedThema(null)
                      setSelectedKapitel(k.id)
                    }} aria-label={`${getKapitelTitle(k, lang)} – ${t.chooseModality}`}>
                      <span className={`${styles.mainTopicIcon} ${styles.imagingMainIcon}`}>
                        <ChapterIcon fachId={fach.id} kapitel={k} className={styles.chapterIconSvg} />
                      </span>
                      <span className={styles.imagingHeading}>
                        <span className={styles.mainTopicTitle}>{withoutLeadingNumber(getKapitelTitle(k, lang))}</span>
                        <span className={styles.mainTopicCount}>{t.chooseModality}</span>
                      </span>
                      <svg className={styles.imagingHeaderArrow} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </button>
                    <div className={styles.modalityChips}>
                      {themen.map(thema => (
                        <button key={thema.id} className={styles.modalityChip} onClick={() => {
                          setSelectedKapitel(k.id)
                          setSelectedThema(thema.id)
                        }} aria-label={`${getThemaTitle(thema, lang)} – ${thema.sub?.length || 0} ${t.subtopics}`}>
                          <span className={styles.modalityIcon}>
                            <MammaModalityIcon id={thema.id} className={styles.modalityIconSvg} />
                          </span>
                          <span className={styles.modalityText}>
                            <span className={styles.modalityTitle}>{getThemaTitle(thema, lang)}</span>
                            <span className={styles.modalityCount}>{thema.sub?.length || 0} {t.subtopics}</span>
                          </span>
                          <svg className={styles.modalityArrow} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="m9 18 6-6-6-6" />
                          </svg>
                        </button>
                      ))}
                    </div>
                  </article>
                )
                return (
                  <button key={k.id}
                    className={`${styles.mainTopicCard} ${isFeatured ? styles.mainTopicCardFeatured : ''} ${isThoraxHeart ? styles.heartTopicCard : ''}`}
                    style={{ '--topic-color': fach.color }}
                    onClick={() => setSelectedKapitel(k.id)}
                    aria-pressed={active}>
                    <span className={styles.mainTopicIcon}>
                      <ChapterIcon fachId={fach.id} kapitel={k} className={styles.chapterIconSvg} />
                    </span>
                    <span className={styles.mainTopicTitle}>{withoutLeadingNumber(getKapitelTitle(k, lang))}</span>
                    <span className={styles.mainTopicCount}>{count} {t.themen}</span>
                  </button>
                )
              })}
            </div>

          </>
        )}
          </main>
        </div>
      </div>

      {selectedEntry && (
        <div className={styles.topicModalBackdrop} onMouseDown={() => {
          setSelectedThema(null)
          setSelectedKapitel(null)
        }}>
          <section className={styles.topicModal} style={{ '--topic-color': fach.color }}
            role="dialog" lang={modalLang} dir={modalLang === 'fa' ? 'rtl' : 'ltr'} aria-modal="true" aria-labelledby="topic-modal-title"
            onMouseDown={event => event.stopPropagation()}>
            <header className={styles.topicListHeader}>
              <span className={styles.topicListIcon}>
                <ChapterIcon fachId={fach.id} kapitel={selectedEntry.kapitel} className={styles.chapterIconSvg} />
              </span>
              <div>
                <h3 id="topic-modal-title">{selectedTopic ? getThemaTitle(selectedTopic, modalLang) : withoutLeadingNumber(getKapitelTitle(selectedEntry.kapitel, modalLang))}</h3>
                <p>{selectedTopic ? `${selectedTopic.sub?.length || 0} ${modalText.subtopics}` : `${selectedEntry.themen.length} ${modalText.themen}`}</p>
              </div>
              <button className={styles.topicModalClose} onClick={() => {
                setSelectedThema(null)
                setSelectedKapitel(null)
              }}
                aria-label={modalText.close}>×</button>
            </header>

            <div className={styles.topicModalBody}>
              {selectedTopic ? (
                <div className={styles.subtopicPopupList}>
                  {selectedTopic.sub?.map((subtopic, index) => {
                    const href = withPageLang(subtopic.link)
                    const contentStatus = getContentStatus(subtopic)
                    const content = (
                      <>
                        <span className={styles.subtopicPopupNumber}>{String(index + 1).padStart(2, '0')}</span>
                        <span className={styles.topicRowTitle}>{getThemaTitle(subtopic, modalLang)}</span>
                        {isRead(subtopic, readArticles) && <span className={styles.readBadge}>✓ {modalText.read}</span>}
                        <span className={`${styles.topicRowStatus} ${contentStatus === 'complete' ? styles.topicRowStatusReady : contentStatus === 'in_progress' ? styles.topicRowStatusProgress : ''}`}>
                          {contentStatus === 'complete' ? modalText.complete : contentStatus === 'in_progress' ? modalText.inProgress : modalText.building}
                        </span>
                        <span className={styles.topicRowArrow}>→</span>
                      </>
                    )
                    return href ? (
                      <Link key={subtopic.id} href={href} className={`${styles.topicRow} ${styles.subtopicPopupRow}`}>{content}</Link>
                    ) : (
                      <div key={subtopic.id} className={`${styles.topicRow} ${styles.subtopicPopupRow}`}>{content}</div>
                    )
                  })}
                </div>
              ) : <div className={styles.topicGroups}>
                {selectedKapitel === 'msk-schulter' && <SchulterProTraining />}
                {groupThemen(selectedEntry.themen).map((section, groupIndex) => (
                  <div key={groupIndex} className={styles.topicGroup}>
                    {section.key && (
                      <div className={styles.topicGroupHeader}>
                        <h4>{section.overview ? (
                          <Link className={styles.topicGroupOverview} href={withPageLang(section.overview.link)}>
                            {section.overview.title[modalLang] ?? section.key}
                          </Link>
                        ) : section.key}</h4>
                        <span>{section.items.length}</span>
                      </div>
                    )}
                    <div className={styles.topicList}>
                      {section.items.map(th => {
                        const contentStatus = getContentStatus(th)
                        const rowContent = (
                          <>
                            <span className={styles.topicRowTitle}>{getThemaTitle(th, modalLang)}</span>
                            {isRead(th, readArticles) && <span className={styles.readBadge}>✓ {modalText.read}</span>}
                            <span className={`${styles.topicRowStatus} ${contentStatus === 'complete' ? styles.topicRowStatusReady : contentStatus === 'in_progress' ? styles.topicRowStatusProgress : ''}`}>
                              {contentStatus === 'complete' ? modalText.complete : contentStatus === 'in_progress' ? modalText.inProgress : modalText.building}
                            </span>
                            {th.link && <span className={styles.topicRowArrow}>→</span>}
                          </>
                        )

                        return (
                          <div key={th.id} className={styles.topicListItem}>
                            {th.sub && fach.id === 'mamma' && selectedEntry.kapitel.id === 'mamma-bildgebung' ? (
                              <button className={`${styles.topicRow} ${styles.topicRowButton}`} onClick={() => setSelectedThema(th.id)}>{rowContent}<span className={styles.topicRowArrow}>→</span></button>
                            ) : th.course === 'schulter-pro' ? (
                              <a href={th.link} className={styles.topicRow}>{rowContent}</a>
                            ) : th.link ? (
                              <Link href={withPageLang(th.link)} className={styles.topicRow}>{rowContent}</Link>
                            ) : (
                              <div className={styles.topicRow}>{rowContent}</div>
                            )}
                            {th.sub && !(fach.id === 'mamma' && selectedEntry.kapitel.id === 'mamma-bildgebung') && <SubThemen sub={th.sub} fachColor={fach.color} lang={lang} />}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
