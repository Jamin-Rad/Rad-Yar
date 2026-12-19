'use client'

import dynamic from 'next/dynamic'

import TroponinApproach from './TroponinApproach'

import { useLanguage } from '@/providers/LanguageProvider'
import StandardLessonShell, { LessonSources, TakeHomeList } from '@/components/lesson-template/StandardLessonShell'
import styles from './page.module.css'

const ID = 'myokardinfarkt-differentialdiagnosen'
const PATH = '/thorax/kardio/myokardinfarkt-differentialdiagnosen'
import { Section, SectionIcon, SECTIONS, SECTION_LABELS, L, pick } from './Sections'

const COPY = {
  title: L('Rolle der Kardio-MRT bei Troponinanstieg', 'Role of cardiac MRI in patients with elevated troponin', 'نقش MRI قلب در بیمار با افزایش تروپونین'),
  thorax: L('Thorax', 'Thorax', 'قفسه سینه'),
  chapter: L('Herz / Kardio-MRT', 'Heart / cardiac MRI', 'قلب / MRI قلب'),
  contents: L('Lektionsinhalt', 'Lesson content', 'محتوای درس'),
  path: L('Lernpfad', 'Learning path', 'مسیر یادگیری'),
  progress: L('gelesen', 'read', 'خوانده‌شده'),
  takeHome: L('Take Home Message', 'Take Home Message', 'پیام نهایی'),
  continue: L('Lektion fortsetzen', 'Continue lesson', 'ادامه درس'),
  completeLesson: L('Ganze Lektion als gelesen markieren', 'Mark full lesson as read', 'علامت‌گذاری کل درس به‌عنوان خوانده‌شده'),
  lessonCompleted: L('Ganze Lektion gelesen', 'Full lesson marked as read', 'کل درس خوانده شد'),
  complete: L('Abschnitt als gelesen markieren', 'Mark section as read', 'علامت‌گذاری بخش به‌عنوان خوانده‌شده'),
  completed: L('Als gelesen markiert', 'Marked as read', 'به‌عنوان خوانده‌شده علامت‌گذاری شد'),
  open: L('Abschnitt öffnen', 'Open section', 'باز کردن بخش'),
  close: L('Schließen', 'Close', 'بستن'),
  start: L('Entscheidungsweg starten', 'Start decision pathway', 'شروع مسیر تصمیم‌گیری'),
}

const REFERENCES = [
  ['ESC 2023 Acute Coronary Syndromes Guideline', 'https://academic.oup.com/eurheartj/article/44/38/3720/7243210'],
  ['ESC 2025 Myocarditis and Pericarditis Guideline', 'https://academic.oup.com/eurheartj/article/46/40/3952/8234483'],
  ['ESC 2024 Chronic Coronary Syndromes Guideline', 'https://academic.oup.com/eurheartj/article/45/36/3415/7743115'],
  ['SCMR Standardized CMR Protocols · 2020 Update', 'https://scmr.org/news/standardized-cardiovascular-magnetic-resonance-imaging-cmr-protocols-2020-update/'],
  ['2018 Updated Lake Louise Criteria · JACC Expert Panel', 'https://pubmed.ncbi.nlm.nih.gov/30545455/'],
  ['International Expert Consensus on Takotsubo Syndrome', 'https://academic.oup.com/eurheartj/article/39/22/2047/5025411'],
  ['AHA Scientific Statement: Diagnosis and Management of Cardiac Sarcoidosis', 'https://www.ahajournals.org/doi/10.1161/CIR.0000000000001240'],
  ['AHA Standardized Myocardial Segmentation and Nomenclature', 'https://www.ahajournals.org/doi/10.1161/hc0402.102975'],
  ['Radiopaedia case 33052 · Takotsubo cardiomyopathy', 'https://radiopaedia.org/cases/33052'],
  ['Radiopaedia case 77023 · Acute myocarditis', 'https://radiopaedia.org/cases/77023'],
  ['Radiopaedia case 74548 · Cardiac sarcoidosis', 'https://radiopaedia.org/cases/74548'],
]

