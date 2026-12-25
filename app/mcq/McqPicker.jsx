'use client'
import Link from 'next/link'
import Image from 'next/image'
import { useLanguage } from '@/providers/LanguageProvider'
import styles from './page.module.css'

const TOPICS = [
  {
    key: 'kontrastmittel',
    href: '/ueben/quiz?fach=technik&n=10&themen=km-jod-typen,km-jod-reaktionen,km-gastrointestinal,km-gadolinium,km-gadolinium-retention-nsf,km-niereninsuffizienz,km-schilddruese,km-schwangerschaft-stillzeit',
    icon: '💉', iconImage: '/fach/technik.png', color: '#22c55e', available: true,
    count: { de: '16 Fragen', en: '16 Questions', fa: '۱۶ سؤال' },
    name: { de: 'Technik · Kontrastmittel', en: 'Technology · Contrast Media', fa: 'تکنیک · مواد حاجب' },
    desc: { de: 'Röntgen · MRT · Schwangerschaft · Nierenfunktion', en: 'X-ray · MRI · pregnancy · renal function', fa: 'اشعهٔ ایکس · MRI · بارداری · عملکرد کلیه' },
  },
  {
    key: 'meniskus',
    href: '/ueben/quiz?fach=msk&n=9&themen=meniskus',
    icon: '🦵', iconImage: '/fach/msk.png', color: '#fb923c', available: true,
    count: { de: '9 Fragen', en: '9 Questions', fa: '۹ سؤال' },
    name: { de: 'Knie · Meniskus', en: 'Knee · Meniscus', fa: 'زانو · منیسک' },
    desc: { de: 'Anatomie · MRT-Grading · Vaskularisation · Rissdiagnostik', en: 'Anatomy · MRI grading · vascular zones · tear diagnosis', fa: 'آناتومی · درجه‌بندی MRI · خون‌رسانی · تشخیص پارگی' },
  },
  {
    key: 'haemangiom',
    href: '/ueben/quiz?fach=abdomen&n=8&themen=haemangiom',
    icon: '🟢', iconImage: '/fach/abdomen.png', color: '#10b981', available: true,
    count: { de: '8 Fragen', en: '8 Questions', fa: '۸ سؤال' },
    name: { de: 'Leber · Hämangiome', en: 'Liver · Haemangiomas', fa: 'کبد · همانژیوم' },
    desc: { de: 'Sono · CT · MRT · DWI · atypische Formen', en: 'Ultrasound · CT · MRI · DWI · atypical forms', fa: 'سونوگرافی · CT · MRI · DWI · فرم آتیپیک' },
  },
  {
    key: 'lebermetastasen',
    href: '/ueben/quiz?fach=abdomen&n=2&themen=lebermetastasen',
    icon: 'CT', iconImage: '/fach/abdomen.png', color: '#0f766e', available: true,
    count: { de: '2 Fragen', en: '2 Questions', fa: '۲ سؤال' },
    name: { de: 'Leber · Metastasen', en: 'Liver · Metastases', fa: 'کبد · متاستازها' },
    desc: { de: 'Phasenvergleich · Vaskularität · solitärer Herd', en: 'Phase comparison · vascularity · solitary lesion', fa: 'مقایسهٔ فازها · عروق‌رسانی · ضایعهٔ منفرد' },
  },
  {
    key: 'roentgen-grundlagen',
    href: '/ueben/quiz?fach=technik&n=3&themen=roentgenanlage-roehre,roentgen-wechselwirkung-materie,roentgen-bildentstehung-detektor',
    icon: 'Rö', iconImage: '/fach/technik.png', color: '#0e7490', available: true,
    count: { de: '3 Fragen', en: '3 Questions', fa: '۳ سؤال' },
    name: { de: 'Technik · Röntgengrundlagen', en: 'Physics · X-ray fundamentals', fa: 'فیزیک · مبانی پرتو ایکس' },
    desc: { de: 'Röhre · Streuung · Detektoren', en: 'Tube · scatter · detectors', fa: 'تیوب · پراکندگی · آشکارسازها' },
  },
  {
    key: 'divertikulitis',
    href: '/ueben/quiz?fach=abdomen&n=10&themen=divertikulitis',
    icon: 'CT', iconImage: '/fach/abdomen.png', color: '#f97316', available: true,
    count: { de: '10 Fragen', en: '10 Questions', fa: '۱۰ سوال' },
    name: { de: 'GI-Trakt · Divertikulitis', en: 'GI tract · Diverticulitis', fa: 'گوارش · دیورتیکولیت' },
    desc: { de: 'CT-Zeichen · CDD · Komplikationen · Befundung', en: 'CT signs · CDD · complications · reporting', fa: 'علائم CT · CDD · عوارض · گزارش' },
  },
  {
    key: 'sarkoidose',
    href: '/ueben/quiz?fach=thorax&n=10&themen=sarkoidose',
    icon: '🫁', iconImage: '/fach/thorax.png', color: '#0284c7', available: true,
    count: { de: '10 Fragen', en: '10 Questions', fa: '۱۰ سوال' },
    name: { de: 'Lunge · Sarkoidose', en: 'Lung · Sarcoidosis', fa: 'ریه · سارکوئیدوز' },
    desc: { de: 'Scadding · HRCT · perilymphatische Noduli · DD', en: 'Scadding · HRCT · perilymphatic nodules · DD', fa: 'Scadding · HRCT · ندول‌های پری‌لنفاتیک · DD' },
  },
  { key: 'mrt',    icon: '🧲', iconImage: '/fach/technik.png', color: '#7c3aed', available: false, name: { de: 'MRT-Physik',     en: 'MRI Physics',    fa: 'فیزیک MRI' } },
  { key: 'ct',     icon: '🩻', iconImage: '/fach/technik.png', color: '#0ea5e9', available: false, name: { de: 'CT-Technik',     en: 'CT Technology',  fa: 'تکنولوژی CT' } },
  { key: 'strah',  icon: '🛡️', iconImage: '/fach/technik.png', color: '#d97706', available: false, name: { de: 'Strahlenschutz', en: 'Radiation Protection', fa: 'حفاظت از تابش' } },
  {
    key: 'neuro',
    href: '/ueben/quiz?fach=gehirn&n=3&themen=liquorraeume-ventrikelsystem',
    icon: '🧠', iconImage: '/fach/gehirn.png', color: '#7c3aed', available: true,
    count: { de: '3 Fragen', en: '3 Questions', fa: '۳ سؤال' },
    name: { de: 'Kopf · Liquorräume', en: 'Head · CSF spaces', fa: 'سر · فضاهای مایع مغزی‌نخاعی' },
    desc: { de: 'Ventrikelanatomie · Liquorfluss · Hydrozephalus · Normvarianten', en: 'Ventricular anatomy · CSF flow · hydrocephalus · normal variants', fa: 'آناتومی بطن‌ها · جریان CSF · هیدروسفالی · واریانت‌های طبیعی' },
  },
  { key: 'thorax-soon', icon: '🫁', iconImage: '/fach/thorax.png', color: '#0ea5e9', available: false, name: { de: 'Weitere Thorax-Themen', en: 'More thorax topics', fa: 'موضوعات بیشتر توراکس' } },
]

