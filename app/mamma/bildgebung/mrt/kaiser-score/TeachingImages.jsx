import { useRef, useState } from 'react'
import { LessonTabs } from '../basics/LessonVisuals'
import { studyImages, studyUrl } from './studies'
import { clinicalCases } from './cases'
import { article } from './content'
import { resolvePath } from './score.mjs'
import { Score } from './DecisionTree'
import styles from './page.module.css'

export function ImageCredit({ source }) {
  return <bdi dir="ltr" className={styles.credit}>
    Case courtesy of {source.author}, <a href={studyUrl(source)} target="_blank" rel="noreferrer">Radiopaedia.org, rID {source.id}</a>
    {' · '}<a href="https://creativecommons.org/licenses/by-nc-sa/3.0/" target="_blank" rel="noreferrer">CC BY-NC-SA 3.0</a>
  </bdi>
}

function Study({ t, frames }) {
  const [selected, setSelected] = useState(0)
  const [marked, setMarked] = useState(false)
  const { src, caption, target, source, label } = frames[selected]
  const image = useRef(null)
  const zoom = t('Bild vergrößern', 'Enlarge image', 'بزرگ‌نمایی تصویر')
  return <figure className={styles.study}>
    <div className={styles.viewer}>
      <div className={styles.switches} role="group" aria-label={t('Bildauswahl', 'Select image', 'انتخاب تصویر')}>
        {frames.map((frame, i) => <button key={frame.key} type="button" aria-pressed={selected === i}
          onClick={() => setSelected(i)}>{frame.label}</button>)}
      </div>
      {/* The site lightbox handles the actual img, including pinch and wheel zoom. */}
      <button className={styles.scan} type="button" aria-label={zoom}
        onClick={event => { if (event.target !== image.current) image.current?.click() }}>
        <span className={label === 'DWI' || label === 'ADC' ? styles.diffusion : undefined}>
          <img ref={image} key={src} src={src} alt={label + ' · ' + caption} loading="lazy" />
          {marked && target && <i aria-hidden="true" style={{ left: target[0] + '%', top: target[1] + '%' }} />}
        </span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6M10 7v6"/>
        </svg>
      </button>
      {target && <button className={styles.marker} type="button" aria-pressed={marked} onClick={() => setMarked(!marked)}>
        {marked ? t('Markierung ausblenden', 'Hide marker', 'پنهان کردن علامت') : t('Läsion markieren', 'Mark lesion', 'نمایش محل ضایعه')}
      </button>}
    </div>
    <figcaption aria-live="polite">{caption}<ImageCredit source={source}/></figcaption>
  </figure>
}