const REFERENCE_CITATIONS = [
  'European Heart Journal · 2023',
  'European Heart Journal · 2025',
  'European Heart Journal · 2024',
  'Society for Cardiovascular Magnetic Resonance · 2020',
  'JACC Scientific Expert Panel · 2018',
  'European Heart Journal · International Expert Consensus',
  'Circulation · AHA Scientific Statement',
  'Circulation · AHA Scientific Statement',
  'Radiopaedia.org · rID 33052',
  'Radiopaedia.org · rID 77023',
  'Radiopaedia.org · rID 74548',
]

const TAKE_HOME_ITEMS = [
  {
    title: L('Akutversorgung hat Vorrang', 'Acute care comes first', 'درمان حاد اولویت دارد'),
    detail: L('Bei STEMI oder hämodynamischer Instabilität darf die Kardio-MRT die sofortige Akutversorgung und Koronarangiographie nicht verzögern.', 'In STEMI or haemodynamic instability, cardiac MRI must not delay immediate treatment and coronary angiography.', 'در STEMI یا ناپایداری همودینامیک، MRI قلب نباید درمان فوری و آنژیوگرافی کرونر را به تأخیر بیندازد.'),
  },
  {
    title: L('LGE-Muster lokalisiert die Schädigung', 'The LGE pattern localises injury', 'الگوی LGE محل آسیب را مشخص می‌کند'),
    detail: L('Subendokardiales oder transmurales LGE in einem Koronarterritorium spricht für Ischämie; subepikardiale oder midmyokardiale Herde für einen nichtischämischen Prozess.', 'Subendocardial or transmural LGE in a coronary territory supports ischaemia; subepicardial or mid-wall foci support a non-ischaemic process.', 'LGE ساب‌اندوکاردیال یا ترانس‌مورال در قلمرو کرونری به نفع ایسکمی است؛ کانون‌های ساب‌اپیکاردیال یا میدوال به نفع فرایند غیرایسکمیک هستند.'),
  },
  {
    title: L('T2 zeigt die Aktivität', 'T2 indicates activity', 'T2 فعالیت را نشان می‌دهد'),
    detail: L('Myokardödem stützt einen akuten oder aktiven Prozess, ist allein jedoch nicht spezifisch und muss zusammen mit LGE, Mapping und Klinik bewertet werden.', 'Myocardial oedema supports an acute or active process but is not specific by itself and must be interpreted with LGE, mapping, and the clinical context.', 'ادم میوکارد از فرایند حاد یا فعال حمایت می‌کند، اما به‌تنهایی اختصاصی نیست و باید همراه با LGE، مپینگ و زمینه بالینی تفسیر شود.'),
  },
  {
    title: L('Cine ordnet die Funktion ein', 'Cine defines the functional pattern', 'Cine الگوی عملکردی را مشخص می‌کند'),
    detail: L('Territoriale Hypo- oder Akinesie, Ballooning über Gefäßgrenzen hinaus und globale Dysfunktion führen zu unterschiedlichen Differenzialdiagnosen.', 'Territorial hypokinesia or akinesia, ballooning beyond vascular territories, and global dysfunction point toward different differential diagnoses.', 'هیپوکینزی یا آکینزی قلمرویی، بالونینگ فراتر از مرز عروقی و اختلال عملکرد کلی به تشخیص‌های افتراقی متفاوتی هدایت می‌کنند.'),
  },
  {
    title: L('CMR präzisiert MINOCA', 'CMR refines MINOCA', 'CMR تشخیص MINOCA را دقیق می‌کند'),
    detail: L('Bei nichtobstruktiven Koronarien trennt die frühe Kardio-MRT einen echten Infarkt von Myokarditis, Takotsubo und anderen nichtischämischen Ursachen.', 'With non-obstructive coronary arteries, early cardiac MRI distinguishes true infarction from myocarditis, Takotsubo syndrome, and other non-ischaemic causes.', 'در عروق کرونر غیرانسدادی، MRI زودهنگام قلب انفارکت واقعی را از میوکاردیت، تاکوتسوبو و سایر علل غیرایسکمیک افتراق می‌دهد.'),
  },
]

