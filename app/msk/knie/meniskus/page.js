'use client'

import TeachingRows from '@/components/lesson-template/TeachingRows'
import MeniscusAnatomy, { anatomyCopy, styles, SectionIcon, Table, Callout, ImageFigure } from './MeniscusAnatomy'


import LegacyLessonMigration from '@/components/lesson-template/LegacyLessonMigration'
import { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Link from 'next/link'
import { useLanguage } from '@/providers/LanguageProvider'
import { useLessonReadStatus } from '@/hooks/useLessonReadStatus'
import { usePersistedSectionProgress } from '@/hooks/usePersistedSectionProgress'
import { TEAR_CASE_FRAMES } from './tearCaseFrames'
import LessonCaseGallery from '@/components/LessonCaseGallery'
import MeniscusTextLesson from '@/app/andarun/test/MeniscusTextLesson'
import TearTypeExplorer from './TearTypeExplorer'
import LotyschClassification from './LotyschClassification'
import { DiscoidComparison, DiscoidMriSchematics } from './DiscoidSchematics'
import template from '@/components/LessonTemplate.module.css'
import contentStyles from './content.module.css'
import { MENISCUS_PDF_P53_P56 } from '@/data/meniscusPdfAddendum'
import { MENISCUS_PDF_GAP_ADDENDUM } from '@/data/meniscusPdfGapAddendum'

const TEAR_CASES = [
  { id: 'horizontal', caseId: 146646, study: 'https://radiopaedia.org/cases/146646/studies/122223', contributor: "Seamus O'Flaherty", sequence: 'Sagittal · PD fat sat', initialFrame: 13, frames: TEAR_CASE_FRAMES.horizontal },
  { id: 'longitudinal', caseId: 59153, study: 'https://radiopaedia.org/cases/59153/studies/66472', contributor: 'Henry Knipe', sequence: 'Sagittal · PD fat sat', initialFrame: 16, frames: TEAR_CASE_FRAMES.longitudinal },
  { id: 'radial', caseId: 160533, study: 'https://radiopaedia.org/cases/160533/studies/131329', contributor: 'Yahya Baba', sequence: 'Axial · PD fat sat', initialFrame: 26, frames: TEAR_CASE_FRAMES.radial },
  { id: 'flap', caseId: 17834, study: 'https://radiopaedia.org/cases/17834/studies/17601', contributor: 'Roberto Schubert', sequence: 'Coronal · STIR', initialFrame: 7, frames: TEAR_CASE_FRAMES.flap },
  { id: 'bucket', caseId: 29250, study: 'https://radiopaedia.org/cases/29250/studies/29664', contributor: 'Muhammad Essam', sequence: 'Sagittal · PD', initialFrame: 15, frames: TEAR_CASE_FRAMES.bucket },
]

const CONTENT = {
  "de": {
    "toc": "Lernpfad",
    "breadcrumbMsk": "Muskuloskelettales",
    "breadcrumbCurrent": "Knie · Meniskus",
    "title": "Meniskus",
    "subtitle": "Grundlagen, Anatomie, MRT-Diagnostik und sichere Risskriterien",
    "sourceLabel": "Dr. Zia",
    "keyLabel": "Merke",
    "caveLabel": "CAVE",
    "mcqTitle": "MCQs zum Meniskus",
    "mcqDesc": "Passende Prüfungsfragen zu Anatomie, MRT-Grading und Rissdiagnostik.",
    "mcqCta": "MCQs starten",
    "actionMcq": "MCQ",
    "actionFall": "Fallbeispiele",
    "actionFallStatus": "2 Fälle",
    "actionFlash": "Flashcards",
    "openCase": "Bild direkt in Radiopaedia öffnen",
    "zoomImage": "Bild vergrößern",
    "aiImageNotice": "Mit KI erstellt",
    "closePreview": "Vorschau schließen",
    "sections": [
      {
        "id": "anatomie",
        "label": "Anatomie und Vaskularisation",
        "icon": "🦴"
      },
      {
        "id": "mrt",
        "label": "MRT-Diagnostik und Risskriterien",
        "icon": "🩻"
      },
      {
        "id": "grading",
        "label": "Lotysch-Klassifikation",
        "icon": "📊"
      },
      {
        "id": "risstypen",
        "label": "Risstypen",
        "icon": "🧩"
      },
      {
        "id": "discoider",
        "label": "Discoider Meniskus",
        "icon": "🔵"
      },
      {
        "id": "therapie",
        "label": "Therapieprinzip",
        "icon": "🧵"
      },
      {
        "id": "lernvideo",
        "label": "Lernvideo",
        "icon": "▶️"
      }
    ],
    "heroCards": [
      {
        "value": "2 Schichten",
        "label": "Two-slice-touch-Regel",
        "text": "Wiederholter Oberflächenkontakt erhöht die Sicherheit. Ein eindeutiger morphologischer Defekt kann auch ohne Zwei-Bild-Kontakt einen Riss belegen."
      },
      {
        "value": "Signal + Form",
        "label": "Risskriterien gemeinsam prüfen",
        "text": "Oberflächenkontakt und Formdefekt sind ergänzende Befunde. Intrameniskales Signal allein beweist weder Riss noch Operationsbedarf."
      },
      {
        "value": "Erhalt",
        "label": "Save the Meniscus",
        "text": "Wenn möglich reparieren und Meniskusgewebe bewahren statt resezieren."
      }
    ],
    "basics": {
      "title": "Kniegelenk · Meniskus · Grundlagen",
      "lead": "Die Menisken sind fibrocartilaginäre Strukturen zwischen Femurkondylen und Tibiaplateau. Es gibt zwei Menisken: den Innenmeniskus und den Außenmeniskus. Beide verbessern die Gelenkkongruenz, verteilen die Last und wirken als Stoßdämpfer. Für die MRT-Befundung sind Form, Fixierung, Durchblutung und Oberflächenkontakt des Signals entscheidend.",
      "bullets": [
        "Innenmeniskus: C-förmig, kapsel- und MCL-fixiert, deutlich weniger mobil.",
        "Außenmeniskus: eher O-förmig, nicht an das laterale Kollateralband fixiert, beweglicher.",
        "Die tibiale Verankerung erfolgt über Meniskuswurzeln am Vorder- und Hinterhorn."
      ]
    },
    ...anatomyCopy.de,
    "mri": {
      "title": "MRT-Diagnostik und sichere Risskriterien",
      "lead": "Ein Knie-MRT wird in drei orthogonalen Ebenen beurteilt. Das Basisprotokoll enthält T1-gewichtete und flüssigkeitssensitive Bilder; die konkrete Sequenzwahl hängt vom lokalen Protokoll ab.",
      "protocol": [
        {
          "name": "T1-gewichtet",
          "text": "Teil des Basisprotokolls; ergänzt die Beurteilung von Knochenmark und Anatomie."
        },
        {
          "name": "Flüssigkeitssensitiv",
          "text": "Zeigt unter anderem Knochenmarködem und weitere flüssigkeitsreiche Veränderungen. PD-gewichtete Sequenzen sind eine verbreitete Protokolloption."
        }
      ],
      "normalTitle": "Normalbefund",
      "normalText": "Normaler Meniskus ist überwiegend signalarm. Die Hörner erscheinen sagittal dreieckig, der Corpus auf peripheren Schichten als Bow-tie."
    },
    "grading": {
      "title": "Lotysch-Klassifikation",
      "lead": "Das historische Signalgrading beschreibt das MRT-Signalmuster.\nFür den klinischen Befund sind Oberflächenkontakt, morphologischer Defekt und Rissgeometrie hilfreicher als die Zahl allein. Eine Histologie oder Reparabilität wird daraus nicht sicher abgeleitet.",
      "sourceCrossReference": "MSK.pdf, PDF-S. 46 (Druck-S. 45), bezeichnet komplexe, mehrdimensionale, mazerierte oder dislozierte Morphologie als „Stoller Grad IV“. Das ist eine separate, quellenspezifische Morphologiebezeichnung und keine Erweiterung des hier gezeigten Lotysch-Signalgradings 0–III; dort beschreibt Grad III den Kontakt des Signals zur Gelenkoberfläche.\nEine 1:1-Zuordnung zum separat gezeigten Jerosch-Erweiterungsgrad IV wird nicht behauptet.",
      "lotyschTitle": "Einfaches Modell: Grad 0 bis III",
      "simpleHeaders": [
        "Grad",
        "MRT-Signal",
        "Einordnung",
        "Grenze"
      ],
      "simpleRows": [
        [
          "0",
          "Homogen signalarm",
          "Normales Signalmuster",
          "Gesamtform mitprüfen"
        ],
        [
          "I",
          "Fokal, ohne Oberflächenkontakt",
          "Intrameniskale Signaländerung",
          "Kein sicherer Rissnachweis"
        ],
        [
          "II",
          "Linear/ausgedehnt, Kontakt nicht sicher reproduziert",
          "Intrameniskale Signaländerung",
          "Morphologie und vollständige Serie prüfen"
        ],
        [
          "III",
          "Signal erreicht eine Gelenkoberfläche",
          "Oberflächenkontakt unterstützt Riss",
          "Kontakt reproduzieren; Formdefekt mitbeurteilen"
        ]
      ],
      "extendedTitle": "Lotysch-Klassifikation",
      "tableHeaders": [
        "Grad",
        "Morphologie",
        "Oberflächenkontakt",
        "Klinische Bedeutung"
      ],
      "tableRows": [
        [
          "1",
          "punktförmige oder kleine fokale Signalsteigerung",
          "kein Kontakt",
          "Intrameniskale Signaländerung; kein sicherer Rissnachweis"
        ],
        [
          "2a",
          "lineare Signalsteigerung",
          "kein Kontakt",
          "kein sicherer Rissnachweis"
        ],
        [
          "2b",
          "lineare Signalsteigerung",
          "Kontakt auf einem einzelnen Bild",
          "inkonklusiv für echten Riss"
        ],
        [
          "2c",
          "keilförmige oder globuläre Signalsteigerung",
          "kein eindeutiger Kontakt",
          "Ein okkulter Riss ist möglich; Signal allein beweist ihn nicht"
        ],
        [
          "3",
          "Pathologische Signalsteigerung",
          "Kontakt zu mindestens einer Gelenkoberfläche; wiederholter Nachweis erhöht Sicherheit",
          "Rissverdächtiges Oberflächensignal; mit Morphologie und vollständiger Serie abgleichen"
        ]
      ],
      "key": "Im Befund Kontakt, Formdefekt und Geometrie beschreiben. Nicht surfacierendes Signal allein beweist keinen Riss; ein klarer morphologischer Defekt kann unabhängig vom Signalgrad relevant sein."
    },
    "tear": {
      "title": "MRT-Kriterien für einen Meniskusriss",
      "lead": "Oberflächenkontakt und ein eindeutiger morphologischer Defekt liefern ergänzende Risskriterien. Nicht alle Zeichen müssen gleichzeitig vorliegen. Die vollständige Serie hilft, Partialvolumen und anatomische Varianten auszuschließen.",
      "cave": "Ein reiner intrameniskaler Signalanstieg reicht nicht aus, um einen Meniskusriss sicher zu diagnostizieren.",
      "criteria": [
        {
          "title": "Kontakt zum Gelenkflächenrand",
          "text": "Das pathologisch erhöhte Signal erreicht die superiore oder inferiore Meniskusoberfläche."
        },
        {
          "title": "Deformität",
          "text": "Ein eindeutiger Defekt, fehlendes Meniskusgewebe oder ein direkt verfolgbares disloziertes Fragment unterstützt einen Riss. Varianten und Voroperationen berücksichtigen."
        },
        {
          "title": "Two-slice-touch-Regel",
          "text": "Oberflächenkontakt auf mindestens zwei Bildern erhöht die diagnostische Sicherheit. Einzelbildkontakt ohne bestätigenden Formdefekt bleibt inkonklusiv; ein klarer Defekt benötigt nicht zwingend zwei Kontaktbilder."
        }
      ]
    },
    "tearTypes": {
      "title": "Risstypen",
      "lead": "Rissgeometrie, Lokalisation und Ausdehnung beschreiben; dislozierte Fragmente direkt verfolgen. Diese Angaben unterstützen die klinische Planung, bestimmen aber nicht allein Therapie oder Reparabilität.",
      "caseIntro": "Fünf echte MRT-Sequenzen: Mit Mausrad, Pfeiltasten oder Regler durch die Schichten blättern; auf dem Handy seitlich wischen.",
      "caseOpen": "Originalfall auf Radiopaedia ↗",
      "caseItems": {
        "longitudinal": {
          "title": "Längsriss",
          "sign": "Vertikale, zur Meniskusperipherie parallele Risslinie."
        },
        "radial": {
          "title": "Radiärriss",
          "sign": "Kompletter radiärer Riss der medialen Hinterwurzel, axial dargestellt."
        },
        "horizontal": {
          "title": "Horizontalriss",
          "sign": "Horizontalriss an Corpus und Hinterhorn des Innenmeniskus; begleitende ACL-Läsion."
        },
        "bucket": {
          "title": "Korbhenkelriss",
          "sign": "Disloziertes Fragment mit Doppel-PCL- und fehlendem Bow-tie-Zeichen."
        },
        "flap": {
          "title": "Lappenriss",
          "sign": "Nach inferior verlagerter Meniskuslappen im medialen Kompartiment."
        }
      },
      "tableHeaders": [
        "Risstyp",
        "Geometrie",
        "MRT-Zeichen",
        "Klinische Einordnung"
      ],
      "tableRows": [
        [
          "Längsriss",
          "vertikal, parallel zur Peripherie",
          "Risslinie entlang der zirkumferenten Fasern",
          "Periphere Lage kann Erhaltung begünstigen; Gewebe und Klinik mitprüfen"
        ],
        [
          "Radiärriss",
          "vom freien Rand quer zu den Ringfasern",
          "Cleft; bei voller Breite ggf. Ghost-Zeichen",
          "Breite/Tiefe und Wurzelabstand angeben"
        ],
        [
          "Horizontalriss",
          "parallel zum Tibiaplateau",
          "Trennung oberer/unterer Anteile, ggf. parameniskale Zyste",
          "Bei degenerativen Beschwerden ohne Blockade aktive konservative Optionen prüfen"
        ],
        [
          "Korbhenkelriss",
          "dislozierter longitudinal-vertikaler Riss",
          "Fragment im Interkondylärraum; Doppel-PCL/fehlendes Bow-tie möglich",
          "Bei echter Blockade dringliche orthopädische Beurteilung"
        ],
        [
          "Lappenriss",
          "teilweise angehefteter Meniskusflap",
          "Fragmentlage und Entnahmeort nachvollziehen",
          "Symptomatik und Gewebequalität bestimmen die klinische Entscheidung mit"
        ]
      ],
      "caveTitle": "CAVE – Korbhenkelriss",
      "caveText": "Doppel-PCL- und fehlendes Bow-tie-Zeichen können auf einen Korbhenkelriss hinweisen. Das dislozierte Fragment direkt nachweisen. Bei mechanisch blockiertem Knie ist eine dringliche orthopädische Beurteilung erforderlich."
    },
    "cases": {
      "title": "Fallbeispiele",
      "lead": "Mit Mausrad oder Slider direkt durch die gezeigte MRT-Sequenz blättern.",
      "items": [
        {
          "title": "Globuläres Signal im Hinterhorn des lateralen Meniskus ohne sicheren Oberflächenkontakt bei discoidem Meniskus.",
          "label": "Grad 2c",
          "tags": [
            "Discoider Meniskus"
          ],
          "meta": "PD-Wichtung · sagittal · mukoide Degeneration · hohes Risiko für okkulten Riss",
          "sequence": "Sagittal · PD fat sat",
          "caseId": "case-75168",
          "frameCount": 18,
          "frameExt": "jpeg",
          "initialFrame": 8,
          "url": "https://radiopaedia.org/cases/75168/studies/86248#t=im&v1i=52196174&v1z=1&v2i=52196277&v2z=1&v3i=52196234&v3z=1&v4i=52196213&v4z=1",
          "credit": "Case courtesy of Ammar Haouimi, Radiopaedia.org · rID: 75168"
        },
        {
          "title": "Lineares Signal im Hinterhorn des medialen Meniskus mit Oberflächenkontakt auf nur einer Schicht bei discoidem Meniskus.",
          "label": "Grad 2b",
          "tags": [
            "Discoider Meniskus"
          ],
          "meta": "STIR · koronal · inkonklusiv · kein sicherer Grad-3-Riss",
          "sequence": "Koronal · STIR",
          "caseId": "case-14060-coronal-stir",
          "frameCount": 7,
          "frameExt": "jpg",
          "initialFrame": 3,
          "url": "https://radiopaedia.org/cases/14060/studies/13900#t=im&v1i=1118538&v1z=1&v2i=1118592&v2z=1",
          "credit": "Case courtesy of Roberto Schubert, Radiopaedia.org · rID: 14060"
        }
      ],
      "key": "Fallbeispiele sind besonders hilfreich, weil nicht jede intrameniskale Signalsteigerung automatisch ein Meniskusriss ist."
    },
    "discoid": {
      "title": "Discoider Meniskus",
      "lead": "Der discoide Meniskus ist eine angeborene anatomische Variante mit übermäßig breitem, scheibenförmigem Meniskuskörper.\n\nEr betrifft fast ausschließlich den Außenmeniskus und reißt häufiger als ein normal geformter Meniskus.",
      "stats": [
        {
          "value": "4,5 %",
          "label": "MRT-Befundhäufigkeit",
          "text": "in einer retrospektiven Serie von 1.250 Knie-MRTs; keine jährliche Inzidenz"
        },
        {
          "value": "~50 %",
          "label": "bilateral",
          "text": "nicht selten beidseitig vorhanden"
        },
        {
          "value": "fast ausschließlich",
          "label": "Außenmeniskus",
          "qualitative": true
        }
      ],
      "overviewHeaders": [
        "Parameter",
        "Wert"
      ],
      "overviewRows": [
        [
          "Betroffener Meniskus",
          "fast ausschließlich Außenmeniskus"
        ],
        [
          "Seitenverteilung",
          "bilateral in etwa 50 % der Fälle"
        ],
        [
          "Geschlecht",
          "keine klare Präferenz"
        ],
        [
          "Prävalenz",
          "höher in asiatischen Populationen beschrieben"
        ],
        [
          "Rissrisiko",
          "erhöht gegenüber normalem Meniskus"
        ]
      ],
      "childTitle": "Klinisches Leitsymptom bei Kindern",
      "childText": "Knieschnappen oder ein „Snapping Knee“ bei Kindern sollte an einen discoiden Außenmeniskus denken lassen.",
      "mriTitle": "MRT-Kriterien",
      "mriHeaders": [
        "Ebene",
        "Kriterium",
        "Schwellenwert"
      ],
      "mriRows": [
        [
          "Koronal",
          "absolute Meniskusbreite",
          "≥ 15 mm"
        ],
        [
          "Koronal",
          "minimale Meniskusbreite / maximale Tibiabreite (Samoto)",
          "≥ 20 %"
        ],
        [
          "Sagittal, historisch",
          "Drei-Bow-tie-Regel bei älteren dickschichtigen Protokollen",
          "Bei modernen dünnen Schichten nicht diagnostisch verwenden"
        ]
      ],
      "sagittalTitle": "Sagittales Zeichen",
      "sagittalText": "Die Zahl kontinuierlicher Bow-ties hängt von Schichtdicke und Meniskusgröße ab. Bei modernen dünnen Schichten die Drei-Bow-tie-Regel verlassen und die mittlere koronale Corpusbreite beurteilen. Samoto beschrieb zusätzlich ein sagittales Verhältnis (Summe der Vorder-/Hinterhornbreiten zum maximalen Meniskusdurchmesser) ≥75 %.",
      "treatmentHeaders": [
        "Situation",
        "Vorgehen"
      ],
      "treatmentRows": [
        [
          "asymptomatischer Zufallsbefund",
          "konservativ, keine Intervention nötig"
        ],
        [
          "symptomatisch ohne Riss",
          "konservativ; bei Versagen arthroskopische Saucerisation"
        ],
        [
          "discoider Meniskus mit Riss",
          "Meniskusrefixation plus ggf. partielle Resektion"
        ],
        [
          "irreparabel / schwere Destruktion",
          "Teil- oder Totalmeniskektomie nur als letzte Option"
        ]
      ],
      "key": "Aktuelles Hauptkriterium: Corpusbreite ≥ 15 mm auf einer mittleren koronalen Schicht. Das klassische Drei-Schichten-Zeichen ist bei dünneren MRT-Schichten kein eigenständiges Diagnosekriterium.",
      "cave": "Das klassische Drei-Schichten-Zeichen ist bei dünneren MRT-Schichten kein eigenständiges Diagnosekriterium."
    },
    "therapy": {
      "title": "Therapieprinzip: Save the Meniscus",
      "titlePrefix": "Therapieprinzip",
      "saveText": "Save the Meniscus",
      "lead": "Der MRT-Befund unterstützt die klinische Entscheidung, legt aber Operation oder Reparabilität nicht allein fest.\nBei degenerativen Beschwerden ohne echte Blockade ist ein strukturiertes Übungsprogramm eine begründete erste Option. Wenn eine Operation indiziert ist, möglichst viel funktionelles Meniskusgewebe erhalten.",
      "tableHeaders": [
        "Situation",
        "Prinzip"
      ],
      "tableRows": [
        [
          "Degenerative Beschwerden ohne echte Blockade",
          "Aktive konservative Therapie, z. B. angeleitetes Übungsprogramm; Verlauf klinisch bewerten"
        ],
        [
          "Akuter isolierter Riss mit klinischer Operationsindikation",
          "Erhaltungs- und Reparaturoptionen anhand von Gewebe und Morphologie prüfen"
        ],
        [
          "Mechanisch relevantes, intraoperativ nicht reparables Fragment",
          "Falls Resektion erforderlich: funktionelles Gewebe möglichst weitgehend erhalten"
        ]
      ],
      "key": "So viel Meniskus wie möglich erhalten, so wenig wie nötig resezieren."
    },
    "video": {
      "title": "Lernvideo",
      "text": "Das Lernvideo zum Thema Meniskus ist jetzt auf YouTube verfügbar.",
      "cta": "Video auf YouTube ansehen",
      "url": "https://youtu.be/L03fPcRZm_o?si=RzNDyM-Fmtig8I10"
    }
  },
  "en": {
    "toc": "Learning path",
    "breadcrumbMsk": "Musculoskeletal",
    "breadcrumbCurrent": "Knee · Meniscus",
    "title": "Meniscus",
    "subtitle": "Basics, anatomy, MRI diagnosis and reliable tear criteria",
    "sourceLabel": "Dr. Zia",
    "keyLabel": "Key point",
    "caveLabel": "Caution",
    "mcqTitle": "Meniscus MCQs",
    "mcqDesc": "Exam questions on anatomy, MRI grading and tear diagnosis.",
    "mcqCta": "Start MCQs",
    "actionMcq": "MCQ",
    "actionFall": "Case studies",
    "actionFallStatus": "2 cases",
    "actionFlash": "Flashcards",
    "openCase": "Open image directly in Radiopaedia",
    "zoomImage": "Enlarge image",
    "aiImageNotice": "Created with AI",
    "closePreview": "Close preview",
    "sections": [
      {
        "id": "anatomie",
        "label": "Anatomy and vascular supply",
        "icon": "🦴"
      },
      {
        "id": "mrt",
        "label": "MRI diagnosis and tear criteria",
        "icon": "🩻"
      },
      {
        "id": "grading",
        "label": "Lotysch classification",
        "icon": "📊"
      },
      {
        "id": "risstypen",
        "label": "Tear types",
        "icon": "🧩"
      },
      {
        "id": "discoider",
        "label": "Discoid meniscus",
        "icon": "🔵"
      },
      {
        "id": "therapie",
        "label": "Treatment principle",
        "icon": "🧵"
      },
      {
        "id": "lernvideo",
        "label": "Learning video",
        "icon": "▶️"
      }
    ],
    "heroCards": [
      {
        "value": "2 slices",
        "label": "Two-slice-touch rule",
        "text": "Repeated surface contact increases confidence. A definite morphological defect can establish a tear without two-image contact."
      },
      {
        "value": "Signal + shape",
        "label": "Assess tear criteria together",
        "text": "Surface contact and morphological defects provide complementary evidence. Intrasubstance signal alone proves neither a tear nor a need for surgery."
      },
      {
        "value": "Preserve",
        "label": "Save the Meniscus",
        "text": "Repair and preserve meniscal tissue whenever possible instead of resection."
      }
    ],
    "basics": {
      "title": "Knee joint · Meniscus · Basics",
      "lead": "The menisci are fibrocartilaginous structures between the femoral condyles and the tibial plateau. There are two menisci: the medial and the lateral meniscus. Both improve joint congruity, distribute load and act as shock absorbers. For MRI reporting, shape, fixation, vascularity and surface contact of signal are central.",
      "bullets": [
        "Medial meniscus: C-shaped, fixed to the capsule and MCL, therefore much less mobile.",
        "Lateral meniscus: more O-shaped, not attached to the lateral collateral ligament, therefore more mobile.",
        "Tibial anchoring is provided by the meniscal roots at the anterior and posterior horns."
      ]
    },
    ...anatomyCopy.en,
    "mri": {
      "title": "MRI diagnosis and reliable tear criteria",
      "lead": "Knee MRI is assessed in three orthogonal planes. The basic protocol includes T1-weighted and fluid-sensitive images; exact sequence selection depends on the local protocol.",
      "protocol": [
        {
          "name": "T1-weighted",
          "text": "Part of the basic protocol; complements assessment of bone marrow and anatomy."
        },
        {
          "name": "Fluid-sensitive",
          "text": "Shows bone marrow edema and other fluid-rich changes. PD-weighted sequences are a common protocol option."
        }
      ],
      "normalTitle": "Normal appearance",
      "normalText": "Normal meniscus is predominantly low signal. The horns appear triangular sagittally and the body forms a bowtie on peripheral slices."
    },
    "grading": {
      "title": "Lotysch classification",
      "lead": "Historical signal grading describes the MRI signal pattern.\nSurface contact, morphological defects and tear geometry are more useful in clinical reports than a number alone. Histology or repairability cannot be reliably inferred from it.",
      "sourceCrossReference": "MSK.pdf, physical p.46 (printed p.45), labels complex, multi-plane, macerated or displaced morphology “Stoller grade IV”. This is a separate, source-specific morphology label, not an extension of the Lotysch signal grading shown here (grades 0–III); grade III in that system describes signal reaching an articular surface.\nNo one-to-one mapping to the separately shown Jerosch extension grade IV is claimed.",
      "lotyschTitle": "Simple model: grades 0 to III",
      "simpleHeaders": [
        "Grade",
        "MRI signal",
        "Interpretation",
        "Limitation"
      ],
      "simpleRows": [
        [
          "0",
          "Homogeneous low signal",
          "Normal signal pattern",
          "Also assess overall shape"
        ],
        [
          "I",
          "Focal, without surface contact",
          "Intrasubstance signal alteration",
          "No definite tear demonstrated"
        ],
        [
          "II",
          "Linear/extensive; contact not reliably reproduced",
          "Intrasubstance signal alteration",
          "Assess morphology and the complete series"
        ],
        [
          "III",
          "Signal reaches an articular surface",
          "Surface contact supports a tear",
          "Reproduce contact; also assess morphological defects"
        ]
      ],
      "extendedTitle": "Lotysch classification",
      "tableHeaders": [
        "Grade",
        "Morphology",
        "Surface contact",
        "Clinical significance"
      ],
      "tableRows": [
        [
          "1",
          "punctate or small focal signal increase",
          "no contact",
          "Intrasubstance signal alteration; no definite tear demonstrated"
        ],
        [
          "2a",
          "linear signal increase",
          "no contact",
          "no definite tear demonstrated"
        ],
        [
          "2b",
          "linear signal increase",
          "contact on a single image",
          "inconclusive for a true tear"
        ],
        [
          "2c",
          "wedge-shaped or globular signal increase",
          "no definite contact",
          "An occult tear is possible; signal alone does not establish it"
        ],
        [
          "3",
          "signal increase",
          "Contact with at least one articular surface; repeated demonstration increases confidence",
          "Surfacing signal supporting a tear; correlate with morphology and the complete series"
        ]
      ],
      "key": "Describe surface contact, morphological defects and geometry in the report. Nonsurfacing signal alone does not prove a tear; a clear morphological defect can matter independently of signal grade."
    },
    "tear": {
      "title": "MRI criteria for a meniscal tear",
      "lead": "Surface contact and a definite morphological defect provide complementary tear criteria. Not all signs need to coexist. The complete series helps exclude partial volume and anatomical variants.",
      "cave": "Intrameniscal signal increase alone is not sufficient to confidently diagnose a meniscal tear.",
      "criteria": [
        {
          "title": "Contact with the articular surface",
          "text": "The abnormal high signal reaches the superior or inferior meniscal surface."
        },
        {
          "title": "Deformity",
          "text": "A definite defect, missing meniscal tissue or a directly traceable displaced fragment supports a tear. Consider variants and prior surgery."
        },
        {
          "title": "Two-slice-touch rule",
          "text": "Surface contact on at least two images increases diagnostic confidence. Single-image contact without a supporting morphological defect remains inconclusive; a clear defect does not necessarily require two contact images."
        }
      ]
    },
    "tearTypes": {
      "title": "Tear types",
      "lead": "Describe tear geometry, location and extent; directly trace displaced fragments. These details support clinical planning but do not alone determine treatment or repairability.",
      "caseIntro": "Five real MRI sequences: use the mouse wheel, arrow keys or slider to browse slices; swipe sideways on mobile.",
      "caseOpen": "Original case on Radiopaedia ↗",
      "caseItems": {
        "longitudinal": {
          "title": "Longitudinal tear",
          "sign": "Vertical tear line parallel to the meniscal periphery."
        },
        "radial": {
          "title": "Radial tear",
          "sign": "Complete radial tear of the medial posterior root, shown axially."
        },
        "horizontal": {
          "title": "Horizontal tear",
          "sign": "Horizontal tear of the medial body and posterior horn with a concomitant ACL lesion."
        },
        "bucket": {
          "title": "Bucket-handle tear",
          "sign": "Displaced fragment with double-PCL and absent bow-tie signs."
        },
        "flap": {
          "title": "Flap tear",
          "sign": "Inferiorly displaced meniscal flap in the medial compartment."
        }
      },
      "tableHeaders": [
        "Tear type",
        "Geometry",
        "MRI sign",
        "Clinical relevance"
      ],
      "tableRows": [
        [
          "Longitudinal tear",
          "vertical, parallel to the periphery",
          "Tear line along circumferential fibres",
          "Peripheral location may favour preservation; also assess tissue and clinical context"
        ],
        [
          "Radial tear",
          "from free edge across circumferential fibres",
          "Cleft; full-width defects may show a ghost sign",
          "Specify width/depth and distance from root"
        ],
        [
          "Horizontal tear",
          "parallel to the tibial plateau",
          "Separation of superior/inferior portions, possible parameniscal cyst",
          "For degenerative symptoms without locking, assess active conservative options"
        ],
        [
          "Bucket-handle tear",
          "displaced longitudinal-vertical tear",
          "Intercondylar fragment; possible double-PCL/absent bowtie",
          "True locking warrants urgent orthopaedic assessment"
        ],
        [
          "Flap tear",
          "partially attached meniscal flap",
          "Trace fragment position and donor site",
          "Symptoms and tissue quality contribute to the clinical decision"
        ]
      ],
      "caveTitle": "CAVE – bucket-handle tear",
      "caveText": "A double-PCL or absent bow-tie sign may suggest a bucket-handle tear. Identify the displaced fragment directly. A mechanically locked knee requires urgent orthopaedic assessment."
    },
    "cases": {
      "title": "Cases",
      "lead": "Use the mouse wheel or slider to scroll through each MRI sequence on the page.",
      "items": [
        {
          "title": "Globular signal in the posterior horn of the lateral meniscus without definite surface contact in a discoid meniscus.",
          "label": "Grade 2c",
          "tags": [
            "Discoid meniscus"
          ],
          "meta": "PD-weighted · sagittal · mucoid degeneration · high risk of occult tear",
          "sequence": "Sagittal · PD fat sat",
          "caseId": "case-75168",
          "frameCount": 18,
          "frameExt": "jpeg",
          "initialFrame": 8,
          "url": "https://radiopaedia.org/cases/75168/studies/86248#t=im&v1i=52196174&v1z=1&v2i=52196277&v2z=1&v3i=52196234&v3z=1&v4i=52196213&v4z=1",
          "credit": "Case courtesy of Ammar Haouimi, Radiopaedia.org · rID: 75168"
        },
        {
          "title": "Linear signal in the posterior horn of the medial meniscus with surface contact on only one slice in a discoid meniscus.",
          "label": "Grade 2b",
          "tags": [
            "Discoid meniscus"
          ],
          "meta": "STIR · coronal · inconclusive · not a definite grade-3 tear",
          "sequence": "Coronal · STIR",
          "caseId": "case-14060-coronal-stir",
          "frameCount": 7,
          "frameExt": "jpg",
          "initialFrame": 3,
          "url": "https://radiopaedia.org/cases/14060/studies/13900#t=im&v1i=1118538&v1z=1&v2i=1118592&v2z=1",
          "credit": "Case courtesy of Roberto Schubert, Radiopaedia.org · rID: 14060"
        }
      ],
      "key": "Cases are useful because not every intrameniscal signal abnormality represents a definite meniscal tear."
    },
    "discoid": {
      "title": "Discoid meniscus",
      "lead": "A discoid meniscus is a congenital anatomic variant with an abnormally wide, disc-shaped meniscal body.\n\nIt almost exclusively affects the lateral meniscus and is more prone to tears than a normally shaped meniscus.",
      "stats": [
        {
          "value": "4.5%",
          "label": "MRI finding frequency",
          "text": "in one retrospective series of 1,250 knee MRIs; not annual incidence"
        },
        {
          "value": "~50%",
          "label": "bilateral",
          "text": "not uncommonly present on both sides"
        },
        {
          "value": "almost exclusively",
          "label": "Lateral meniscus",
          "qualitative": true
        }
      ],
      "overviewHeaders": [
        "Parameter",
        "Value"
      ],
      "overviewRows": [
        [
          "Affected meniscus",
          "almost exclusively lateral meniscus"
        ],
        [
          "Side distribution",
          "bilateral in about 50% of cases"
        ],
        [
          "Sex",
          "no clear predilection"
        ],
        [
          "Prevalence",
          "reported to be higher in Asian populations"
        ],
        [
          "Risk of tear",
          "higher than in a normally shaped meniscus"
        ]
      ],
      "childTitle": "Clinical clue in children",
      "childText": "A snapping knee in a child should always raise suspicion for a discoid lateral meniscus.",
      "mriTitle": "MRI criteria",
      "mriHeaders": [
        "Plane",
        "Criterion",
        "Threshold"
      ],
      "mriRows": [
        [
          "Coronal",
          "absolute meniscal width",
          "≥ 15 mm"
        ],
        [
          "Coronal",
          "minimum meniscal width / maximum tibial width (Samoto)",
          "≥ 20%"
        ],
        [
          "Sagittal, historical",
          "Three-bowtie rule in older thick-section protocols",
          "Do not use diagnostically with modern thin sections"
        ]
      ],
      "sagittalTitle": "Sagittal sign",
      "sagittalText": "Continuous bowtie count depends on slice thickness and meniscal size. With modern thin sections, abandon the three-bowtie rule and assess mid-coronal body width. Samoto additionally described a sagittal ratio (summed anterior/posterior horn widths to maximum meniscal diameter) ≥75%.",
      "treatmentHeaders": [
        "Situation",
        "Management"
      ],
      "treatmentRows": [
        [
          "asymptomatic incidental finding",
          "conservative, no intervention needed"
        ],
        [
          "symptomatic without tear",
          "conservative; arthroscopic saucerization if symptoms persist"
        ],
        [
          "discoid meniscus with tear",
          "meniscal repair plus partial resection if needed"
        ],
        [
          "irreparable / severe destruction",
          "partial or total meniscectomy only as last option"
        ]
      ],
      "key": "Current main criterion: body width ≥ 15 mm on a mid-coronal slice. The classic three-slice sign is not a standalone diagnostic criterion on thin-slice MRI.",
      "cave": "The classic three-slice sign is not a standalone diagnostic criterion on thin-slice MRI."
    },
    "therapy": {
      "title": "Treatment concept: Save the meniscus",
      "titlePrefix": "Treatment concept",
      "saveText": "Save the Meniscus",
      "lead": "MRI supports clinical decisions but does not alone establish surgery or repairability.\nFor degenerative symptoms without true locking, structured exercise is a supported initial option. When surgery is indicated, preserve as much functional meniscal tissue as possible.",
      "tableHeaders": [
        "Situation",
        "Principle"
      ],
      "tableRows": [
        [
          "Degenerative symptoms without true locking",
          "Active conservative care, e.g. supervised exercise; reassess clinically"
        ],
        [
          "Acute isolated tear with a clinical surgical indication",
          "Assess preservation and repair options using tissue and morphology"
        ],
        [
          "Mechanically relevant fragment found irreparable intraoperatively",
          "If resection is necessary, preserve as much functional tissue as possible"
        ]
      ],
      "key": "Preserve as much meniscus as possible, resect only as much as necessary."
    },
    "video": {
      "title": "Learning video",
      "text": "The learning video for this meniscus chapter is now available on YouTube.",
      "cta": "Watch on YouTube",
      "url": "https://youtu.be/L03fPcRZm_o?si=RzNDyM-Fmtig8I10"
    }
  },
  "fa": {
    "toc": "مسیر یادگیری",
    "breadcrumbMsk": "اسکلتی-عضلانی",
    "breadcrumbCurrent": "زانو · منیسک",
    "title": "منیسک",
    "subtitle": "مبانی، آناتومی، تشخیص MRI و معیارهای قطعی پارگی",
    "sourceLabel": "Dr. Zia",
    "keyLabel": "نکته مهم",
    "caveLabel": "احتیاط",
    "mcqTitle": "سوالات منیسک",
    "mcqDesc": "سوالات مرتبط با آناتومی، درجه‌بندی MRI و تشخیص پارگی.",
    "mcqCta": "شروع سوالات",
    "actionMcq": "MCQ",
    "actionFall": "موارد بالینی",
    "actionFallStatus": "۲ کیس",
    "actionFlash": "Flashcards",
    "openCase": "باز کردن مستقیم تصویر در Radiopaedia",
    "zoomImage": "بزرگ‌نمایی تصویر",
    "aiImageNotice": "ساخته‌شده با هوش مصنوعی",
    "closePreview": "بستن نمایش بزرگ",
    "sections": [
      {
        "id": "anatomie",
        "label": "آناتومی و خون‌رسانی",
        "icon": "🦴"
      },
      {
        "id": "mrt",
        "label": "تشخیص MRI و معیارهای پارگی",
        "icon": "🩻"
      },
      {
        "id": "grading",
        "label": "طبقه‌بندی Lotysch",
        "icon": "📊"
      },
      {
        "id": "risstypen",
        "label": "انواع پارگی",
        "icon": "🧩"
      },
      {
        "id": "discoider",
        "label": "منیسک دیسکوئید",
        "icon": "🔵"
      },
      {
        "id": "therapie",
        "label": "اصل درمان",
        "icon": "🧵"
      },
      {
        "id": "lernvideo",
        "label": "ویدیوی آموزشی",
        "icon": "▶️"
      }
    ],
    "heroCards": [
      {
        "value": "۲ برش",
        "label": "قانون Two-slice-touch",
        "text": "تماس سطحی تکرارشونده اطمینان را بالا می‌برد. نقص مورفولوژیک واضح می‌تواند حتی بدون تماس در دو تصویر پارگی را نشان دهد."
      },
      {
        "value": "سیگنال + شکل",
        "label": "ارزیابی هم‌زمان معیارهای پارگی",
        "text": "تماس سطحی و نقص شکلی شواهد مکمل‌اند. سیگنال داخل منیسک به‌تنهایی نه پارگی و نه نیاز به جراحی را ثابت می‌کند."
      },
      {
        "value": "حفظ",
        "label": "حفظ منیسک",
        "text": "در صورت امکان ترمیم و حفظ بافت منیسک بر رزکسیون اولویت دارد."
      }
    ],
    "basics": {
      "title": "مفصل زانو · منیسک · مبانی",
      "lead": "منیسک‌ها ساختارهای فیبروکارتیلاژ بین کندیل‌های فمور و پلاتوی تیبیا هستند. دو منیسک وجود دارد: منیسک داخلی و منیسک خارجی. هر دو تطابق مفصلی را بهتر می‌کنند، نیرو را پخش می‌کنند و نقش ضربه‌گیر دارند. در گزارش MRI، شکل، میزان تثبیت، خون‌رسانی و تماس سیگنال با سطح مفصل اهمیت اصلی دارد.",
      "bullets": [
        "منیسک داخلی: C شکل، متصل به کپسول و MCL، بنابراین تحرک کمتر دارد.",
        "منیسک خارجی: بیشتر O شکل، به رباط خارجی متصل نیست و تحرک بیشتری دارد.",
        "اتصال به تیبیا از طریق ریشه‌های منیسک در شاخ قدامی و خلفی انجام می‌شود."
      ]
    },
    ...anatomyCopy.fa,
    "mri": {
      "title": "تشخیص MRI و معیارهای قطعی پارگی",
      "lead": "MRI زانو در سه صفحه عمود بر هم ارزیابی می‌شود. پروتکل پایه شامل تصاویر T1 و تصاویر حساس به مایع است؛ انتخاب دقیق سکانس به پروتکل مرکز بستگی دارد.",
      "protocol": [
        {
          "name": "T1-weighted",
          "text": "بخشی از پروتکل پایه؛ ارزیابی مغز استخوان و آناتومی را تکمیل می‌کند."
        },
        {
          "name": "حساس به مایع",
          "text": "از جمله ادم مغز استخوان و تغییرات پرمایع را نشان می‌دهد. سکانس PD-weighted یکی از گزینه‌های رایج پروتکل است."
        }
      ],
      "normalTitle": "نمای طبیعی",
      "normalText": "منیسک طبیعی عمدتاً کم‌سیگنال است. شاخ‌ها در ساژیتال مثلثی و تنه در برش‌های محیطی شبیه bow-tie دیده می‌شود."
    },
    "grading": {
      "title": "طبقه‌بندی Lotysch",
      "lead": "درجه‌بندی تاریخی سیگنال الگوی MRI را توصیف می‌کند.\nدر گزارش بالینی، تماس سطحی، نقص مورفولوژیک و هندسهٔ پارگی از عدد تنها مفیدترند. بافت‌شناسی یا قابلیت ترمیم از آن با اطمینان استنتاج نمی‌شود.",
      "sourceCrossReference": "در MSK.pdf، صفحهٔ PDF ۴۶ (صفحهٔ چاپی ۴۵)، مورفولوژی پیچیده، چندصفحه‌ای، ماکره یا جابه‌جا‌شده «Stoller Grade IV» نامیده شده است. این یک برچسب مورفولوژیک جداگانه و مختص این منبع است، نه ادامهٔ درجه‌بندی سیگنال Lotysch در این درس (درجات ۰ تا III)؛ در آن، درجهٔ III یعنی سیگنال به سطح مفصلی می‌رسد.\nهیچ تطبیق یک‌به‌یکی با درجهٔ IV توسعه‌یافتهٔ Jerosch که جداگانه نمایش داده شده ادعا نمی‌شود.",
      "lotyschTitle": "مدل ساده: درجه ۰ تا III",
      "simpleHeaders": [
        "درجه",
        "سیگنال MRI",
        "تفسیر",
        "محدودیت"
      ],
      "simpleRows": [
        [
          "0",
          "کم‌سیگنال همگن",
          "الگوی سیگنال طبیعی",
          "شکل کلی هم بررسی شود"
        ],
        [
          "I",
          "کانونی، بدون تماس سطحی",
          "تغییر سیگنال داخل منیسک",
          "پارگی قطعی اثبات نشده"
        ],
        [
          "II",
          "خطی/گسترده؛ تماس به‌طور مطمئن تکرار نمی‌شود",
          "تغییر سیگنال داخل منیسک",
          "مورفولوژی و کل سری بررسی شوند"
        ],
        [
          "III",
          "سیگنال به سطح مفصلی می‌رسد",
          "تماس سطحی از پارگی حمایت می‌کند",
          "تماس تکرار و نقص شکلی هم ارزیابی شود"
        ]
      ],
      "extendedTitle": "طبقه‌بندی Lotysch",
      "tableHeaders": [
        "درجه",
        "مورفولوژی",
        "تماس با سطح",
        "اهمیت بالینی"
      ],
      "tableRows": [
        [
          "1",
          "افزایش سیگنال نقطه‌ای یا کوچک",
          "بدون تماس",
          "تغییر سیگنال داخل منیسک؛ پارگی قطعی اثبات نشده"
        ],
        [
          "2a",
          "افزایش سیگنال خطی",
          "بدون تماس",
          "پارگی قطعی اثبات نشده است"
        ],
        [
          "2b",
          "افزایش سیگنال خطی",
          "تماس فقط در یک تصویر",
          "برای پارگی قطعی ناکافی"
        ],
        [
          "2c",
          "افزایش سیگنال گوه‌ای یا گلوبولار",
          "بدون تماس واضح",
          "پارگی مخفی ممکن است؛ سیگنال تنها آن را اثبات نمی‌کند"
        ],
        [
          "3",
          "افزایش سیگنال پاتولوژیک",
          "تماس با حداقل یک سطح مفصلی؛ نمایش تکراری اطمینان را افزایش می‌دهد",
          "سیگنال سطحی مؤید پارگی؛ با مورفولوژی و کل سری تطبیق داده شود"
        ]
      ],
      "key": "در گزارش تماس سطحی، نقص شکلی و هندسه توصیف شوند. سیگنال بدون تماس سطحی به‌تنهایی پارگی را ثابت نمی‌کند؛ نقص شکلی واضح می‌تواند مستقل از گرید سیگنال مهم باشد."
    },
    "tear": {
      "title": "معیارهای MRI برای پارگی منیسک",
      "lead": "تماس سطحی و نقص مورفولوژیک واضح معیارهای مکمل پارگی‌اند و لازم نیست همهٔ علائم هم‌زمان وجود داشته باشند. کل سری به کنار گذاشتن حجم جزئی و واریانت‌های آناتومیک کمک می‌کند.",
      "cave": "افزایش سیگنال داخل منیسک به تنهایی برای تشخیص قطعی پارگی کافی نیست.",
      "criteria": [
        {
          "title": "تماس با سطح مفصلی",
          "text": "سیگنال پاتولوژیک به سطح فوقانی یا تحتانی منیسک می‌رسد."
        },
        {
          "title": "دفورمیتی",
          "text": "نقص واضح، فقدان بافت منیسک یا قطعهٔ جابه‌جاشدهٔ قابل پیگیری از پارگی حمایت می‌کند. واریانت‌ها و جراحی قبلی لحاظ شوند."
        },
        {
          "title": "قانون Two-slice-touch",
          "text": "تماس سطحی در حداقل دو تصویر اطمینان تشخیصی را بالا می‌برد. تماس تک‌تصویری بدون نقص شکلی مؤید نامطمئن می‌ماند؛ نقص واضح الزاماً به دو تصویر دارای تماس نیاز ندارد."
        }
      ]
    },
    "tearTypes": {
      "title": "انواع پارگی منیسک",
      "lead": "هندسه، محل و گسترهٔ پارگی توصیف و قطعات جابه‌جاشده مستقیم دنبال شوند. این اطلاعات برنامه‌ریزی بالینی را پشتیبانی می‌کنند، اما به‌تنهایی درمان یا قابلیت ترمیم را تعیین نمی‌کنند.",
      "caseIntro": "پنج سکانس واقعی MRI: با چرخ ماوس، کلیدهای جهت یا اسلایدر برش‌ها را مرور کنید؛ در موبایل به چپ و راست بکشید.",
      "caseOpen": "کیس اصلی در Radiopaedia ↗",
      "caseItems": {
        "longitudinal": {
          "title": "پارگی طولی",
          "sign": "خط پارگی عمودی و موازی با حاشیهٔ منیسک."
        },
        "radial": {
          "title": "پارگی رادیال",
          "sign": "پارگی رادیال کامل ریشهٔ خلفی منیسک داخلی در نمای اکسیال."
        },
        "horizontal": {
          "title": "پارگی افقی",
          "sign": "پارگی افقی تنه و شاخ خلفی منیسک داخلی، همراه با آسیب ACL."
        },
        "bucket": {
          "title": "پارگی Bucket-handle",
          "sign": "قطعهٔ جابه‌جا شده با علامت PCL دوگانه و نبود Bow-tie."
        },
        "flap": {
          "title": "پارگی فلپ",
          "sign": "فلپ منیسک جابه‌جا شده به سمت پایین در بخش داخلی."
        }
      },
      "tableHeaders": [
        "نوع پارگی",
        "هندسه",
        "علامت MRI",
        "جایگاه بالینی"
      ],
      "tableRows": [
        [
          "پارگی طولی",
          "عمودی، موازی محیط",
          "خط پارگی در امتداد الیاف محیطی",
          "محل محیطی ممکن است به حفظ کمک کند؛ بافت و زمینهٔ بالینی هم بررسی شوند"
        ],
        [
          "پارگی رادیال",
          "از لبهٔ آزاد عرض الیاف محیطی را قطع می‌کند",
          "شکاف؛ نقص تمام‌عرض ممکن است علامت شبح داشته باشد",
          "عرض/عمق و فاصله از ریشه ذکر شوند"
        ],
        [
          "پارگی افقی",
          "موازی پلاتوی تیبیا",
          "جدایی بخش‌های بالا/پایین، گاهی کیست پارامنیسکال",
          "در علائم دژنراتیو بدون قفل‌شدگی، گزینه‌های محافظه‌کارانهٔ فعال بررسی شوند"
        ],
        [
          "پارگی دسته‌سطلی",
          "پارگی طولی‌عمودی جابه‌جاشده",
          "قطعه در فضای بین‌کندیلی؛ احتمال PCL دوگانه/نبود bow-tie",
          "قفل‌شدگی واقعی نیازمند ارزیابی فوری ارتوپدی است"
        ],
        [
          "پارگی فلپ",
          "فلپ منیسک با بخشی از اتصال باقی‌مانده",
          "محل قطعه و مبدأ آن دنبال شوند",
          "علائم و کیفیت بافت در تصمیم بالینی نقش دارند"
        ]
      ],
      "caveTitle": "هشدار – پارگی Bucket-handle",
      "caveText": "علامت Double-PCL یا فقدان Bow-tie می‌تواند پارگی دسته‌سطلی را مطرح کند. قطعهٔ جابه‌جا‌شده را مستقیماً شناسایی کنید. زانوی قفل‌شدهٔ مکانیکی نیازمند ارزیابی فوری ارتوپدی است."
    },
    "cases": {
      "title": "نمونه کیس‌ها",
      "lead": "با اسکرول ماوس یا اسلایدر، برش‌های هر سکانس MRI را مستقیماً در صفحه مرور کنید.",
      "items": [
        {
          "title": "سیگنال گلوبولار در شاخ خلفی منیسک خارجی، بدون تماس قطعی با سطح مفصلی، در منیسک دیسکوئید.",
          "label": "درجه 2c",
          "tags": [
            "منیسک دیسکوئید"
          ],
          "meta": "PD · ساژیتال · دژنراسیون موکوئید · ریسک بالای پارگی مخفی",
          "sequence": "ساژیتال · PD fat sat",
          "caseId": "case-75168",
          "frameCount": 18,
          "frameExt": "jpeg",
          "initialFrame": 8,
          "url": "https://radiopaedia.org/cases/75168/studies/86248#t=im&v1i=52196174&v1z=1&v2i=52196277&v2z=1&v3i=52196234&v3z=1&v4i=52196213&v4z=1",
          "credit": "Case courtesy of Ammar Haouimi, Radiopaedia.org · rID: 75168"
        },
        {
          "title": "سیگنال خطی در شاخ خلفی منیسک داخلی، با تماس سطحی فقط در یک برش، در منیسک دیسکوئید.",
          "label": "درجه 2b",
          "tags": [
            "منیسک دیسکوئید"
          ],
          "meta": "STIR · کرونال · غیرقطعی · پارگی قطعی Grade 3 نیست",
          "sequence": "کرونال · STIR",
          "caseId": "case-14060-coronal-stir",
          "frameCount": 7,
          "frameExt": "jpg",
          "initialFrame": 3,
          "url": "https://radiopaedia.org/cases/14060/studies/13900#t=im&v1i=1118538&v1z=1&v2i=1118592&v2z=1",
          "credit": "Case courtesy of Roberto Schubert, Radiopaedia.org · rID: 14060"
        }
      ],
      "key": "نمونه کیس‌ها مهم هستند، چون هر افزایش سیگنال داخل منیسک به معنی پارگی قطعی نیست."
    },
    "discoid": {
      "title": "منیسک دیسکوئید",
      "lead": "منیسک دیسکوئید یک واریانت مادرزادی است که در آن تنه منیسک پهن‌تر و شبیه دیسک است.\n\nاین حالت تقریباً همیشه منیسک خارجی را درگیر می‌کند و نسبت به منیسک طبیعی بیشتر مستعد پارگی است.",
      "stats": [
        {
          "value": "۴٫۵٪",
          "label": "فراوانی در MRI",
          "text": "در یک مجموعهٔ گذشته‌نگر شامل ۱۲۵۰ MRI زانو؛ نه بروز سالانه"
        },
        {
          "value": "~۵۰٪",
          "label": "دوطرفه",
          "text": "می‌تواند در هر دو زانو دیده شود"
        },
        {
          "value": "تقریباً همیشه",
          "label": "منیسک خارجی",
          "qualitative": true
        }
      ],
      "overviewHeaders": [
        "پارامتر",
        "مقدار"
      ],
      "overviewRows": [
        [
          "منیسک درگیر",
          "تقریباً همیشه منیسک خارجی"
        ],
        [
          "توزیع طرفی",
          "در حدود ۵۰٪ موارد دوطرفه"
        ],
        [
          "جنسیت",
          "ارجحیت واضح ندارد"
        ],
        [
          "شیوع",
          "در جمعیت‌های آسیایی بیشتر گزارش شده است"
        ],
        [
          "خطر پارگی",
          "بیشتر از منیسک با شکل طبیعی"
        ]
      ],
      "childTitle": "نکته بالینی در کودکان",
      "childText": "شنیدن یا احساس Snapping در زانوی کودک باید شک به منیسک خارجی دیسکوئید را مطرح کند.",
      "mriTitle": "معیارهای MRI",
      "mriHeaders": [
        "صفحه",
        "معیار",
        "حد آستانه"
      ],
      "mriRows": [
        [
          "کرونال",
          "عرض مطلق منیسک",
          "≥ ۱۵ میلی‌متر"
        ],
        [
          "کرونال",
          "حداقل عرض منیسک / حداکثر عرض تیبیا (Samoto)",
          "≥ ۲۰٪"
        ],
        [
          "ساژیتال، تاریخی",
          "قاعدهٔ سه bow-tie در پروتکل‌های قدیمی با برش ضخیم",
          "در برش‌های نازک امروزی برای تشخیص به‌کار نرود"
        ]
      ],
      "sagittalTitle": "علامت ساژیتال",
      "sagittalText": "تعداد bow-tie پیوسته به ضخامت برش و اندازهٔ منیسک بستگی دارد. در برش‌های نازک امروزی قاعدهٔ سه bow-tie کنار گذاشته و عرض تنه در کرونال میانی ارزیابی شود. Samoto نسبت ساژیتال دیگری (مجموع عرض شاخ‌های قدامی/خلفی به بیشترین قطر منیسک) ≥۷۵٪ توصیف کرده است.",
      "treatmentHeaders": [
        "وضعیت",
        "اقدام"
      ],
      "treatmentRows": [
        [
          "یافته اتفاقی بدون علامت",
          "محافظه‌کارانه، بدون نیاز به مداخله"
        ],
        [
          "علامت‌دار بدون پارگی",
          "درمان محافظه‌کارانه؛ در صورت تداوم علائم Saucerization آرتروسکوپیک"
        ],
        [
          "منیسک دیسکوئید همراه با پارگی",
          "ترمیم منیسک همراه با رزکسیون نسبی در صورت نیاز"
        ],
        [
          "غیرقابل ترمیم / تخریب شدید",
          "منیسککتومی نسبی یا کامل فقط به عنوان آخرین گزینه"
        ]
      ],
      "key": "معیار اصلی فعلی: عرض تنه ≥ ۱۵ میلی‌متر در برش میانی کرونال. علامت کلاسیک سه برش در MRI با برش‌های نازک، معیار تشخیصی مستقل نیست.",
      "cave": "علامت کلاسیک سه برش در MRI با برش‌های نازک، معیار تشخیصی مستقل نیست."
    },
    "therapy": {
      "title": "اصول درمان: Save the Meniscus",
      "titlePrefix": "اصول درمان",
      "saveText": "حفظ منیسک",
      "lead": "MRI تصمیم بالینی را پشتیبانی می‌کند، اما به‌تنهایی جراحی یا قابلیت ترمیم را تعیین نمی‌کند.\nدر علائم دژنراتیو بدون قفل‌شدگی واقعی، برنامهٔ تمرینی ساختاریافته گزینهٔ اولیهٔ دارای پشتوانه است. اگر جراحی اندیکاسیون دارد، بیشترین بافت عملکردی منیسک حفظ شود.",
      "tableHeaders": [
        "وضعیت",
        "اصل درمانی"
      ],
      "tableRows": [
        [
          "علائم دژنراتیو بدون قفل‌شدگی واقعی",
          "درمان محافظه‌کارانهٔ فعال، مثلاً تمرین هدایت‌شده؛ ارزیابی مجدد بالینی"
        ],
        [
          "پارگی حاد منفرد با اندیکاسیون بالینی جراحی",
          "امکان حفظ و ترمیم بر اساس بافت و مورفولوژی بررسی شود"
        ],
        [
          "قطعهٔ مکانیکی مهم که حین عمل غیرقابل‌ترمیم تشخیص داده شده",
          "اگر برداشت لازم است، بیشترین مقدار ممکن بافت عملکردی حفظ شود"
        ]
      ],
      "key": "اصل مهم این است که تا حد امکان بافت منیسک حفظ شود؛ برداشتن منیسک فقط در صورت ضرورت و به کمترین مقدار لازم انجام شود."
    },
    "video": {
      "title": "ویدیوی آموزشی",
      "text": "ویدیوی آموزشی این بخش درباره منیسک اکنون در YouTube در دسترس است.",
      "cta": "مشاهده ویدیو در YouTube",
      "url": "https://youtu.be/L03fPcRZm_o?si=RzNDyM-Fmtig8I10"
    }
  }
}

const TAKE_HOME_COPY = {
  de: {
    sectionLabel: 'Take home message',
    title: 'Take home message',
    lead: 'Die wichtigsten Merksätze der Lektion auf einen Blick.',
    itemTitles: {
      anatomy: 'Merke: Innenmeniskus-Mobilität',
      vascular: 'Merke: Kapselnähe und Heilung',
      gradingTear: 'Merke: Rissdiagnose im MRT',
      discoid: 'Merke: Discoider Meniskus',
      therapy: 'Merke: Save the Meniscus',
    },
    discoidDefinition: 'Kurze Definition: Ein discoider Meniskus ist eine angeborene Formvariante, meist des Außenmeniskus, mit verbreitertem, scheibenförmigem Meniskuskorpus.',
  },
  en: {
    sectionLabel: 'Take home message',
    title: 'Take home message',
    lead: 'The key points of this lesson at a glance.',
    itemTitles: {
      anatomy: 'Key point: medial meniscus mobility',
      vascular: 'Key point: capsular proximity and healing',
      gradingTear: 'Key point: tear diagnosis on MRI',
      discoid: 'Key point: discoid meniscus',
      therapy: 'Key point: Save the Meniscus',
    },
    discoidDefinition: 'Short definition: a discoid meniscus is a congenital shape variant, usually of the lateral meniscus, with a widened disc-like meniscal body.',
  },
  fa: {
    sectionLabel: 'Take home message',
    title: 'Take home message',
    lead: 'مهم‌ترین نکات این درس برای مرور سریع.',
    itemTitles: {
      anatomy: 'نکته: تحرک منیسک داخلی',
      vascular: 'نکته: نزدیکی به کپسول و ترمیم',
      gradingTear: 'نکته: تشخیص پارگی در MRI',
      discoid: 'نکته: منیسک دیسکوئید',
      therapy: 'نکته: Save the Meniscus',
    },
    discoidDefinition: 'تعریف کوتاه: منیسک دیسکوئید یک واریانت مادرزادی است، معمولاً در منیسک خارجی دیده می‌شود و تنه منیسک پهن و دیسک‌مانند است.',
  },
}

const YOUTUBE_EMBED_URL = 'https://www.youtube-nocookie.com/embed/L03fPcRZm_o'

function TakeHomeItems({ items }) {
  const [openItems, setOpenItems] = useState(() => new Set())
  return <ol className={template.takeHome}>{items.map(item => {
    const open = openItems.has(item.number)
    return <li key={item.number} className={open ? template.takeHomeItemOpen : ''}>
      <button type="button" aria-expanded={open} aria-controls={`meniscus-summary-${item.number}`} onClick={() => setOpenItems(previous => {
        const next = new Set(previous)
        if (next.has(item.number)) next.delete(item.number)
        else next.add(item.number)
        return next
      })}><span className={template.takeHomePriority}>{item.number}</span><strong>{item.title}</strong><i aria-hidden="true">{open ? '−' : '+'}</i></button>
      <div id={`meniscus-summary-${item.number}`} className={template.takeHomeDetail} hidden={!open}><p>{item.text}</p></div>
    </li>
  })}</ol>
}

const READ_LABELS = {
  de: { btn: 'Als gelesen markieren', active: 'Als gelesen markiert', error: 'Bitte melde dich an, um deinen Lernfortschritt zu speichern.', signIn: 'Anmelden' },
  en: { btn: 'Mark as read', active: 'Marked as read', error: 'Please sign in to save your learning progress.', signIn: 'Sign in' },
  fa: { btn: 'علامت‌گذاری به‌عنوان خوانده‌شده', active: 'به‌عنوان خوانده‌شده علامت‌گذاری شد', error: 'برای ذخیره پیشرفت یادگیری لطفاً وارد شوید.', signIn: 'ورود' },
}

const SECTION_READ_LABELS = {
  de: { progress: 'gelesen', complete: 'Abschnitt als gelesen markieren', completed: 'Als gelesen markiert', completeLesson: 'Ganze Lektion als gelesen markieren', lessonCompleted: 'Ganze Lektion gelesen', continue: 'Lektion fortsetzen' },
  en: { progress: 'read', complete: 'Mark section as read', completed: 'Marked as read', completeLesson: 'Mark full lesson as read', lessonCompleted: 'Full lesson marked as read', continue: 'Continue lesson' },
  fa: { progress: 'خوانده‌شده', complete: 'علامت‌گذاری بخش به‌عنوان خوانده‌شده', completed: 'به‌عنوان خوانده‌شده علامت‌گذاری شد', completeLesson: 'علامت‌گذاری کل درس به‌عنوان خوانده‌شده', lessonCompleted: 'کل درس خوانده شد', continue: 'ادامه درس' },
}

function Section({ id, eyebrow, title, lead, children, className = '', isOpen, isRead, onToggle, onToggleRead, readLabel, readDoneLabel }) {
  return (
    <section id={id} className={`${template.section} ${contentStyles.lessonSection} ${isOpen ? template.sectionOpen : ''} ${className}`.trim()}>
        <button
          type="button"
          className={template.sectionHeader}
          aria-expanded={isOpen}
          aria-controls={`${id}-content`}
          onClick={onToggle}
        >
          <span className={template.sectionIcon}><SectionIcon id={id} /></span>
          <span><h2 className={contentStyles.heading}>{title}</h2></span>
          <span className={template.toggle} aria-hidden="true">{isOpen ? '−' : '+'}</span>
        </button>
      <div id={`${id}-content`} className={template.sectionBody} hidden={!isOpen}>
        {lead && lead.split('\n\n').map(paragraph => <p key={paragraph} className={styles.sectionLead}>{paragraph}</p>)}
        {children}
        {id !== 'takehome' && <button type="button" className={`${styles.sectionReadButton} ${isRead ? styles.sectionReadButtonDone : ''}`} aria-pressed={isRead} onClick={onToggleRead}>
          <SectionIcon id="check" />
          <span>{isRead ? readDoneLabel : readLabel}</span>
        </button>}
      </div>
    </section>
  )
}

function MobileLearningPath({ sections, toc, activeId, readSections, onSelect }) {
  const [panelOpen, setPanelOpen] = useState(false)
  const activeSection = sections.find(section => section.id === activeId) || sections[0]
  const progress = sections.length ? (readSections.size / sections.length) * 360 : 0

  const selectSection = (id) => {
    onSelect(id)
    setPanelOpen(false)
  }

  return <div className={styles.mobileLearningPath}>
    {panelOpen ? <section id="meniskus-mobile-learning-path" className={styles.mobilePathPanel} role="dialog" aria-label={toc}>
      <header>
        <div><small>{toc}</small><strong>{readSections.size} / {sections.length}</strong></div>
        <button type="button" onClick={() => setPanelOpen(false)} aria-label="Close">×</button>
      </header>
      <nav>{sections.map(section => <button type="button" key={section.id} className={activeId === section.id ? styles.mobilePathCurrent : ''} onClick={() => selectSection(section.id)} aria-current={activeId === section.id ? 'location' : undefined}>
        <span className={styles.mobilePathItemIcon}><SectionIcon id={section.id} /></span>
        <span><strong>{section.label}</strong></span>
        <i aria-hidden="true">{readSections.has(section.id) ? '✓' : ''}</i>
      </button>)}</nav>
    </section> : null}
    <button type="button" className={styles.mobilePathButton} onClick={() => setPanelOpen(value => !value)} aria-expanded={panelOpen} aria-controls="meniskus-mobile-learning-path">
      <span className={styles.mobileProgressRing} style={{ '--mobile-progress': `${progress}deg` }}><b>{readSections.size}</b><small>/{sections.length}</small></span>
      <span className={styles.mobileCurrentIcon}><SectionIcon id={activeSection.id} /></span>
      <span className={styles.mobilePathLabel}><strong>{toc}</strong><small>{activeSection.label}</small></span>
    </button>
  </div>
}

function Sidebar({ sections, toc, activeId, onClick }) {
  return (
    <aside className={styles.sidebar}>
      <h2>{toc}</h2>
      <nav className={styles.sideNav}>
        {sections.map(section => (
          <button
            key={section.id}
            type="button"
            className={`${styles.sideItem} ${section.important ? styles.sideItemImportant : ''} ${activeId === section.id ? styles.sideItemActive : ''}`}
            onClick={() => onClick(section.id)}
            aria-current={activeId === section.id ? 'location' : undefined}
          >
            <span className={styles.sideIcon}><SectionIcon id={section.id} /></span>
            <strong>{section.label}</strong>
          </button>
        ))}
      </nav>
    </aside>
  )
}

const SOURCES = [
  { label: 'ESSR · MRI of the knee practice recommendations (2024)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11399221/' },
  { label: 'AAOS · Acute Isolated Meniscal Pathology guideline (2024)', href: 'https://www.aaos.org/quality/quality-programs/acute-isolated-meniscal-pathology/' },
  { label: 'Greenaway et al. · Meniscal ramp lesions: MRI criteria and surgical correlation (2020)', href: 'https://pubmed.ncbi.nlm.nih.gov/32875293/' },
  { label: 'Kim et al. · Meniscal flounce: MRI and surgical correlation (2000)', href: 'https://pubmed.ncbi.nlm.nih.gov/10992813/' },
  { label: 'Meniscal flounce and associated tears: original MRI cohort (2020)', href: 'https://pubmed.ncbi.nlm.nih.gov/32206830/' },
  { label: 'Kise et al. · Exercise therapy versus arthroscopic partial meniscectomy (BMJ, 2016; randomized trial)', href: 'https://www.bmj.com/content/354/bmj.i3740' },
  { label: 'Rohren et al. · Discoid lateral meniscus and the frequency of meniscal tears (Skeletal Radiology, 2001)', href: 'https://pubmed.ncbi.nlm.nih.gov/11465771/' },
  { label: 'Yu et al. · Meniscal flounce MR imaging (Radiology, 1997)', href: 'https://pubs.rsna.org/doi/10.1148/radiology.203.2.9114114' },
  { label: 'MRI study of medial meniscus degeneration · Jerosch grades 0–4 (2022)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9054988/' },
  { label: 'Dillon et al. · Clinical significance of stage 2 meniscal abnormalities (1990)', href: 'https://pubmed.ncbi.nlm.nih.gov/2392029/' },
  { label: 'Simonetta et al. · Meniscus tears treatment: patterns and practical guide (2023)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10122773/' },
  { label: 'Magnetic resonance imaging of the knee (2020)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7571514/' },
  { label: 'Crues et al. · Meniscal tears of the knee: accuracy of MR imaging (Radiology, 1987)', href: 'https://pubmed.ncbi.nlm.nih.gov/3602385/' },
  { label: 'De Smet & Tuite · Two-slice-touch rule (AJR, 2006)', href: 'https://pubmed.ncbi.nlm.nih.gov/16985134/' },
  { label: 'Dorsay & Helms · Bucket-handle tear MRI signs (Skeletal Radiology, 2003)', href: 'https://pubmed.ncbi.nlm.nih.gov/12719929/' },
  { label: 'Haramati et al. · The flipped meniscus sign (Skeletal Radiology, 1993)', href: 'https://pubmed.ncbi.nlm.nih.gov/8316871/' },
  { label: 'Venkatanarasimha et al. · Potential pitfalls of a double PCL sign (2009)', href: 'https://pubmed.ncbi.nlm.nih.gov/19234702/' },
  { label: 'Nguyen et al. · MR Imaging–based Diagnosis and Classification of Meniscal Tears (RadioGraphics, 2014)', href: 'https://pubs.rsna.org/doi/10.1148/rg.344125202' },
  { label: "Samoto et al. · MRI criteria for discoid lateral meniscus", href: 'https://pubmed.ncbi.nlm.nih.gov/11973030/' },
  { label: 'SSR consensus · Standardized MRI nomenclature for knee meniscal lesions (2026)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13424353/' },
  { label: 'Allaire et al. · Biomechanical consequences of a medial posterior root tear (2008)', href: MENISCUS_PDF_GAP_ADDENDUM.rootTear.evidence },
  { label: 'Kim et al. · Discoid lateral meniscus: diagnosis and treatment (review)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7550551/' },
  { label: 'Radiopaedia case rID 75168 · Discoid lateral meniscus', href: 'https://radiopaedia.org/cases/75168' },
  { label: 'Radiopaedia case rID 14060 · Lateral discoid meniscus', href: 'https://radiopaedia.org/cases/14060' },
]


export default function MeniskusPage() {
  const { lang } = useLanguage()
  const copy = CONTENT[lang] || CONTENT.de
  const takeHomeCopy = TAKE_HOME_COPY[lang] || TAKE_HOME_COPY.de
  const sectionReadCopy = SECTION_READ_LABELS[lang] || SECTION_READ_LABELS.de
  const isRTL = lang === 'fa'
  const takeHomeItems = useMemo(() => [
    { number: '01', title: takeHomeCopy.itemTitles.anatomy, text: copy.anatomy.key },
    { number: '02', title: takeHomeCopy.itemTitles.vascular, text: copy.vascular.key },
    { number: '03', title: takeHomeCopy.itemTitles.gradingTear, text: copy.grading.key },
    { number: '04', title: takeHomeCopy.itemTitles.discoid, text: `${takeHomeCopy.discoidDefinition}\n${copy.discoid.key}` },
    { number: '05', title: takeHomeCopy.itemTitles.therapy, text: copy.therapy.key },
  ], [copy, takeHomeCopy])
  const mainRef = useRef(null)
  const [openId, setOpenId] = useState(copy.sections[0].id)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [previewImage, setPreviewImage] = useState(null)
  const { isRead, toggleRead, authError } = useLessonReadStatus('meniskus')

  const sectionIds = useMemo(() => copy.sections.map(section => section.id), [copy.sections])
  const [readSections, setReadSections] = usePersistedSectionProgress('meniskus', sectionIds, isRead)
  const withLang = (href) => lang === 'de' ? href : (href.includes('?') ? `${href}&lang=${lang}` : `${href}?lang=${lang}`)

  const selectSection = (id) => {
    // Measure only after the previous panel has collapsed and the new one has opened.
    flushSync(() => {
      if (id === 'takehome') setSummaryOpen(true)
      else setOpenId(id)
    })
    window.history.replaceState(null, '', `#${id}`)
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' })
  }

  const toggleSectionRead = (id) => setReadSections(previous => {
    const next = new Set(previous)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })

  const lessonComplete = readSections.size === sectionIds.length
  const toggleLessonComplete = () => {
    setReadSections(lessonComplete ? new Set() : new Set(sectionIds))
    if (isRead !== !lessonComplete) toggleRead()
  }

  const activeIndex = sectionIds.indexOf(openId)
  const continueLesson = () => {
    const nextIndex = activeIndex < 0 ? 0 : Math.min(activeIndex + 1, sectionIds.length - 1)
    selectSection(sectionIds[nextIndex])
  }

  const sectionProps = (id) => ({
    isOpen: id === 'takehome' ? summaryOpen : openId === id,
    isRead: readSections.has(id),
    onToggle: () => id === 'takehome' ? setSummaryOpen(value => !value) : selectSection(id),
    onToggleRead: () => toggleSectionRead(id),
    readLabel: sectionReadCopy.complete,
    readDoneLabel: sectionReadCopy.completed,
  })

  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (sectionIds.includes(id)) setOpenId(id)
    else if (id === 'takehome') setSummaryOpen(true)
  }, [sectionIds])

  useEffect(() => {
    document.body.style.overflow = previewImage ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [previewImage])

  return (
    <LegacyLessonMigration
      className={styles.page}
      dir={isRTL ? 'rtl' : 'ltr'}
      lang={lang}
     lessonSources={<ol>
              {SOURCES.map(source => (
                <li key={source.href}>
                  <a href={source.href} target="_blank" rel="noopener noreferrer">{source.label}</a>
                </li>
              ))}
            </ol>}
     lessonRoute="/msk/knie/meniskus" lessonId={'meniskus'}>
      <header className={styles.header}>
        <div className={styles.topline}>
          <div className={styles.breadcrumb}>
            <Link href={withLang('/')} className={styles.breadLink}>RadYar</Link>
            <span>›</span>
            <Link href={withLang('/lernen/msk')} className={styles.breadLink}>{copy.breadcrumbMsk}</Link>
            <span>›</span>
            <span>{copy.breadcrumbCurrent}</span>
          </div>
          <span className={styles.author}>{copy.sourceLabel}</span>
        </div>

        <div className={styles.heroGrid}>
          <div className={styles.heroText}>
            <h1>{copy.title}</h1>
          </div>
          <div className={`${template.heroVisual} ${contentStyles.heroVisual}`} aria-hidden="true" />
        </div>

        <div className={styles.heroActions}>
          <button type="button" className={styles.takeHomeJump} onClick={() => selectSection('takehome')}><SectionIcon id="takehome" />{takeHomeCopy.title}<span aria-hidden="true">↓</span></button>
          <Link href={withLang(`/ueben/quiz?fach=msk&n=24&themen=meniskus&from=${encodeURIComponent(withLang('/msk/knie/meniskus'))}`)} className={`${styles.learnAction} ${styles.learnActionMcq}`}>
            <span><SectionIcon id="quiz" /></span>
            <span>{copy.actionMcq}</span>
          </Link>
          <Link href={withLang(`/flashcards/meniskus?from=${encodeURIComponent(withLang('/msk/knie/meniskus'))}`)} className={`${styles.learnAction} ${styles.learnActionFlash}`}>
            <span><SectionIcon id="flashcards" /></span>
            <span>{copy.actionFlash}</span>
          </Link>
        </div>

        <div className={styles.lessonProgress}>
          <div className={styles.progressTrack} role="progressbar" aria-label={sectionReadCopy.progress} aria-valuemin={0} aria-valuemax={sectionIds.length} aria-valuenow={readSections.size}><i style={{ width: `${(readSections.size / sectionIds.length) * 100}%` }} /></div>
          <span>{readSections.size} / {sectionIds.length} {sectionReadCopy.progress}</span>
          <div className={styles.progressActions}>
            <button type="button" className={styles.continueButton} onClick={continueLesson} disabled={activeIndex === sectionIds.length - 1}>{sectionReadCopy.continue}<span aria-hidden="true">→</span></button>
            <button type="button" className={`${styles.lessonCompleteButton} ${lessonComplete ? styles.lessonCompleteButtonDone : ''}`} aria-pressed={lessonComplete} onClick={toggleLessonComplete}><SectionIcon id="check" />{lessonComplete ? sectionReadCopy.lessonCompleted : sectionReadCopy.completeLesson}</button>
          </div>
          {authError && <div className={styles.progressAuthError} role="alert"><span>{READ_LABELS[lang]?.error || READ_LABELS.de.error}</span><Link href={withLang('/sign-in')}>{READ_LABELS[lang]?.signIn || READ_LABELS.de.signIn}</Link></div>}
        </div>

      </header>

      <div className={styles.layout}>
          <Sidebar sections={copy.sections} toc={copy.toc} activeId={openId} onClick={selectSection} />

        <article className={styles.main} ref={mainRef} data-disable-lesson-explorer="true">
          <Section id="anatomie" eyebrow="01" title={copy.anatomy.title} lead={copy.anatomy.lead} {...sectionProps('anatomie')} migrationChapter>
            <MeniscusAnatomy lang={lang} />
          </Section>

          <Section id="mrt" eyebrow="02" title={copy.mri.title} lead="" {...sectionProps('mrt')} migrationChapter>
            <MeniscusTextLesson lang={lang} />
            <div className={contentStyles.subSectionBlock} data-pdf-source-addendum="msk-53-56">
              <h3 className={styles.subSectionTitle}>{MENISCUS_PDF_P53_P56.heading[lang] || MENISCUS_PDF_P53_P56.heading.de}</h3>
              <div className={`${styles.splitGrid} ${contentStyles.rootsGrid}`}>
                {MENISCUS_PDF_P53_P56.items.map(item => (
                  <article className={contentStyles.normalCard} key={item.id}>
                    <h3>{item.title[lang] || item.title.de}</h3>
                    <MeniscusNote item={item} lang={lang} />
                    {item.id === 'flounce' && <ImageFigure src="/msk/knie/meniskus/flounce-pdf-p53-rid39464.jpg" alt={{ de: 'Sagittales MRT des Innenmeniskus mit Pfeil auf die wellenförmige Innenkontur im Beispiel auf PDF-Seite 53.', en: 'Sagittal MRI of the medial meniscus with an arrow pointing to the wavy inner contour in the PDF p.53 example.', fa: 'MRI ساژیتال منیسک داخلی؛ پیکان به کانتور موج‌دار داخلی در نمونهٔ صفحهٔ ۵۳ PDF اشاره می‌کند.' }[lang] || 'Meniscal flounce example'} caption={{ de: 'Beispiel, keine allgemeingültige Regel: MSK.pdf, PDF-S. 53 (Druck-S. 52), sagittales MRT, rID 39464. Immer in Nachbarschichten und zusammen mit weiteren Risszeichen beurteilen.', en: 'Illustrative example, not a universal rule: MSK.pdf, PDF p.53 (printed p.52), sagittal MRI, rID 39464. Correlate with adjacent slices and other tear signs.', fa: 'فقط یک نمونه، نه قاعده‌ای همگانی: MSK.pdf، صفحهٔ PDF ۵۳ (چاپی ۵۲)، MRI ساژیتال، rID 39464. آن را با برش‌های مجاور و سایر نشانه‌های پارگی تطبیق دهید.' }[lang] || 'Illustrative source example; correlate with adjacent slices and other tear signs.'} />}
                  </article>
                ))}
              </div>
            </div>
            <div className={contentStyles.subSectionBlock} data-pdf-source-addendum="msk-52-54-55">
              <h3 className={styles.subSectionTitle}>{lang === 'fa' ? 'دام‌های آناتومیک، پارگی ریشه و جداشدگی منیسک از کپسول' : lang === 'en' ? 'Anatomical pseudotears, root tears, and meniscocapsular separation' : 'Anatomische Pseudorisse, Wurzelrisse und meniskokapsuläre Separation'}</h3>
              <div className={`${styles.splitGrid} ${contentStyles.rootsGrid}`}>
                {MENISCUS_PDF_GAP_ADDENDUM.imagingPitfalls.map(item => (
                  <article className={contentStyles.normalCard} key={item.id} data-source-page={item.sourcePage}>
                    <h3>{item.title[lang] || item.title.de}</h3>
                    <MeniscusNote item={item} lang={lang} />
                    <ImageFigure src={item.image} alt={item.imageAlt[lang] || item.imageAlt.de} caption={lang === 'fa' ? `برگرفته از MSK.pdf، صفحهٔ PDF ${item.sourcePage} (صفحهٔ چاپی ${item.printedPage}).` : lang === 'en' ? `Source excerpt: MSK.pdf, physical PDF p.${item.sourcePage} (printed p.${item.printedPage}).` : `Quellenausschnitt: MSK.pdf, PDF-S. ${item.sourcePage} (Druck-S. ${item.printedPage}).`} />
                  </article>
                ))}
                <article className={contentStyles.normalCard} data-source-page={MENISCUS_PDF_GAP_ADDENDUM.rootTear.sourcePage}>
                  <h3>{MENISCUS_PDF_GAP_ADDENDUM.rootTear.title[lang] || MENISCUS_PDF_GAP_ADDENDUM.rootTear.title.de}</h3>
                  <MeniscusNote item={MENISCUS_PDF_GAP_ADDENDUM.rootTear} lang={lang} />
                  <ImageFigure src={MENISCUS_PDF_GAP_ADDENDUM.rootTear.image} alt={MENISCUS_PDF_GAP_ADDENDUM.rootTear.imageAlt[lang] || MENISCUS_PDF_GAP_ADDENDUM.rootTear.imageAlt.de} caption={lang === 'fa' ? 'برگرفته از MSK.pdf، صفحهٔ PDF ۵۴ (صفحهٔ چاپی ۵۳).' : lang === 'en' ? 'Source excerpt: MSK.pdf, physical PDF p.54 (printed p.53).' : 'Quellenausschnitt: MSK.pdf, PDF-S. 54 (Druck-S. 53).'} />
                </article>
              </div>
            </div>
          </Section>

          <Section id="grading" eyebrow="03" title={copy.grading.extendedTitle} lead="" {...sectionProps('grading')} migrationChapter>
            <p className={styles.subSectionLead}>{copy.grading.lead}</p>
            <LotyschClassification copy={copy.grading} lang={lang} />
            <p className={contentStyles.classificationSourceNote} data-pdf-source-note="msk-p46-stoller-lotysch">{copy.grading.sourceCrossReference}</p>

            <div className={`${styles.subSectionBlock} ${contentStyles.gradingCases}`}>
              <h3 className={styles.subSectionTitle}>{copy.cases.title}</h3>
              <LessonCaseGallery lang={lang} label={copy.cases.title} idPrefix="meniscus-grading" items={copy.cases.items.map(item => ({
                id:item.caseId,label:item.label,caseData:{
                  heading:item.label,variant:'compact',aspectRatio:item.caseId === 'case-75168' ? '460 / 436' : '3 / 4',
                  title:item.title,alt:item.title,initialFrame:item.initialFrame,
                  frames:Array.from({length:item.frameCount},(_,index)=>`/meniskus/cases/${item.caseId}/frame-${String(index+1).padStart(2,'0')}.${item.frameExt}`),
                  url:item.url,credit:item.credit,
                }
              }))} />
            </div>
          </Section>


          <Section id="risstypen" eyebrow="04" title={copy.tearTypes.title} lead={copy.tearTypes.lead} {...sectionProps('risstypen')} migrationChapter>
            <TearTypeExplorer lang={lang} />
            <div className={`${styles.subSectionBlock} ${contentStyles.rootsGrid}`} data-pdf-source-addendum="msk-48-49-50-51">
              {MENISCUS_PDF_GAP_ADDENDUM.tearTypes.map(item => (
                <article className={contentStyles.normalCard} key={item.id} data-source-page={item.sourcePage}>
                  <h3>{item.title[lang] || item.title.de}</h3>
                  <MeniscusNote item={item} lang={lang} />
                  <ImageFigure src={item.image} alt={item.imageAlt[lang] || item.imageAlt.de} caption={lang === 'fa' ? `برگرفته از MSK.pdf، صفحهٔ PDF ${item.sourcePage} (صفحهٔ چاپی ${item.printedPage}).` : lang === 'en' ? `Source excerpt: MSK.pdf, physical PDF p.${item.sourcePage} (printed p.${item.printedPage}).` : `Quellenausschnitt: MSK.pdf, PDF-S. ${item.sourcePage} (Druck-S. ${item.printedPage}).`} />
                </article>
              ))}
            </div>
            <div className={`${styles.subSectionBlock} ${contentStyles.gradingCases}`}>
            <h3 className={styles.subSectionTitle}>{copy.cases.title}</h3>
            <LessonCaseGallery lang={lang} label={copy.cases.title} idPrefix="meniscus-tears" items={TEAR_CASES.map(item => {
              const caseCopy=copy.tearTypes.caseItems[item.id]
              return {id:item.id,label:caseCopy.title,caseData:{
                heading:caseCopy.title,variant:'compact',autoAspectRatio:true,
                title:caseCopy.sign,alt:caseCopy.title,initialFrame:item.initialFrame,frames:item.frames,
                url:item.study,credit:`Case courtesy of ${item.contributor}, Radiopaedia.org · rID ${item.caseId}`,
              }}
            })} />
            </div>
            <Callout type="cave" label={copy.tearTypes.caveTitle}>{copy.tearTypes.caveText}</Callout>
          </Section>

          <Section id="discoider" eyebrow="05" title={copy.discoid.title} lead={copy.discoid.lead} {...sectionProps('discoider')} migrationChapter>
            <div className={styles.discoidStats}>
              {copy.discoid.stats.map(stat => (
                <div key={stat.label} className={`${styles.discoidStatCard} ${stat.qualitative ? contentStyles.discoidAnatomyStat : ''}`}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
            <DiscoidComparison lang={lang} />
            <div className={`${styles.subSectionBlock} ${contentStyles.discoidMriBlock}`}>
              <h3 className={styles.discoidMriTitle}>{copy.discoid.mriTitle}</h3>
              <div className={contentStyles.discoidCriteriaWrap}>
                <table className={contentStyles.discoidCriteriaTable} data-discoid-criteria aria-label={copy.discoid.mriTitle}>
                  <thead><tr>{copy.discoid.mriHeaders.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
                  <tbody>
                    <tr>
                      <th rowSpan={2} scope="rowgroup">{copy.discoid.mriRows[0][0]}</th>
                      <td>{copy.discoid.mriRows[0][1]}</td>
                      <td>{copy.discoid.mriRows[0][2]}</td>
                    </tr>
                    <tr>
                      <td>{copy.discoid.mriRows[1][1]}</td>
                      <td>{copy.discoid.mriRows[1][2]}</td>
                    </tr>
                  </tbody>
                  <tbody>
                    <tr>
                      <th scope="row">{copy.discoid.mriRows[2][0]}</th>
                      <td>{copy.discoid.mriRows[2][1]}</td>
                      <td>{copy.discoid.mriRows[2][2]}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <DiscoidMriSchematics lang={lang} />
            </div>
            <Callout type="cave" label={copy.caveLabel}>{copy.discoid.cave}</Callout>
          </Section>

          <Section
            id="therapie"
            eyebrow="06"
            title={<>{copy.therapy.titlePrefix || copy.therapy.title}: <span className={styles.greenTitle}>{copy.therapy.saveText || 'Save the Meniscus'}</span></>}
            lead={copy.therapy.lead}
            {...sectionProps('therapie')}
           migrationChapter>
            <div className={contentStyles.discoidCriteriaWrap}>
              <table className={`${contentStyles.discoidCriteriaTable} ${contentStyles.therapyTable}`} data-therapy-table aria-label={copy.therapy.title}>
                <thead><tr>{copy.therapy.tableHeaders.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
                <tbody>{copy.therapy.tableRows.map(([situation, principle]) => (
                  <tr key={situation}>
                    <th scope="row">{situation}</th>
                    <td>{principle}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <Callout label={copy.keyLabel}>{copy.therapy.key}</Callout>
          </Section>

          <Section id="lernvideo" eyebrow="07" title={copy.video.title} lead="" {...sectionProps('lernvideo')} migrationChapter>
            <div className={styles.videoCard}>
              <div className={styles.videoFrameWrap}>
                <iframe
                  src={YOUTUBE_EMBED_URL}
                  title={copy.video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
              <h3>{copy.video.title}</h3>
              <p>{copy.video.text}</p>
              <a href={copy.video.url} target="_blank" rel="noopener noreferrer" className={styles.videoButton}>
                ▶ {copy.video.cta}
              </a>
            </div>
          </Section>

          <Section id="takehome" eyebrow="08" title={takeHomeCopy.title} lead="" className={styles.takeHomeSection} {...sectionProps('takehome')} migrationChapter>
            <p className={contentStyles.summaryLead}>{takeHomeCopy.lead}</p>
            <TakeHomeItems items={takeHomeItems} />
          </Section>


        </article>
      </div>

      {previewImage && (
        <div className={styles.imageModal} role="dialog" aria-modal="true" onClick={() => setPreviewImage(null)}>
          <div className={styles.imageModalContent} onClick={(event) => event.stopPropagation()}>
            <button type="button" className={styles.imageModalClose} onClick={() => setPreviewImage(null)} aria-label={copy.closePreview}>×</button>
            <img src={previewImage.src} alt={previewImage.alt} />
          </div>
        </div>
      )}

      <MobileLearningPath sections={copy.sections} toc={copy.toc} activeId={openId} readSections={readSections} onSelect={selectSection} />

    </LegacyLessonMigration>
  )
}

function MeniscusNote({ item, lang }) {
  if (item.rows) return <TeachingRows rows={item.rows[lang] || item.rows.de} />
  return <p>{item.text[lang] || item.text.de}</p>
}
