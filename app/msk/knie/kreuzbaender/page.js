'use client'
import { readingLines } from '@/components/lesson-template/LessonReading'
import LegacyLessonMigration from '@/components/lesson-template/LegacyLessonMigration'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import styles from './page.module.css'
import { useLanguage } from '@/providers/LanguageProvider'
import { useLessonReadStatus } from '@/hooks/useLessonReadStatus'
import LessonHero from '@/components/LessonHero'
import { KNEE_BICEPS_COMPLETION, KNEE_BICEPS_CORRECT_INDEX, KNEE_BICEPS_SOURCE } from '@/data/kneeBicepsCompletion'

const COPY = {
  de: {
    crumbMsk: 'MSK',
    crumbKnee: 'Knie',
    badge: 'Dr. Zia',
    title: 'Knie-Ligamente',
    heroAlt: 'Schematische Knieanatomie mit Kreuzbändern im Gelenkzentrum und medialem sowie lateralem Seitenband.',
    quiz: 'MCQ',
    cards: 'Flashcards',
    zoomImage: 'Bild vergrößern',
    closePreview: 'Bildansicht schließen',
    markRead: 'Als gelesen markieren',
    markedRead: 'Gelesen',
    stats: [
      ['I-III', 'MRT-Schweregrade von Zerrung bis Komplettruptur'],
      ['VKB', 'häufigste Bandverletzung am Knie'],
      ['PLC', 'Arcuate Sign als Red Flag'],
    ],
    toc: 'Inhalt',
    nav: [
      ['grading', 'MRT-Grading'],
      ['lateral', 'Lateral / PLC'],
      ['medial', 'Medial / MCL'],
      ['acl', 'VKB'],
      ['pcl', 'HKB'],
      ['takehome', 'Take-home'],
    ],
    sections: {
      grading: {
        title: 'Schweregradeinteilung von Bandverletzungen in MRT',
        lead: 'Die Grundlogik ist einfach: erst Kontur, dann intraligamentäres Signal, dann Diskontinuität beurteilen.',
        cards: [
          ['Grad I: Zerrung', ['Bandkontur vollständig erhalten.', 'Nur periligamentöses Ödem bzw. Flüssigkeitssaum um das dunkle Band.']],
          ['Grad II: Partialruptur', ['Band verdickt mit erhöhtem intraligamentösem Signal.', 'Teilweise Konturunterbrechung; einzelne Fasern bleiben durchgängig.']],
          ['Grad III: Komplettruptur', ['Vollständige Diskontinuität des Bandes.', 'Oft welliger Verlauf der Bandstümpfe durch fehlende Spannung.']],
        ],
      },
      lateral: {
        title: 'Lateraler Kollateralbandkomplex',
        lead: 'Zum lateralen Komplex gehören LCL, Biceps-femoris-Sehne, Popliteussehne und das Ligamentum arcuatum. Er stabilisiert vor allem gegen Varus-Stress und posterolaterale Instabilität.',
        cards: [
          ['LCL', ['Verläuft vom Epicondylus lateralis femoris zum Fibulaköpfchen.', 'Primärer Widerstand gegen Varus-Stress.']],
          ['Popliteus / Biceps femoris', ['Die Biceps-femoris-Sehne setzt am Fibulaköpfchen an.', 'Die Popliteussehne verläuft direkt lateral des Außenmeniskus, intraartikulär aber extrasynovial.']],
          ['Arcuate Sign', ['Avulsionsfraktur am Apex des Fibulaköpfchens.', 'Red Flag für schwere Verletzung des posterolateralen Eckpunkts.']],
          ['Verlauf lesen', ['Initial: Ödem, Signalsteigerung und Konturunterbrechung sprechen für akute Verletzung.', 'Später: Ödem nimmt ab, Kontinuität kann sich wieder darstellen; mildes intraligamentäres Signal kann auch nach Monaten persistieren.']],
        ],
        note: 'Merksatz: Segond-Fraktur an der Tibia spricht für VKB-Ruptur; Arcuate Sign an der Fibula spricht für posterolaterale Instabilität.',
      },
      medial: {
        title: 'Medialer Kollateralbandkomplex',
        lead: 'Der mediale Komplex besteht aus oberflächlichem und tiefem MCL, Posterior Oblique Ligament und dem Semimembranosus-Sehnenfächer.',
        cards: [
          ['Oberflächliches MCL', ['Ursprung am Epicondylus medialis femoris.', 'Ansatz etwa 5 cm distal der Gelenklinie an der Tibia, unter den Pes-anserinus-Sehnen.']],
          ['Tiefes MCL', ['Lokale Verdickung der Gelenkkapsel.', 'Enge Verbindung zum Innenmeniskus.']],
          ['POL', ['Liegt posterior zum oberflächlichen MCL.', 'Bei jeder MCL-Verletzung gezielt dorsal mitbeurteilen.']],
          ['Verlauf lesen', ['Trauma: periligamentäres Ödem und Signalsteigerung zeigen die akute MCL-Verletzung.', 'Nach 6-12 Wochen: Ödem regredient; narbige Verdickung oder intraligamentäres Signal kann Heilung bedeuten, nicht automatisch Re-Ruptur.']],
        ],
        note: 'Persistierende intraligamentäre Signalsteigerung nach MCL-Partialruptur kann über 12 Wochen hinaus als fibrovaskuläre Heilung sichtbar bleiben.',
      },
      acl: {
        title: 'Vorderes Kreuzband',
        lead: 'Das VKB liegt intraartikulär, aber extrasynovial, und zieht von lateral femoral nach medial tibial. Es besteht aus anteromedialem und posterolateralem Bündel.',
        cards: [
          ['Normale Bündelung', ['AM- und PL-Bündel verlaufen in Extension weitgehend parallel.', 'Feine streifige Signalanhebungen zwischen den Bündeln können physiologisch sein.']],
          ['VKB-Ruptur', ['Direkte Zeichen: Faserdiskontinuität, T2/PD-Signalsteigerung, flacher oder welliger Verlauf.', 'Indirekte Zeichen: laterale Kissing contusions, anteriore Tibiasubluxation und gebogenes HKB; zusammen mit dem direkten Bandbefund bewerten.']],
          ['Mechanismus und Begleitzeichen', ['Häufig ist ein indirekter, nicht-kontaktbedingter Dreh-/Valgusmechanismus, etwa beim Sport.', 'Kissing contusions betreffen typischerweise den lateralen Femurkondylus und das posterolaterale Tibiaplateau.']],
          ['Röntgen und Therapieziele', ['Begleitzeichen im Röntgen sind ein Gelenkerguss und eine Impressionsfraktur am lateralen Femurkondylus; eine Segond-Fraktur ist ein wichtiger Hinweis auf eine VKB-Verletzung.', 'Therapie und Prognose richten sich auch nach dem Aktivitätsniveau. Ein wesentliches Ziel ist, chronische Instabilität und daraus folgende sekundäre Meniskus- und Knorpelschäden zu vermeiden.']],
          ['Mukoide Degeneration', ['Chronische Einlagerung von Glykosaminoglykanen zwischen die Fasern.', 'Sellerie-Zeichen: durchgehende dunkle Fasern in hellem T2-hyperintensem Gewebe bei vergrößertem Band. Den gesamten Faserverlauf prüfen; Signal allein beweist keine Ruptur.']],
        ],
        note: 'Unhappy Triad: VKB-Ruptur, MCL-Ruptur und Innenmeniskusläsion nach Valgustrauma mit Außenrotation bei fixiertem Unterschenkel.',
      },
      pcl: {
        title: 'Hinteres Kreuzband',
        lead: 'Das HKB zieht von medial femoral nach lateral/posterior tibial. Es ist kräftiger und signalärmer als das VKB und hat kein zwischengelagertes Fett-/Synovialgewebe.',
        cards: [
          ['Epidemiologie', ['Isolierte HKB-Verletzungen sind selten.', 'Die HKB-Ruptur ist deutlich seltener als die VKB-Ruptur.']],
          ['Mechanismus', ['Typisch ist ein direkter anteriorer Anprall auf die Tibia bei gebeugtem Knie.', 'Klassisches Beispiel: Dashboard Injury; alternativ extreme Hyperflexion.']],
          ['MRT', ['Verletztes HKB kann verdickt, signalverändert oder diskontinuierlich erscheinen. Signal und Dicke allein trennen Teil- und Komplettruptur nicht sicher.', 'Eine Rekonstruktion kann bei ausgeprägter symptomatischer Instabilität trotz nichtoperativer Behandlung oder bei kombinierten Verletzungen erwogen werden; die Entscheidung ist individuell.']],
        ],
      },
      takehome: {
        title: 'Take-home Message',
        lead: 'Für die MRT-Befundung der Knie-Ligamente zählt weniger ein einzelnes Bildzeichen, sondern die Kombination aus Kontur, Signal, Verlauf, Begleitödem und typischem Verletzungsmuster.',
        items: [
          ['01', 'Grading zuerst sauber trennen', 'Grad I bedeutet erhaltene Bandkontur mit periligamentösem Ödem. Grad II bedeutet Partialruptur mit Verdickung, Signalsteigerung und noch durchgängigen Fasern. Grad III bedeutet komplette Diskontinuität, oft mit welligem Bandverlauf.'],
          ['02', 'Lateral heißt immer auch PLC denken', 'Beim lateralen Komplex LCL, Biceps-femoris-Sehne, Popliteus und Arcuate-Komplex gemeinsam betrachten. Das Arcuate Sign am Fibulaköpfchen ist eine Red Flag für posterolaterale Instabilität.'],
          ['03', 'Bei MCL immer dorsal weitersehen', 'Eine MCL-Verletzung nicht isoliert beenden: Das POL und die posteromediale Ecke aktiv mitbeurteilen. Im Verlauf kann intraligamentäres Signal durch Heilung persistieren und ist nicht automatisch Re-Ruptur.'],
          ['04', 'VKB-Ruptur über direkte und indirekte Zeichen sichern', 'Direkt: Faserdiskontinuität, T2/PD-Signalsteigerung, flach-welliger Verlauf. Indirekt: Kissing contusions, anteriore Tibiasubluxation und gebogenes HKB. Normale Bündelseptierung nicht als Teilruptur überwerten.'],
          ['05', 'HKB ist seltener und mechanistisch anders', 'HKB-Rupturen entstehen klassisch durch posterior gerichtete Kraft auf die Tibia bei gebeugtem Knie, zum Beispiel Dashboard Injury. In der MRT wirkt das HKB oft verdickt, signalverändert oder diskontinuierlich.'],
        ],
      },
    },
    figures: {
      lateral: [
        ['/knieligamente/lateral-collateral-complex.png', 'Lateraler Kollateralbandkomplex: LCL, Popliteus und Biceps-femoris-Bezug.'],
        ['/knieligamente/lcl-biceps-v-sign.png', 'Sagittales V am Fibulaköpfchen: LCL anteromedial, Biceps-femoris-Sehne posterolateral.'],
        ['/knieligamente/lcl-followup-series.png', 'LCL-Verlauf von links nach rechts: initial, nach 3 Monaten, nach 6 Monaten und nach 24 Monaten. Das akute Umgebungsödem nimmt ab, die Bandkontinuität stellt sich wieder dar; eine milde intraligamentäre Signalhebung kann persistieren.'],
        ['/knieligamente/plc-anatomy-axial.png', KNEE_BICEPS_COMPLETION.de.anatomyCaption],
      ],
      medial: [
        ['/knieligamente/medial-complex-anatomy.png', 'Medialer Komplex mit MCL, POL und Semimembranosus-Anteilen.'],
        ['/knieligamente/mcl-layered-anatomy.png', 'Oberflächliches und tiefes MCL mit Nähe zum Innenmeniskus.'],
        ['/knieligamente/mcl-partial-followup.png', 'MCL-Partialruptur im Verlauf: Trauma, nach 6 Wochen und nach 12 Wochen. Das periligamentäre Ödem nimmt ab; eine narbige Verdickung bzw. intraligamentäre Signalhebung kann als Heilungszeichen verbleiben. Quelle: MSK.pdf, PDF-S. 61 (Druck-S. 60). Der eingeblendete PDF-Hinweis lautet: „MCL-Verletzungen häufig, Therapie meist konservativ“ – eine allgemeine Quellenangabe, keine individuelle Therapieempfehlung.'],
        ['/knieligamente/mcl-sprain-followup.png', 'Beispiel einer Grad-I-MCL-Zerrung: im Ausgangsbild periligamentäres Ödem bei erhaltener Bandkontur und ohne intraligamentäre Signalsteigerung; nach 2 Wochen deutlich rückläufig. Quelle: MSK.pdf, PDF-S. 61 (Druck-S. 60).'],
        ['/knieligamente/mcl-pol-rupture.png', 'MCL-Ruptur mit Beteiligung des POL in koronarer und axialer Darstellung. Quelle: MSK.pdf, PDF-S. 62 (Druck-S. 61).'],
      ],
      acl: [
        ['/knieligamente/acl-sagittal-anatomy.jpeg', 'VKB-Anatomie in sagittaler Orientierung.'],
        ['/knieligamente/acl-normal-signal.png', 'Normale Signalsteigerung zwischen AM- und PL-Bündel nicht als Teilruptur überwerten.'],
        ['/knieligamente/acl-kissing-contusions.png', 'Kissing contusions als indirektes Zeichen einer VKB-Ruptur.'],
        ['/knieligamente/acl-avulsion-xray.jpeg', 'AP-Röntgenaufnahme eines knöchernen VKB-Ausrisses an der Eminentia intercondylaris. Quelle: MSK.pdf, PDF-S. 64 (Druck-S. 63), rID 90186.'],
        ['/knieligamente/acl-mucoid-degeneration.png', 'Mukoide VKB-Degeneration mit Sellerie-Zeichen.'],
      ],
      pcl: [
        ['/knieligamente/pcl-normal-views.png', 'Normales HKB in axialer und sagittaler Darstellung.'],
        ['/knieligamente/pcl-rupture-sagittal.jpeg', 'HKB-Ruptur: verdickte und signalveränderte Struktur.'],
        ['/knieligamente/pcl-rupture-marked.jpeg', 'Markierte HKB-Läsion in sagittaler MRT.'],
        ['/knieligamente/pcl-coronal.jpeg', 'Koronare HKB-Darstellung.'],
      ],
    },
  },
  en: {
    crumbMsk: 'MSK',
    crumbKnee: 'Knee',
    badge: 'Dr. Zia',
    title: 'Knee ligaments',
    heroAlt: 'Schematic knee anatomy showing the cruciate ligaments centrally and the medial and lateral collateral ligaments.',
    quiz: 'MCQ',
    cards: 'Flashcards',
    zoomImage: 'Enlarge image',
    closePreview: 'Close image preview',
    markRead: 'Mark as read',
    markedRead: 'Read',
    stats: [['I-III', 'MRI grading from sprain to complete tear'], ['ACL', 'most common knee ligament injury'], ['PLC', 'arcuate sign as red flag']],
    toc: 'Contents',
    nav: [['grading', 'MRI grading'], ['lateral', 'Lateral / PLC'], ['medial', 'Medial / MCL'], ['acl', 'ACL'], ['pcl', 'PCL'], ['takehome', 'Take-home']],
    sections: {},
    figures: {},
  },
  fa: {
    crumbMsk: 'MSK',
    crumbKnee: 'زانو',
    badge: 'Dr. Zia',
    title: 'رباط‌های زانو',
    heroAlt: 'نمای شماتیک آناتومی زانو با رباط‌های صلیبی در مرکز مفصل و رباط‌های جانبی مدیال و لترال.',
    quiz: 'MCQ',
    cards: 'Flashcards',
    zoomImage: 'بزرگ‌نمایی تصویر',
    closePreview: 'بستن تصویر',
    markRead: 'علامت‌گذاری به عنوان خوانده‌شده',
    markedRead: 'خوانده شد',
    stats: [['I-III', 'درجه‌بندی MRI از کشیدگی تا پارگی کامل'], ['ACL', 'شایع‌ترین آسیب رباطی زانو'], ['PLC', "علامت آرکوات (Arcuate sign) به عنوان هشدار مهم"]],
    toc: 'محتوا',
    nav: [['grading', 'درجه‌بندی MRI'], ['lateral', 'لترال / PLC'], ['medial', 'مدیال / MCL'], ['acl', 'ACL'], ['pcl', 'PCL'], ['takehome', 'نکات کلیدی']],
    sections: {},
    figures: {},
  },
}

