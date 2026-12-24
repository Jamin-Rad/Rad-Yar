import Image from 'next/image'
import { readingLines } from '@/components/lesson-template/LessonReading'
import { CaseSequence } from '@/components/LessonCaseFile'
import { useId, useRef, useState } from 'react'
import styles from './page.module.css'

export function LessonTabs({ label, choices, children, keepMounted = false }) {
  const [selected, setSelected] = useState(0)
  const id = useId()

  function navigate(event, index) {
    const rtl = event.currentTarget.closest('[dir]')?.dir === 'rtl'
    const deltas = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }
    const delta = deltas[event.key]
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? choices.length - 1
      : delta ? (index + delta + choices.length) % choices.length : null
    if (next === null) return
    event.preventDefault()
    setSelected(next)
    document.getElementById(`${id}-tab-${choices[next].key}`)?.focus()
  }

  return <div className={styles.tabBox}>
    <div role="tablist" aria-label={label} className={styles.tabList}>
      {choices.map(({ key, label: tabLabel, preview }, index) => <button key={key} type="button" role="tab"
        id={`${id}-tab-${key}`} aria-controls={`${id}-panel-${key}`} aria-selected={selected === index}
        tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={event => navigate(event, index)}>
        {preview && <Image className={styles.casePreview} src={preview} width={84} height={84} alt="" unoptimized data-no-zoom/>}
        <bdi>{tabLabel}</bdi>
      </button>)}
    </div>
    {choices.map((choice, index) => <div key={choice.key} className={styles.tabPanel} role="tabpanel"
      id={`${id}-panel-${choice.key}`} aria-labelledby={`${id}-tab-${choice.key}`} hidden={selected !== index} tabIndex={0}>
      {keepMounted || selected === index ? children(choice) : null}
    </div>)}
  </div>
}

// Rectangles in the published plates (C, D, G, E, F, I). Marker coordinates are
// teaching aids in plate pixels, never measurements or the authors' ROIs.
const plates = [
  [[5,276,339,216,70,327],[358,274,381,218,423,336],[3,760,379,207,60,820],[3,522,340,203,58,586],[358,520,383,205],[4,994,379,258]],
  [[21,314,333,207],[366,318,372,205],[12,783,354,205,80,892],[16,552,342,207],[368,548,368,206],[12,1014,352,315]],
]

function Credit({ t, index }) {
  const fig = index + 7
  return <small className={styles.credit}>
    {t('Bildausschnitte', 'Image details', 'برش‌هایی از تصاویر')} · <a dir="ltr" href={'https://pmc.ncbi.nlm.nih.gov/articles/PMC11487457/#FIG' + fig}>Muthuvel et al. (2024), Fig. {fig}</a> · <a dir="ltr" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
  </small>
}

function Panel({ t, index, panel, name, marked, roi }) {
  const [x,y,w,h,cx,cy] = plates[index][panel]
  return <svg className={styles.scan} role="img" aria-label={name + ' · ' + t('rechte Brust','right breast','پستان راست')}
    viewBox={[x,y,w,h].join(' ')} data-no-zoom>
    <image href={'/mamma/mrt/basics/case-' + (index + 1) + '.jpg'} width="750" height={index ? 1337 : 1263} />
    {marked && cx && <path transform={'translate(' + cx + ' ' + cy + ')'} d="M66 -22 22 -6 33 -20 22 -6 40 -4" stroke="#ffdc70" strokeWidth="3" strokeLinejoin="round" fill="none"/>}
    {roi && <circle cx={cx} cy={cy} r="7" stroke="#ffdc70" fill="none" strokeWidth="2"/>}
  </svg>
}

function Viewer({ t, index }) {
  const [marked, setMarked] = useState(false)
  const names = [t('T1 nativ','Precontrast T1','T1 پیش از تزریق'), 'T2 FS', t('T1 nach KM','Postcontrast T1','T1 پس از تزریق'), 'DWI', 'ADC', t('Kurve','Curve','منحنی')]
  const choices = [2,0,1,3,4,5].map(key => ({ key, label: names[key] }))
  return <>
    <LessonTabs label={t('Bildauswahl','Image selection','انتخاب تصویر')} choices={choices}>{({ key, label }) =>
      <div className={styles.center}>
        <Panel t={t} index={index} panel={key} name={label} marked={marked}/>
        <div>
          {plates[index][key][4] && <button className={styles.toggle} type="button" aria-pressed={marked} onClick={() => setMarked(!marked)}>
            {marked ? t('Pfeil ausblenden','Hide arrow','پنهان کردن فلش') : t('Läsion markieren','Show lesion','نمایش محل ضایعه')}
          </button>}
        </div>
      </div>}
    </LessonTabs>
    <Credit t={t} index={index}/>
  </>
}

// The published axial postcontrast and subtraction stacks span native slices 14–47.
// Other planes and acquisitions retain their own position when switching tabs.
const series = [
  ['t2', 24, 12, 'T2 FS'],
  ['t1', 104, 26, 'T1 nativ', 'Precontrast T1', 'T1 پیش از تزریق'],
  ['post', 34, 13, 'T1 nach KM', 'Postcontrast T1', 'T1 پس از تزریق'],
  ['sub', 34, 13, 'Subtraktion', 'Subtraction', 'تفریق'],
  ['dwi', 16, 8, 'DWI b800'],
  ['adc', 16, 8, 'ADC'],
  ['cor', 53, 26, 'T1 nach KM · koronar', 'Postcontrast T1 · coronal', 'T1 پس از تزریق · کرونال'],
].map(([key, count, initial, ...labels]) => ({
  key, initial, labels,
  frames: Array.from({ length: count }, (_, n) => '/mamma/mrt/basics/251669/' + key + '/' + (n + 1) + '.webp'),
}))

const implantFrames = Array.from({ length: 35 }, (_, i) => '/mamma/mrt/basics/174875/t2/' + (i + 1) + '.jpg')

export function SequenceViewer({ t, lang }) {
  const cases = [
    { key: 'staging', label: t('Tumorstaging', 'Tumour staging', 'مرحله‌بندی تومور'), preview: '/mamma/mrt/basics/251669/post/14.webp' },
    { key: 'implant', label: t('Implantatruptur', 'Implant rupture', 'پارگی ایمپلنت'), preview: implantSeries[0].frames[16] },
  ]
  return <LessonTabs keepMounted label={t('MRT-Bildbeispiele', 'MRI examples', 'نمونه‌های MRI')} choices={cases}>
    {item => item.key === 'staging' ? <StagingViewer t={t} lang={lang}/> : <ImplantViewer t={t} lang={lang}/>}
  </LessonTabs>
}

