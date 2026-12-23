'use client'

import { readingLines } from '@/components/lesson-template/LessonReading'
import TeachingRows from '@/components/lesson-template/TeachingRows'
import { styles, Table, Callout, ImageFigure } from './MeniscusAnatomy'
import { outline } from './outline'
import { useLanguage } from '@/providers/LanguageProvider'
import { TEAR_CASE_FRAMES } from './tearCaseFrames'
import LessonCaseGallery from '@/components/LessonCaseGallery'
import MeniscusTextLesson from '@/app/andarun/test/MeniscusTextLesson'
import TearTypeExplorer from './TearTypeExplorer'
import LotyschClassification from './LotyschClassification'
import { DiscoidComparison, DiscoidMriSchematics } from './DiscoidSchematics'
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
    "grading": {
      "title": "Lotysch-Klassifikation",
      "lead": "Das historische Signalgrading beschreibt das MRT-Signalmuster.\nFür den klinischen Befund sind Oberflächenkontakt, morphologischer Defekt und Rissgeometrie hilfreicher als die Zahl allein. Eine Histologie oder Reparabilität wird daraus nicht sicher abgeleitet.",
      sourceCrossReference: "MSK.pdf, PDF-S. 46 (Druck-S. 45), bezeichnet komplexe, mehrdimensionale, mazerierte oder dislozierte Morphologie als „Stoller Grad IV“. Das ist eine separate, quellenspezifische Morphologiebezeichnung und keine Erweiterung des hier gezeigten Lotysch-Signalgradings 0–III; dort beschreibt Grad III den Kontakt des Signals zur Gelenkoberfläche.\nEine 1:1-Zuordnung zum separat gezeigten Jerosch-Erweiterungsgrad IV wird nicht behauptet.",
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
      ]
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
      ]
    },
    "video": {
      "title": "Lernvideo",
      "text": "Das Lernvideo zum Thema Meniskus ist jetzt auf YouTube verfügbar.",
      "cta": "Video auf YouTube ansehen",
      "url": "https://youtu.be/L03fPcRZm_o?si=RzNDyM-Fmtig8I10"
    }
  },
  "en": {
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
    "grading": {
      "title": "Lotysch classification",
      "lead": "Historical signal grading describes the MRI signal pattern.\nSurface contact, morphological defects and tear geometry are more useful in clinical reports than a number alone. Histology or repairability cannot be reliably inferred from it.",
      sourceCrossReference: "MSK.pdf, physical p.46 (printed p.45), labels complex, multi-plane, macerated or displaced morphology “Stoller grade IV”. This is a separate, source-specific morphology label, not an extension of the Lotysch signal grading shown here (grades 0–III); grade III in that system describes signal reaching an articular surface.\nNo one-to-one mapping to the separately shown Jerosch extension grade IV is claimed.",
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
      ]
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
      ]
    },
    "video": {
      "title": "Learning video",
      "text": "The learning video for this meniscus chapter is now available on YouTube.",
      "cta": "Watch on YouTube",
      "url": "https://youtu.be/L03fPcRZm_o?si=RzNDyM-Fmtig8I10"
    }
  },
  "fa": {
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
    "grading": {
      "title": "طبقه‌بندی Lotysch",
      "lead": "درجه‌بندی تاریخی سیگنال الگوی MRI را توصیف می‌کند.\nدر گزارش بالینی، تماس سطحی، نقص مورفولوژیک و هندسهٔ پارگی از عدد تنها مفیدترند. بافت‌شناسی یا قابلیت ترمیم از آن با اطمینان استنتاج نمی‌شود.",
      sourceCrossReference: "در MSK.pdf، صفحهٔ PDF ۴۶ (صفحهٔ چاپی ۴۵)، مورفولوژی پیچیده، چندصفحه‌ای، ماکره یا جابه‌جا‌شده «Stoller Grade IV» نامیده شده است. این یک برچسب مورفولوژیک جداگانه و مختص این منبع است، نه ادامهٔ درجه‌بندی سیگنال Lotysch در این درس (درجات ۰ تا III)؛ در آن، درجهٔ III یعنی سیگنال به سطح مفصلی می‌رسد.\nهیچ تطبیق یک‌به‌یکی با درجهٔ IV توسعه‌یافتهٔ Jerosch که جداگانه نمایش داده شده ادعا نمی‌شود.",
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
      ]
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
      ]
    },
    "video": {
      "title": "ویدیوی آموزشی",
      "text": "ویدیوی آموزشی این بخش درباره منیسک اکنون در YouTube در دسترس است.",
      "cta": "مشاهده ویدیو در YouTube",
      "url": "https://youtu.be/L03fPcRZm_o?si=RzNDyM-Fmtig8I10"
    }
  }
}
const YOUTUBE_EMBED_URL = 'https://www.youtube-nocookie.com/embed/L03fPcRZm_o'

export default function MemberChapters({ id }) {
  const { lang } = useLanguage()
  const copy = CONTENT[lang]
  if (id === 'mrt') return <>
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
  </>
  if (id === 'grading') return <>
    <p className={styles.subSectionLead}>{readingLines(copy.grading.lead)}</p>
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
  </>
  if (id === 'risstypen') return <>
    <p>{copy.tearTypes.lead}</p>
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
  </>
  if (id === 'discoider') return <>
    <p>{copy.discoid.lead}</p>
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
  </>
  if (id === 'therapie') return <>
    <p>{readingLines(copy.therapy.lead)}</p>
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
    <Callout label={copy.keyLabel}>{outline[lang].therapyKey}</Callout>
  </>
  if (id === 'lernvideo') return <>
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
  </>
  return null
}

function MeniscusNote({ item, lang }) {
  if (item.rows) return <TeachingRows rows={item.rows[lang] || item.rows.de} />
  return <p>{readingLines(item.text[lang] || item.text.de)}</p>
}
