'use client'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import dynamic from 'next/dynamic'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/providers/LanguageProvider'
import { REF_COPY, REF_DATA, tx } from '@/data/referenzen'
import { BODY_ATLAS_PATH, BODY_ATLAS_TITLE } from '@/data/bodyAtlas'
import { captureHomeArrival } from './rechner/homeArrival'
import styles from './WichtigeReferenzen.module.css'

const LungSegmentAtlas = dynamic(() => import('./LungSegmentAtlas'))

const LUNG_ANATOMY_TOPIC = {
    id: 'thorax',
    color: '#0ea5e9',
    icon: '/fach/thorax.png',
    name: { de: 'Lunge', en: 'Lung', fa: 'ریه' },
    items: [{
      id: 'lungensegmente-atlas',
      interactiveAtlas: true,
      title: { de: 'Lungensegmente', en: 'Lung segments', fa: 'سگمنت‌های ریه' },
    }],
  }



const HOME_CARD_VISUALS = {
  anatomie: {
    src: '/fach/technik.png',
    className: styles.iconBoxPurple,
  },
  messwerte: {
    src: '/referenzen/messwerte.png',
    className: styles.iconBoxBlue,
  },
  klassifikationen: {
    src: '/referenzen/klassifikation.png',
    className: styles.iconBoxOrange,
  },
  rechner: {
    src: '/referenzen/rechner.png',
    className: styles.iconBoxGreen,
  },
}

const ANATOMY_TOPIC_LOGOS = {
  neuro: '/fach/gehirn.png',
  'thorax-herz': '/fach/thorax.png',
  abdomen: '/fach/abdomen.png',
  urogenital: '/fach/becken-m.png',
}

const ANATOMY_TOPIC_ORDER = [
  {
    id: 'neuro',
    name: { de: 'Neuro', en: 'Neuro', fa: 'نورولوژی' },
    color: '#7c3aed',
    itemIds: ['hirngefaess-territorien'],
  },
  {
    id: 'thorax-herz',
    name: { de: 'Thorax & Herz', en: 'Thorax & Heart', fa: 'توراکس و قلب' },
    color: '#0ea5e9',
    itemIds: ['lungensegmente', 'bronchopulmonal-gefaesse', 'koronararterien-territorien'],
  },
  {
    id: 'abdomen',
    name: { de: 'Abdomen', en: 'Abdomen', fa: 'شکم' },
    color: '#f59e0b',
    itemIds: ['lebersegmente-couinaud', 'pankreas-gallenwege'],
  },
  {
    id: 'urogenital',
    name: { de: 'Urogenital', en: 'Urogenital', fa: 'اوروژنیتال' },
    color: '#ef4444',
    itemIds: ['beckenarterien'],
  },
]

const ANATOMY_SEARCH_COPY = {
  de: {
    placeholder: 'Anatomie oder Region suchen …',
    results: 'Treffer',
    suggestion: 'Meintest du',
    empty: 'Keine passende Anatomie gefunden.',
    clear: 'Suche löschen',
  },
  en: {
    placeholder: 'Search anatomy or region …',
    results: 'Results',
    suggestion: 'Did you mean',
    empty: 'No matching anatomy found.',
    clear: 'Clear search',
  },
  fa: {
    placeholder: 'جستجوی آناتومی یا ناحیه …',
    results: 'نتایج',
    suggestion: 'منظورتان این بود',
    empty: 'آناتومی مرتبطی پیدا نشد.',
    clear: 'پاک کردن جستجو',
  },
}

const REFERENCE_MODAL_FIXED_BODY = { minHeight: 'min(620px, calc(88vh - 128px))' }

function buildAnatomyTopics(sourceItems, lang) {
  const byId = Object.fromEntries(sourceItems.map(item => [item.id, item]))
  return ANATOMY_TOPIC_ORDER
    .map(topic => ({
      ...topic,
      items: sortByLocalizedName(topic.itemIds.map(id => byId[id]).filter(Boolean), lang),
    }))
    .filter(topic => topic.items.length)
}