// Study 149817. Each series has its own slice positions and field of view.
const implantSeries = [
  ['only', 38, 567 / 367, 16],
  ['dark', 38, 599 / 395, 16],
  ['t2', 38, 643 / 443, 16],
  ['sag', 36, 366 / 411, 10],
].map(([key, count, aspectRatio, initialFrame]) => ({
  key, aspectRatio, initialFrame,
  frames: Array.from({ length: count }, (_, i) => '/mamma/mrt/basics/188397/' + key + '/' + (i + 1) + '.webp'),
}))

// One-based slice numbers match the files and counter. Arrow tips are percentages
// of the full image (physical left and top, also in RTL), just outside each target.
const stagingTargets = {
  t2:   { slice: 12, x: 67, y: 36, angle: 35 },
  t1:   { slice: 27, x: 66, y: 38, angle: 15 },
  post: { slice: 14, x: 66, y: 38, angle: 15 },
  sub:  { slice: 14, x: 66, y: 38, angle: 15 },
  dwi:  { slice: 9, x: 62, y: 45, angle: 65 },
  adc:  { slice: 5, x: 65, y: 39, angle: 25 },
  cor:  { slice: 27, x: 67, y: 72, angle: 0 },
}

const implantTargets = {
  only: { slice: 17, x: 81, y: 23, angle: -65 },
  dark: { slice: 17, x: 64, y: 35, angle: 30 },
  t2:   { slice: 20, x: 64, y: 46, angle: 160 },
  sag:  { slice: 11, x: 62, y: 65, angle: 175 },
  second: { slice: 18, x: 65, y: 47, angle: 25 },
}

const implantNotes = {
  only: [
    ['Im linken Implantat verläuft eine dunkle Linie parallel zur Kapsel.',
      'A dark line parallels the capsule in the left implant.',
      'در ایمپلنت چپ، خطی تیره به موازات کپسول دیده می‌شود.'],
    ['Dem hellen Silikonsaum zwischen Hülle und Kapsel folgen.',
      'Trace the bright rim of silicone between the shell and capsule.',
      'لایهٔ روشن سیلیکون بین پوسته و کپسول را دنبال کنید.'],
  ],
  dark: [
    ['Links hebt sich helle Flüssigkeit vom teilweise unterdrückten Silikon ab.',
      'On the left, bright fluid stands out against partially suppressed silicone.',
      'در سمت چپ، مایع روشن‌تر از سیلیکون است. سیگنال سیلیکون کامل سرکوب نشده است.'],
    ['Den Flüssigkeitssaum mit „Silicone only“ vergleichen.',
      'Compare the fluid rim with Silicone only.',
      'حاشیهٔ مایع را با تصویر Silicone only مقایسه کنید.'],
  ],
  t2: [
    ['Links unten innen liegt die gefaltete Hülle im Gel (Linguine-Zeichen).',
      'The folded shell lies in the gel inferomedially on the left (linguine sign).',
      'در قسمت تحتانی‌داخلی ایمپلنت چپ، پوسته درون ژل چین خورده است (علامت لینگوئینی).'],
    ['Die dunklen Linien über mehrere Schichten verfolgen.',
      'Follow the dark lines across adjacent slices.',
      'خطوط تیره را در برش‌های مجاور دنبال کنید.'],
  ],
  sag: [
    ['Am linken Implantat ist der helle Flüssigkeitssaum hinten besonders deutlich.',
      'Bright fluid is most conspicuous along the back of the left implant.',
      'مایع روشن در امتداد لبهٔ خلفی ایمپلنت چپ واضح‌تر است.'],
    ['Die dünne dunkle Hülle bis zum unteren Pol verfolgen.',
      'Trace the thin dark shell to the lower pole.',
      'پوستهٔ باریک و تیره را تا قطب تحتانی دنبال کنید.'],
  ],
  second: [
    ['Im linken Implantat bilden gewellte dunkle Linien das Linguine-Zeichen.',
      'Wavy dark lines form the linguine sign in the left implant.',
      'خطوط تیره و موج‌دار در ایمپلنت چپ، علامت لینگوئینی را ایجاد کرده‌اند.'],
    ['Rechts im Bild die kollabierte Hülle im hellen Gel verfolgen.',
      'On the right of the image, trace the collapsed shell within the bright gel.',
      'در سمت راست تصویر، پوستهٔ فروریخته را درون ژل روشن دنبال کنید.'],
  ],
}

const stagingNotes = {
  t2: [
    ['Links unten innen ist der Tumor in T2 nur unscharf abgrenzbar.',
      'The tumour in the lower inner left breast is poorly defined on T2.',
      'حدود تومور در ربع تحتانی‌داخلی پستان چپ در T2 واضح نیست.'],
    ['Die Ränder mit der T1-Serie nach Kontrastmittelgabe vergleichen.',
      'Compare its margins with postcontrast T1.',
      'حاشیه‌های ضایعه را با T1 پس از تزریق مقایسه کنید.'],
  ],
  t1: [
    ['Der Herd links bei 7–8 Uhr ist schon nativ erkennbar.',
      'The left breast mass at 7–8 o’clock is visible before contrast.',
      'توده در موقعیت ساعت ۷ تا ۸ پستان چپ، پیش از تزریق هم دیده می‌شود.'],
    ['Dieselbe Schicht nach Kontrastmittelgabe auf Signalzunahme prüfen.',
      'Check the same slice for signal increase after contrast.',
      'افزایش سیگنال را در برش متناظر پس از تزریق بررسی کنید.'],
  ],
  post: [
    ['Die unregelmäßige Raumforderung links reichert inhomogen an.',
      'The irregular left breast mass enhances heterogeneously.',
      'تودهٔ نامنظم پستان چپ به‌صورت ناهمگن مادهٔ حاجب جذب می‌کند.'],
    ['Die axiale Ausdehnung von etwa 30 × 20 mm nachvollziehen.',
      'Trace its axial extent of about 30 × 20 mm.',
      'ابعاد توده را در نمای آکسیال بررسی کنید (حدود ۳۰ × ۲۰ میلی‌متر).'],
  ],
  sub: [
    ['Der Tumor links hebt sich deutlich vom schwach anreichernden Drüsengewebe ab.',
      'The left tumour stands out against mild background enhancement.',
      'تومور پستان چپ در زمینهٔ جذب خفیف بافت غددی برجسته است.'],
    ['Beide Brüste durchsehen. Es zeigt sich kein weiterer suspekter Herd.',
      'Review both breasts. No other suspicious focus is visible.',
      'هر دو پستان را بررسی کنید. کانون مشکوک دیگری دیده نمی‌شود.'],
  ],
  dwi: [
    ['Beidseits fallen breite, helle Randzonen auf.',
      'Broad bright bands appear on both sides.',
      'در حاشیهٔ هر دو پستان نوارهای روشن دیده می‌شود.'],
    ['Der Pfeil zeigt das helle Randband. Den Tumor auf den Kontrastbildern lokalisieren.',
      'The arrow marks the bright band. Locate the tumour on the contrast images.',
      'فلش نوار روشن حاشیه‌ای را نشان می‌دهد. محل تومور را در تصاویر پس از تزریق بررسی کنید.'],
  ],
  adc: [
    ['Auf der verrauschten ADC-Karte ist der Herd links schwer abzugrenzen.',
      'The left mass is hard to delineate on this noisy ADC map.',
      'در نقشهٔ پرنویز ADC، مرز تودهٔ پستان چپ واضح نیست.'],
    ['Der Pfeil markiert die Region zum DWI-Vergleich. Eine Restriktion ist hier nicht sicher beurteilbar.',
      'Compare the indicated region with DWI. Restriction cannot be assessed reliably here.',
      'ناحیهٔ مشخص‌شده را با DWI مقایسه کنید. محدودیت انتشار در این تصاویر به‌طور قطعی قابل ارزیابی نیست.'],
  ],
  cor: [
    ['Koronar liegt der anreichernde Herd links unten innen.',
      'The coronal view shows the enhancing mass in the lower inner left breast.',
      'در نمای کرونال، تودهٔ دارای جذب در ربع تحتانی‌داخلی پستان چپ دیده می‌شود.'],
    ['Die Ausdehnung von oben nach unten mit den axialen Bildern abgleichen.',
      'Check the superior and inferior margins against the axial images.',
      'حدود فوقانی و تحتانی توده را با تصاویر آکسیال تطبیق دهید.'],
  ],
}

