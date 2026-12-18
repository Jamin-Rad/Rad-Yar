'use client'

import { useLanguage } from '@/providers/LanguageProvider'
import StandardLessonShell, { LessonSection, LessonSources, TakeHomeList } from '@/components/lesson-template/StandardLessonShell'
import InteractiveTeachingGroups from '@/components/lesson-template/InteractiveTeachingGroups'
import { BPE_CATEGORIES, FGT_CATEGORIES, INDICATION_GROUPS, SECTIONS, SEQUENCES, WORKFLOW, translate } from './content'
import { ContrastKinetics, LessonTabs, SubtractionFigure, ZoomFigure } from './LessonVisuals'
import styles from './page.module.css'

const LESSON_PATH = '/mamma/bildgebung/mrt/basics'
const THEME = {
  backgroundImage: '/andarun-galaxy-v3.png',
  heroImage: '/mamma/mrt/basics-scanner-breast-coil.webp',
  accent: '#e45a88', accentStrong: '#7a2348', accentSoft: '#f4dce6',
  secondary: '#73c5cf', secondaryStrong: '#257985', heroBase: '#0c0b13',
}
const SOURCES = [
  { tag: 'ACR', title: 'BI-RADS v2025 MRI Summary Form', citation: 'American College of Radiology, 2025.', href: 'https://edge.sitecorecloud.io/americancoldf5f-acrorgf92a-productioncb02-3650/media/ACR/Files/RADS/BI-RADS/BI-RADS-Summary-Form-MRI.pdf' },
  { tag: 'Mamma-MRT', title: 'Breast MRI: State of the Art', citation: 'Mann et al., Radiology, 2019.', href: 'https://doi.org/10.1148/radiol.2019182947' },
  { tag: 'ACR', title: 'Breast Cancer Screening for Women at Higher-Than-Average Risk', citation: 'Monticciolo et al., JACR, 2023.', href: 'https://pubmed.ncbi.nlm.nih.gov/37150275/' },
  { tag: 'EUSOBI', title: 'Breast MRI: EUSOBI recommendations for women’s information', citation: 'Mann et al., European Radiology, 2015.', href: 'https://pubmed.ncbi.nlm.nih.gov/26002130/' },
  { tag: 'DWI / ADC', title: 'Diffusion-weighted imaging of the breast', citation: 'Baltzer et al., EUSOBI consensus, European Radiology, 2020.', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7033067/' },
]
const SECTION_ICONS = {
  target: 'M12 2v3m0 14v3M2 12h3m14 0h3M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  workflow: 'M9 5h11M9 12h11M9 19h11M3 5h2M3 12h2M3 19h2',
  compare: 'M3 4h7v16H3zm11 0h7v16h-7zM5 8h3m8 7h3m-3 2h3',
  check: 'M12 3l8 4v5c0 5-3.4 8-8 9-4.6-1-8-4-8-9V7l8-4Zm-3.5 9 2.2 2.2 4.8-5',
}

function renderSectionIcon(name) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={SECTION_ICONS[name]} /></svg>
}