function sortByLocalizedName(items, lang) {
  return [...items].sort((a, b) => tx(a.name, lang).localeCompare(tx(b.name, lang), lang === 'de' ? 'de' : undefined, { sensitivity: 'base' }))
}

const MEASUREMENT_REGION_LOGOS = {
  neuro: '/fach/gehirn.png',
  thorax: '/fach/thorax.png',
  herz: '/fach/thorax.png',
  abdomen: '/fach/abdomen.png',
  urogenital: '/fach/becken-m.png',
  gefaesse: '/fach/gefaesse-ir.png',
  wirbelsaeule: '/fach/wirbelsaeule.png',
  msk: '/fach/msk.png',
  'hu-werte': '/fach/technik.png',
}



function HomeCardIcon({ type, alt }) {
  const visual = HOME_CARD_VISUALS[type]
  return (
    <div className={`${styles.iconBox} ${visual.className}`}>
      <Image src={visual.src} alt={alt} width={124} height={124} className={styles.cardIconImage} />
    </div>
  )
}

/* ── Collapsible Gruppe (Messwerte) ──────────── */
function CollapseGroup({ name, color, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className={styles.groupBlock}>
      <button
        className={`${styles.groupHeadingBtn} ${open ? styles.groupHeadingBtnOpen : ''}`}
        style={{ '--ref-color': color }}
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
      >
        <span className={styles.groupHeadingMarker} aria-hidden="true" />
        <span className={styles.groupHeadingText}>{name}</span>
        <span className={styles.groupChevron} aria-hidden="true" />
      </button>
      {open && <div className={styles.groupCollapseBody}>{children}</div>}
    </div>
  )
}