function SequenceNote({ t, note: [finding, focus] }) {
  return <div className={styles.sequenceNote}>
    <div><strong>{t('Befund', 'Finding', 'یافته')}</strong><span>{t(...finding)}</span></div>
    <div><strong>{t('Blickpunkt', 'Look for', 'نکتهٔ بررسی')}</strong><span>{t(...focus)}</span></div>
  </div>
}

function ImplantViewer({ t, lang }) {
  const positions = useRef({})
  const labels = {
    only: 'Silicone only',
    dark: 'Silicone dark',
    t2: t('T2 axial', 'Axial T2', 'T2 آکسیال'),
    sag: t('Sagittal', 'Sagittal', 'ساژیتال'),
  }
  const choices = implantSeries.map(item => ({ ...item, label: labels[item.key] }))
  return <>
    <div className={styles.implantSeries}>
      <LessonTabs label={t('Implantatsequenz auswählen', 'Select implant sequence', 'انتخاب سکانس ایمپلنت')} choices={choices}>
        {({ key, frames, label, initialFrame, aspectRatio }) => <>
          <div className={styles.stack}>
            <CaseSequence key={key} lang={lang} onFrameChange={index => { positions.current[key] = index }}
              caseData={{ frames, finding: implantTargets[key], initialFrame: positions.current[key] ?? initialFrame, alt: label,
                progressive: true, compactScroll: true, aspectRatio }}/>
            <small><ScrollHint t={t}/></small>
          </div>
          <SequenceNote t={t} note={implantNotes[key]}/>
        </>}
      </LessonTabs>
    </div>
    <small className={styles.credit} dir="ltr">
      Case courtesy of Bhavna Batohi, <a href="https://radiopaedia.org/cases/188397/studies/149817" target="_blank" rel="noreferrer">Radiopaedia.org, rID: 188397</a> · <a href="https://creativecommons.org/licenses/by-nc-sa/3.0/">CC BY-NC-SA 3.0</a>
    </small>
    <details className={styles.disclosure}>
      <summary>{t('Zweiter Fall · Linguine-Zeichen im T2', 'Second case · Linguine sign on T2', 'کیس دوم · علامت لینگوئینی در T2')}</summary>
      <div className={styles.stack}>
        <CaseSequence lang={lang} caseData={{
          frames: implantFrames, finding: implantTargets.second, initialFrame: 17, progressive: true, compactScroll: true, aspectRatio: 1,
          alt: t('T2 axial · Intrakapsuläre Ruptur des linken Silikonimplantats',
            'Axial T2 · Intracapsular rupture of the left silicone implant',
            'T2 آکسیال · پارگی داخل‌کپسولی ایمپلنت سیلیکونی پستان چپ'),
        }}/>
        <small>{t('T2 axial', 'Axial T2', 'T2 آکسیال')} · <ScrollHint t={t}/></small>
      </div>
      <SequenceNote t={t} note={implantNotes.second}/>
      <small className={styles.credit} dir="ltr">
        Case courtesy of Fatema Alzahraa Bahai Shurrab, <a href="https://radiopaedia.org/cases/174875/studies/140883" target="_blank" rel="noreferrer">Radiopaedia.org, rID: 174875</a> · <a href="https://creativecommons.org/licenses/by-nc-sa/3.0/">CC BY-NC-SA 3.0</a>
      </small>
    </details>
  </>
}

function ScrollHint({ t }) {
  return t('Mit dem Mausrad, den Pfeiltasten oder durch seitliches Wischen durch die Schichten blättern.',
          'Scroll, use the arrow keys or swipe sideways to browse slices.',
          'برای مرور برش‌ها از اسکرول ماوس، کلیدهای جهت یا کشیدن انگشت به طرفین استفاده کنید.')
}

function StagingViewer({ t, lang }) {
  const positions = useRef({})
  const choices = series.map(item => ({ ...item, label: item.labels.length === 1 ? item.labels[0] : t(...item.labels) }))

  function remember(key, index) {
    const saved = positions.current
    saved[key] = index
    if (key === 'post' || key === 'sub') {
      saved.post = saved.sub = index
      saved.t1 = index + 13
    } else if (key === 't1' && index >= 13 && index < 47) {
      saved.post = saved.sub = index - 13
    }
  }

  return <>
    <LessonTabs label={t('MRT-Sequenz auswählen', 'Select MRI sequence', 'انتخاب سکانس MRI')} choices={choices}>
      {({ key, label, initial, frames }) => <>
      <div className={styles.stack}>
        <CaseSequence key={key} lang={lang} onFrameChange={index => remember(key, index)} caseData={{
          frames, finding: stagingTargets[key], initialFrame: positions.current[key] ?? initial, alt: label,
          progressive: true, compactScroll: true, aspectRatio: key === 'adc' || key === 'dwi' ? 192 / 106 : 1,
        }}/>
        <small><ScrollHint t={t}/></small>
      </div>
      <SequenceNote t={t} note={stagingNotes[key]}/>
      </>}
    </LessonTabs>
    <small className={styles.credit}>
      <bdi dir="ltr">Case courtesy of Benjamin Zia, <a href="https://radiopaedia.org/cases/251669/studies/187889" target="_blank" rel="noreferrer">Radiopaedia.org, rID: 251669</a> · <a href="https://creativecommons.org/licenses/by-nc-sa/3.0/">CC BY-NC-SA 3.0</a></bdi>
      <br/>{t('T1 nativ aus der zugehörigen Originaluntersuchung.', 'Precontrast T1 from the corresponding original examination.', 'تصاویر T1 پیش از تزریق از مطالعهٔ اصلی همین بیمار تهیه شده‌اند.')}
    </small>
  </>
}