COPY.en.sections = {
  grading: {
    title: 'MRI grading of ligament injuries',
    lead: 'The basic logic is simple: first assess contour, then intraligamentous signal, then discontinuity.',
    cards: [
      ['Grade I: sprain', ['Ligament contour is completely preserved.', 'Only periligamentous oedema or a rim of fluid around the dark ligament.']],
      ['Grade II: partial tear', ['Ligament is thickened with increased intraligamentous signal.', 'Partial contour interruption; some fibres remain continuous.']],
      ['Grade III: complete tear', ['Complete ligament discontinuity.', 'Often a wavy appearance of the ligament ends due to loss of tension.']],
    ],
  },
  lateral: {
    title: 'Lateral collateral ligament complex',
    lead: 'The lateral complex includes the LCL, biceps femoris tendon, popliteus tendon and arcuate ligament. It mainly stabilises against varus stress and posterolateral instability.',
    cards: [
      ['LCL', ['Runs from the lateral femoral epicondyle to the fibular head.', 'Primary restraint against varus stress.']],
      ['Popliteus / biceps femoris', ['The biceps femoris tendon inserts at the fibular head.', 'The popliteus tendon runs directly lateral to the lateral meniscus, intra-articular but extrasynovial.']],
      ['Arcuate sign', ['Avulsion fracture at the apex of the fibular head.', 'Red flag for severe posterolateral corner injury.']],
      ['Reading follow-up', ['Initial: oedema, increased signal and contour interruption indicate acute injury.', 'Later: oedema decreases and continuity may return; mild intraligamentous signal can persist for months.']],
    ],
    note: 'Memory hook: Segond fracture at the tibia suggests ACL tear; arcuate sign at the fibula suggests posterolateral instability.',
  },
  medial: {
    title: 'Medial collateral ligament complex',
    lead: 'The medial complex consists of superficial and deep MCL, posterior oblique ligament and the semimembranosus tendon fan.',
    cards: [
      ['Superficial MCL', ['Originates at the medial femoral epicondyle.', 'Inserts about 5 cm distal to the joint line at the tibia, below the pes anserinus tendons.']],
      ['Deep MCL', ['Local thickening of the joint capsule.', 'Close connection to the medial meniscus.']],
      ['POL', ['Lies posterior to the superficial MCL.', 'Assess it deliberately in every MCL injury.']],
      ['Reading follow-up', ['Trauma: periligamentous oedema and increased signal show acute MCL injury.', 'After 6-12 weeks: oedema regresses; scar-like thickening or intraligamentous signal may represent healing, not necessarily re-tear.']],
    ],
    note: 'Persistent intraligamentous signal after partial MCL tear may remain visible beyond 12 weeks as fibrovascular healing.',
  },
  acl: {
    title: 'Anterior cruciate ligament',
    lead: 'The ACL is intra-articular but extrasynovial and runs from the lateral femur to the medial tibia. It consists of an anteromedial and a posterolateral bundle.',
    cards: [
      ['Normal bundles', ['The AM and PL bundles run largely parallel in extension.', 'Fine streaky signal between the bundles may be physiologic.']],
      ['ACL tear', ['Direct signs: fibre discontinuity, T2/PD signal increase, flattened or wavy course.', 'Indirect signs: lateral kissing contusions, anterior tibial subluxation and buckled PCL; interpret alongside the direct ligament findings.']],
      ['Mechanism and associated signs', ['An indirect, non-contact pivot/valgus mechanism during sport is common.', 'Kissing contusions typically involve the lateral femoral condyle and posterolateral tibial plateau.']],
      ['Radiographs and treatment goals', ['Associated radiographic signs include a joint effusion and an impaction fracture of the lateral femoral condyle; a Segond fracture is an important clue to ACL injury.', 'Treatment and prognosis also depend on activity level. A key goal is to prevent chronic instability and resulting secondary meniscal and cartilage damage.']],
      ['Mucoid degeneration', ['Chronic glycosaminoglycan deposition between ACL fibres.', 'Celery-stalk sign: continuous dark fibres within bright T2-hyperintense tissue in an enlarged ligament. Assess the entire fibre course; signal alone does not prove a tear.']],
    ],
    note: 'Unhappy triad: ACL tear, MCL tear and medial meniscus lesion after valgus trauma with external rotation and a fixed lower leg.',
  },
  pcl: {
    title: 'Posterior cruciate ligament',
    lead: 'The PCL runs from the medial femur to the lateral/posterior tibia. It is stronger and lower in signal than the ACL and has no interposed fat/synovial tissue.',
    cards: [
      ['Epidemiology', ['Isolated PCL injuries are rare.', 'PCL tears are much less common than ACL tears.']],
      ['Mechanism', ['A direct anterior blow to the tibia with the knee flexed is typical.', 'Classic example: dashboard injury; another mechanism is extreme hyperflexion.']],
      ['MRI', ['An injured PCL may appear thickened, signal-altered or discontinuous. Signal and thickness alone do not reliably distinguish partial from complete tear.', 'Reconstruction may be considered for marked symptomatic instability that persists despite non-operative care, or for combined injuries; the decision is individualised.']],
    ],
  },
  takehome: {
    title: 'Take-home message',
    lead: 'For MRI reporting of knee ligaments, the key is not a single sign but the combination of contour, signal, course, surrounding oedema and typical injury pattern.',
    items: [
      ['01', 'Separate grading first', 'Grade I means preserved ligament contour with periligamentous oedema. Grade II means partial tear with thickening, increased signal and some continuous fibres. Grade III means complete discontinuity, often with a wavy ligament course.'],
      ['02', 'Lateral means thinking about the PLC', 'Assess the LCL, biceps femoris tendon, popliteus and arcuate complex together. The arcuate sign at the fibular head is a red flag for posterolateral instability.'],
      ['03', 'With MCL, keep looking posteriorly', 'Do not stop at the MCL alone: assess the POL and posteromedial corner deliberately. On follow-up, intraligamentous signal can persist as healing and does not automatically mean re-tear.'],
      ['04', 'Secure ACL tear with direct and indirect signs', 'Direct: fibre discontinuity, T2/PD signal increase, flattened or wavy course. Indirect: kissing contusions, anterior tibial subluxation and buckled PCL. Do not overcall normal bundle septation as partial tear.'],
      ['05', 'PCL is rarer and mechanically different', 'PCL tears classically result from posteriorly directed force on the tibia with the knee flexed, for example dashboard injury. On MRI the PCL often appears thickened, signal-altered or discontinuous.'],
    ],
  },
}
COPY.en.figures = {
  lateral: [
    ['/knieligamente/lateral-collateral-complex.png', 'Lateral collateral complex: LCL, popliteus and biceps femoris relationship.'],
    ['/knieligamente/lcl-biceps-v-sign.png', 'Sagittal V at the fibular head: LCL anteromedial, biceps femoris tendon posterolateral.'],
    ['/knieligamente/lcl-followup-series.png', 'LCL follow-up from left to right: initial, after 3 months, after 6 months and after 24 months. The acute surrounding oedema decreases and ligament continuity returns; mild intraligamentous signal may persist.'],
    ['/knieligamente/plc-anatomy-axial.png', KNEE_BICEPS_COMPLETION.en.anatomyCaption],
  ],
  medial: [
    ['/knieligamente/medial-complex-anatomy.png', 'Medial complex with MCL, POL and semimembranosus components.'],
    ['/knieligamente/mcl-layered-anatomy.png', 'Superficial and deep MCL with close relationship to the medial meniscus.'],
    ['/knieligamente/mcl-partial-followup.png', 'Partial MCL tear over time: trauma, after 6 weeks and after 12 weeks. Periligamentous oedema decreases; scar-like thickening or intraligamentous signal may remain as a healing finding. Source: MSK.pdf, physical p. 61 (printed p. 60). The embedded source note says “MCL injuries are common; treatment is usually conservative”; this is a general source statement, not an individual treatment recommendation.'],
    ['/knieligamente/mcl-sprain-followup.png', 'Example of a grade I MCL sprain: initial periligamentous oedema with preserved ligament contour and no intraligamentous signal increase; markedly reduced after 2 weeks. Source: MSK.pdf, PDF p. 61 (printed p. 60).'],
    ['/knieligamente/mcl-pol-rupture.png', 'MCL tear with POL involvement on coronal and axial images. Source: MSK.pdf, PDF p. 62 (printed p. 61).'],
  ],
  acl: [
    ['/knieligamente/acl-sagittal-anatomy.jpeg', 'ACL anatomy in sagittal orientation.'],
    ['/knieligamente/acl-normal-signal.png', 'Normal signal between AM and PL bundles should not be overcalled as partial tear.'],
    ['/knieligamente/acl-kissing-contusions.png', 'Kissing contusions as an indirect sign of ACL tear.'],
    ['/knieligamente/acl-avulsion-xray.jpeg', 'AP radiograph of a bony ACL avulsion at the intercondylar eminence. Source: MSK.pdf, PDF p. 64 (printed p. 63), rID 90186.'],
    ['/knieligamente/acl-mucoid-degeneration.png', 'Mucoid ACL degeneration with celery-stalk sign.'],
  ],
  pcl: [
    ['/knieligamente/pcl-normal-views.png', 'Normal PCL in axial and sagittal views.'],
    ['/knieligamente/pcl-rupture-sagittal.jpeg', 'PCL tear: thickened and signal-altered structure.'],
    ['/knieligamente/pcl-rupture-marked.jpeg', 'Marked PCL lesion on sagittal MRI.'],
    ['/knieligamente/pcl-coronal.jpeg', 'Coronal PCL depiction.'],
  ],
}
COPY.fa.sections = {
  grading: {
    title: 'درجه‌بندی آسیب رباط در MRI',
    lead: 'منطق اصلی ساده است: اول کانتور، سپس سیگنال داخل رباط، و بعد ناپیوستگی را بررسی کن.',
    cards: [
      ['درجه I: کشیدگی', ['کانتور رباط کاملاً حفظ شده است.', 'فقط ادم اطراف رباط یا حاشیه مایع دور رباط تیره دیده می‌شود.']],
      ['درجه II: پارگی نسبی', ['رباط ضخیم شده و سیگنال داخل رباط افزایش یافته است.', 'قطع نسبی کانتور وجود دارد؛ بخشی از فیبرها هنوز پیوسته‌اند.']],
      ['درجه III: پارگی کامل', ['ناپیوستگی کامل رباط.', 'اغلب نمای موج‌دار انتهای رباط به علت از دست رفتن کشش دیده می‌شود.']],
    ],
  },
  lateral: {
    title: 'کمپلکس رباط جانبی لترال',
    lead: 'کمپلکس لترال شامل LCL، تاندون بایسپس فموریس، تاندون پوپلیتئوس و رباط آرکوات است. نقش اصلی آن مقاومت در برابر استرس واروس و ناپایداری خلفی-لترال است.',
    cards: [
      ['LCL', ['از اپی‌کوندیل لترال فمور به سر فیبولا می‌رود.', 'مقاومت اصلی در برابر استرس واروس است.']],
      ['پوپلیتئوس / بایسپس فموریس', ['تاندون بایسپس فموریس به سر فیبولا می‌چسبد.', 'تاندون پوپلیتئوس درست لترال منیسک خارجی عبور می‌کند؛ داخل مفصل ولی خارج از سینوویوم است.']],
      ['Arcuate sign', ['شکستگی کندگی در رأس سر فیبولا.', 'هشدار مهم برای آسیب شدید گوشه خلفی-لترال زانو.']],
      ['خواندن سیر زمانی', ['در ابتدا: ادم، افزایش سیگنال و قطع کانتور نشانه آسیب حاد است.', 'بعداً: ادم کم می‌شود و پیوستگی رباط می‌تواند دوباره دیده شود؛ سیگنال خفیف داخل رباط ممکن است ماه‌ها باقی بماند.']],
    ],
    note: "نکته حفظی: شکستگی Segond در تیبیا به نفع پارگی ACL است؛ علامت آرکوات (Arcuate sign) در فیبولا به نفع ناپایداری خلفی-لترال است.",
  },
  medial: {
    title: 'کمپلکس رباط جانبی مدیال',
    lead: 'کمپلکس مدیال شامل MCL سطحی و عمقی، رباط مایل خلفی و فن تاندونی سمی‌ممبرانوسوس است.',
    cards: [
      ['MCL سطحی', ['از اپی‌کوندیل مدیال فمور منشأ می‌گیرد.', 'حدود ۵ سانتی‌متر دیستال‌تر از خط مفصل روی تیبیا، زیر تاندون‌های پس آنسرینوس، می‌چسبد.']],
      ['MCL عمقی', ['ضخیم‌شدگی موضعی کپسول مفصلی است.', 'ارتباط نزدیک با منیسک داخلی دارد.']],
      ['POL', ['خلف MCL سطحی قرار دارد.', 'در هر آسیب MCL باید هدفمند بررسی شود.']],
      ['خواندن سیر زمانی', ['در تروما: ادم اطراف رباط و افزایش سیگنال آسیب حاد MCL را نشان می‌دهد.', 'پس از ۶ تا ۱۲ هفته: ادم کم می‌شود؛ ضخیم‌شدن اسکاری یا سیگنال داخل رباط می‌تواند نشانه ترمیم باشد، نه الزاماً پارگی مجدد.']],
    ],
    note: 'افزایش سیگنال داخل رباط پس از پارگی نسبی MCL می‌تواند بیش از ۱۲ هفته به عنوان ترمیم فیبروواسکولار باقی بماند.',
  },
  acl: {
    title: 'رباط صلیبی قدامی',
    lead: 'ACL داخل مفصل ولی خارج از سینوویوم است و از فمور لترال به تیبیا مدیال می‌رود. از باندل قدامی-مدیال و خلفی-لترال تشکیل شده است.',
    cards: [
      ['باندل‌های طبیعی', ['باندل‌های AM و PL در اکستانسیون عمدتاً موازی‌اند.', 'سیگنال‌های خطی ظریف بین باندل‌ها می‌تواند فیزیولوژیک باشد.']],
      ['پارگی ACL', ["علائم مستقیم: قطع فیبرها، افزایش سیگنال T2/PD، مسیر با شیب کمتر یا موج‌دار.", 'علائم غیرمستقیم: kissing contusions خارجی، ساب‌لوکساسیون قدامی تیبیا و PCL خمیده؛ همراه یافتهٔ مستقیم رباط تفسیر شوند.']],
      ['مکانیسم و علائم همراه', ['مکانیسم چرخشی/والگوس غیرتماسی، برای نمونه هنگام ورزش، شایع است.', 'Kissing contusions معمولاً کندیل لترال فمور و بخش خلفی-لترال پلاتوی تیبیا را درگیر می‌کنند.']],
      ['رادیوگرافی و اهداف درمان', ['یافته‌های همراه در رادیوگرافی شامل افیوژن مفصل و فرورفتگی کندیل لترال فمور است؛ شکستگی Segond سرنخ مهمی برای آسیب ACL است.', 'درمان و پیش‌آگهی به سطح فعالیت هم بستگی دارند. یکی از هدف‌های اصلی پیشگیری از ناپایداری مزمن و آسیب‌های ثانویه منیسک و غضروف است.']],
      ['دژنراسیون موکوئید', ['رسوب مزمن گلیکوزآمینوگلیکان‌ها بین فیبرهای ACL.', 'علامت celery-stalk: فیبرهای تیرهٔ پیوسته در بافت روشن T2 در رباط بزرگ‌شده. کل مسیر فیبرها را بسنجید؛ سیگنال به‌تنهایی پارگی را اثبات نمی‌کند.']],
    ],
    note: 'Unhappy triad: پارگی ACL، پارگی MCL و ضایعه منیسک داخلی پس از ترومای والگوس با چرخش خارجی و ساق ثابت.',
  },
  pcl: {
    title: 'رباط صلیبی خلفی',
    lead: 'PCL از فمور مدیال به تیبیا لترال/خلفی می‌رود. از ACL قوی‌تر و کم‌سیگنال‌تر است و بافت چربی/سینوویال بینابینی ندارد.',
    cards: [
      ['اپیدمیولوژی', ['آسیب منفرد PCL نادر است.', 'پارگی PCL بسیار کمتر از پارگی ACL دیده می‌شود.']],
      ['مکانیسم', ['ضربه مستقیم از جلو به تیبیا در زانوی خم‌شده تیپیک است.', 'مثال کلاسیک: dashboard injury؛ مکانیسم دیگر هایپرفلکشن شدید است.']],
      ['MRI', ["PCL آسیب‌دیده می‌تواند ضخیم، با تغییر سیگنال یا ناپیوسته دیده شود. سیگنال و ضخامت به‌تنهایی پارگی نسبی و کامل را با اطمینان جدا نمی‌کنند.", 'در صورت ناپایداری علامت‌دار و شدید که با درمان غیرجراحی برطرف نشده یا در آسیب‌های ترکیبی، بازسازی ممکن است مطرح شود؛ تصمیم‌گیری باید فردمحور باشد.']],
    ],
  },
  takehome: {
    title: 'Take-home message',
    lead: 'در گزارش MRI رباط‌های زانو، یک علامت تنها کافی نیست؛ ترکیب کانتور، سیگنال، مسیر رباط، ادم اطراف و الگوی تیپیک آسیب مهم است.',
    items: [
      ['01', 'اول درجه‌بندی را جدا کن', 'درجه I یعنی کانتور رباط حفظ شده و فقط ادم اطراف رباط وجود دارد. درجه II یعنی پارگی نسبی با ضخیم‌شدن، افزایش سیگنال و باقی‌ماندن بخشی از فیبرها. درجه III یعنی قطع کامل، اغلب با مسیر موج‌دار رباط.'],
      ['02', 'لترال یعنی PLC را هم ببین', "در کمپلکس لترال، LCL، تاندون بایسپس فموریس، پوپلیتئوس و کمپلکس آرکوات را با هم ارزیابی کن. علامت آرکوات (Arcuate sign) در سر فیبولا هشدار ناپایداری خلفی-لترال است."],
      ['03', 'در MCL نگاه را به خلف ادامه بده', 'آسیب MCL را تنها گزارش نکن: POL و گوشه خلفی-مدیال را فعالانه بررسی کن. در پیگیری، سیگنال داخل رباط می‌تواند نشانه ترمیم باشد و الزاماً پارگی مجدد نیست.'],
      ['04', 'پارگی ACL را با علائم مستقیم و غیرمستقیم ثابت کن', "مستقیم: قطع فیبرها، افزایش سیگنال T2/PD و مسیر با شیب کمتر یا موج‌دار. غیرمستقیم: kissing contusions، سابلوکساسیون قدامی تیبیا و PCL خمیده. سپتاسیون طبیعی باندل‌ها را پارگی نسبی حساب نکن."],
      ['05', 'PCL نادرتر و مکانیسم آن متفاوت است', "پارگی PCL کلاسیک با نیروی رو به عقب روی تیبیا در زانوی خم ایجاد می‌شود، مثل dashboard injury. در MRI معمولاً PCL ضخیم، با تغییر سیگنال یا ناپیوسته دیده می‌شود."],
    ],
  },
}
COPY.fa.figures = {
  lateral: [
    ['/knieligamente/lateral-collateral-complex.png', 'کمپلکس لترال: ارتباط LCL، پوپلیتئوس و بایسپس فموریس.'],
    ['/knieligamente/lcl-biceps-v-sign.png', 'V ساژیتال در سر فیبولا: LCL قدام-مدیال و تاندون بایسپس فموریس خلف-لترال.'],
    ['/knieligamente/lcl-followup-series.png', 'سیر LCL از چپ به راست: اولیه، پس از ۳ ماه، پس از ۶ ماه و پس از ۲۴ ماه. ادم حاد اطراف رباط کاهش می‌یابد و پیوستگی رباط دوباره دیده می‌شود؛ افزایش خفیف سیگنال داخل رباط می‌تواند باقی بماند.'],
    ['/knieligamente/plc-anatomy-axial.png', KNEE_BICEPS_COMPLETION.fa.anatomyCaption],
  ],
  medial: [
    ['/knieligamente/medial-complex-anatomy.png', 'کمپلکس مدیال شامل MCL، POL و اجزای سمی‌ممبرانوسوس.'],
    ['/knieligamente/mcl-layered-anatomy.png', 'MCL سطحی و عمقی با ارتباط نزدیک به منیسک داخلی.'],
    ['/knieligamente/mcl-partial-followup.png', 'سیر پارگی نسبی MCL: زمان تروما، پس از ۶ هفته و پس از ۱۲ هفته. ادم اطراف رباط کم می‌شود؛ ضخیم‌شدن اسکاری یا سیگنال داخل رباط می‌تواند به‌عنوان یافتهٔ ترمیم باقی بماند. منبع: MSK.pdf، صفحهٔ PDF ۶۱ (چاپی ۶۰). یادداشت داخل تصویر منبع می‌گوید «آسیب‌های MCL شایع‌اند؛ درمان معمولاً محافظه‌کارانه است»؛ این بیان کلی منبع است و توصیهٔ درمانی برای یک بیمار خاص نیست.'],
    ['/knieligamente/mcl-sprain-followup.png', 'نمونهٔ کشیدگی درجهٔ I در MCL: در تصویر اولیه ادم اطراف رباط با کانتور حفظ‌شده و بدون افزایش سیگنال داخل رباط؛ پس از دو هفته به‌وضوح کمتر شده است. منبع: MSK.pdf، صفحهٔ PDF ۶۱ (صفحهٔ چاپی ۶۰).'],
    ['/knieligamente/mcl-pol-rupture.png', 'پارگی MCL با درگیری POL در تصاویر کرونال و اکسیال. منبع: MSK.pdf، صفحهٔ PDF ۶۲ (صفحهٔ چاپی ۶۱).'],
  ],
  acl: [
    ['/knieligamente/acl-sagittal-anatomy.jpeg', 'آناتومی ACL در نمای ساژیتال.'],
    ['/knieligamente/acl-normal-signal.png', 'سیگنال طبیعی بین باندل‌های AM و PL را نباید پارگی نسبی تلقی کرد.'],
    ['/knieligamente/acl-kissing-contusions.png', 'Kissing contusions به عنوان علامت غیرمستقیم پارگی ACL.'],
    ['/knieligamente/acl-avulsion-xray.jpeg', 'رادیوگرافی AP از آولسیون استخوانی ACL در امیننس بین‌کندیلی. منبع: MSK.pdf، صفحهٔ PDF ۶۴ (صفحهٔ چاپی ۶۳)، rID 90186.'],
    ['/knieligamente/acl-mucoid-degeneration.png', 'دژنراسیون موکوئید ACL با علامت celery-stalk.'],
  ],
  pcl: [
    ['/knieligamente/pcl-normal-views.png', 'PCL طبیعی در نماهای اکسیال و ساژیتال.'],
    ['/knieligamente/pcl-rupture-sagittal.jpeg', "پارگی PCL: ساختار ضخیم و با تغییر سیگنال."],
    ['/knieligamente/pcl-rupture-marked.jpeg', 'ضایعه مشخص PCL در MRI ساژیتال.'],
    ['/knieligamente/pcl-coronal.jpeg', 'نمای کرونال PCL.'],
  ],
}

