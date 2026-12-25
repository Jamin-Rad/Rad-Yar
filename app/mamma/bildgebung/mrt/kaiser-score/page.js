'use client'

import StandardLessonShell, { LessonSection, LessonSources, TakeHomeList } from '@/components/lesson-template/StandardLessonShell'
import { useLanguage } from '@/providers/LanguageProvider'
import { Introduction, DecisionTree } from './DecisionTree'
import { Features, Cases, ImageCredit } from './TeachingImages'
import { studies } from './studies'
import { content, sources } from './content'
import styles from './page.module.css'

const path = '/mamma/bildgebung/mrt/kaiser-score'
const lessonId = 'mamma-mrt-kaiser-score'

const icons = {
  orientierung: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM16 8l-2 6-6 2 2-6Z',
  merkmale: 'M3 7l9-4 9 4-9 4-9-4Zm0 5 9 4 9-4M3 17l9 4 9-4',
  trainer: 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
  faelle: 'M3 5h18v15H3zM9 5V3h6v2M12 9v7M8.5 12.5h7',
  interpretation: 'M4 3v17h17M8 16v-6m5 6V5m5 11v-4',
  fallstricke: 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
}

function sectionIcon(id) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" aria-hidden="true"><path d={icons[id]}/></svg>
}

function Evidence({ t, lang }) {
  const number = value => value.toLocaleString(lang)
  return <>
    <h3>{t('Welche Rolle spielt der ADC?', 'What does ADC contribute?', 'نقش ADC چیست؟')}</h3>
    <p>{t('DWI und ADC gehören nicht zum klassischen Baum. Die Publikation von 2018 schlug zwei optionale Anpassungen vor.',
      'DWI and ADC are outside the classic tree. The 2018 article proposed two optional adjustments.',
      'DWI و ADC در درخت کلاسیک نقشی ندارند. مقالهٔ ۲۰۱۸ دو تغییر اختیاری پیشنهاد کرد.')}</p>
    <dl className={styles.modifiers}>
      <div><dt><bdi>ADC &gt; {number(1.40)} × 10⁻³ mm²/s</bdi></dt><dd><bdi>−4</bdi></dd></div>
      <div><dt>{t('Korrespondierender suspekter Mikrokalk in der Mammographie', 'Corresponding suspicious mammographic microcalcifications', 'میکروکلسیفیکاسیون مشکوک متناظر در ماموگرافی')}</dt><dd><bdi>+2</bdi></dd></div>
    </dl>
    <p>{t('Bei einem ADC von 1,9 × 10⁻³ mm²/s würde aus KS 8 rechnerisch KS 4. Der Zusatznutzen dieser ADC-Korrektur (KS+) ist uneinheitlich. Der Übungsrechner bleibt beim klassischen Wert.',
      'At an ADC of 1.9 × 10⁻³ mm²/s, KS 8 would become KS 4. Evidence for the added value of this ADC correction (KS+) is mixed. The exercise retains the classic score.',
      'برای ADC برابر با ۱٫۹ × ۱۰⁻³ میلی‌متر مربع بر ثانیه، امتیاز ۸ با این اصلاح به ۴ تبدیل می‌شود. سود بالینی این روش (KS+) در مطالعات یکسان نبوده است. تمرین بر اساس امتیاز کلاسیک است.')}</p>
    <aside className={styles.note}>{t('Miss im vitalen, anreichernden Gewebe und spare Nekrosen aus. Auch muzinöse Karzinome können hohe ADC-Werte zeigen. Bei unsicherer Abgrenzung auf eine quantitative Wertung verzichten.',
      'Measure viable enhancing tissue and avoid necrosis. Mucinous carcinomas can have high ADC. Avoid quantitative interpretation if the lesion cannot be delineated reliably.',
      'ADC را در بافت زنده و دارای جذب، دور از نکروز بسنجید. کارسینوم موسینوس هم می‌تواند ADC بالا داشته باشد. اگر مرز ضایعه دقیق نیست از تفسیر کمی صرف‌نظر کنید.')}</aside>
    <h3>{t('Wie zuverlässig ist der Score?', 'How reliable is the score?', 'امتیاز چقدر قابل اعتماد است؟')}</h3>
    <p><a href={sources[1].href} target="_blank" rel="noreferrer">{t('Die Metaanalyse von 2025', 'The 2025 meta-analysis', 'متاآنالیز سال ۲۰۲۵')}</a>{' '}
      {t('umfasste 29 Studien mit 8.451 Läsionen. Die folgende Tabelle zeigt die gepoolten Ergebnisse.',
        'included 29 studies with 8,451 lesions. The table shows pooled estimates.',
        'شامل ۲۹ مطالعه و ۸٬۴۵۱ ضایعه بود. جدول نتایج تجمیعی را نشان می‌دهد.')}</p>
    <table className={styles.table}>
      <thead><tr><th>{t('Verfahren', 'Method', 'روش')}</th><th>{t('Sensitivität', 'Sensitivity', 'حساسیت')}</th><th>{t('Spezifität', 'Specificity', 'ویژگی')}</th><th>AUC</th></tr></thead>
      <tbody>{[['Kaiser-Score',95,70,0.94],['BI-RADS',97,46,0.89],['KS · Mass',96,69,0.96],['KS · NME',93,68,0.91]].map(([label, sensitivity, specificity, auc]) =>
        <tr key={label}><th scope="row"><bdi>{label}</bdi></th><td><bdi>{sensitivity} %</bdi></td><td><bdi>{specificity} %</bdi></td><td>{number(auc)}</td></tr>)}</tbody>
    </table>
    <dl className={styles.rows}>
      <div><dt>Non-Mass Enhancement (NME)</dt>
        <dd>{t('Der Score ist auch bei NME anwendbar. Die Begrenzung ist oft schwer festzulegen, die Kinetik regional verschieden. Bei segmentaler Verteilung mit gruppierten Ringen oder suspektem Mikrokalk trotz niedrigen Scores an ein DCIS denken.',
          'The score can be used for NME. Margins can be difficult to define and kinetics vary across the lesion. With segmental clustered ring enhancement or suspicious calcifications, consider DCIS even at a low score.',
          'در NME هم می‌توان امتیاز را به کار برد. تعیین حاشیه دشوارتر است و کینتیک در نواحی مختلف فرق می‌کند. در الگوی سگمنتال با حلقه‌های خوشه‌ای یا میکروکلسیفیکاسیون مشکوک، حتی با امتیاز کم به DCIS فکر کنید.')}</dd></div>
      <div><dt>{t('Vergleich mit BI-RADS', 'Comparison with BI-RADS', 'مقایسه با BI-RADS')}</dt>
        <dd>{t('Die Spezifität des Kaiser-Scores war höher. Der Unterschied in der Sensitivität war statistisch nicht signifikant. Das kann helfen, unnötige Biopsien zu vermeiden.',
          'Specificity was higher for the Kaiser score. The sensitivity difference was not statistically significant. Higher specificity may help avoid unnecessary biopsies.',
          'ویژگی امتیاز کایزر بیشتر بود. اختلاف حساسیت از نظر آماری معنی‌دار نبود. ویژگی بالاتر ممکن است از بیوپسی‌های غیرضروری بکاهد.')}</dd></div>
      <div><dt>BI-RADS 4</dt>
        <dd>{t('Je höher die Vortestwahrscheinlichkeit, desto größer bleibt das Restrisiko bei KS ≤ 4. Eine suspekte Läsion darf deshalb nicht allein anhand des Scores herabgestuft werden.',
          'The higher the pretest probability, the higher the residual risk with KS ≤ 4. Do not downgrade a suspicious lesion on the score alone.',
          'هرچه احتمال پیش‌آزمون بیشتر باشد، خطر باقی‌مانده با امتیاز ۴ یا کمتر هم بیشتر است. فقط بر اساس امتیاز، دستهٔ یک ضایعهٔ مشکوک را پایین نیاورید.')}</dd></div>
    </dl>
    <aside className={styles.note}>{t('Mit BI-RADS beschreibst du die Läsion und legst die abschließende Kategorie fest. Der Kaiser-Score hilft dir, die MRT-Merkmale zu gewichten und deine Entscheidung zu begründen.',
      'Use BI-RADS to describe the lesion and assign the final category. The Kaiser score helps you weigh the MRI features and explain your decision.',
      'با BI-RADS ضایعه را توصیف و دستهٔ نهایی را تعیین می‌کنید. امتیاز کایزر کمک می‌کند اهمیت هر یافتهٔ MRI را بسنجید و دلیل تصمیم خود را توضیح دهید.')}</aside>
  </>
}