export function Cases({ t }) {
  const cases = [
    {
      history: t('36 Jahre, tastbarer Knoten rechts. Mammographisch bei Dichte C keine klare Raumforderung. Sonographisch eine ovale, glatt begrenzte, echoarme Läsion mit dorsaler Schallverstärkung.',
        'Age 36, palpable right breast lump. No clear mass on mammography (density C). Ultrasound shows an oval, circumscribed hypoechoic lesion with posterior enhancement.',
        'خانم ۳۶ ساله با تودهٔ قابل لمس در پستان راست. در ماموگرافی با تراکم C تودهٔ واضحی دیده نشد. در سونوگرافی ضایعه‌ای بیضی، هیپواکو و با حدود مشخص و تقویت آکوستیک خلفی دیده شد.'),
      shape: t('Rechts zwei ovale, glatt begrenzte Läsionen mit niedrigem T1- und hohem T2-Signal.',
        'Two oval, circumscribed right breast lesions with low T1 and high T2 signal.',
        'دو ضایعهٔ بیضی با حدود مشخص در پستان راست، با سیگنال پایین در T1 و بالا در T2.'),
      curve: t('Homogene Anreicherung mit spätem Plateau (Typ II).','Homogeneous enhancement with a delayed plateau (type II).','جذب یکنواخت با فاز تأخیری پلاتو (نوع II).'),
      diagnosis: t('Fibroadenom','Fibroadenoma','فیبروآدنوم'),
      point: t('Auch ein Fibroadenom kann die Diffusion einschränken. Die ovalen Konturen und die gleichmäßige Anreicherung sind hier wichtige Gegenbefunde.',
        'A fibroadenoma can restrict diffusion. The oval shape, circumscribed margins and uniform enhancement favour benignity here.',
        'فیبروآدنوم هم ممکن است محدودیت انتشار داشته باشد. در این مورد، شکل بیضی، حدود مشخص و جذب یکنواخت به نفع خوش‌خیمی‌اند.'),
    },
    {
      history: t('38 Jahre, Schmerzen in der rechten Brust. Mammographisch bei Dichte C keine eindeutige Raumforderung. Im Ultraschall eine unregelmäßige, echoarme Läsion mit spikuliertem Rand.',
        'Age 38, right breast pain. No definite mass on mammography (density C). Ultrasound shows an irregular hypoechoic lesion with spiculated margins.',
        'خانم ۳۸ ساله با درد پستان راست. در ماموگرافی با تراکم C تودهٔ مشخصی دیده نشد. سونوگرافی ضایعه‌ای هیپواکو و نامنظم با حاشیهٔ اسپیکوله نشان داد.'),
      shape: t('Rechts unregelmäßige Begrenzung, niedriges T1-Signal und heterogenes T2-Signal.',
        'Irregular margins, low T1 signal and heterogeneous T2 signal in the right breast.',
        'حاشیهٔ نامنظم، سیگنال پایین در T1 و سیگنال ناهمگن در T2 در پستان راست.'),
      curve: t('Heterogene Anreicherung mit spätem Washout (Typ III).','Heterogeneous enhancement with delayed washout (type III).','جذب ناهمگن با افت سیگنال در فاز تأخیری (Washout، نوع III).'),
      diagnosis: t('Invasives duktales Karzinom','Invasive ductal carcinoma','کارسینوم داکتال مهاجم'),
      point: t('Hier verstärken Washout und Diffusionsrestriktion den Verdacht, den bereits der unregelmäßige Rand weckt.',
        'Washout and restriction add to the suspicion raised by the irregular margins.',
        'حاشیهٔ نامنظم مشکوک است. افت سیگنال در فاز تأخیری و محدودیت انتشار این شک را تقویت می‌کنند.'),
    },
  ]
  return <LessonTabs label={t('Fallauswahl','Select case','انتخاب مورد')} choices={cases.map((item,key) => ({...item,key,label:t('Fall ','Case ','مورد ') + (key+1)}))}>
    {item => <article key={item.key}>
      <h3>{t('Anamnese und Vorbefunde','History and prior imaging','شرح حال و بررسی‌های قبلی')}</h3>
      <p>{readingLines(item.history)}</p>
      <Viewer t={t} index={item.key}/>
      <dl className={styles.findingRows}>
        <div><dt>{t('MRT-Morphologie','MRI morphology','مورفولوژی در MRI')}</dt><dd>{item.shape}</dd></div>
        <div><dt>DWI / ADC</dt><dd>{t('Die Autoren beschreiben eine Diffusionsrestriktion mit erniedrigtem ADC.',
          'The authors report restricted diffusion with low ADC.',
          'طبق گزارش مقاله، محدودیت انتشار همراه با کاهش ADC وجود دارد.')}</dd></div>
        <div><dt>{t('Dynamik','Kinetics','دینامیک')}</dt><dd>{item.curve}</dd></div>
      </dl>
      <details className={styles.disclosure}><summary>{t('Histologische Diagnose anzeigen','Reveal histological diagnosis','نمایش تشخیص پاتولوژی')}</summary>
        <strong>{item.diagnosis}</strong><p>{item.point}</p>
      </details>
    </article>}
  </LessonTabs>
}

// Schematic axial sections. The amount of tissue and its enhancement are
// independent inputs. The paired views share exactly the same geometry.
const lobules = [[54,44,13,9],[42,59,10,7],[64,59,12,10],[49,71,12,8],
  [34,44,10,7],[69,36,9,7],[72,74,7,10],[43,31,9,8],
  [31,70,8,7],[58,27,9,7],[59,80,10,7],[75,52,10,6],
  [30,56,8,10],[83,69,7,11],[48,84,8,6],[59,65,13,10]]