function withLang(path, lang) {
  if (lang === 'de') return path
  const separator = path.includes('?') ? '&' : '?'
  return `${path}${separator}lang=${lang}`
}

const SECTION_META = {
  grading: { icon: '📊' },
  lateral: { icon: '↗' },
  medial: { icon: '↖' },
  acl: { icon: '✕' },
  pcl: { icon: '↕' },
  takehome: { icon: '💡' },
}

function Card({ title, bullets }) {
  return (
    <article className={styles.card}>
      <h3>{title}</h3>
      <ul>
        {bullets.map(item => <li key={item}>{readingLines(item)}</li>)}
      </ul>
    </article>
  )
}

function Figure({ src, caption, zoomLabel, onZoom }) {
  return (
    <figure className={styles.figure}>
      <button type="button" className={styles.figureZoomButton} onClick={onZoom} aria-label={`${zoomLabel}: ${caption}`}>
        <img src={src} alt={caption} loading="lazy" />
        <span>{zoomLabel}</span>
      </button>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

const READ_LABELS = {
  de: { btn: 'Als gelesen markieren', active: 'Als gelesen markiert', error: 'Bitte melde dich an, um deinen Lernfortschritt zu speichern.', signIn: 'Anmelden' },
  en: { btn: 'Mark as read', active: 'Marked as read', error: 'Please sign in to save your learning progress.', signIn: 'Sign in' },
  fa: { btn: 'علامت‌گذاری به‌عنوان خوانده‌شده', active: 'به‌عنوان خوانده‌شده علامت‌گذاری شد', error: 'برای ذخیره پیشرفت یادگیری لطفاً وارد شوید.', signIn: 'ورود' },
}

function useIsMobileViewport(query = '(max-width: 900px)') {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)
    const updateMobileState = () => setIsMobile(mediaQuery.matches)

    updateMobileState()
    window.addEventListener('resize', updateMobileState)
    window.addEventListener('orientationchange', updateMobileState)

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', updateMobileState)
      return () => {
        mediaQuery.removeEventListener('change', updateMobileState)
        window.removeEventListener('resize', updateMobileState)
        window.removeEventListener('orientationchange', updateMobileState)
      }
    }

    mediaQuery.addListener(updateMobileState)
    return () => {
      mediaQuery.removeListener(updateMobileState)
      window.removeEventListener('resize', updateMobileState)
      window.removeEventListener('orientationchange', updateMobileState)
    }
  }, [query])

  return isMobile
}