/* ── Hauptkomponente ──────────────────────────── */
export default function WichtigeReferenzen({ mode = 'section' }) {
  const { lang } = useLanguage()
  const copy = REF_COPY[lang] || REF_COPY.de
  const [modal, setModal] = useState(null)
  const router = useRouter()

  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    if (params.get('ref') === 'anatomie') setModal('anatomie')
    if (params.get('ref') === 'messwerte') router.replace('/messwerte?lang=' + encodeURIComponent(params.get('lang') || 'de'))
    if (params.get('ref') === 'klassifikationen') router.replace('/klassifikationen?lang=' + encodeURIComponent(params.get('lang') || 'de'))
    if (params.get('ref') === 'rechner') {
      const calc = params.get('calc')
      const language = params.get('lang')
      router.replace(`/rechner${calc ? `/${encodeURIComponent(calc)}` : ''}${language ? `?lang=${encodeURIComponent(language)}` : ''}`)
    }
  }, [])

  useEffect(() => {
    if (!modal) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [modal])

  useEffect(() => {
    const openReferenceModal = (event) => {
      const modalId = event.detail?.modal
      if (modalId === 'messwerte' || modalId === 'rechner' || modalId === 'klassifikationen') {
        router.push(`/${modalId}?lang=${lang}`)
        return
      }
      if (['anatomie', 'messwerte'].includes(modalId)) {
        setModal(modalId)
      }
    }
    window.addEventListener('radyar:open-reference-modal', openReferenceModal)
    return () => window.removeEventListener('radyar:open-reference-modal', openReferenceModal)
  }, [router, lang])

  if (mode === 'modals') {
    return (
      <>
        {modal==='anatomie'        && <AnatomieModal        copy={copy} lang={lang} onClose={()=>setModal(null)} />}
        {modal==='messwerte'       && <MesswerteModal       copy={copy} lang={lang} onClose={()=>setModal(null)} />}
      </>
    )
  }

  return (
    <section className={styles.section} id="referenzen">
      <div className={styles.glassHeader}>
        <div className={styles.glassHeaderGlow} />
        <div className={styles.glassTop}>
          <h2 className={styles.glassTitle} data-title={copy.sectionLabel}>{copy.sectionLabel}</h2>
          <p className={styles.glassSubtitle}>{copy.title}</p>
          <p className={styles.glassSub}>{copy.sub}</p>
        </div>
        <div className={styles.grid}>
          <button className={`${styles.card} ${styles.cardPurple}`} onClick={() => setModal('anatomie')}>
            <HomeCardIcon type="anatomie" alt="" />
            <h3 className={`${styles.cardTitle} ${styles.colorPurple}`}>{copy.btnAnatomie}</h3>
          </button>
          <Link className={`${styles.card} ${styles.cardOrange}`} href={`/klassifikationen?lang=${lang}`}>
            <HomeCardIcon type="klassifikationen" alt="" />
            <h3 className={`${styles.cardTitle} ${styles.colorOrange}`}>{copy.btnKlass}</h3>
            <p className={styles.cardDesc}>{copy.btnKlassSub}</p>
            <div className={styles.chips}>{(copy.chipsKlass||[]).slice(0,4).map(ch=><span key={ch} className={`${styles.chip} ${styles.chipOrange}`}>{ch}</span>)}</div>
          </Link>
          <button className={`${styles.card} ${styles.cardBlue}`} onClick={() => router.push('/messwerte?lang=' + lang)}>
            <HomeCardIcon type="messwerte" alt="" />
            <h3 className={`${styles.cardTitle} ${styles.colorBlue}`}>{copy.btnMesswerte}</h3>
            <p className={styles.cardDesc}>{copy.btnMesswerteSub}</p>
            <div className={styles.chips}>{(copy.chipsMesswerte||[]).slice(0,4).map(ch=><span key={ch} className={`${styles.chip} ${styles.chipBlue}`}>{ch}</span>)}</div>
          </button>
          <Link className={`${styles.card} ${styles.cardGreen}`} href={`/rechner?lang=${lang}`} onClick={captureHomeArrival}>
            <HomeCardIcon type="rechner" alt="" />
            <h3 className={`${styles.cardTitle} ${styles.colorGreen}`}>{copy.btnRechner}</h3>
            <p className={styles.cardDesc}>{copy.btnRechnerSub}</p>
            <div className={styles.chips}>{(copy.chipsRechner||[]).slice(0,4).map(ch=><span key={ch} className={`${styles.chip} ${styles.chipGreen}`}>{ch}</span>)}</div>
          </Link>
        </div>
      </div>

      {modal==='anatomie'        && <AnatomieModal        copy={copy} lang={lang} onClose={()=>setModal(null)} />}
      {modal==='messwerte'       && <MesswerteModal       copy={copy} lang={lang} onClose={()=>setModal(null)} />}
    </section>
  )
}

/* ── Modal-Hülle ──────────────────────────────── */
function Modal({ title, subtitle, accent, copy, onClose, children, accentClass, wide, showDisclaimer = true }) {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={`${styles.modal} ${wide ? styles.modalWide : ''}`}
           onClick={e=>e.stopPropagation()} role="dialog" aria-modal="true">
        <header className={`${styles.modalHead} ${accentClass||''}`}>
          <h3 className={styles.modalTitle}>
            <span className={styles.modalTitleMain}>{title}</span>
            {subtitle && (
              <span className={styles.modalCrumb} style={accent?{color:accent}:undefined}>
                <span className={styles.modalCrumbSep}>›</span>{subtitle}
              </span>
            )}
          </h3>
          <button className={styles.closeBtn} onClick={onClose} aria-label={copy.close}>×</button>
        </header>
        <div className={styles.modalBody}>{children}</div>
        {showDisclaimer && <p className={styles.disclaimer}>⚠️ {copy.disclaimer}</p>}
      </div>
    </div>
  )
}

/* ── Befundrelevante Anatomie ─────────────────── */
function getAnatomyTopicItems(topic) {
  if (topic.groups) return topic.groups.flatMap(group => group.items)
  return topic.items || []
}