const contour = 'M6 94 Q14 81 17 51 C21 4 78 -9 90 44 Q95 63 100 76 L100 94Z'

function Anatomy({ amount=2, signal, mode, shift=0 }) {
  const native = signal === undefined
  return <g transform={'translate(' + shift + ' 0)'}>
    <path d={contour} fill={native ? '#f4d0ab' : '#203447'} stroke={native ? '#f6e5d7' : '#7193a5'} strokeWidth="1.2"/>
    <path d="M9 92 Q44 78 99 90 L99 95H7Z" fill={native ? '#aa6864' : '#42657a'}/>
    {lobules.slice(0,[1,5,10,16][amount]).map(([x,y,rx,ry],i) =>
      <g key={i}>
        <path d={'M53 15 Q'+(49+(x-50)*.25)+' '+(y*.72)+' '+x+' '+y} fill="none" stroke={native?'#c16b73':'#456077'} strokeWidth={amount === 0 ? .85 : 2}/>
        <g transform={'translate('+x+' '+y+') rotate('+(i*37)+') scale('+rx/10+' '+ry/10+')'}>
          <path d="M-9 2Q-13 -6 -5 -6Q0 -13 5 -6Q14 -4 9 2Q11 9 3 8Q0 12 -5 7Q-11 9 -9 2Z" fill={native ? '#b55370' : '#39556a'}/>
          <path d="M-6 2Q-7 -4 -2 -3Q2 -9 5 -2Q10 1 4 5L-2 4Z" fill={native ? '#db8090' : '#4b687d'}/>
          {!native && i%4 < signal && <path d="M-7 0Q-4 -5 0 -3Q6 -8 6 -1Q10 3 3 5L-2 3Z" fill={['','#90cbd8','#c1eff1','#fff5dc'][signal]}/>}
        </g>
      </g>)}
    {amount>0 && <g fill="none" stroke={native?'#ffd4c1':'#9cbace'} strokeWidth=".8" opacity=".8">
      <path d="M53 15Q52 36 41 46L34 57M43 44L45 56M53 16Q57 31 64 39L72 43M63 38L63 50M53 15Q48 34 54 46L56 61M54 46L49 51"/>
    </g>}
    {mode === 'mass' && <ellipse cx="36" cy="49" rx="13" ry="10" transform="rotate(-25 36 49)" fill="#ffca78" stroke="#fff1cd" strokeWidth="1.6"/>}
    {mode === 'nme' && <g fill="#ffce88">{[[53,25],[50,32],[44,39],[50,42],[41,46],[33,51],[51,52],[43,56],[32,60],[27,66],[47,65],[40,70],[54,63]].map(([x,y],i) =>
      <ellipse cx={x} cy={y} rx={2+i%3} ry="3" key={i}/>)}</g>}
  </g>
}

function Pair({ amount, signal, mode, asym=false }) {
  return <svg viewBox="0 0 208 104" className={styles.art} aria-hidden="true">
    <Anatomy amount={amount} signal={signal} mode={mode}/>
    <g transform="translate(208 0) scale(-1 1)"><Anatomy amount={amount} signal={asym ? (signal < 2 ? 3 : 0) : signal}/></g>
  </svg>
}

function Switches({ label, options, value, set }) {
  return <div role="group" aria-label={label} className={styles.curveOptions}>
    {options.map((option,i) => <button key={i} type="button" aria-pressed={i===value} onClick={() => set(i)}>{Array.isArray(option) ? <>{option[0]} <bdi dir='ltr'>{option[1]}</bdi></> : <bdi>{option}</bdi>}</button>)}
  </div>
}

export function Tissue({ t }) {
  const [amount, setAmount] = useState(3)
  const [signal, setSignal] = useState(0)
  const [asym, setAsym] = useState(false)
  const fgt = [
    t('Fast vollständig fettig','Almost entirely fat','تقریباً تمام بافت از چربی تشکیل شده است'),
    t('Vereinzelte fibroglanduläre Anteile','Scattered fibroglandular tissue','نواحی پراکندهٔ بافت فیبروگلاندولار'),
    t('Heterogen verteiltes fibroglanduläres Gewebe','Heterogeneous fibroglandular tissue','بافت فیبروگلاندولار با توزیع ناهمگون'),
    t('Sehr viel fibroglanduläres Gewebe','Extreme fibroglandular tissue','مقدار بسیار زیاد بافت فیبروگلاندولار'),
  ]
  const bpe = [t('Minimal','Minimal','حداقل'),t('Gering','Mild','خفیف'),t('Mäßig','Moderate','متوسط'),t('Stark','Marked','شدید')]
  return <>
    <p>{t('Viel Drüsengewebe kann nur schwach anreichern. Umgekehrt können wenige Drüsenanteile intensiv anreichern. Beide Merkmale lassen sich im Schema unabhängig verändern.',
      'Abundant tissue can enhance minimally, while scattered tissue can enhance intensely. Adjust both features independently in the diagram.',
      'بافت غده‌ای فراوان ممکن است جذب ناچیزی داشته باشد و بافت پراکنده ممکن است به‌شدت مادهٔ حاجب جذب کند. در این شماتیک می‌توانید هر دو ویژگی را مستقل تغییر دهید.')}</p>
    <div className={styles.split}>
      <section>
        <h3>FGT · {t('Gewebemenge','Tissue amount','مقدار بافت')}</h3>
        <p>{t('Rosa zeigt fibroglanduläres Gewebe vor Kontrastmittelgabe.','Pink represents fibroglandular tissue before contrast.','رنگ صورتی مقدار بافت فیبروگلاندولار پیش از تزریق را نشان می‌دهد.')}</p>
        <Pair amount={amount}/>
        <Switches label="FGT" options={['A','B','C','D']} value={amount} set={setAmount}/>
        <p aria-live="polite">{fgt[amount]}</p>
      </section>
      <section>
        <h3>BPE · {t('Hintergrundanreicherung','Background enhancement','جذب زمینه‌ای')}</h3>
        <p>{t('Helle Areale zeigen die Anreicherung des normalen Parenchyms in der ersten Serie nach Injektion.',
          'Bright areas represent enhancement of normal tissue on the first postcontrast series.',
          'نواحی روشن جذب مادهٔ حاجب در پارانشیم طبیعی را در اولین سری پس از تزریق نشان می‌دهند.')}</p>
        <Pair amount={amount} signal={signal} asym={asym}/>
        <Switches label="BPE" options={bpe} value={signal} set={setSignal}/>
        <button type="button" className={styles.toggle} onClick={() => setAsym(!asym)} aria-pressed={asym}>
          {t('Asymmetrie simulieren','Simulate asymmetry','شبیه‌سازی عدم تقارن')}
        </button>
      </section>
    </div>
    <aside className={styles.note}>{t('Minimal schließt fehlendes Enhancement ein. Zusätzlich die Symmetrie angeben. Bei Asymmetrie Voraufnahmen und frühere Eingriffe prüfen und gezielt nach einer Läsion suchen.',
      'Minimal includes absent enhancement. Also report symmetry. If asymmetric, check prior imaging and procedures and look for a distinct lesion.',
      'درجهٔ حداقل، فقدان جذب را هم شامل می‌شود. تقارن را جداگانه گزارش کنید. در صورت عدم تقارن، تصاویر و مداخلات قبلی را مرور و ضایعهٔ احتمالی را جست‌وجو کنید.')}</aside>
  </>
}