const CLINICAL_NOTES = {
  de: {
    screening: 'Bei genetisch erhöhtem Risiko oder einem berechneten Lebenszeitrisiko ab 20 % wird ein MRT-Beginn zwischen 25 und 30 Jahren empfohlen. Ab wann zusätzlich mammographiert wird, hängt von der Risikokonstellation ab.',
    roi: 'ADC gezielt messen: eine kleine ROI im geeigneten dunkelsten ADC-Bereich des anreichernden soliden Läsionsanteils platzieren und mit DWI korrelieren. Nekrose, nicht anreichernde oder verrauschte Voxel und Artefakte vermeiden. Der ADC allein bestimmt keine Diagnose.',
    subtraction: 'Bewegung zwischen Prä- und Postkontrastbildern kann helle und dunkle Kanten in der Subtraktion erzeugen. Vor Enhancement- oder Kinetikbeurteilung Quellbilder und Registrierung prüfen.',
    historical: 'Alte Berichte: „Focus“ bezeichnete ein Enhancement unter 5 mm, zu klein für verlässliche Form-/Randanalyse. Das bedeutete nicht automatisch benign.\nSeit BI-RADS v2025 ist Focus keine eigenständige Befundkategorie mehr; kleine Befunde werden morphologisch eingeordnet.',
  },
  en: {
    screening: 'For women with genetic risk or a calculated lifetime risk of at least 20%, MRI screening is recommended from age 25 to 30. The age at which mammography is added depends on the risk profile.',
    roi: 'Target ADC measurement: place a small ROI in the appropriate darkest ADC region of the enhancing solid lesion component and correlate with DWI. Avoid necrosis, non-enhancing or noisy voxels, and artifact. ADC alone does not determine the diagnosis.',
    subtraction: 'Motion between pre- and post-contrast images can create bright and dark subtraction edges. Check source images and registration before interpreting enhancement or kinetics.',
    historical: 'Older reports: “focus” meant enhancement under 5 mm, too small for reliable shape/margin analysis. It did not automatically mean benign.\nSince BI-RADS v2025, focus is no longer a separate finding category; small findings are classified morphologically.',
  },
  fa: {
    screening: 'در زنان با خطر ژنتیکی بالا یا خطر مادام‌العمر محاسبه‌شدهٔ حداقل ۲۰ درصد، شروع غربالگری با MRI بین ۲۵ تا ۳۰ سالگی توصیه می‌شود. زمان اضافه کردن ماموگرافی به نوع خطر بستگی دارد.',
    roi: 'اندازه‌گیری هدفمند ADC: یک ROI کوچک در تیره‌ترین ناحیهٔ مناسب ADC در بخش جامد دارای تقویت قرار دهید و با DWI تطبیق دهید. از نکروز، وکسل‌های بدون تقویت یا پرنویز و آرتیفکت دوری کنید. ADC به‌تنهایی تشخیص را تعیین نمی‌کند.',
    subtraction: 'حرکت بین تصاویر پیش و پس از تزریق می‌تواند در تفریق لبه‌های روشن و تیره ایجاد کند. پیش از تفسیر تقویت یا کینتیک، تصاویر اصلی و هم‌ترازی را بررسی کنید.',
    historical: 'گزارش‌های قدیمی: «کانون» به تقویت زیر ۵ میلی‌متر گفته می‌شد که برای تحلیل مطمئن شکل/حاشیه بیش از حد کوچک بود؛ این اصطلاح خودبه‌خود به معنی خوش‌خیمی نبود.\nاز BI-RADS v2025 کانون دیگر دستهٔ مستقل یافته نیست و یافته‌های کوچک مورفولوژیک طبقه‌بندی می‌شوند.',
  },
}

function Indications({ tx, lang, screeningNote }) {
  function renderExtra(item) {
    if (item.id === 'screening') return <details className={styles.disclosure}>
      <summary>{tx('Beginn der MRT-Überwachung')}</summary>
      <p>{screeningNote}</p>
    </details>
    if (item.id === 'problem-solving') return <details className={styles.disclosure}>
      <summary>{tx('Problem Solving · Beispiele')}</summary>
      <ul>{['nicht sicher erklärbare Asymmetrie', 'unklare Architekturstörung', 'diskrepante Befunde zwischen Mammographie und Sonographie', 'schwer beurteilbare postoperative Veränderungen'].map(example => <li key={example}>{tx(example)}</li>)}</ul>
    </details>
    return null
  }

  return <>
    <dl className={styles.testPerformance}>
      <div><dt>{tx('Hohe Sensitivität')}</dt><dd>{tx('Viele invasive Mammakarzinome bilden neue, durchlässige Gefäße. Nach Kontrastmittelgabe reichern sie deshalb oft früh und kräftig an und heben sich vom umgebenden Drüsengewebe ab.')}</dd></div>
      <div><dt>{tx('Meist geringere Spezifität')}</dt><dd>{tx('Auch gutartige Veränderungen können Kontrastmittel aufnehmen. Für die Einordnung eines anreichernden Befunds sind daher seine Morphologie, die zeitliche Anreicherung und der Vergleich mit Voraufnahmen wichtig.')}</dd></div>
    </dl>
    <InteractiveTeachingGroups groups={INDICATION_GROUPS} resolve={tx} direction={lang === 'fa' ? 'rtl' : 'ltr'} renderExtra={renderExtra} />
    <aside className={styles.note}><strong>{tx('Wichtig')}</strong><p>{tx('Ist ein Befund in der Mammographie oder Sonographie biopsiebedürftig, bleibt die Gewebeentnahme auch bei unauffälliger MRT angezeigt.')}</p></aside>
  </>
}