function Rows({ items }) {
  return <dl className={styles.rows}>{items.map(([name, text]) =>
    <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
}

const curves = [
  ['persistent', 'I', 'M4 35 C20 35 15 13 32 13 Q56 12 78 3'],
  ['plateau', 'II', 'M4 35 C20 35 15 13 32 13 H78'],
  ['washout', 'III', 'M4 35 C20 35 15 13 32 13 Q48 13 78 29'],
]

function CurveGuide({ t, labels }) {
  const explanations = [
    t('Weiterer Signalanstieg, eher gutartig', 'Continued rise, more often benign', 'افزایش مداوم، بیشتر به نفع خوش‌خیمی'),
    t('Nahezu konstantes Signal, unklar', 'Near-constant signal, indeterminate', 'سیگنال تقریباً ثابت، نامعین'),
    t('Signalabfall nach dem Maximum, suspekt', 'Decline after the peak, suspicious', 'افت سیگنال پس از اوج، مشکوک'),
  ]
  return <figure className={styles.curves}>
    {curves.map(([key, type, path], i) => <div key={key}>
      <svg viewBox="0 0 84 42" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M3 3v34h78" opacity=".55"/><path d="M32 2v35" strokeDasharray="2 3" opacity=".45"/>
        <path d={path} strokeWidth="3" />
      </svg>
      <span><b>{type} · {labels[key]}</b>{explanations[i]}</span>
    </div>)}
    <figcaption>{t('Schema der Signalintensität über die Zeit. Die gestrichelte Linie trennt Früh- und Spätphase.',
      'Schematic of signal intensity over time. The dashed line separates early and delayed phases.',
      'نمای شماتیک شدت سیگنال بر حسب زمان. خط‌چین فاز زودرس را از تأخیری جدا می‌کند.')}</figcaption>
  </figure>
}

export function Features({ t, title, labels }) {
  const { root, fibro, papilloma, invasive, irregular } = studyImages(t)
  const choices = [
    {
      key: 'root', frames: root,
      question: t('Geht eine Spikula von der Läsion aus?', 'Does a spicule arise from the lesion?', 'آیا زائده‌ای شعاعی از ضایعه منشأ می‌گیرد؟'),
      sequence: t('T1 nach Kontrastmittel und Subtraktion', 'Postcontrast T1 and subtraction', 'T1 با تزریق و تصویر تفریقی'),
      rows: [
        [t('Root Sign positiv', 'Positive root sign', 'علامت ریشهٔ مثبت'), t('Eine einzige eindeutige strahlenförmige Ausziehung genügt, auch bei sonst glattem Rand.',
          'One definite radiating strand is sufficient, even if the remaining margin is smooth.',
          'حتی اگر بقیهٔ حاشیه صاف باشد، یک زائدهٔ شعاعی قطعی کافی است.')],
        [t('Root Sign negativ', 'Negative root sign', 'علامت ریشهٔ منفی'), t('Ein glatter oder unregelmäßiger Rand ohne Spikula zählt als negativ.',
          'Both smooth and irregular margins are negative if no spicule is present.',
          'حاشیهٔ صاف یا نامنظم بدون اسپیکول، منفی محسوب می‌شود.')],
      ],
      note: t('Spikulae können durch infiltratives Wachstum und eine desmoplastische Stromareaktion entstehen. Schließe Gefäße, Narben und Subtraktionsartefakte auf benachbarten Schichten aus.',
        'Infiltrative growth and a desmoplastic stromal response can produce spicules. Check adjacent slices for vessels, scars and subtraction artefacts.',
        'رشد نفوذی و واکنش دسموپلاستیک استروما می‌توانند اسپیکول ایجاد کنند. در برش‌های مجاور، عروق، اسکار و آرتیفکت تفریق را رد کنید.'),
    },
    {
      key: 'curve', frames: [papilloma[1], papilloma[0]],
      question: t('Was passiert nach dem ersten Anstieg?', 'What happens after the initial rise?', 'پس از افزایش اولیه چه اتفاقی می‌افتد؟'),
      sequence: t('Dynamische T1-Serie, frühe und späte Phase', 'Dynamic T1, early and delayed phases', 'سری دینامیک T1، فاز زودرس و تأخیری'),
      note: t('Prüfe den am stärksten verdächtigen, artefaktfrei messbaren Anteil. Zeigen 90 % der Läsion einen weiteren Anstieg und 10 % einen reproduzierbaren Washout, zählt der Washout. Kontrolliere die Messregion in allen Phasen auf Bewegung.',
        'Use the most suspicious reliable region. If 90% of a lesion shows persistent enhancement and 10% shows reproducible washout, select washout. Check for motion at the ROI in every phase.',
        'مشکوک‌ترین بخش قابل اعتماد را بسنجید. اگر در ۹۰٪ ضایعه جذب افزایشی و در ۱۰٪ شست‌وشوی تکرارپذیر دیده شود، شست‌وشو ملاک است. در همهٔ فازها جابه‌جایی ناحیهٔ اندازه‌گیری را بررسی کنید.'),
    },
    {
      key: 'margin', frames: [{ ...fibro[0], label: labels.smooth }, irregular, { ...root[0], label: labels.root }],
      question: t('Ist der gesamte Rand glatt?', 'Is the entire margin smooth?', 'آیا تمام حاشیه صاف است؟'),
      sequence: t('Frühe T1-Serie nach Kontrastmittel', 'Early postcontrast T1', 'T1 زودرس پس از تزریق'),
      rows: [
        [labels.smooth, t('Die Grenze zum umgebenden Gewebe ist durchgehend scharf und regelmäßig.', 'The interface with adjacent tissue is sharp and regular throughout.', 'مرز ضایعه با بافت اطراف در تمام محیط واضح و منظم است.')],
        [labels.irregular, t('Mindestens ein Abschnitt ist unregelmäßig. Bei einer sicheren Spikula zurück zur ersten Frage.',
          'At least one segment is irregular. If a spicule is definite, return to the first question.', 'حداقل بخشی از حاشیه نامنظم است. در صورت وجود اسپیکول قطعی به پرسش اول برگردید.')],
      ],
      note: t('Form und Rand getrennt beschreiben. Auch eine ovale Raumforderung kann einen irregulären Rand haben. Der Rand entscheidet bei negativem Root Sign und Kurventyp I oder II.',
        'Describe shape and margin separately. An oval mass can have an irregular margin. The margin determines the score with a negative root sign and a type I or II curve.',
        'شکل و حاشیه را جداگانه توصیف کنید. تودهٔ بیضی هم می‌تواند حاشیهٔ نامنظم داشته باشد. در علامت ریشهٔ منفی با منحنی I یا II حاشیه تعیین‌کننده است.'),
    },
    {
      key: 'pattern', frames: [{ ...invasive[0], label: t('Randsaum', 'Rim', 'حلقوی') },
        ...fibro.map(f => ({ ...f, label: t('Vergleich', 'Comparison', 'مقایسه') + ' · ' + f.label }))],
      question: t('Wo beginnt die Anreicherung?', 'Where does enhancement begin?', 'جذب از کجا شروع می‌شود؟'),
      sequence: t('T1 nativ, frühe und späte KM-Phase', 'Precontrast, early and delayed T1', 'T1 قبل از تزریق، فاز زودرس و تأخیری'),
      rows: [
        ['KS 4', t('Homogen im gesamten Herd oder zentrifugal vom Zentrum nach außen.', 'Uniform throughout, or centrifugal from the centre outwards.', 'جذب همگن در سراسر ضایعه یا گسترش از مرکز به محیط.')],
        ['KS 8', t('Heterogen, zentripetal von außen nach innen oder ringförmig betont (Rim Enhancement).', 'Heterogeneous, centripetal from the periphery inwards, or rim enhancement.', 'جذب ناهمگن، از محیط به مرکز یا به شکل حلقهٔ محیطی.')],
      ],
      note: t('Diese Aufteilung gilt nur ohne Spikulation bei Washout. Ein breiter, unregelmäßiger Randsaum kann vitalen Tumor um eine Nekrose abbilden. Ein dünner glatter Saum kommt auch bei Zysten, Entzündung oder Fettnekrose vor.',
        'This distinction applies only to washout without spiculation. A thick irregular rim may reflect viable tumour around necrosis. Cysts, inflammation and fat necrosis may also produce a thin smooth rim.',
        'این تقسیم‌بندی فقط در شست‌وشوی بدون اسپیکول کاربرد دارد. حلقهٔ ضخیم و نامنظم می‌تواند بافت زندهٔ تومور پیرامون نکروز باشد. حلقهٔ نازک و صاف در کیست، التهاب و نکروز چربی هم دیده می‌شود.'),
    },
    {
      key: 'edema', frames: [invasive[1], invasive[0]],
      question: t('Liegt Flüssigkeit außerhalb der Läsion?', 'Is there fluid outside the lesion?', 'آیا خارج از ضایعه مایع وجود دارد؟'),
      sequence: 'T2 · T2 FS · STIR',
      rows: [
        [labels.present, t('Perifokales, diffus ipsilaterales oder ipsilateral subkutanes Ödem.', 'Perifocal oedema or diffuse or subcutaneous oedema on the affected side.', 'ادم اطراف ضایعه، منتشر یک‌طرفه یا زیرجلدی در سمت مبتلا.')],
        [t('Nicht werten', 'Do not count', 'موارد خارج از معیار'), t('Beidseitiges diffuses Ödem, Zysten, erweiterte Gänge und zentrale Nekrose.', 'Diffuse bilateral oedema, cysts, dilated ducts and central necrosis.', 'ادم منتشر دوطرفه، کیست، مجاری متسع و نکروز مرکزی.')],
      ],
      note: t('Bei Spikulation und Typ II oder III entscheidet das Ödem. Eine gestörte Lymphdrainage kann es verursachen. Nach einer Biopsie ist auch eine reaktive Ursache möglich.',
        'Oedema decides the score with spiculation and type II or III kinetics. It can reflect impaired lymphatic drainage or a reaction to recent biopsy.',
        'با اسپیکول و نوع II یا III، ادم تعیین‌کننده است. اختلال تخلیهٔ لنفاوی یا تغییر واکنشی پس از بیوپسی می‌تواند علت ادم باشد.'),
    },
  ].map(item => ({ ...item, label: labels[item.key] }))

  return <LessonTabs choices={choices} label={title}>
    {feature => <div className={styles.split}>
      <div>
        <h3>{feature.question}</h3>
        <p className={styles.sequence}>{feature.sequence}</p>
        {feature.rows ? <Rows items={feature.rows}/> : <CurveGuide t={t} labels={labels}/>}
        <p className={styles.note}>{feature.note}</p>
      </div>
      <Study t={t} frames={feature.frames}/>
    </div>}
  </LessonTabs>
}

export function Cases({ t, title, labels }) {
  const images = studyImages(t)
  const choices = clinicalCases(t).map((item, index) => ({
    ...item, label: t('Fall ', 'Case ', 'کیس ') + (index + 1),
  }))

  return <>
    <p>{t('Die MRT-Aufnahmen und Befunde stammen aus Radiopaedia. Wo Angaben fehlen, ergänzt eine ausdrücklich markierte Annahme den Übungspfad.',
      'The images and findings come from Radiopaedia. Where a score input is missing, a labelled assumption completes the exercise.',
      'تصاویر و یافته‌ها از Radiopaedia هستند. هر جا داده‌ای برای محاسبه موجود نبوده، فرض تمرینی جداگانه مشخص شده است.')}</p>
    <LessonTabs label={title} choices={choices}>
      {item => <div className={styles.case}>
        <p className={styles.history}>{item.history}</p>
        <div className={styles.split}>
          <Study t={t} frames={images[item.key]}/>
          <div>
            <h3>{t('Befund', 'Findings', 'یافته‌ها')}</h3>
            <Rows items={item.findings}/>
            {item.assumption && <aside className={styles.note}>
              <strong>{t('Annahme für die Übung', 'Exercise assumption', 'فرض تمرین')}</strong>
              <p>{item.assumption}</p>
            </aside>}
            <details className={styles.solution}>
              <summary>{t('Score und Diagnose', 'Score and diagnosis', 'امتیاز و تشخیص')}</summary>
              <Score score={resolvePath(item.path).score} labels={labels} answers={item.path}/>
              <h4>{item.diagnosis}</h4>
              <p>{item.lesson}</p>
              <p className={styles.comparison}>{item.comparison}{' '}
                <a href={article + '/figures/' + item.figure} target="_blank" rel="noreferrer">
                  {t('Vergleichsfall', 'Comparison case', 'کیس مقایسه‌ای')} · Dietzel &amp; Baltzer, Fig. {item.figure}
                </a>
              </p>
            </details>
          </div>
        </div>
      </div>}
    </LessonTabs>
  </>
}
