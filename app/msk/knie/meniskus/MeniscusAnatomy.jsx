'use client'

import template from '@/components/LessonTemplate.module.css'
import contentStyles from './content.module.css'

const TEMPLATE_CLASS_MAP = {
  page: 'page', header: 'header', topline: 'topline', breadcrumb: 'breadcrumb',
  author: 'author', heroGrid: 'hero', heroText: 'heroCopy', heroActions: 'actions',
  learnActionMcq: 'primaryAction', learnActionFlash: 'secondaryAction', takeHomeJump: 'takeHomeJump',
  lessonProgress: 'progressBar', progressTrack: 'progressTrack', progressActions: 'progressActions',
  lessonCompleteButton: 'lessonCompleteButton', lessonCompleteButtonDone: 'lessonCompleteButtonDone', continueButton: 'continueButton',
  layout: 'layout', sidebar: 'sidebar', sideItemActive: 'activeSideItem', sideIcon: 'sideIcon', main: 'lesson',
  tableWrap: 'teachingTableWrap', table: 'teachingTable', sectionLead: 'lead',
  callout: 'rememberNote', cave: 'warning', calloutLabel: 'calloutLabel', calloutBody: 'calloutBody',
  takeHomeSection: 'takeHomeSection', sectionReadButton: 'readButton', sectionReadButtonDone: 'readButtonDone',
}
const UNSTYLED_CLASSES = new Set(['learnAction', 'breadLink', 'sideTitle', 'sideNav', 'sideItem', 'sideItemImportant', 'note'])
export const styles = new Proxy({}, {
  get: (_target, prop) => UNSTYLED_CLASSES.has(prop) ? '' : template[TEMPLATE_CLASS_MAP[prop] || prop] || contentStyles[prop] || '',
})

const SECTION_ICON_PATHS = {
  anatomie: 'M4 12h16 M7 7c2 2 2 8 5 10 M17 7c-2 2-2 8-5 10 M8 4v3 M16 4v3',
  mrt: 'M5 3h14v18H5z M8 7h8 M8 11h5 M8 15h8',
  grading: 'M5 19V9 M12 19V5 M19 19v-7 M3 19h18',
  risstypen: 'M5 4h6l-2 6 5 2-3 8h8 M17 4l-2 5',
  discoider: 'M4 12c3-7 13-7 16 0-3 7-13 7-16 0z M7 12c2-3 8-3 10 0',
  therapie: 'M6 4v6a6 6 0 0 0 12 0V4 M9 4v5 M15 4v5 M12 16v5',
  fallbeispiele: 'M8 3h8 M9 3v5l-4 8a3 3 0 0 0 3 5h8a3 3 0 0 0 3-5l-4-8V3 M7 16h10',
  lernvideo: 'M4 5h16v14H4z M10 9l5 3-5 3z',
  takehome: 'M9 18h6 M10 22h4 M8 14c-1-1-2-3-2-5a6 6 0 1 1 12 0c0 2-1 4-2 5-1 1-1 2-1 4H9c0-2 0-3-1-4z',
  flashcards: 'M7 4h11v15H7z M4 7h3v13h10v-1',
  quiz: 'M12 3l8 4v5c0 5-3 8-8 10-5-2-8-5-8-10V7z M9 12l2 2 4-5',
  check: 'M5 12l4 4L19 6',
  note: 'M12 3a6 6 0 0 0-4 10c1 1 1 2 1 4h6c0-2 0-3 1-4a6 6 0 0 0-4-10z M9 21h6',
  cave: 'M12 3L2 21h20z M12 9v5 M12 17v1',
}