function ReadButton({ isRead, onClick, authError, signInHref = '/sign-in', className = '' }) {
  const { lang } = useLanguage()
  const labels = READ_LABELS[lang] || READ_LABELS.de

  return (
    <div className={`${styles.readControl} ${className}`.trim()}>
      <button type="button" className={`${styles.doneBtn} ${isRead ? styles.doneBtnActive : ''}`} onClick={onClick}>
        <span className={styles.readCheck} aria-hidden="true">{isRead ? '✓' : ''}</span>
        <span>{isRead ? labels.active : labels.btn}</span>
      </button>
      {authError && (
        <div className={styles.readError} role="alert">
          <span>{labels.error}</span>
          <Link href={signInHref}>{labels.signIn}</Link>
        </div>
      )}
    </div>
  )
}

function BicepsTeaching({ lang, zoomLabel, onImageZoom }) {
  const copy = KNEE_BICEPS_COMPLETION[lang] || KNEE_BICEPS_COMPLETION.de
  const [answer, setAnswer] = useState(null)
  return (
    <div className={styles.bicepsTeaching} data-teaching="biceps-femoris">
      <h3>{copy.title}</h3>
      {copy.paragraphs.map(text => <p key={text}>{readingLines(text)}</p>)}
      <Figure src="/knieligamente/biceps-femoris-injury-followup.jpg" caption={copy.caption} zoomLabel={zoomLabel} onZoom={() => onImageZoom({ src: '/knieligamente/biceps-femoris-injury-followup.jpg', alt: copy.caption })} />
      <fieldset className={styles.bicepsDecision}>
        <legend>{copy.question}</legend>
        {copy.options.map((option, index) => <button key={index} type="button" aria-pressed={answer === index} onClick={() => setAnswer(index)}>{option}</button>)}
        {answer !== null && <p role="status" data-correct={answer === KNEE_BICEPS_CORRECT_INDEX}>{copy.feedback[answer]}</p>}
      </fieldset>
      <p className={styles.bicepsSource}><a href={KNEE_BICEPS_SOURCE} target="_blank" rel="noreferrer">{copy.source}</a></p>
    </div>
  )
}

