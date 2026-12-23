'use client'

import { readingLines } from '@/components/lesson-template/LessonReading'
import InteractiveTeachingGroups, { TeachingGroup, TeachingGroups } from '@/components/lesson-template/InteractiveTeachingGroups'
import { useLanguage } from '@/providers/LanguageProvider'
import { VentricularDistributionIllustration } from './AcmIllustrations'
import { localizeArvcTree } from './lessonTranslations'
import styles from './page.module.css'

const INTRO = {
  "de": [
    "Bei der arrhythmogenen Kardiomyopathie (ACM) wird Herzmuskelgewebe durch Narbengewebe und zum Teil durch Fett ersetzt. Gefährliche Rhythmusstörungen aus den Herzkammern können schon auftreten, wenn das Herz noch relativ gut pumpt.\nDie klassische rechtsbetonte Form heißt arrhythmogene rechtsventrikuläre Kardiomyopathie (ARVC).",
    "ACM ist häufig erblich. Herzstolpern, eine Ohnmacht, ventrikuläre Rhythmusstörungen oder eine familiäre Vorbelastung können Anlass für eine Abklärung sein.",
    "Das MRT zeigt, wie sich der Herzmuskel verändert hat. Zur Abklärung gehören auch ein EKG, die Untersuchung des Herzrhythmus und Fragen zu Herzerkrankungen in der Familie."
  ],
  "en": [
    "In arrhythmogenic cardiomyopathy (ACM), heart muscle is replaced by scar tissue and sometimes fat. Dangerous ventricular arrhythmias can occur while the heart is still pumping relatively well.\nThe classic right-sided form is called arrhythmogenic right ventricular cardiomyopathy (ARVC).",
    "ACM is often inherited. Palpitations, fainting, ventricular arrhythmias or a relevant family history can prompt an evaluation.",
    "MRI shows how the heart muscle has changed. The evaluation also includes an ECG, assessment of heart rhythm and questions about heart disease in the family."
  ],
  "fa": [
    "در کاردیومیوپاتی آریتموژنیک (ACM)، بخشی از میوکارد بطن‌ها با بافت فیبروزی یا فیبروچربی جایگزین می‌شود. این اسکار می‌تواند حتی با وجود عملکرد سیستولی حفظ‌شده، زمینه‌ساز آریتمی‌های بطنی خطرناک باشد.\nدر فرم کلاسیک، درگیری بطن راست غالب است و به آن کاردیومیوپاتی آریتموژنیک بطن راست (ARVC) می‌گویند.",
    "ACM اغلب زمینهٔ ارثی دارد. تپش قلب، سنکوپ، آریتمی بطنی یا سابقهٔ خانوادگی ACM یا مرگ ناگهانی قلبی می‌تواند شک به بیماری را مطرح کند.",
    "MRI قلب برای بررسی مورفولوژی، عملکرد و بافت میوکارد به کار می‌رود. یافته‌های آن را همراه با نوار قلب، پایش ریتم و سابقهٔ خانوادگی تفسیر کنید."
  ]
}

const DISTRIBUTION_INTRO = {
  "de": "ACM ist der Oberbegriff: Auch die linke Kammer kann mitbetroffen sein oder im Vordergrund stehen.",
  "en": "ACM is the broader term: the left ventricle can also be affected or can be the main site of disease.",
  "fa": "در ACM ممکن است بطن راست، بطن چپ یا هر دو بطن درگیر باشند."
}

export default function Definition() {
  const { lang: _arvcLang } = useLanguage()

  return localizeArvcTree(<>
    <div className={styles.foundationGroups}>
      <TeachingGroups direction={_arvcLang === 'fa' ? 'rtl' : 'ltr'}>
        <TeachingGroup id="arvc-basics" title="Was ist ACM?">
          <div className={styles.foundationCopy}>
            {(INTRO[_arvcLang] || INTRO.de).map((paragraph, index) => (
              <p key={paragraph} className={index === 0 ? styles.lead : styles.bodyText}>{readingLines(paragraph)}</p>
            ))}
          </div>
        </TeachingGroup>
      </TeachingGroups>
      <Comparison intro={DISTRIBUTION_INTRO[_arvcLang] || DISTRIBUTION_INTRO.de} id="distribution" title="Drei mögliche Verteilungen"
        renderVisual={item => <VentricularDistributionIllustration pattern={item.pattern}/>} rows={[
        ['RV-dominant · klassische ARVC', 'Rechte Kammer besonders auffällig: regionale Bewegungsstörungen, Vergrößerung und reduzierte Pumpfunktion.', 'rv'],
        ['Biventrikulär', 'Rechte und linke Kammer sind beteiligt. Neben der RV-Veränderung können nichtischämische Narben im LV auffallen.', 'both'],
        ['LV-dominant', 'Vor allem die linke Kammer ist betroffen, während die rechte Kammer unauffällig sein kann. Für die Einordnung sind das Narbenmuster, die genetischen Befunde und mögliche andere Ursachen wichtig.', 'lv'],
      ]}/>
    </div>
  </>, _arvcLang)
}

export function Comparison({ id, title, tone, rows, intro, renderVisual }) {
  const { lang } = useLanguage()
  return <InteractiveTeachingGroups direction={lang === 'fa' ? 'rtl' : 'ltr'} renderVisual={renderVisual} groups={[{
    id,
    title,
    tone,
    hidePanelTitle: true,
    visualPlacement: renderVisual ? 'inline' : undefined,
    intro,
    items: rows.map(([label, text, pattern], index) => ({
      id: String(index),
      label,
      text: Array.isArray(text) ? text.map(line => <span className={styles.differentialLine} key={line}>{line}</span>) : text,
      pattern,
    })),
  }]} />
}