export function Workflow({ t, steps, lang }) {
  const [done,setDone] = useState([])
  const types = [
    {key:'bpe',label:'BPE', text:t('Normales Drüsengewebe reichert an, hier beidseits ähnlich. BPE kann auch asymmetrisch sein.',
      'Normal tissue enhances similarly on both sides here. BPE can also be asymmetric.',
      'در این مثال جذب مادهٔ حاجب در پارانشیم طبیعی دو طرف مشابه است. BPE می‌تواند نامتقارن هم باشد.')},
    {key:'mass',label:'Mass',text:t('Eine dreidimensionale Raumforderung. Die Begrenzung auf benachbarten Schichten in mehreren Ebenen verfolgen.',
      'A three-dimensional space-occupying lesion. Trace the margins on adjacent slices in multiple planes.',
      'توده یک ضایعهٔ سه‌بعدی فضاگیر است. حاشیهٔ آن را در برش‌های مجاور و در چند صفحه دنبال کنید.')},
    {key:'nme',label:'NME',text:t('Non-Mass Enhancement hebt sich vom BPE ab, ohne eine Raumforderung zu bilden. Hier ist es segmental verteilt. Weitere Muster sind fokal, linear, regional und diffus.',
      'Non-mass enhancement is distinct from BPE without forming a mass. This example is segmental. Other distributions are focal, linear, regional and diffuse.',
      'در Non-Mass Enhancement جذب از زمینه متمایز است، اما توده تشکیل نمی‌دهد. توزیع در این مثال سگمنتال است. الگوهای دیگر شامل فوکال، خطی، ناحیه‌ای و منتشرند.')},
  ]
  return <>
    <h3 className={styles.subhead}>{t('Schema · Welche Struktur reichert an?', 'Diagram · What is enhancing?', 'شماتیک · کدام ساختار مادهٔ حاجب جذب می‌کند؟')}</h3>
    <LessonTabs label="BPE / Mass / NME" choices={types}>{item =>
      <div className={styles.split}><Pair signal={1} mode={item.key}/><p>{item.text}</p></div>}
    </LessonTabs>
    <details className={styles.disclosure}><summary>{t('Was wurde aus „Focus“?', 'What happened to “focus”?', 'اصطلاح Focus چه تغییری کرده است؟')}</summary>
      <p>{t('Früher bezeichnete „Focus“ einen unter 5 mm kleinen, kaum charakterisierbaren Anreicherungsherd. BI-RADS v2025 führt ihn nicht mehr als eigene Kategorie.',
        'Previously, a focus was a tiny enhancing finding under 5 mm that was difficult to characterise. BI-RADS v2025 no longer lists it separately.',
        'در گذشته Focus به کانون جذب کوچک‌تر از ۵ میلی‌متر گفته می‌شد که توصیف دقیق آن دشوار بود. در BI-RADS نسخهٔ ۲۰۲۵ این ردهٔ مستقل حذف شده است.')}</p>
    </details>
    <h3 className={styles.subhead}>{t('Befundcheck','Reading checklist','چک‌لیست گزارش')} · <bdi>{done.length}/{steps.length}</bdi></h3>
    <ol className={styles.workflow}>{steps.map(([title,text],i) => <li key={i}>
      <input type="checkbox" aria-label={title} checked={done.includes(i)} onChange={() => setDone(done.includes(i) ? done.filter(j=>j!==i) : [...done,i])}/>
      <div><strong>{i+1}. {title}</strong><br/>{text}</div>
    </li>)}</ol>
    <a href={'/mamma/bildgebung/mrt/laesionscharakterisierung?lang='+lang}>{t('Vertiefung zur Läsionscharakterisierung','Explore lesion characterisation','درس تکمیلی ارزیابی ضایعات پستان')}</a>
  </>
}

export function Processing({ t }) {
  const methods = [
    { key: 'sub', label: t('Subtraktion', 'Subtraction', 'تفریق تصاویر'), content: <Subtraction t={t}/> },
    { key: 'mip', label: 'MIP', content: <MipGuide t={t}/> },
    { key: 'kinetics', label: t('Kontrastmitteldynamik', 'Enhancement kinetics', 'دینامیک جذب مادهٔ حاجب'), content: <Kinetics t={t}/> },
  ]
  return <>
    <h3 className={styles.subhead}>{t('Wie wird die Kontrastmittelaufnahme sichtbar?', 'How is enhancement visualised?', 'جذب مادهٔ حاجب چگونه دیده می‌شود؟')}</h3>
    <LessonTabs keepMounted label={t('Bildverarbeitung und Dynamik', 'Post-processing and kinetics', 'پردازش تصویر و دینامیک جذب')} choices={methods}>
      {method => method.content}
    </LessonTabs>
  </>
}