function SectionBody({ data, figures, children, showLead = true, zoomLabel = 'Bild vergrößern', onImageZoom }) { return <>
        {showLead && data.lead && <p className={styles.sectionLead}>{data.lead}</p>}
        {data.cards && (
          <div className={styles.grid}>
            {data.cards.map(([title, bullets]) => <Card key={title} title={title} bullets={bullets} />)}
          </div>
        )}
        {data.note && <div className={styles.note}>{data.note}</div>}
        {figures?.length > 0 && (
          <div className={styles.imageGrid} style={{ marginTop: 16 }}>
            {figures.map(([src, caption]) => (
              <Figure
                key={src}
                src={src}
                caption={caption}
                zoomLabel={zoomLabel}
                onZoom={() => onImageZoom?.({ src, alt: caption })}
              />
            ))}
          </div>
        )}
        {children}
</> }

function Section({ id, data, figures, children, defaultOpen = true, className = '', showLead = true, zoomLabel = 'Bild vergrößern', onImageZoom }) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  useEffect(() => {
    setIsOpen(defaultOpen)
  }, [defaultOpen, id])

  const toggleSection = () => setIsOpen(value => !value)
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      toggleSection()
    }
  }

  return (
    <section id={id} className={`${styles.section} ${className}`.trim()} data-open={isOpen ? 'true' : 'false'}>
      <div className={styles.sectionHead}>
        <div
          className={styles.sectionToggle}
          role="button"
          tabIndex={0}
          aria-expanded={isOpen}
          onClick={toggleSection}
          onKeyDown={handleKeyDown}
        >
          <div className={styles.sectionTitleText}>
            <h2>{data.title}</h2>
          </div>
          <span className={`${styles.sectionToggleIcon} ${isOpen ? styles.sectionToggleIconOpen : ''}`}>⌄</span>
        </div>
      </div>
      <div className={`${styles.sectionContent} ${isOpen ? '' : styles.sectionContentCollapsed}`.trim()}>
        {showLead && data.lead && <p className={styles.sectionLead}>{data.lead}</p>}
        {data.cards && (
          <div className={styles.grid}>
            {data.cards.map(([title, bullets]) => <Card key={title} title={title} bullets={bullets} />)}
          </div>
        )}
        {data.note && <div className={styles.note}>{data.note}</div>}
        {figures?.length > 0 && (
          <div className={styles.imageGrid} style={{ marginTop: 16 }}>
            {figures.map(([src, caption]) => (
              <Figure
                key={src}
                src={src}
                caption={caption}
                zoomLabel={zoomLabel}
                onZoom={() => onImageZoom?.({ src, alt: caption })}
              />
            ))}
          </div>
        )}
        {children}
      </div>
    </section>
  )
}