export default function KaiserScoreLessonPage() {
  const { lang } = useLanguage()
  const { t, labels, sections, takeHome } = content(lang)
  const title = t('Kaiser-Score in der Mamma-MRT', 'Kaiser score in breast MRI', 'امتیاز کایزر در MRI پستان')
  const from = encodeURIComponent(path + (lang === 'de' ? '' : '?lang=' + lang))
  const chapters = {
    orientierung: <Introduction t={t} labels={labels}/>,
    merkmale: <Features t={t} labels={labels} title={sections[1].label}/>,
    trainer: <DecisionTree t={t} labels={labels} lang={lang}/>,
    faelle: <Cases t={t} labels={labels} title={sections[3].label}/>,
    interpretation: <Evidence t={t} lang={lang}/>,
    fallstricke: <TakeHomeList items={takeHome}/>,
  }
  return <StandardLessonShell lessonId={lessonId} heroLessonId={path} lang={lang} title={title} author="Dr. Zia"
    theme={{ backgroundImage: '/lesson-galaxy.webp' }} sections={sections} renderIcon={sectionIcon}
    breadcrumbs={[{ label: 'RadYar', href: '/?lang=' + lang }, { label: t('Mamma','Breast','پستان'), href: '/lernen/mamma?lang=' + lang }, { label: title }]}
    actions={{
      mcq: { label: 'MCQ', href: '/ueben/quiz?fach=mamma&n=15&themen=' + lessonId + '&from=' + from },
      flashcards: { label: t('Flashcards', 'Flashcards', 'فلش‌کارت'), href: '/flashcards/' + lessonId + '?from=' + from },
    }}
    sources={<>
      <LessonSources lang={lang} items={sources}/>
      {Object.values(studies).map(source => <ImageCredit key={source.id} source={source}/>)}
    </>}>
    {sections.map(({ id, label }) => <LessonSection key={id} id={id} title={label} bodyClassName={styles.chapter}>{chapters[id]}</LessonSection>)}
  </StandardLessonShell>
}