function Subtraction({ t }) {
  const [motion,setMotion] = useState(false)
  return <>
    <p>{t('Ein heller Bereich auf der T1-Aufnahme nach Kontrastmittelgabe kann schon vor der Injektion hell gewesen sein. Die Subtraktion zeigt, wo das Signal tatsächlich zugenommen hat.',
      'An area that looks bright on postcontrast T1 images may already have been bright before injection. Subtraction shows where the signal actually increased.',
      'ناحیه‌ای که در تصویر T1 پس از تزریق روشن است، ممکن است پیش از تزریق هم روشن بوده باشد. تصویر تفریقی نشان می‌دهد سیگنال در کدام نواحی واقعاً افزایش یافته است.')}</p>
    <p data-reading-point="">
      <span data-reading-line="">{t('Für jede Kontrastmittelphase wird das Signal der Nativaufnahme Bildpunkt für Bildpunkt vom Signal der entsprechenden Schicht nach Injektion abgezogen.',
        'For each postcontrast phase, the signal of the matching precontrast slice is subtracted pixel by pixel from the postcontrast image.',
        'در هر فاز پس از تزریق، سیگنال هر پیکسل در تصویر پیش از تزریق از سیگنال همان پیکسل در برش متناظر پس از تزریق کم می‌شود.')}</span>
      <span data-reading-line=""><strong>{t('Im Ergebnis', 'On the subtraction image', 'در تصویر تفریقی')}</strong>{' '}{t('Gewebe mit unverändertem Signal erscheint dunkel. Anreichernde Herde und Gefäße heben sich hell davon ab.',
        'Tissue with unchanged signal appears dark. Enhancing lesions and vessels stand out against this background.',
        'بافت‌هایی که سیگنال آن‌ها تغییر نکرده است تیره دیده می‌شوند و ضایعات و عروق دارای جذب مادهٔ حاجب روشن به چشم می‌آیند.')}</span>
    </p>
    <div className={styles.stages} dir="ltr">
      {['T1 + Gd','T1','SUB'].map((name,i) => <figure key={name}>
        <svg className={styles.art} viewBox="-4 0 118 105" aria-hidden="true">
          {i<2 && <Anatomy signal={0} shift={motion && i===0 ? 8:0}/>}
          {i===2 && motion && <><path d={contour} transform="translate(8 0)" fill="#ffb982"/><path d={contour} fill="#050914" stroke="#7193a5"/></>}
          {i!==1 && <circle cx={43+(motion?8:0)} cy="53" r="8" fill="#ffffec"/>}
        </svg>
        <figcaption>{name}</figcaption>
      </figure>)}
    </div>
    <button type="button" className={styles.toggle} aria-pressed={motion} onClick={() => setMotion(!motion)}>
      {t('Bewegung simulieren','Simulate motion','شبیه‌سازی حرکت')}
    </button>
    <p aria-live="polite">{motion ? t('Der helle Saum ist ein Bewegungsartefakt. Vor der Beurteilung die Ausrichtung der Quellbilder prüfen.',
      'The bright rim is a motion artefact. Check alignment on the source images before interpreting enhancement.',
      'حاشیهٔ روشن ناشی از حرکت است. پیش از تفسیر، هم‌ترازی تصاویر اصلی را بررسی کنید.') :
      t('Bei guter Überlagerung bleibt hier nur der anreichernde Herd hell.',
        'With correct alignment only the enhancing lesion remains bright here.',
        'در این مثال با هم‌ترازی درست، فقط کانون جذب مادهٔ حاجب روشن می‌ماند.')}</p>
  </>
}

function MipGuide({ t }) {
  return <>
    <h4 className={styles.method} dir="ltr">Maximum Intensity Projection (MIP)</h4>
    <p>{t('Die MIP fasst mehrere Schichten in einem Übersichtsbild zusammen. In der Mamma-MRT werden dafür häufig die frühen Subtraktionsbilder beider Brüste verwendet.',
      'A maximum intensity projection combines multiple slices into one overview. Breast MRI often uses early subtraction images of both breasts for this purpose.',
      'در روش MIP چندین برش در یک تصویر نمایش داده می‌شوند. در MRI پستان معمولاً برای این کار از تصاویر تفریقی فاز زودرس هر دو پستان استفاده می‌شود.')}</p>
    <p data-reading-point="">
      <span data-reading-line="">{t('Für jeden Punkt im Projektionsbild wird der gesamte Schichtstapel in Blickrichtung durchlaufen. Nur der höchste Signalwert entlang dieser Linie geht in das Bild ein.',
        'At each location, the projection looks through the entire stack along the viewing direction. Only the highest signal value along that line is displayed.',
        'برای هر نقطه از تصویر نهایی، سیگنال تمام برش‌ها در امتداد خط دید مقایسه می‌شود. فقط بیشترین مقدار سیگنال در آن مسیر نمایش داده می‌شود.')}</span>
      <span data-reading-line=""><strong>{t('Im Überblick', 'At a glance', 'در یک نگاه')}</strong>{' '}{t('So lassen sich beide Brüste direkt vergleichen und auffällige Anreicherungen aus verschiedenen Schichten gleichzeitig erkennen.',
        'Both breasts can be compared side by side, with areas of enhancement from different slices visible together.',
        'می‌توان دو پستان را با هم مقایسه کرد و کانون‌های جذب مادهٔ حاجب را که در برش‌های مختلف قرار دارند هم‌زمان دید.')}</span>
    </p>
    <Projection t={t}/>
    <p className={styles.mipLimit}><strong>{t('Grenze','Limitation','محدودیت')}</strong> · {t('Strukturen überlagern sich. Lage und Ausdehnung auf den Einzelschichten prüfen.',
      'Structures overlap. Confirm location and extent on individual slices.',
      'ساختارها روی هم می‌افتند. محل و وسعت یافته را در برش‌های اصلی بررسی کنید.')}</p>
  </>
}