export default function KneeLigamentsPage() {
  const { lang } = useLanguage()
  const copy = COPY[lang] || COPY.de
  const dir = lang === 'fa' ? 'rtl' : 'ltr'
  const isMobile = useIsMobileViewport()
  const { isRead, toggleRead, authError } = useLessonReadStatus('kreuzbaender')
  const sectionDefaultOpen = !isMobile
  const [previewImage, setPreviewImage] = useState(null)
  const [signInHref, setSignInHref] = useState('/sign-in')
  const [activeId, setActiveId] = useState(copy.nav[0][0])
  const sectionIds = useMemo(() => copy.nav.map(([id]) => id), [copy.nav])

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  useEffect(() => {
    document.body.style.overflow = previewImage ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [previewImage])

  useEffect(() => {
    const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`
    setSignInHref(`/sign-in?redirect_url=${encodeURIComponent(currentPath)}`)
  }, [])

  useEffect(() => {
    setActiveId(copy.nav[0][0])
  }, [copy.nav])

  useEffect(() => {
    const observers = sectionIds.map(id => {
      const element = document.getElementById(id)
      if (!element) return null
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveId(id)
        },
        { rootMargin: '-18% 0px -70% 0px', threshold: 0.01 }
      )
      observer.observe(element)
      return observer
    })

    return () => observers.forEach(observer => observer?.disconnect())
  }, [sectionIds])

  return (
    <LegacyLessonMigration lessonRoute="/msk/knie/kreuzbaender" lessonId="/msk/knie/kreuzbaender" lang={lang}>
    <main className={styles.page} dir={dir}>
      <div className={styles.shell}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href={withLang('/', lang)}>RadYar</Link>
          <span>›</span>
          <Link href={withLang('/lernen/msk', lang)}>{copy.crumbMsk}</Link>
          <span>›</span>
          <span>{copy.crumbKnee} · {copy.title}</span>
        </nav>

        <header className={styles.hero}>
          <div className={styles.heroMain}>
            <span className={styles.eyebrow}>{copy.badge}</span>
            <LessonHero title={copy.title} imageSrc="/knieligamente/knee-ligaments-hero.png" imageAlt={copy.heroAlt} lang={lang} />
          </div>
          <aside className={styles.heroSide}>
            {copy.stats.map(([value, text]) => (
              <div className={styles.stat} key={value}>
                <strong>{value}</strong>
                <span>{text}</span>
              </div>
            ))}
          </aside>
        </header>

        <div className={styles.actions}>
          <Link className={`${styles.action} ${styles.actionPrimary}`} href={withLang('/ueben/quiz?fach=msk&n=10&themen=kreuzbaender&from=/msk/knie/kreuzbaender', lang)}><span aria-hidden="true">🎯</span>{copy.quiz}</Link>
          <Link className={styles.action} href={withLang('/flashcards/kreuzbaender?from=/msk/knie/kreuzbaender', lang)}><span aria-hidden="true">🧠</span>{copy.cards}</Link>
        </div>

        <div className={styles.readBar}>
          <ReadButton isRead={isRead} onClick={toggleRead} authError={authError} signInHref={signInHref} />
        </div>

        <div className={styles.layout}>
          <aside className={styles.toc}>
            <strong>{copy.toc}</strong>
            <nav className={styles.tocNav}>
              {copy.nav.map(([id, label]) => (
                <button
                  type="button"
                  key={id}
                  className={`${styles.tocItem} ${activeId === id ? styles.tocItemActive : ''}`}
                  onClick={() => scrollTo(id)}
                >
                  <span className={styles.tocIcon}>{SECTION_META[id]?.icon}</span>
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </aside>

          <div className={styles.main}>
            <Section migrationChapter id="grading" data={copy.sections.grading} defaultOpen={sectionDefaultOpen} title={copy.sections.grading.title}><SectionBody id="grading" data={copy.sections.grading} defaultOpen={sectionDefaultOpen}></SectionBody></Section>
            <Section migrationChapter id="lateral" data={copy.sections.lateral} figures={copy.figures.lateral} defaultOpen={sectionDefaultOpen} zoomLabel={copy.zoomImage} onImageZoom={setPreviewImage} title={copy.sections.lateral.title}><SectionBody id="lateral" data={copy.sections.lateral} figures={copy.figures.lateral} defaultOpen={sectionDefaultOpen} zoomLabel={copy.zoomImage} onImageZoom={setPreviewImage}>
              <BicepsTeaching key={lang} lang={lang} zoomLabel={copy.zoomImage} onImageZoom={setPreviewImage} />
            </SectionBody></Section>
            <Section migrationChapter id="medial" data={copy.sections.medial} figures={copy.figures.medial} defaultOpen={sectionDefaultOpen} zoomLabel={copy.zoomImage} onImageZoom={setPreviewImage} title={copy.sections.medial.title}><SectionBody id="medial" data={copy.sections.medial} figures={copy.figures.medial} defaultOpen={sectionDefaultOpen} zoomLabel={copy.zoomImage} onImageZoom={setPreviewImage}></SectionBody></Section>
            <Section migrationChapter id="acl" data={copy.sections.acl} figures={copy.figures.acl} defaultOpen={sectionDefaultOpen} zoomLabel={copy.zoomImage} onImageZoom={setPreviewImage} title={copy.sections.acl.title}><SectionBody id="acl" data={copy.sections.acl} figures={copy.figures.acl} defaultOpen={sectionDefaultOpen} zoomLabel={copy.zoomImage} onImageZoom={setPreviewImage}></SectionBody></Section>
            <Section migrationChapter id="pcl" data={copy.sections.pcl} figures={copy.figures.pcl} defaultOpen={sectionDefaultOpen} zoomLabel={copy.zoomImage} onImageZoom={setPreviewImage} title={copy.sections.pcl.title}><SectionBody id="pcl" data={copy.sections.pcl} figures={copy.figures.pcl} defaultOpen={sectionDefaultOpen} zoomLabel={copy.zoomImage} onImageZoom={setPreviewImage}></SectionBody></Section>

            <Section title={copy.sections.takehome.title} lead={copy.sections.takehome.lead} migrationChapter id="takehome" data={copy.sections.takehome} defaultOpen={!isMobile} className={styles.takeHomeSection} showLead={false}>
              <div className={styles.takeHomeBox}>
                <p className={styles.takeHomeIntro}>{copy.sections.takehome.lead}</p>
                <div className={styles.takeHomeList}>
                  {copy.sections.takehome.items.map(([number, title, text]) => (
                    <article key={number} className={styles.takeHomeItem}>
                      <span className={styles.takeHomeNumber}>{number}</span>
                      <div>
                        <h3>{title}</h3>
                        <p>{text}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </Section>

            <div className={styles.readBarBottom}>
              <ReadButton isRead={isRead} onClick={toggleRead} authError={authError} signInHref={signInHref} />
            </div>
          </div>
        </div>
      </div>

      {previewImage && (
        <div className={styles.imageModal} role="dialog" aria-modal="true" onClick={() => setPreviewImage(null)}>
          <div className={styles.imageModalContent} onClick={(event) => event.stopPropagation()}>
            <button type="button" className={styles.imageModalClose} onClick={() => setPreviewImage(null)} aria-label={copy.closePreview}>×</button>
            <img src={previewImage.src} alt={previewImage.alt} />
            <p>{previewImage.alt}</p>
          </div>
        </div>
      )}
    </main>
    </LegacyLessonMigration>
  )
}