function Sequences({ tx, clinicalNotes }) {
  return <>
    <p>{tx('T2, T1 und DWI werden aufgenommen. Subtraktion und MIP entstehen aus den aufgenommenen Bildern.')}</p>
    <LessonTabs label={tx('Sequenzen')} choices={SEQUENCES.map(sequence => ({ ...sequence, label: sequence.key === 'ADC' ? 'DWI / ADC' : sequence.key }))}>
      {sequence => <>
        <h3>{tx(sequence.role)}</h3>
        <p>{tx(sequence.intro)}</p>
        <ul className={styles.sequencePoints}>{sequence.points.map(point => <li key={point}>{tx(point)}</li>)}</ul>
        {sequence.note ? <p>{tx(sequence.note)}</p> : null}
        {sequence.followUp ? <p>{tx(sequence.followUp)}</p> : null}
        {sequence.key === 'T1+' ? <ContrastKinetics tx={tx} /> : null}
        {sequence.key === 'SUB' ? <><SubtractionFigure tx={tx} /><p className={styles.note}>{clinicalNotes.subtraction}</p></> : null}
        {sequence.key === 'MIP' ? <p className={styles.note}>{tx('Die MIP dient der Übersicht. Auffällige Areale auf den Quellbildern und in den übrigen Sequenzen beurteilen.')}</p> : null}
        {sequence.key === 'ADC' ? <p className={styles.note}>{clinicalNotes.roi}</p> : null}
      </>}
    </LessonTabs>
  </>
}

function ReadingWorkflow({ tx, historicalNote }) {
  return <>
    <p>{tx('Ein fester Ablauf hilft, nichts zu übersehen.')}</p>
    <ol className={styles.workflow}>
      {WORKFLOW.map((step, index) => <li key={step.title}>
        <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
        <div>
          <h3>{tx(step.title)}</h3>
          <p>{tx(step.text)}{step.inlineEmphasis ? <> <strong>{tx(step.inlineEmphasis)}</strong></> : null}</p>
          {step.detail ? <p>{tx(step.detail)}</p> : null}
          {step.categories ? <dl className={styles.findingRows}>{step.categories.map(category => <div key={category.title}><dt>{category.title}</dt><dd>{tx(category.text)}</dd></div>)}</dl> : null}
          {step.showEnhancementImage ? <>
            <ZoomFigure tx={tx} src="/mamma/mrt/enhancement-types.png" width={1536} height={1024} title="Mass · Non-Mass Enhancement" alt={tx('MRT-Beispiele für Mass und Non-Mass Enhancement')} />
            <details className={styles.disclosure}>
              <summary>{tx('„Focus“ in älteren Berichten')}</summary>
              <p>{historicalNote}</p>
            </details>
          </> : null}
        </div>
      </li>)}
    </ol>
  </>
}

const TISSUE_CHOICES = [{ key: 'fgt', label: 'FGT' }, { key: 'bpe', label: 'BPE' }]

function TissueComparison({ tx }) {
  return <>
    <dl className={`${styles.findingRows} ${styles.compareIntro}`}>
      <div><dt>FGT</dt><dd>{tx('Wie viel Drüsengewebe ist vorhanden?')}</dd></div>
      <div><dt>BPE</dt><dd>{tx('Wie stark nimmt dieses normale Drüsengewebe Kontrastmittel auf?')}</dd></div>
    </dl>
    <LessonTabs label={tx('FGT und BPE')} choices={TISSUE_CHOICES}>
      {({ key }) => {
        const fgt = key === 'fgt'
        const categories = fgt ? FGT_CATEGORIES : BPE_CATEGORIES
        return <>
          <h3>{fgt ? 'Fibroglandular Tissue' : 'Background Parenchymal Enhancement'}</h3>
          <ZoomFigure tx={tx} src={fgt ? '/mamma/mrt/fgt-categories-abcd.png' : '/mamma/mrt/bpe-categories.png'}
            width={fgt ? 2170 : 1811} height={fgt ? 725 : 868}
            title={tx(fgt ? 'FGT a–d im MRT' : 'BPE minimal–marked im MRT')}
            alt={tx(fgt ? 'Vier MRT-Beispiele der FGT-Kategorien von fast vollständig fettig bis extrem fibroglandulär' : 'Vier MRT-Beispiele der BPE-Kategorien minimal, mild, moderate und marked')} />
          <dl className={styles.findingRows}>{categories.map(category => <div key={category.key}>
            <dt>{fgt ? <><bdi>{category.key}</bdi> · </> : null}{tx(category.title)}</dt><dd>{tx(category.text)}</dd>
          </div>)}</dl>
          {fgt ? <aside className={styles.note}>
            <strong>{tx('FGT ist nicht dasselbe wie mammographische Brustdichte')}</strong>
            <p>{tx('Beide beschreiben zwar die Zusammensetzung der Brust, werden jedoch mit unterschiedlichen Modalitäten beurteilt. Die MRT-Kategorie beschreibt die sichtbare Menge des fibroglandulären Gewebes in der MRT.')}</p>
          </aside> : <aside className={styles.note}>
            <p>{tx('BPE primär auf der ersten Postkontrastserie beurteilen. Stärke und Symmetrie beschreiben.')}</p>
            <p>{tx('Diese Einteilung erfolgt visuell. BI-RADS empfiehlt keine starre prozentuale Einteilung.')}</p>
          </aside>}
        </>
      }}
    </LessonTabs>
    <p>{tx('Daher können beispielsweise beide Konstellationen auftreten:')} <strong>{tx('viel FGT + minimales BPE')}</strong> {tx('oder')} <strong>{tx('wenig FGT + relativ deutliches BPE')}</strong>.</p>
    <details className={styles.disclosure}>
      <summary>{tx('Warum ist BPE wichtig?')}</summary>
      <p>{tx('Starkes BPE kann kleine Läsionen schwieriger erkennbar machen und die Interpretation erschweren.')}</p>
      <p>{tx('BPE kann asymmetrisch oder fokal ausgeprägt sein und dadurch eine Läsion imitieren. Sein Ausmaß wird unter anderem durch hormonelle Faktoren beeinflusst.')}</p>
      <p><strong>{tx('Ein scheinbares Enhancement deshalb immer im Kontext des gesamten Parenchyms beurteilen.')}</strong></p>
    </details>
  </>
}