const UI = {
  de: {
    title: 'MCQs · Thema wählen',
    sub: 'Wähle ein Thema oder kombiniere mehrere Themen im MCQ-Training.',
    available: 'Verfügbar', soon: 'Demnächst', start: 'Quiz starten →',
    trainingTitle: 'MCQ-Training nach Themen',
    trainingDesc: 'Hier kannst du mehrere Körperregionen und Unterthemen kombinieren, zum Beispiel MSK → Knie → Meniskus.',
    trainingBtn: 'Themen auswählen →',
  },
  en: {
    title: 'MCQs · Choose Topic',
    sub: 'Select one topic or combine multiple topics in MCQ training.',
    available: 'Available', soon: 'Coming soon', start: 'Start Quiz →',
    trainingTitle: 'Topic-based MCQ training',
    trainingDesc: 'Combine multiple body regions and subtopics, for example MSK → Knee → Meniscus.',
    trainingBtn: 'Choose topics →',
  },
  fa: {
    title: 'MCQ · انتخاب موضوع',
    sub: 'یک موضوع را انتخاب کنید یا چند موضوع را در تمرین MCQ ترکیب کنید.',
    available: 'در دسترس', soon: 'به زودی', start: 'شروع ←',
    trainingTitle: 'تمرین MCQ بر اساس موضوع',
    trainingDesc: 'می‌توانید چند ناحیه و زیرموضوع را انتخاب کنید، برای مثال MSK → زانو → منیسک.',
    trainingBtn: 'انتخاب موضوعات ←',
  },
}

export default function McqSelectPage({ availableIds }) {
  const { lang } = useLanguage()
  const ui = UI[lang] || UI.de
  const withLang = (href) => lang === 'de' ? href : (href.includes('?') ? `${href}&lang=${lang}` : `${href}?lang=${lang}`)

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div className={styles.breadcrumb}>
          <Link href="/" className={styles.breadLink}>RadYar</Link>
          <span className={styles.sep}>›</span>
          <span className={styles.breadCurrent}>MCQ</span>
        </div>
        <h1 className={styles.title}>{ui.title}</h1>
        <p className={styles.sub}>{ui.sub}</p>
      </div>

      <div className={styles.trainingBox}>
        <div className={styles.trainingIcon}>🎛️</div>
        <div className={styles.trainingText}>
          <div className={styles.trainingTitle}>{ui.trainingTitle}</div>
          <div className={styles.trainingDesc}>{ui.trainingDesc}</div>
        </div>
        <Link href={withLang('/ueben')} className={styles.trainingBtn}>{ui.trainingBtn}</Link>
      </div>

      <div className={styles.list}>
        {TOPICS.filter(t => t.available && new URLSearchParams(t.href.split('?')[1]).get('themen')?.split(',').some(id => availableIds.includes(id))).map(t => {
          const name = t.name[lang] || t.name.de
          const desc = t.desc?.[lang] || t.desc?.de
          const count = t.count?.[lang] || t.count?.de

          return (
            <Link key={t.key} href={withLang(t.href)} className={styles.card}>
              <span className={styles.icon}>{t.iconImage ? <Image src={t.iconImage} alt={name} width={32} height={32} style={{ objectFit: 'contain' }} /> : t.icon}</span>
              <div className={styles.info}>
                <div className={styles.name} style={{ color: t.color }}>{name}</div>
                {desc && <div className={styles.desc}>{desc}</div>}
              </div>
              <div className={styles.right}>
                <span className={styles.badge}>{ui.available}</span>
                {count && <span className={styles.count}>{count}</span>}
                <span className={styles.arrow} style={{ color: t.color }}>{ui.start}</span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