export function SectionIcon({ id, className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={SECTION_ICON_PATHS[id] || SECTION_ICON_PATHS.mrt} /></svg>
}

export function Table({ headers, rows, className = '' }) {
  return (
    <div className={styles.tableWrap}>
      <table className={`${styles.table} ${contentStyles.paperTable} ${className}`}>
        <thead>
          <tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
              <td key={`${rowIndex}-${cellIndex}`} data-label={headers[cellIndex] || ''}>{cell}</td>
            ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Callout({ type = 'note', label, children }) {
  if (!children) return null
  const icon = type === 'cave' ? 'cave' : type === 'success' ? 'check' : 'note'
  return (
    <div className={`${styles.callout} ${styles[type]} ${contentStyles.paperCallout}`}>
      <span className={`${styles.calloutLabel} ${contentStyles.paperCalloutLabel}`}><SectionIcon id={icon} /> {label}</span>
      <div className={`${styles.calloutBody} ${contentStyles.paperCalloutBody}`}>{children}</div>
    </div>
  )
}

export function ImageFigure({ src, alt, caption, aiNotice, zoomable = false, zoomLabel = 'Bild vergrößern', onZoom }) {
  return (
    <figure className={styles.figure}>
      {zoomable ? (
        <button type="button" className={styles.figureZoomButton} onClick={onZoom} aria-label={zoomLabel}>
          <img src={src} alt={alt} />
          <span>{zoomLabel}</span>
        </button>
      ) : (
        <img src={src} alt={alt} />
      )}
      {(caption || aiNotice) && (
        <figcaption>
          {caption && <span className={styles.figureCaptionText}>{caption}</span>}
          {aiNotice && <small className={styles.aiImageNotice}>{aiNotice}</small>}
        </figcaption>
      )}
    </figure>
  )
}

export const anatomyCopy = {
  "de": {
    "keyLabel": "Merke",
    "anatomy": {
      "title": "Anatomie und Vaskularisation",
      "lead": "Die Menisken sind faserknorpelige Strukturen zwischen den Femurkondylen und dem Tibiaplateau. Es gibt zwei Menisken: den Innenmeniskus und den Außenmeniskus. Sie verbessern die Gelenkkongruenz, verteilen die Last und wirken als Stoßdämpfer.",
      "tableHeaders": [
        "Merkmal",
        "Innenmeniskus",
        "Außenmeniskus"
      ],
      "tableRows": [
        [
          "Form",
          "C-förmig",
          "eher O-förmig"
        ],
        [
          "Fixierung",
          "fest mit Gelenkkapsel und medialem Seitenband verwachsen",
          "nicht mit den lateralen Bändern fixiert"
        ],
        [
          "Mobilität",
          "wenig beweglich",
          "mobiler"
        ]
      ],
      "rootsTitle": "Anschlüsse und Meniskuswurzeln",
      "rootsText": "Die Anschlüsse sollten getrennt betrachtet werden: femoral als Gleitkontakt zu den Femurkondylen und tibial als feste Verankerung über die Meniskuswurzeln.",
      "rootsItems": [
        {
          "title": "Femoro-meniskaler Kontakt",
          "text": "Die Menisken artikulieren mit den Femurkondylen; ihre proximale Oberfläche ist konvex."
        },
        {
          "title": "Tibiale Verankerung",
          "text": "Die feste Verankerung am Tibiaplateau erfolgt über die Meniskuswurzeln am Vorder- und Hinterhorn jedes Meniskus."
        }
      ],
      "imageAlt": "Schema beider Menisken auf dem Tibiaplateau mit vorderen und hinteren Wurzelansätzen; medial C-förmig, lateral O-förmig.",
      "imageCaption": "Wurzelansätze am Vorder- und Hinterhorn beider Menisken. Schema aus MSK.pdf, PDF-S. 44 (Druck-S. 43).",
      "key": "Die stärkere Fixierung erklärt die geringere Beweglichkeit des Innenmeniskus. Sie kann das Verletzungsmuster mitbeeinflussen, bestimmt es aber nicht allein."
    },
    "vascular": {
      "title": "Vaskularisation und Heilungspotenzial",
      "lead": "Die Durchblutung nimmt von der peripheren zur inneren Meniskuszone ab.",
      "zones": [
        {
          "name": "Rote Zone · periphere Zone",
          "range": "äußeres Drittel",
          "status": "vaskularisiert",
          "therapy": "günstigeres, aber nicht garantiertes Heilungspotenzial"
        },
        {
          "name": "Rot-weiße Zone · mittlere Zone",
          "range": "mittleres Drittel",
          "status": "variable Durchblutung",
          "therapy": "Potenzial variabel"
        },
        {
          "name": "Weiße Zone · innere Zone",
          "range": "inneres Drittel am freien Rand",
          "status": "im Regelfall avaskulär",
          "therapy": "geringeres, nicht gleich null gesetztes Heilungspotenzial"
        }
      ],
      "tableHeaders": [
        "Zone",
        "Lage",
        "Durchblutung"
      ],
      "tableRows": [
        [
          "Rote Zone",
          "äußeres Drittel",
          "vaskularisiert"
        ],
        [
          "Rot-weiße Zone",
          "mittleres Drittel",
          "variabel"
        ],
        [
          "Weiße Zone",
          "inneres Drittel",
          "im Regelfall avaskulär"
        ]
      ],
      "imageAlt": "Schema der medialen und lateralen Menisken mit äußerer vaskularisierter, mittlerer variabel vaskularisierter und innerer meist avaskulärer Zone.",
      "imageCaption": "Schematische Gefäßzonen, keine patientenbezogene Bildgebung. MSK.pdf, PDF-S. 45 (Druck-S. 44); Grenzen sind nicht als feste Distanzen zu verstehen.",
      "key": "Die Zone beschreibt ein grobes Gefäßmuster. Reparabilität und Heilung hängen auch von Rissform, Gewebe, Alter und klinischem Kontext ab; eine feste Distanz entscheidet sie nicht allein."
    }
  },
  "en": {
    "keyLabel": "Key point",
    "anatomy": {
      "title": "Anatomy and vascular supply",
      "lead": "The menisci are fibrocartilaginous structures between the femoral condyles and the tibial plateau. There are two menisci: the medial meniscus and the lateral meniscus. They improve joint congruity, distribute load and act as shock absorbers.",
      "tableHeaders": [
        "Feature",
        "Medial meniscus",
        "Lateral meniscus"
      ],
      "tableRows": [
        [
          "Shape",
          "C-shaped",
          "more O-shaped"
        ],
        [
          "Fixation",
          "firmly attached to capsule and medial collateral ligament",
          "not fixed to the lateral ligaments"
        ],
        [
          "Mobility",
          "less mobile",
          "more mobile"
        ]
      ],
      "rootsTitle": "Attachments and meniscal roots",
      "rootsText": "The attachments should be considered separately: femoral gliding contact with the condyles and tibial anchoring through the meniscal roots.",
      "rootsItems": [
        {
          "title": "Femoro-meniscal contact",
          "text": "The menisci articulate with the femoral condyles; their proximal surface is convex."
        },
        {
          "title": "Tibial anchoring",
          "text": "Firm anchoring to the tibial plateau is provided by the meniscal roots at the anterior and posterior horn of each meniscus."
        }
      ],
      "imageAlt": "Schematic of both menisci on the tibial plateau with anterior and posterior root attachments; C-shaped medially and O-shaped laterally.",
      "imageCaption": "Anterior and posterior root attachments of both menisci. Schematic from MSK.pdf, physical p.44 (printed p.43).",
      "key": "The medial meniscus is more firmly attached and therefore less mobile. This can contribute to injury patterns, but does not determine them on its own."
    },
    "vascular": {
      "title": "Vascular supply and healing potential",
      "lead": "Vascularity decreases from the peripheral to the inner meniscal zone.",
      "zones": [
        {
          "name": "Red zone · peripheral zone",
          "range": "outer third",
          "status": "vascularized",
          "therapy": "more favorable, but not guaranteed, healing potential"
        },
        {
          "name": "Red-white zone · middle zone",
          "range": "middle third",
          "status": "variable vascularity",
          "therapy": "variable potential"
        },
        {
          "name": "White zone · inner zone",
          "range": "inner third near the free edge",
          "status": "generally avascular",
          "therapy": "lower, not necessarily absent, healing potential"
        }
      ],
      "tableHeaders": [
        "Zone",
        "Location",
        "Vascularity"
      ],
      "tableRows": [
        [
          "Red zone",
          "outer third",
          "vascularized"
        ],
        [
          "Red-white zone",
          "middle third",
          "variable"
        ],
        [
          "White zone",
          "inner third",
          "generally avascular"
        ]
      ],
      "imageAlt": "Schematic of the medial and lateral menisci with an outer vascularized zone, a middle zone with variable vascularity, and an inner usually avascular zone.",
      "imageCaption": "Schematic vascular zones, not patient imaging. MSK.pdf, physical p.45 (printed p.44); boundaries should not be read as fixed distances.",
      "key": "The zone is a broad vascularity pattern. Repairability and healing also depend on tear pattern, tissue, age and clinical context; a fixed distance alone does not determine them."
    }
  },
  "fa": {
    "keyLabel": "نکته مهم",
    "anatomy": {
      "title": "آناتومی و خون‌رسانی",
      "lead": "منیسک‌ها ساختارهای فیبروکارتیلاژی بین کندیل‌های فمور و پلاتوی تیبیا هستند. دو منیسک وجود دارد: منیسک داخلی و منیسک خارجی. آن‌ها تطابق مفصلی را بهتر می‌کنند، نیرو را پخش می‌کنند و مانند ضربه‌گیر عمل می‌کنند.",
      "tableHeaders": [
        "ویژگی",
        "منیسک داخلی",
        "منیسک خارجی"
      ],
      "tableRows": [
        [
          "شکل",
          "C شکل",
          "بیشتر O شکل"
        ],
        [
          "تثبیت",
          "به کپسول مفصلی و رباط جانبی داخلی متصل است",
          "به رباط‌های خارجی متصل نیست"
        ],
        [
          "تحرک",
          "کم‌تحرک",
          "متحرک‌تر"
        ]
      ],
      "rootsTitle": "اتصالات و ریشه‌های منیسک",
      "rootsText": "اتصالات بهتر است جداگانه بررسی شوند: تماس لغزشی با کندیل‌های فمور و اتصال محکم به تیبیا از طریق ریشه‌های منیسک.",
      "rootsItems": [
        {
          "title": "تماس فمورو-منیسکال",
          "text": "منیسک‌ها با کندیل‌های فمور مفصل می‌شوند و سطح پروگزیمال آن‌ها محدب است."
        },
        {
          "title": "اتصال به تیبیا",
          "text": "اتصال محکم به پلاتوی تیبیا از طریق ریشه‌های منیسک در شاخ قدامی و خلفی هر منیسک انجام می‌شود."
        }
      ],
      "imageAlt": "شماتیک هر دو منیسک روی پلاتوی تیبیا با اتصال ریشه قدامی و خلفی؛ C شکل در سمت داخلی و O شکل در سمت خارجی.",
      "imageCaption": "اتصال ریشه قدامی و خلفی هر دو منیسک. شماتیک از MSK.pdf، صفحهٔ PDF ۴۴ (چاپی ۴۳).",
      "key": "اتصال محکم‌تر منیسک داخلی تحرک آن را کاهش می‌دهد. این تفاوت می‌تواند بر الگوی آسیب اثر بگذارد، اما به‌تنهایی تعیین‌کننده نیست."
    },
    "vascular": {
      "title": "خون‌رسانی و پتانسیل ترمیم",
      "lead": "خون‌رسانی از ناحیه محیطی به سمت بخش داخلی منیسک کاهش می‌یابد.",
      "zones": [
        {
          "name": "ناحیه قرمز · ناحیه محیطی",
          "range": "یک‌سوم خارجی",
          "status": "دارای عروق",
          "therapy": "پتانسیل ترمیم بیشتر، اما تضمین‌نشده"
        },
        {
          "name": "ناحیه قرمز-سفید · ناحیه میانی",
          "range": "یک‌سوم میانی",
          "status": "خون‌رسانی متغیر",
          "therapy": "پتانسیل متغیر"
        },
        {
          "name": "ناحیه سفید · ناحیه داخلی",
          "range": "یک‌سوم داخلی نزدیک لبه آزاد",
          "status": "معمولاً بدون عروق",
          "therapy": "پتانسیل کمتر، نه لزوماً صفر"
        }
      ],
      "tableHeaders": [
        "ناحیه",
        "محل",
        "خون‌رسانی"
      ],
      "tableRows": [
        [
          "قرمز",
          "یک‌سوم خارجی",
          "دارای عروق"
        ],
        [
          "قرمز-سفید",
          "یک‌سوم میانی",
          "متغیر"
        ],
        [
          "سفید",
          "یک‌سوم داخلی",
          "معمولاً بدون عروق"
        ]
      ],
      "imageAlt": "شماتیک منیسک داخلی و خارجی با ناحیه محیطی دارای عروق، ناحیه میانی با خون‌رسانی متغیر و ناحیه داخلی که معمولاً بدون عروق است.",
      "imageCaption": "شماتیک نواحی عروقی، نه تصویر بیمار. MSK.pdf، صفحهٔ PDF ۴۵ (چاپی ۴۴)؛ مرزها فاصله‌های ثابت نیستند.",
      "key": "این ناحیه فقط الگوی کلی عروق را توصیف می‌کند. ترمیم‌پذیری و بهبود به شکل پارگی، کیفیت بافت، سن و شرایط بالینی هم بستگی دارد؛ فاصله ثابت به‌تنهایی تعیین‌کننده نیست."
    }
  }
}

export default function MeniscusAnatomy({ lang }) {
  const copy = anatomyCopy[lang] || anatomyCopy.de
  return <>
    <Table headers={copy.anatomy.tableHeaders} rows={copy.anatomy.tableRows} />
    <div className={`${styles.splitGrid} ${contentStyles.rootsGrid}`}>
      <div className={styles.card}>
        <h3>{copy.anatomy.rootsTitle}</h3>
        {copy.anatomy.rootsItems ? (
          <div className={styles.plainList}>
            {copy.anatomy.rootsItems.map(item => (
              <p key={item.title}>
                <strong>{item.title}</strong>
                {item.text}
              </p>
            ))}
          </div>
        ) : (
          <p>{copy.anatomy.rootsText}</p>
        )}
      </div>
      <ImageFigure src="/meniskus/anatomy-roots.png" alt={copy.anatomy.imageAlt} caption={copy.anatomy.imageCaption} />
    </div>
    <Callout label={copy.keyLabel}>{copy.anatomy.key}</Callout>

    <div className={styles.subSectionBlock}>
      <h3 className={styles.subSectionTitle}>{copy.vascular.title}</h3>
      <p className={styles.subSectionLead}>{copy.vascular.lead}</p>
      <div className={contentStyles.vascularLayout}>
      <div className={styles.zoneGrid}>
        {copy.vascular.zones.map((zone, index) => (
          <div key={zone.name} className={`${styles.zoneCard} ${styles[`zone${index + 1}`]}`}>
            <h3>{zone.name}</h3>
            <span>{zone.range}</span>
            <p>{zone.status}</p>
            <small>{zone.therapy}</small>
          </div>
        ))}
      </div>
        <ImageFigure src="/meniskus/vascular-zones.png" alt={copy.vascular.imageAlt} caption={copy.vascular.imageCaption} />
      </div>
      <Callout label={copy.keyLabel}>{copy.vascular.key}</Callout>
    </div>
  </>
}

export function AnatomyWithLead({ lang }) {
  const { anatomy } = anatomyCopy[lang] || anatomyCopy.de
  return <>
    {anatomy.lead.split('\n\n').map(text => <p key={text} className={styles.sectionLead}>{text}</p>)}
    <MeniscusAnatomy lang={lang} />
  </>
}