export default function Lesson({ restriction, children }) {
  const { lang } = useLanguage()
  const t = value => pick(value, lang)
  const withLang = href => lang === 'de' ? href : `${href}${href.includes('?') ? '&' : '?'}lang=${lang}`
  const localizedSections = SECTIONS.map(section => ({ ...section, label: pick(section.label, lang) }))
  const sourceItems = REFERENCES.map(([title, href], index) => ({
    tag: pick(index >= 8 ? L('Fallbeispiel', 'Case example', 'نمونه موردی') : L('Leitlinie', 'Guideline', 'راهنما'), lang),
    title,
    citation: REFERENCE_CITATIONS[index],
    href,
  }))
  const labels = {
    contents: pick(COPY.contents, lang),
    path: pick(COPY.path, lang),
    progress: pick(COPY.progress, lang),
    continue: pick(COPY.continue, lang),
    completeLesson: pick(COPY.completeLesson, lang),
    lessonCompleted: pick(COPY.lessonCompleted, lang),
    complete: pick(COPY.complete, lang),
    completed: pick(COPY.completed, lang),
    open: pick(COPY.open, lang),
    close: pick(COPY.close, lang),
    takeHome: pick(COPY.takeHome, lang),
  }

  return <StandardLessonShell
    restriction={restriction} lessonId={ID}
    lang={lang}
    title={pick(COPY.title, lang)}
    author="Dr. Zia"
    breadcrumbs={[
      { label: 'RadYar', href: withLang('/') },
      { label: pick(COPY.thorax, lang), href: withLang('/lernen/thorax') },
      { label: pick(COPY.chapter, lang) },
      { label: pick(COPY.title, lang) },
    ]}
    sections={localizedSections}
    labels={labels}
    actions={{
      mcq: { label: pick(L('MCQ starten', 'Start MCQ', 'شروع MCQ'), lang), href: withLang(`/ueben/quiz?fach=thorax&n=11&themen=${ID}&from=${encodeURIComponent(withLang(PATH))}`) },
      flashcards: { label: 'Flashcards', href: withLang(`/flashcards/${ID}?from=${encodeURIComponent(withLang(PATH))}`) },
    }}
    renderIcon={id => <SectionIcon id={id} />}
    theme={{
      backgroundImage: '/andarun-galaxy-v3.png',
      heroImage: '/thorax/kardio/myokardinfarkt-differentialdiagnosen/troponin-cmr-hero-v3.png',
      heroImageOpacity: .96,
      accent: '#e73368',
      accentStrong: '#561743',
      accentSoft: '#f4dce7',
      secondary: '#329aaa',
      secondaryStrong: '#167886',
      heroBase: '#11121b',
    }}
    className={styles.page}
    sources={<LessonSources title={pick(L('Quellen', 'Sources', 'منابع'), lang)} items={sourceItems} note={pick(L('Leitlinienstand und Fallverlinkungen der Lektion.', 'Guideline basis and case links used in this lesson.', 'راهنماها و پیوندهای موارد استفاده‌شده در این درس.'), lang)} />}
  >
    <Section id="ausgangspunkt" title={t(SECTION_LABELS.ausgangspunkt)}>
      <TroponinApproach lang={lang} />
    </Section>
    {children}
    <Section id="algorithmus" title={t(SECTION_LABELS.algorithmus)}>
      <TakeHomeList items={TAKE_HOME_ITEMS.map(item => ({ title: t(item.title), detail: t(item.detail) }))} />
    </Section>
  </StandardLessonShell>
}

// The server supplies this slot only when the reader has lesson access.
export const MemberChapters = dynamic(() => import('./MemberChapters'))
