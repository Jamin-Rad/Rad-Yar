'use client'

import { useState } from 'react'
import { localize } from './Atlas'
import { L } from './lessonContent'
import styles from './page.module.css'

const questions = [
  {
    title: L('Visuell-räumliche Störung', 'Visuospatial impairment', 'اختلال دیداری–فضایی'),
    question: L('Eine 57-jährige Person hat zunehmende Lese- und Ankleideprobleme. Die Hippokampi sind relativ erhalten, die hinteren parietalen Sulci weit. Welches Muster führt?', 'A 57-year-old develops increasing difficulty reading and dressing. The hippocampi are relatively preserved and posterior parietal sulci are widened. What is the leading pattern?', 'فردی ۵۷ ساله به‌تدریج در خواندن و لباس‌پوشیدن مشکل پیدا کرده است. هیپوکامپ‌ها نسبتاً حفظ شده‌اند و شیارهای پاریتال خلفی بازند. کدام الگو غالب است؟'),
    options: [
      [L('Mesial-temporales Muster', 'Medial temporal pattern', 'الگوی تمپورال داخلی'), L('Die führende Auffälligkeit liegt parietal. Bei amnestisch-mesial-temporaler Betonung wäre dort der stärkste Volumenverlust zu erwarten.', 'The dominant abnormality is parietal. An amnestic medial temporal pattern would show greatest volume loss in the medial temporal lobes.', 'یافتهٔ غالب پاریتال است. در الگوی آمنستیک تمپورال داخلی، بیشترین کاهش حجم در تمپورال داخلی انتظار می‌رود.')],
      [L('Posteriores Muster', 'Posterior pattern', 'الگوی خلفی'), L('Parietaler Volumenverlust und frühe visuell-räumliche Defizite passen zum PCA-Syndrom. Die zugrunde liegende Pathologie wird separat eingeordnet.', 'Parietal loss and early visuospatial deficits fit PCA syndrome. The underlying pathology is determined separately.', 'کاهش حجم پاریتال و نقص زودرس دیداری–فضایی با سندرم PCA همخوان‌اند. پاتولوژی زمینه‌ای جداگانه بررسی می‌شود.')],
      [L('Anterior-temporales Muster', 'Anterior temporal pattern', 'الگوی تمپورال قدامی'), L('Prüfe für das anterior-temporale Muster die Temporalpole und frage gezielt nach Verlust von Wortbedeutungen.', 'An anterior temporal pattern directs attention to the temporal poles and to loss of word meaning.', 'در الگوی تمپورال قدامی باید قطب‌های تمپورال و از دست رفتن معنی واژه‌ها را بررسی کرد.')],
    ],
  },
  {
    title: L('Ventrikulomegalie bei Gangstörung', 'Ventriculomegaly with gait impairment', 'بزرگی بطن همراه با اختلال راه‌رفتن'),
    question: L('Die Ventrikel sind erweitert. Welche zusätzliche Verteilung stützt iNPH?', 'The ventricles are enlarged. What additional distribution supports iNPH?', 'بطن‌ها بزرگ‌اند. کدام توزیع همراه از iNPH حمایت می‌کند؟'),
    options: [
      [L('Enge Hochkonvexität und weite Sylvische Fissuren', 'Tight high convexity and wide Sylvian fissures', 'تحدب فوقانی تنگ و شیارهای باز سیلوین'), L('Diese Disproportion kennzeichnet DESH. Prüfe den Balkenwinkel auf einer standardisierten koronaren Ebene und gleiche das Muster mit der Klinik ab.', 'This disproportion characterises DESH. Check the callosal angle on a standardised coronal plane and correlate with the clinical picture.', 'این عدم تناسب مشخصهٔ DESH است. زاویهٔ کالوزال را در یک صفحهٔ کرونال استاندارد بسنجید و الگو را با بالین تطبیق دهید.')],
      [L('Gleichmäßig weite Sulci an der Konvexität', 'Uniformly widened convexity sulci', 'گشادی یکنواخت شیارهای تحدب'), L('Sind innere und äußere Liquorräume proportional erweitert, passt das eher zu Volumenverlust ex vacuo.', 'Proportional enlargement of ventricular and subarachnoid spaces is more typical of ex vacuo volume loss.', 'گشادی متناسب بطن‌ها و فضاهای ساب‌آراکنوئید بیشتر با کاهش حجم اکس‌واکو سازگار است.')],
      [L('Isoliert weite Temporalhörner', 'Isolated enlargement of the temporal horns', 'گشادی منفرد شاخ‌های تمپورال'), L('Weite Temporalhörner kommen auch bei mesial-temporaler Atrophie vor. Für DESH ist die Verteilung der äußeren Liquorräume entscheidend.', 'Temporal horn enlargement also occurs with medial temporal atrophy. DESH depends on the distribution of the subarachnoid spaces.', 'گشادی شاخ‌های تمپورال در آتروفی تمپورال داخلی هم دیده می‌شود. در DESH توزیع فضاهای ساب‌آراکنوئید تعیین‌کننده است.')],
    ],
  },
  {
    title: L('MRT bei visuellen Halluzinationen', 'MRI with visual hallucinations', 'MRI همراه با توهم دیداری'),
    question: L('Bei fluktuierender Kognition, wiederkehrenden visuellen Halluzinationen und Parkinsonismus sind die mesialen Temporallappen relativ erhalten. Welcher Schluss ist angemessen?', 'A patient with fluctuating cognition, recurrent visual hallucinations and parkinsonism has relatively preserved medial temporal lobes. What is the appropriate interpretation?', 'در بیماری با نوسان شناخت، توهم دیداری تکرارشونده و پارکینسونیسم، تمپورال داخلی نسبتاً حفظ شده است. تفسیر مناسب کدام است؟'),
    options: [
      [L('Die MRT bestätigt DLB', 'MRI confirms DLB', 'MRI تشخیص DLB را قطعی می‌کند'), L('Die mesial-temporale Erhaltung ist ein unterstützendes Bildmerkmal mit begrenzter Spezifität. Für die Einordnung zählen vor allem die klinischen Kriterien.', 'Medial temporal preservation is a supportive imaging finding with limited specificity. The clinical criteria carry the greatest weight.', 'حفظ تمپورال داخلی یک یافتهٔ تصویری حمایتی با اختصاصیت محدود است. معیارهای بالینی بیشترین وزن را دارند.')],
      [L('Die MRT schließt Alzheimer-Pathologie aus', 'MRI excludes Alzheimer pathology', 'MRI پاتولوژی آلزایمر را رد می‌کند'), L('Alzheimer-Pathologie kann ohne ausgeprägte mesial-temporale Atrophie vorkommen und mit Lewy-Körper-Pathologie koexistieren.', 'Alzheimer pathology can occur with little medial temporal atrophy and can coexist with Lewy body pathology.', 'پاتولوژی آلزایمر می‌تواند با آتروفی کم تمپورال داخلی وجود داشته باشد و با پاتولوژی اجسام لویی همراه شود.')],
      [L('Die MRT stützt die klinische DLB-Hypothese', 'MRI supports the clinical suspicion of DLB', 'MRI از شک بالینی به DLB حمایت می‌کند'), L('Die Kernsymptome machen DLB plausibel. Relativ erhaltene mesiale Temporallappen passen dazu, die weitere Einordnung richtet sich nach Klinik und gegebenenfalls Biomarkern.', 'The core symptoms make DLB plausible. Relative medial temporal preservation is consistent with DLB. Further assessment is guided by clinical findings and, where appropriate, biomarkers.', 'علائم محوری احتمال DLB را مطرح می‌کنند. حفظ نسبی تمپورال داخلی با آن همخوان است. بررسی تکمیلی به بالین و در صورت لزوم زیست‌نشانگرها وابسته است.')],
    ],
  },
]

function Check({ item, lang }) {
  const [answer, setAnswer] = useState(null)
  const t = value => localize(value, lang)
  return <section className={styles.quiz}>
    <h3>{t(item.title)}</h3>
    <p>{t(item.question)}</p>
    <div className={styles.options}>
      {item.options.map(([label], index) => <button key={label.de} type="button" aria-pressed={answer === index}
        onClick={() => setAnswer(index)}>{t(label)}</button>)}
    </div>
    {answer !== null && <p className={styles.feedback} role="status">{t(item.options[answer][1])}</p>}
  </section>
}

export default function Checks({ lang }) {
  return <div className={styles.checks}>{questions.map(item => <Check key={item.title.de} item={item} lang={lang}/>)}</div>
}