function Kinetics({ t }) {
  const [early,setEarly] = useState(2)
  const [late,setLate] = useState(1)
  const gain = [35,75,125][early]
  const change = [20,0,-20][late]
  const peak = 100+gain
  const end = peak*(1+change/100)
  const y = n => 213 - (n-100)*.99
  const phase1 = t('Frühphase','Early phase','فاز اولیه')
  const phase2 = t('Spätphase','Delayed phase','فاز تأخیری')
  return <>
    <div className={styles.split}>
      <div>
        <Panel t={t} panel={2} index={0} name="ROI" roi/>
        <Credit t={t} index={0}/>
      </div>
      <p>{t('Eine kleine Messregion (ROI) in einen früh anreichernden soliden Anteil legen. Die Position über alle Phasen kontrollieren. Der Kreis zeigt eine mögliche Messstelle.',
        'Place a small region of interest (ROI) in an early-enhancing solid area. Check its position across all phases. The circle illustrates a possible location.',
        'یک ROI کوچک در بخش جامد با جذب زودرس مادهٔ حاجب قرار دهید. محل آن را در همهٔ فازها کنترل کنید. دایره یک محل پیشنهادی برای اندازه‌گیری را نشان می‌دهد.')}</p>
    </div>
    <h5 className={styles.simulatorTitle}>{t('Kurvensimulator · Beispielwerte','Curve simulator · Illustrative values','شبیه‌ساز منحنی با مقادیر فرضی')}</h5>
    <div className={styles.split}>
      <figure>
        <svg className={styles.art} viewBox="0 0 396 260" role="img" dir="ltr" aria-label={phase1+' +'+gain+'%, '+phase2+' '+change+'%'}>
          <rect x="44" y="17" width="104" height="196" fill="#25475c"/>
          {[100,150,200,250].map(n => <g key={n}>
            <path stroke="#688298" strokeOpacity=".6" d={'M44 '+y(n)+'H374'}/>
            <text x="8" y={y(n)+5} fill="#d2e5ef" fontSize="15">{n}</text>
          </g>)}
          <path d="M148 17V213" stroke="#fef3cb" strokeDasharray="4 5"/>
          <path d={'M44 213 C78 213 87 '+y(peak)+' 148 '+y(peak)} stroke="#7ee1e6" fill="none" strokeWidth="4"/>
          <path d={'M148 '+y(peak)+' Q225 '+y(peak)+' 370 '+y(end)} stroke="#ffd076" strokeWidth="4" fill="none"/>
          {[[44,100],[148,peak],[370,end]].map(([x,n]) => <circle key={x} cx={x} cy={y(n)} r="5" fill="#fff"/>)}
          <g fill="#e1edf5" textAnchor="middle" fontSize="15"><text x="44" y="241">0</text><text x="148" y="241">90 s</text><text x="355" y="241">5 min</text></g>
        </svg>
        <figcaption aria-live="polite">{t('Relatives Signal','Relative signal','سیگنال نسبی')} <bdi dir="ltr">100 → {peak} → {Math.round(end)}</bdi></figcaption>
      </figure>
      <div>
        <strong>{phase1} · <bdi dir="ltr">+{gain}%</bdi></strong>
        <p>{t('Anstieg in den ersten 60–120 s gegenüber dem Nativsignal.',
          'Increase from baseline in the first 60–120 seconds.',
          'افزایش سیگنال در ۶۰ تا ۱۲۰ ثانیهٔ نخست نسبت به پیش از تزریق.')}</p>
        <Switches label={phase1} value={early} set={setEarly} options={[
          [t('Langsam','Slow','آهسته'),'<50%'],[t('Mittel','Medium','متوسط'),'50–100%'],[t('Schnell','Fast','سریع'),'>100%'],
        ]}/>
        <strong>{phase2} · <bdi dir="ltr">{change>0?'+':''}{change}%</bdi></strong>
        <p>{t('Änderung gegenüber dem frühen Signal.', 'Change relative to the early signal.', 'تغییر سیگنال نسبت به فاز اولیه.')}</p>
        <Switches label={phase2} value={late} set={setLate} options={[
          [t('Persistierend','Persistent','افزایشی'),'>+10%'],[t('Plateau','Plateau','پلاتو'),'±10%'], 'Washout <−10%',
        ]}/>
      </div>
    </div>
    <aside className={styles.note}>{t('Ein rascher Anstieg mit Washout erhöht den Verdacht, beweist aber keine Malignität. Eine persistierende Kurve schließt ein Karzinom nicht aus.',
      'A fast rise with washout increases suspicion but does not prove malignancy. Persistent enhancement cannot exclude cancer.',
      'افزایش سریع و سپس افت سیگنال شک به بدخیمی را بیشتر می‌کند، اما آن را اثبات نمی‌کند. افزایش مداوم سیگنال نیز سرطان را رد نمی‌کند.')}</aside>
  </>
}

function Projection({ t }) {
  const id = useId()
  const spots = [[55,56],[139,76],[176,43]]
  const output = (indices, transform) => <g transform={transform}>
    <use href={'#'+id+'-base'}/>
    {indices.map(i => <use key={i} href={'#'+id+'-layer-'+i}/>)}
  </g>
  const description = t('Drei Subtraktionsschichten mit je einem hellen Herd. In der MIP sind alle drei Herde gemeinsam sichtbar.',
    'Three subtraction slices each contain a bright lesion. The MIP shows all three together.',
    'در هر یک از سه برش تفریقی یک کانون روشن وجود دارد. در تصویر MIP هر سه کانون هم‌زمان دیده می‌شوند.')
  return <figure className={styles.projection}>
    <div>{t('Drei Subtraktionsschichten','Three subtraction slices','سه برش تفریقی')}</div>
    <svg viewBox="0 0 720 366" role="img" aria-label={description} data-no-zoom>
      <defs>
        <radialGradient id={id+'-signal'}>
          <stop stopColor="#fffef3"/><stop offset=".46" stopColor="#ffdc99"/>
          <stop offset="1" stopColor="#ffbb65" stopOpacity="0"/>
        </radialGradient>
        <linearGradient id={id+'-tissue'} x2="0" y2="1">
          <stop stopColor="#243647"/><stop offset="1" stopColor="#101c29"/>
        </linearGradient>
        <g id={id+'-breast'}>
          <path d="M5 89C14 71 6 36 32 19Q42 12 57 11Q62 5 66 11C99 13 103 42 110 50L110 103Q45 80 5 97Z"
            fill={'url(#'+id+'-tissue)'} stroke="#7890a3" strokeWidth="1.25"/>
          <path d="M10 92Q46 77 110 100M20 74Q37 51 59 57T94 69M32 36Q59 19 83 40M44 76Q62 62 84 78"
            fill="none" stroke="#60788c" strokeOpacity=".37" strokeWidth="2"/>
        </g>
        <g id={id+'-base'}>
          <rect width="220" height="116" rx="10" fill="#060d17" stroke="#3b5267"/>
          <use href={'#'+id+'-breast'}/><use href={'#'+id+'-breast'} transform="translate(220 0) scale(-1 1)"/>
        </g>
        {spots.map(([x,y],i) => <g id={id+'-layer-'+i} key={i}>
          <path d={['M22 84Q14 52 41 36L55 21M31 44L28 32','M117 93Q137 55 131 43M127 71L119 55','M204 84Q199 59 187 53L182 25M191 56L202 53'][i]}
            stroke="#91b5c8" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
          <g transform={'translate('+x+' '+y+')'}>
            <circle r="16" fill={'url(#'+id+'-signal)'}/>
            <path d={['M-8 0Q-6 -9 2 -6T7 4Q-4 11 -8 0','M-7 -4L-2 -8 3 -6 8 -7 7 0 10 5 3 6 -2 9 -5 5 -10 3Z','M-6 2C-9 -6 3 -10 7 -3C11 4 -1 9 -6 2'][i]} fill="#fff5cc"/>
          </g>
        </g>)}
      </defs>
      {spots.map((_,i) => <g key={i}>{output([i], 'translate('+(10+i*240)+' 5)')}</g>)}
      <path d="M120 133V140Q120 151 132 151H588Q600 151 600 140V133M360 133V177M351 168L360 177 369 168" fill="none" stroke="#c6d5e0" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
      {output([0,1,2], 'translate(195 186) scale(1.5)')}
    </svg>
    <div dir="ltr">MIP</div>
    <figcaption>{t('Schema','Diagram','طرح شماتیک')} · {description}</figcaption>
  </figure>
}