export default function MammaMrtBasicsPage() {
  const { lang } = useLanguage()
  const tx = value => translate(lang, value)
  const localize = href => `${href}?lang=${lang}`
  const from = encodeURIComponent(lang === 'de' ? LESSON_PATH : localize(LESSON_PATH))
  const clinicalNotes = CLINICAL_NOTES[lang] || CLINICAL_NOTES.de
  const sections = SECTIONS.map(section => ({ ...section, label: tx(section.label), emphasis: section.id === 'prinzip' }))

  return <StandardLessonShell
    lessonId={LESSON_PATH} lang={lang} title={tx('Mamma-MRT: Basics')}
    heroImageAlt={tx('MRT-Gerät mit beidseitiger Brustspule auf der Patientenliege')}
    author="Dr. Zia" className={styles.page} theme={THEME} syncHashNavigation
    breadcrumbs={[{ label: 'RadYar', href: localize('/') }, { label: tx('Mamma'), href: localize('/lernen/mamma') }, { label: `${tx('Mamma-MRT')} · ${tx('Basics')}` }]}
    sections={sections} labels={{ contents: tx('Inhaltsverzeichnis'), takeHome: tx('Take-Home Message') }} renderIcon={renderSectionIcon}
    sources={<LessonSources title={{ de: 'Quellen', en: 'Sources', fa: 'منابع' }} items={SOURCES} />}
    actions={{
      mcq: { label: 'MCQ', href: `/ueben/quiz?fach=mamma&n=10&themen=mamma-mrt-basics&from=${from}` },
      flashcards: { label: tx('Flashcards'), href: `/flashcards/mamma-mrt-basics?from=${from}` },
    }}
  >
    <LessonSection id="indikationen" bodyClassName={styles.chapter}><Indications tx={tx} lang={lang} screeningNote={clinicalNotes.screening} /></LessonSection>
    <LessonSection id="sequenzen" title={tx('Welche Sequenzen brauchen wir?')} bodyClassName={styles.chapter}><Sequences tx={tx} clinicalNotes={clinicalNotes} /></LessonSection>
    <LessonSection id="systematik" title={tx('Wie liest man eine Mamma-MRT systematisch?')} bodyClassName={styles.chapter}><ReadingWorkflow tx={tx} historicalNote={clinicalNotes.historical} /></LessonSection>
    <LessonSection id="fgt-bpe" title={tx('FGT und BPE')} bodyClassName={styles.chapter}><TissueComparison tx={tx} /></LessonSection>
    <LessonSection id="prinzip" bodyClassName={styles.chapter}>
      <TakeHomeList items={[
        { title: tx('BPE oder echter Befund?'), detail: tx('Normales Parenchym von Läsionen unterscheiden.') },
        { title: 'Mass · Non-Mass Enhancement', detail: tx('Zuerst den Enhancement-Typ einordnen.') },
        { title: tx('Morphologie · T2 · DWI · Kinetik · Begleitbefunde'), detail: tx('Bei einer Mass Form und Rand prüfen. Bei NME die Verteilung beschreiben. Bei beiden das interne Enhancement und die übrigen Sequenzen beurteilen.') },
      ]} />
    </LessonSection>
  </StandardLessonShell>
}