function centerAnatomyZoom(node) {
  if (!node) return
  node.scrollLeft = Math.max(0, (node.scrollWidth - node.clientWidth) / 2)
  node.scrollTop = Math.max(0, (node.scrollHeight - node.clientHeight) / 2)
}

function AnatomieModal({ copy, lang, onClose }) {
  const [first, ...otherTopics] = REF_DATA.anatomie
  const topics = [first, LUNG_ANATOMY_TOPIC, ...otherTopics]
  const [topicId, setTopicId] = useState(topics[0].id)
  const [itemId, setItemId] = useState(getAnatomyTopicItems(topics[0])[0].id)
  const [showDetail, setShowDetail] = useState(false)
  const [zoomImage, setZoomImage] = useState(null)
  const topic = topics.find(item => item.id === topicId) || topics[0]
  const topicItems = getAnatomyTopicItems(topic)
  const item = topicItems.find(anatomyItem => anatomyItem.id === itemId) || topicItems[0]
  const itemGroup = topic.groups?.find(group => group.items.some(groupItem => groupItem.id === item.id))

  const selectTopic = nextTopic => {
    setTopicId(nextTopic.id)
    setItemId(getAnatomyTopicItems(nextTopic)[0].id)
    setShowDetail(true)
  }

  const selectItem = (nextTopic, nextItem) => {
    setTopicId(nextTopic.id)
    setItemId(nextItem.id)
    setShowDetail(true)
  }

  return (
    <Modal
      title={copy.btnAnatomie}
      subtitle={showDetail ? tx(topic.name, lang) : null}
      accent={topic.color}
      copy={copy}
      onClose={onClose}
      accentClass={styles.headPurple}
      wide
      showDisclaimer={false}
    >
      <div className={`${styles.split} ${showDetail ? styles.showDetail : ''}`}>
        <nav className={`${styles.sidebar} ${styles.anatomySidebar}`} aria-label={copy.chooseTopic}>
          <a className={styles.bodyAtlas} href={BODY_ATLAS_PATH} target="_blank" rel="noopener noreferrer">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M7 12l5-3 5 3-5 3zM7 12v5l5 3 5-3v-5m-5 3v5"/>
            </svg>
            <span>{tx(BODY_ATLAS_TITLE, lang)}<span className={styles.earlyBadge}>{tx({de:'Frühzugriff',en:'Early access',fa:'دسترسی زودهنگام'}, lang)}</span></span>
            <span aria-hidden="true">↗</span>
          </a>
          {topics.map(anatomyTopic => {
            const isActiveTopic = anatomyTopic.id === topicId
            const groups = anatomyTopic.groups || [{ id: `${anatomyTopic.id}-items`, name: null, items: anatomyTopic.items }]
            return (
              <div key={anatomyTopic.id} className={styles.anatomyNavSection} style={{ '--ref-color': anatomyTopic.color }}>
                <button
                  type="button"
                  className={`${styles.navBtn} ${styles.klassNavBtn} ${isActiveTopic ? styles.navActivePurple : ''}`}
                  onClick={() => selectTopic(anatomyTopic)}
                  aria-expanded={isActiveTopic}
                >
                  <span className={`${styles.navIconWrap} ${styles.klassNavLogoWrap}`}>
                    <Image src={anatomyTopic.icon} alt="" width={30} height={30} className={styles.klassNavLogo} />
                  </span>
                  <span className={styles.klassNavText}>
                    <span className={styles.navLabel}>{tx(anatomyTopic.name, lang)}</span>
                  </span>
                  <span className={`${styles.klassNavArrow} ${isActiveTopic ? styles.anatomyNavArrowOpen : ''}`} aria-hidden="true">›</span>
                </button>

                {isActiveTopic && (
                  <div className={styles.anatomySubnav}>
                    {groups.map(group => (
                      <div key={group.id} className={styles.anatomySubnavGroup}>
                        {group.name && <span className={styles.anatomySubnavLabel}>{tx(group.name, lang)}</span>}
                        {group.items.map(groupItem => (
                          <button
                            key={groupItem.id}
                            type="button"
                            className={`${styles.anatomyItemNavBtn} ${groupItem.id === item.id ? styles.anatomyItemNavBtnActive : ''}`}
                            onClick={() => selectItem(anatomyTopic, groupItem)}
                          >
                            <span className={styles.anatomyItemNavMarker} aria-hidden="true" />
                            <span>{tx(groupItem.title, lang)}</span>
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        <article className={`${styles.content} ${styles.anatomyContent}`} style={{ '--ref-color': topic.color }}>
          <button type="button" className={styles.mobileBack} onClick={() => setShowDetail(false)}>← {copy.back}</button>
          <div className={styles.anatomyTopicHead}>
            <div>
              <span className={styles.anatomyTopicLabel}>
                {tx(topic.name, lang)}{itemGroup ? ` · ${tx(itemGroup.name, lang)}` : ''}
              </span>
              <h2>{tx(item.title, lang)}</h2>
              {!item.interactiveAtlas && <p>{tx(item.lead, lang)}</p>}
            </div>
          </div>

          {item.interactiveAtlas ? <LungSegmentAtlas lang={lang}/> : (
          <div className={`${styles.anatomyDetailGrid} ${item.imageLayout === 'wide' ? styles.anatomyDetailGridWide : ''}`}>
            <figure className={styles.anatomyFigure}>
              <button
                type="button"
                className={styles.anatomyFigureButton}
                onClick={() => setZoomImage(item)}
                aria-label={`${copy.zoomImage}: ${tx(item.imageAlt, lang)}`}
              >
                <Image
                  src={item.image}
                  alt={tx(item.imageAlt, lang)}
                  width={item.imageWidth || 1122}
                  height={item.imageHeight || 1402}
                  className={styles.anatomyFigureImage}
                  style={item.imageWidth ? { aspectRatio: `${item.imageWidth} / ${item.imageHeight}` } : undefined}
                  sizes={item.imageLayout === 'wide' ? '(max-width: 640px) 100vw, 850px' : '(max-width: 640px) 100vw, 430px'}
                  priority
                />
                <span className={styles.anatomyZoomIcon} aria-hidden="true">⌕</span>
              </button>

              {(item.imageCaption || item.imageCredit) && (
                <figcaption className={styles.anatomyFigureCaption}>
                  {item.imageCaption && <p>{tx(item.imageCaption, lang)}</p>}
                  {item.imageCredit && (
                    <p>
                      {item.imageCredit.authors} · <a href={item.imageCredit.sourceUrl} target="_blank" rel="noopener noreferrer">{tx(item.imageCredit.label, lang)}</a>
                      {' · '}<a href={item.imageCredit.licenseUrl} target="_blank" rel="noopener noreferrer">{item.imageCredit.licenseLabel}</a>
                    </p>
                  )}
                </figcaption>
              )}
            </figure>

            <div className={styles.anatomyNotes}>
              <ol className={styles.anatomyPointList}>
                {item.points.map(point => (
                  <li key={point.number} className={styles.anatomyPoint}>
                    {point.color ? (
                      <span className={styles.anatomyPointSwatch} style={{ backgroundColor: point.color }} aria-hidden="true" />
                    ) : (
                      <span className={styles.anatomyPointNumber}>{point.number}</span>
                    )}
                    <span>
                      <strong>{tx(point.title, lang)}</strong>
                      <small>{tx(point.text, lang)}</small>
                    </span>
                  </li>
                ))}
              </ol>
              <aside className={styles.anatomyClinicalNote}>
                <span className={styles.anatomyClinicalIcon} aria-hidden="true">i</span>
                <span>
                  <strong>{tx(item.clinicalTitle, lang)}</strong>
                  <small>{tx(item.clinicalNote, lang)}</small>
                  {item.source && (
                    <small>
                      <a href={item.source.url} target="_blank" rel="noopener noreferrer">{item.source.label}</a>
                    </small>
                  )}
                </span>
              </aside>
              {topic.source && (
                <a className={styles.anatomySource} href={topic.source.url} target="_blank" rel="noreferrer">
                  {copy.reference}: {topic.source.label}
                </a>
              )}
            </div>
          </div>
          )}
        </article>
      </div>

      {zoomImage && (
        <div className={styles.measurementZoomBackdrop} role="presentation" onClick={() => setZoomImage(null)}>
          <button type="button" className={styles.measurementZoomClose} onClick={() => setZoomImage(null)} aria-label={copy.close}>×</button>
          <div
            className={zoomImage.imageLayout === 'wide' ? styles.anatomyReferenceZoom : undefined}
            ref={zoomImage.imageLayout === 'wide' ? centerAnatomyZoom : undefined}
            onClick={event => event.stopPropagation()}
            tabIndex={zoomImage.imageLayout === 'wide' ? 0 : undefined}
            role={zoomImage.imageLayout === 'wide' ? 'region' : undefined}
            aria-label={zoomImage.imageLayout === 'wide' ? tx(zoomImage.imageAlt, lang) : undefined}
          >
            <Image
              src={zoomImage.image}
              alt={tx(zoomImage.imageAlt, lang)}
              width={zoomImage.imageWidth || 1122}
              height={zoomImage.imageHeight || 1402}
              className={`${styles.measurementZoomImage} ${styles.anatomyZoomImage}`}
              sizes="96vw"
            />
          </div>
        </div>
      )}
    </Modal>
  )
}

/* ── Messwerte-Modal ──────────────────────────── */
function MeasurementText({ value, lang }) {
  const text = tx(value, lang)
  if (Array.isArray(text)) {
    return (
      <ul className={styles.measurementList}>
        {text.map((line, index) => <li key={index}>{line}</li>)}
      </ul>
    )
  }
  return text
}

function MeasurementFigure({ image, lang, zoomLabel, onZoom }) {
  return (
    <figure data-no-zoom className={`${styles.measurementImageFigure} ${image.layout === 'wide' ? styles.measurementImageFigureWide : ''}`}>
      <button
        type="button"
        className={styles.measurementImageButton}
        onClick={() => onZoom(image)}
        aria-label={`${zoomLabel}: ${tx(image.alt, lang)}`}
      >
        <Image
          src={image.src}
          alt={tx(image.alt, lang)}
          width={image.width || 1448}
          height={image.height || 1086}
          className={styles.measurementImage}
          sizes={image.layout === 'wide' ? '(max-width: 640px) 100vw, 850px' : '240px'}
        />
        <span>{zoomLabel}</span>
      </button>
    </figure>
  )
}

function MesswerteModal({ copy, lang, onClose }) {
  const regions = REF_DATA.messwerte
  const [regionId, setRegionId] = useState(regions[0].id)
  const [showDetail, setShowDetail] = useState(false)
  const [zoomImage, setZoomImage] = useState(null)
  const region = regions.find(r=>r.id===regionId) || regions[0]
  return (
    <Modal title={copy.btnMesswerte} subtitle={showDetail?tx(region.name,lang):null} accent={region.color}
      copy={copy} onClose={onClose} accentClass={styles.headBlue} wide={region.groups.some(group => group.image?.layout === 'wide')}>
      <div className={`${styles.split} ${showDetail?styles.showDetail:''}`}>
        <nav className={styles.sidebar}>
          {regions.map(r=>(
            <button key={r.id}
              className={`${styles.navBtn} ${r.id===regionId?styles.navActiveBlue:''}`}
              style={{'--ref-color':r.color}} onClick={()=>{setRegionId(r.id);setShowDetail(true)}}>
              <span className={`${styles.navIconWrap} ${styles.klassNavLogoWrap}`}>
                <Image src={MEASUREMENT_REGION_LOGOS[r.id] || '/fach/technik.png'} alt="" width={30} height={30} className={styles.klassNavLogo} />
              </span>
              <span className={styles.navLabel}>{tx(r.name,lang)}</span>
            </button>
          ))}
        </nav>
        <div className={styles.content} style={{'--ref-color':region.color}}>
          <button className={styles.mobileBack} onClick={()=>setShowDetail(false)}>← {copy.back}</button>
          <h2 className={styles.regionHeading}>
            <span className={`${styles.regionHeadingIcon} ${styles.klassTopicLogoWrap}`}>
              <Image src={MEASUREMENT_REGION_LOGOS[region.id] || '/fach/technik.png'} alt="" width={38} height={38} className={styles.klassTopicLogo} />
            </span>
            <span style={{color:region.color}}>{tx(region.name,lang)}</span>
          </h2>
          {region.groups.map((group,gi)=>(
            <CollapseGroup key={gi} name={tx(group.name,lang)} color={region.color}>
              {group.image?.layout === 'wide' && (
                <MeasurementFigure image={group.image} lang={lang} zoomLabel={copy.zoomImage} onZoom={setZoomImage} />
              )}
              <div className={styles.tableWrap}>
                <table className={styles.mTable}>
                  <thead><tr>
                    <th className={styles.thName}>{copy.colStruktur}</th>
                    <th className={styles.thVal}>{copy.colWert}</th>
                    <th className={styles.thNote}>{copy.colHinweis}</th>
                  </tr></thead>
                  <tbody>{group.entries.map((e,ei)=>(
                    <tr key={ei}>
                      <td className={styles.tdName}>{tx(e.s,lang)}</td>
                      <td className={styles.tdVal}>{tx(e.v, lang)}</td>
                      <td className={styles.tdNote}>
                        <MeasurementText value={e.h} lang={lang} />
                      </td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
              {(group.note || group.source || group.image) && (
                <div className={`${styles.measurementFootnotes} ${group.image && group.image.layout !== 'wide' ? styles.measurementFootnotesWithImage : ''}`}>
                  {group.image && group.image.layout !== 'wide' && (
                    <MeasurementFigure image={group.image} lang={lang} zoomLabel={copy.zoomImage} onZoom={setZoomImage} />
                  )}
                  <div className={styles.measurementFootnoteText}>
                    {group.note && <p className={styles.measurementNote}>{tx(group.note, lang)}</p>}
                    {group.source && (
                      <p className={styles.measurementSource}>
                        {copy.reference}:{' '}
                        <a href={group.source.url} target="_blank" rel="noreferrer">
                          {tx(group.source.label, lang)}
                        </a>
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CollapseGroup>
          ))}
        </div>
      </div>
      {zoomImage && (
        <div className={styles.measurementZoomBackdrop} role="presentation" onClick={() => setZoomImage(null)}>
          <button type="button" className={styles.measurementZoomClose} onClick={() => setZoomImage(null)} aria-label={copy.close}>×</button>
          <div
            data-no-zoom
            className={zoomImage.layout === 'wide' ? styles.anatomyReferenceZoom : undefined}
            ref={zoomImage.layout === 'wide' ? centerAnatomyZoom : undefined}
            onClick={event => event.stopPropagation()}
            tabIndex={zoomImage.layout === 'wide' ? 0 : undefined}
            role={zoomImage.layout === 'wide' ? 'region' : undefined}
            aria-label={zoomImage.layout === 'wide' ? tx(zoomImage.alt, lang) : undefined}
          >
            <Image
              src={zoomImage.src}
              alt={tx(zoomImage.alt, lang)}
              width={zoomImage.width || 1448}
              height={zoomImage.height || 1086}
              className={zoomImage.layout === 'wide' ? styles.anatomyZoomImage : styles.measurementZoomImage}
              sizes={zoomImage.layout === 'wide' ? '1200px' : '96vw'}
            />
          </div>
        </div>
      )}
    </Modal>
  )
}
