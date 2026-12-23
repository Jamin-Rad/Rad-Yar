'use client'

import { useLanguage } from '@/providers/LanguageProvider'
import StandardLessonShell, { LessonSection, LessonSources, TakeHomeList } from '@/components/lesson-template/StandardLessonShell'
import { lessonContent } from './content'
import InteractiveTeachingGroups from '@/components/lesson-template/InteractiveTeachingGroups'
import { Processing, Tissue, Kinetics, Workflow, Cases, SequenceViewer } from './LessonVisuals'
import SequenceGuide from './SequenceGuide'
import styles from './page.module.css'

const LESSON_PATH = '/mamma/bildgebung/mrt/basics'
const THEME = {
  backgroundImage: '/andarun-galaxy-v3.png',
  heroImage: '/mamma/mrt/basics-scanner-breast-coil.webp',
  accent: '#e45a88', accentStrong: '#7a2348', accentSoft: '#f4dce6',
  secondary: '#73c5cf', secondaryStrong: '#257985', heroBase: '#0c0b13',
}
const SOURCES = [
  { tag: 'MRI', title: 'DCE-MRI and diffusion-weighted MRI in dense breasts', citation: 'Muthuvel et al., Cureus 16, e69634 (2024). Fig. 7–8, CC BY 4.0.', href: 'https://doi.org/10.7759/cureus.69634' },
  { tag: 'ACR', title: 'BI-RADS v2025 MRI Summary Form', citation: 'American College of Radiology, 2025.', href: 'https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Reporting-and-Data-Systems/BI-RADS' },
  { tag: 'Mamma-MRT', title: 'Breast MRI: State of the Art', citation: 'Mann et al., Radiology, 2019.', href: 'https://doi.org/10.1148/radiol.2019182947' },
  { tag: 'ACR', title: 'Breast Cancer Screening for Women at Higher-Than-Average Risk', citation: 'Monticciolo et al., JACR, 2023.', href: 'https://pubmed.ncbi.nlm.nih.gov/37150275/' },
  { tag: 'EUSOBI', title: 'Breast MRI: EUSOBI recommendations for women’s information', citation: 'Mann et al., European Radiology, 2015.', href: 'https://pubmed.ncbi.nlm.nih.gov/26002130/' },
  { tag: 'ACR', title: 'MRI Exam-Specific Parameters: Breast', citation: 'American College of Radiology, 2025.', href: 'https://accreditationsupport.acr.org/support/solutions/articles/11000114407-mri-exam-specific-parameters-breast-revised-3-19-2025-' },
  { tag: 'Implantate', title: 'Imaging of the Reconstructed Breast', citation: 'Diagnostics, 2023.', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10605380/' },
  { tag: 'DWI / ADC', title: 'Diffusion-weighted imaging of the breast', citation: 'Baltzer et al., EUSOBI consensus, European Radiology, 2020.', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7033067/' },
]
const SECTION_ICONS = {
  curve: 'M3 3v18h18M6 17l5-12 5 5 5 2',
  cases: 'M3 5h18v14H3zM7 9h3m-3 4h3m4-4h3m-3 4h3',
  target: 'M12 2v3m0 14v3M2 12h3m14 0h3M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  layers: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  workflow: 'M9 5h11M9 12h11M9 19h11M3 5h2M3 12h2M3 19h2',
  compare: 'M3 4h7v16H3zm11 0h7v16h-7zM5 8h3m8 7h3m-3 2h3',
  check: 'M12 3l8 4v5c0 5-3.4 8-8 9-4.6-1-8-4-8-9V7l8-4Zm-3.5 9 2.2 2.2 4.8-5',
}

function renderSectionIcon(name) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={SECTION_ICONS[name]} /></svg>
}

function Caution({ t, children }) {
  return <aside className={styles.caution}>
    <strong><span aria-hidden="true">⚠︎</span> {t('Achtung', 'Caution', 'توجه')}</strong>
    <p>{children}</p>
  </aside>
}

export default function MammaMrtBasicsPage() {
  const { lang } = useLanguage()
  const { t, sections, indications, steps, takeHome } = lessonContent(lang)
  const from = encodeURIComponent(LESSON_PATH + (lang === 'de' ? '' : '?lang=' + lang))
  const title = t('Mamma-MRT: Basics', 'Breast MRI Basics', 'مبانی MRI پستان')
  const chapters = {
    indikationen: <>
      <dl className={styles.testPerformance}>
        <div><dt>{t('Hohe Sensitivität', 'High sensitivity', 'حساسیت بالا')}</dt>
          <dd>{t('Die Kontrastmittel-MRT kann auch kleine Karzinome zeigen, die in der Mammographie durch dichtes Gewebe verdeckt sind.',
            'Contrast-enhanced MRI can reveal small cancers masked by dense tissue on mammography.',
            'MRI با تزریق می‌تواند سرطان‌های کوچکی را نشان دهد که در ماموگرافی پشت بافت متراکم پنهان مانده‌اند.')}
            <p className={styles.explanation}>{t(
              'Viele invasive Mammakarzinome bilden neue, durchlässige Gefäße. Nach Kontrastmittelgabe reichern sie deshalb oft früh und kräftig an und heben sich vom umgebenden Drüsengewebe ab.',
              'Many invasive breast cancers develop new, leaky blood vessels. They often enhance early and intensely after contrast injection, making them stand out from the surrounding glandular tissue.',
              'در بسیاری از کارسینوم‌های مهاجم پستان، عروق جدیدی با نفوذپذیری بالا تشکیل می‌شوند. به همین دلیل، این تومورها اغلب مادهٔ حاجب را زود و به میزان زیاد جذب می‌کنند و از بافت غده‌ای اطراف متمایز می‌شوند.'
            )}</p>
          </dd></div>
        <div><dt>{t('Begrenzte Spezifität', 'Limited specificity', 'ویژگی محدود')}</dt>
          <dd>{t('Auch normales Drüsengewebe und gutartige Läsionen können Kontrastmittel aufnehmen.',
            'Normal glandular tissue and benign lesions can also enhance.',
            'بافت طبیعی غده‌ای و ضایعات خوش‌خیم نیز ممکن است مادهٔ حاجب جذب کنند.')}
            <p className={styles.explanation}>{t(
              'Für die Einordnung sind daher die Morphologie des Befunds und der zeitliche Verlauf der Kontrastmittelaufnahme wichtig.',
              'Assess the morphology of the finding and how it enhances over time.',
              'برای تفسیر یافته، مورفولوژی و روند زمانی جذب مادهٔ حاجب را بررسی کنید.'
            )}</p>
          </dd></div>
      </dl>
      <InteractiveTeachingGroups direction={lang === 'fa' ? 'rtl' : 'ltr'} groups={[{
        id: 'breast-mri-indications',
        title: t('Indikationen für die Mamma-MRT', 'Indications for breast MRI', 'اندیکاسیون‌های MRI پستان'),
        hidePanelTitle: true,
        items: indications,
      }]} renderExtra={item => <>
        {item.followUp && <p className={styles.followUp}>{item.followUp}</p>}
        {item.examples && <ul className={styles.examples}>{item.examples.map(example => <li key={example}>{example}</li>)}</ul>}
        {item.warning && <Caution t={t}>{item.warning}</Caution>}
      </>} />
      <Caution t={t}><em>{t('Ein unauffälliges MRT hebt eine bestehende Biopsieindikation bei einem suspekten Mammographie- oder Ultraschallbefund nicht auf.',
        'A negative MRI does not cancel an indicated biopsy of a suspicious mammographic or ultrasound finding.',
        'اگر یافتهٔ مشکوک در ماموگرافی یا سونوگرافی اندیکاسیون بیوپسی دارد، MRI منفی ضرورت نمونه‌برداری را برطرف نمی‌کند.')}</em></Caution>
    </>,
    sequenzen: <>
      <SequenceGuide t={t} />
      <h3 className={styles.subhead}>{t('Dieselbe Läsion im Sequenzvergleich', 'Compare the same lesion across sequences', 'مقایسهٔ یک ضایعه در سکانس‌های مختلف')}</h3>
      <SequenceViewer t={t} />
      <Processing t={t} />
    </>,
    'fgt-bpe': <Tissue t={t}/>,
    kinetik: <Kinetics t={t}/>,
    systematik: <Workflow t={t} steps={steps} lang={lang}/>,
    faelle: <Cases t={t}/>,
    prinzip: <TakeHomeList items={takeHome} />,
  }
  return <StandardLessonShell lessonId={LESSON_PATH} lang={lang} title={title}
    heroImageAlt={t('MRT-Gerät mit Brustspule', 'MRI scanner with breast coil', 'دستگاه MRI با کویل پستان')}
    author="Dr. Zia" className={styles.page} theme={THEME} syncHashNavigation
    breadcrumbs={[{ label: 'RadYar', href: '/?lang=' + lang }, { label: t('Mamma','Breast','پستان'), href: '/lernen/mamma?lang=' + lang }, { label: title }]}
    sections={sections} labels={{ contents: t('Inhaltsverzeichnis','Contents','فهرست'), takeHome: 'Take Home Message' }} renderIcon={renderSectionIcon}
    sources={<LessonSources lang={lang} items={SOURCES} />}
    actions={{
      mcq: { label: 'MCQ', href: '/ueben/quiz?fach=mamma&n=10&themen=mamma-mrt-basics&from=' + from },
      flashcards: { label: t('Flashcards','Flashcards','فلش‌کارت'), href: '/flashcards/mamma-mrt-basics?from=' + from },
    }}>
    {sections.map(({ id, label }) => <LessonSection key={id} id={id} title={label} bodyClassName={styles.chapter}>{chapters[id]}</LessonSection>)}
  </StandardLessonShell>
}
