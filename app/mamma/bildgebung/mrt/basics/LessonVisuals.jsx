import Image from 'next/image'
import { useId, useRef, useState } from 'react'
import styles from './page.module.css'

export function LessonTabs({ label, choices, children }) {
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
      {choices.map(({ key, label: tabLabel }, index) => <button key={key} type="button" role="tab"
        id={`${id}-tab-${key}`} aria-controls={`${id}-panel-${key}`} aria-selected={selected === index}
        tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={event => navigate(event, index)}>
        <bdi>{tabLabel}</bdi>
      </button>)}
    </div>
    {choices.map((choice, index) => <div key={choice.key} className={styles.tabPanel} role="tabpanel"
      id={`${id}-panel-${choice.key}`} aria-labelledby={`${id}-tab-${choice.key}`} hidden={selected !== index} tabIndex={0}>
      {selected === index ? children(choice) : null}
    </div>)}
  </div>
}

export function ZoomFigure({ src, width, height, alt, title, tx }) {
  const dialog = useRef(null)
  const zoomLabel = tx('Zum Vergrößern Bild öffnen')
  return <figure className={styles.imageFigure} data-no-zoom>
    <button type="button" className={styles.imageButton} onClick={() => dialog.current.showModal()} aria-haspopup="dialog" aria-label={`${zoomLabel} · ${title}`}>
      <Image src={src} width={width} height={height} alt={alt} sizes="(max-width: 760px) calc(100vw - 96px), 800px" />
    </button>
    <figcaption><strong>{title}</strong><span>{zoomLabel}</span></figcaption>
    <dialog ref={dialog} className={styles.imageDialog} aria-label={title} onClick={event => {
      if (event.target === event.currentTarget) dialog.current.close()
    }}>
      <form method="dialog"><button type="submit" aria-label={tx('Bild schließen')}>×</button></form>
      <Image src={src} width={width} height={height} alt={alt} sizes="94vw" />
    </dialog>
  </figure>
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

function Viewer({ t, index, descriptions }) {
  const [marked, setMarked] = useState(false)
  const names = [t('T1 nativ','Precontrast T1','T1 پیش از تزریق'), 'T2 FS', t('T1 nach KM','Postcontrast T1','T1 پس از تزریق'), 'DWI', 'ADC', t('Kurve','Curve','منحنی')]
  const choices = (descriptions ? [0,1,2,3] : [2,0,1,3,4,5]).map(key => ({ key, label: names[key] }))
  return <>
    <LessonTabs label={t('Bildauswahl','Image selection','انتخاب تصویر')} choices={choices}>{({ key, label }) =>
      <div className={descriptions ? styles.split : styles.center}>
        <Panel t={t} index={index} panel={key} name={label} marked={marked}/>
        <div>
          {descriptions && <><h3>{label}</h3><p>{descriptions[key]}</p></>}
          {plates[index][key][4] && <button className={styles.toggle} type="button" aria-pressed={marked} onClick={() => setMarked(!marked)}>
            {marked ? t('Pfeil ausblenden','Hide arrow','پنهان کردن فلش') : t('Läsion markieren','Show lesion','نمایش محل ضایعه')}
          </button>}
        </div>
      </div>}
    </LessonTabs>
    <Credit t={t} index={index}/>
  </>
}

export function SequenceViewer({ t }) {
  return <Viewer t={t} index={0} descriptions={[
    t('Vor der Injektion prüfen, was bereits hell ist, etwa Fett oder Blutprodukte. Die passende native Serie ist die Referenz für die Subtraktion.',
      'Check for intrinsic high signal from fat or blood products before injection. Use the matching precontrast series as the subtraction reference.',
      'پیش از تزریق، نواحی با سیگنال بالا مانند چربی یا فرآورده‌های خونی را شناسایی کنید. سری متناظر پیش از تزریق مبنای تفریق است.'),
    t('Bei unterdrücktem Fettsignal treten Flüssigkeit und Ödem hell hervor. Auch die beiden ovalen Läsionen rechts sind signalreich. Das allein beweist keine Zyste.',
      'With fat suppressed, fluid and oedema stand out. Both oval lesions in the right breast are bright, but high T2 signal alone cannot establish a cyst.',
      'با سرکوب سیگنال چربی، مایع و ادم روشن دیده می‌شوند. هر دو ضایعهٔ بیضی در پستان راست نیز سیگنال بالایی دارند. این یافته به‌تنهایی برای تشخیص کیست کافی نیست.'),
    t('Die dynamischen Serien zeigen Ort, Muster und Verlauf der Kontrastmittelaufnahme. Hier reichern die glatt begrenzten Läsionen homogen an.',
      'Dynamic series show where, how and when tissue enhances. Here the circumscribed lesions enhance homogeneously.',
      'سری‌های دینامیک محل، الگو و تغییرات زمانی جذب مادهٔ حاجب را نشان می‌دهند. در این نمونه، ضایعات با حدود مشخص، جذب یکنواخت دارند.'),
    t('Hohes Signal bei hohem b-Wert immer mit der berechneten ADC-Karte vergleichen. Nur so lässt sich ein T2-Shine-through-Effekt erkennen.',
      'Compare high signal at a high b value with the calculated ADC map to check for T2 shine-through.',
      'سیگنال بالای DWI در b-value بالا را با نقشهٔ محاسبه‌شدهٔ ADC مقایسه کنید تا اثر T2 shine-through را از محدودیت انتشار افتراق دهید.'),
  ]}/>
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
      <p>{item.history}</p>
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
    <h3>{t('Schema · Welche Struktur reichert an?', 'Diagram · What is enhancing?', 'شماتیک · کدام ساختار مادهٔ حاجب جذب می‌کند؟')}</h3>
    <LessonTabs label="BPE / Mass / NME" choices={types}>{item =>
      <div className={styles.split}><Pair signal={1} mode={item.key}/><p>{item.text}</p></div>}
    </LessonTabs>
    <details className={styles.disclosure}><summary>{t('Was wurde aus „Focus“?', 'What happened to “focus”?', 'اصطلاح Focus چه تغییری کرده است؟')}</summary>
      <p>{t('Früher bezeichnete „Focus“ einen unter 5 mm kleinen, kaum charakterisierbaren Anreicherungsherd. BI-RADS v2025 führt ihn nicht mehr als eigene Kategorie.',
        'Previously, a focus was a tiny enhancing finding under 5 mm that was difficult to characterise. BI-RADS v2025 no longer lists it separately.',
        'در گذشته Focus به کانون جذب کوچک‌تر از ۵ میلی‌متر گفته می‌شد که توصیف دقیق آن دشوار بود. در BI-RADS نسخهٔ ۲۰۲۵ این ردهٔ مستقل حذف شده است.')}</p>
    </details>
    <h3 className={styles.subhead}>{t('Befundcheck','Reading checklist','چک‌لیست گزارش')} · <bdi>{done.length}/9</bdi></h3>
    <ol className={styles.workflow}>{steps.map(([title,text],i) => <li key={i}>
      <input type="checkbox" aria-label={title} checked={done.includes(i)} onChange={() => setDone(done.includes(i) ? done.filter(j=>j!==i) : [...done,i])}/>
      <div><strong>{i+1}. {title}</strong><br/>{text}</div>
    </li>)}</ol>
    <a href={'/mamma/bildgebung/mrt/laesionscharakterisierung?lang='+lang}>{t('Vertiefung zur Läsionscharakterisierung','Explore lesion characterisation','درس تکمیلی ارزیابی ضایعات پستان')}</a>
  </>
}

export function Processing({ t }) {
  const [motion,setMotion] = useState(false)
  const choices = [
    {key:'sub',label:t('Subtraktion','Subtraction','تفریق')},
    {key:'mip',label:'MIP'},
    {key:'adc',label:'ADC'},
  ]
  return <>
    <h3 className={styles.subhead}>{t('Aus den Aufnahmen berechnet','Derived from acquisitions','تصاویر حاصل از پردازش')}</h3>
    <LessonTabs label={t('Bildverarbeitung','Post-processing','پردازش تصویر')} choices={choices}>{({key}) => {
      if (key === 'mip') return <>
        <h3>Maximum Intensity Projection</h3><Projection t={t}/>
        <p>{t('Für jeden Bildpunkt wird der höchste Signalwert entlang der Blickrichtung dargestellt, häufig aus den Subtraktionsbildern. So lassen sich beide Seiten rasch vergleichen.',
          'Each pixel displays the brightest signal along the viewing direction, often from subtraction images. Compare the two breasts at a glance.',
          'برای هر نقطه، بیشترین شدت سیگنال در امتداد دید نمایش داده می‌شود. این نما اغلب از تصاویر تفریقی ساخته می‌شود و مقایسهٔ سریع دو پستان را ممکن می‌کند.')}</p>
        <p><strong>{t('Grenze','Limitation','محدودیت')}</strong> · {t('Strukturen überlagern sich. Lage und Ausdehnung auf den Einzelschichten prüfen.',
          'Structures overlap. Confirm location and extent on individual slices.',
          'ساختارها روی هم می‌افتند. محل و وسعت یافته را در برش‌های اصلی بررسی کنید.')}</p>
      </>
      if (key === 'adc') return <>
        <div className={styles.split}>{[3,4].map(i => <figure key={i}>
          <Panel t={t} index={0} panel={i} name={i===3?'DWI':'ADC'}/><figcaption>{i===3?'DWI':'ADC'}</figcaption>
        </figure>)}</div>
        <Credit t={t} index={0}/>
        <dl className={styles.findingRows}>
          <div><dt>{t('Restriktion','Restriction','محدودیت انتشار')}</dt><dd>{t('Hohes DWI-Signal bei hohem b-Wert und niedriger ADC am selben Ort sprechen für eingeschränkte Diffusion.',
            'High signal at a high b value and low ADC at the same site support restricted diffusion.',
            'سیگنال بالای DWI در b-value بالا همراه با کاهش ADC در همان محل به نفع محدودیت انتشار است.')}</dd></div>
          <div><dt>T2 shine-through</dt><dd>{t('Bei hohem DWI-Signal ohne erniedrigten ADC kann ein langes T2 die Helligkeit erklären.',
            'If DWI is bright without reduced ADC, a long T2 may explain the high signal.',
            'اگر DWI روشن است ولی ADC کاهش نیافته، طولانی بودن زمان T2 می‌تواند علت سیگنال بالا باشد.')}</dd></div>
        </dl>
        <details className={styles.disclosure}><summary>{t('Wo den ADC messen?', 'Where to measure ADC', 'محل اندازه‌گیری ADC')}</summary>
          <p>{t('Die ADC-Karte wird aus DWI mit unterschiedlichen b-Werten berechnet. Eine kleine Messregion (ROI) im dunkelsten verlässlichen Bereich des soliden, anreichernden Anteils platzieren. Nekrose, Rauschen und Artefakte aussparen.',
            'The ADC map is calculated from DWI at different b values. Place a small region of interest (ROI) in the darkest reliable area of enhancing solid tissue. Avoid necrosis, noise and artefacts.',
            'نقشهٔ ADC از تصاویر DWI با مقادیر مختلف b محاسبه می‌شود. یک ROI کوچک در تیره‌ترین ناحیهٔ قابل اعتماد از بخش جامد دارای جذب قرار دهید. از نکروز، نویز و آرتیفکت دوری کنید.')}</p>
        </details>
      </>
      return <>
        <p>{t('Schema · Vom Bild nach Injektion wird das passende native Bild abgezogen. Nur die Signaländerung bleibt.',
          'Diagram · Subtract the matching precontrast image from the postcontrast image to isolate signal change.',
          'شماتیک · با کم کردن تصویر پیش از تزریق از تصویر متناظر پس از تزریق، تغییر سیگنال مشخص می‌شود.')}</p>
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
    }}</LessonTabs>
  </>
}

export function Kinetics({ t }) {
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
    <h3 className={styles.subhead}>{t('Kurvensimulator · Beispielwerte','Curve simulator · Illustrative values','شبیه‌ساز منحنی با مقادیر فرضی')}</h3>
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

export function PositionCheck({ t }) {
  const [offset,setOffset] = useState(false)
  return <div className={styles.split}>
    <svg viewBox="0 0 310 132" className={styles.art} aria-hidden="true">
      <path d="M12 38H52V86Q52 115 87 115T132 86V38H178V86Q178 115 215 115T258 86V38H298" stroke="#90c8d4" fill="none" strokeWidth="13" strokeLinejoin="round"/>
      <path fill="#edb699" d={offset
        ? 'M15 12H295V31H248C238 33 258 94 221 98C183 101 193 33 165 31H118C107 39 110 96 81 93C54 90 67 45 39 40L30 31H15Z'
        : 'M15 12H295V31H248C238 33 258 94 221 98C183 101 193 33 165 31H143C108 33 131 101 89 98C52 94 72 33 62 31H15Z'}/>
      {offset && <circle cx="49" cy="40" r="15" fill="none" stroke="#ff976c" strokeWidth="3"/>}
    </svg>
    <div>
      <strong>{t('Schema · Blick auf die Spulenöffnungen','Diagram · Coil openings','شماتیک دهانه‌های کویل')}</strong>
      <p aria-live="polite">{offset ? t('Gewebe liegt auf dem Spulenrand. Vor der Aufnahme neu lagern.',
        'Tissue rests on the coil edge. Reposition before scanning.',
        'بخشی از بافت روی لبهٔ کویل قرار گرفته است. وضعیت بیمار را پیش از تصویربرداری اصلاح کنید.') :
        t('Beide Brüste liegen frei in den Öffnungen.','Both breasts hang freely in the openings.','هر دو پستان آزادانه در دهانه‌های کویل قرار دارند.')}</p>
      <button type="button" className={styles.toggle} aria-pressed={offset} onClick={() => setOffset(!offset)}>
        {offset ? t('Lagerung korrigieren','Correct positioning','اصلاح وضعیت') : t('Lagerungsfehler zeigen','Show positioning error','نمایش وضعیت نادرست')}
      </button>
    </div>
  </div>
}

function Projection({ t }) {
  const [slice,setSlice] = useState(0)
  const points = [[36,43],[64,67],[74,38]]
  return <div className={styles.split}>
    <figure><svg viewBox="0 0 220 107" className={styles.art} aria-hidden="true">
        {[0,1].map(side => <g key={side} transform={'translate('+side*116+' 0)'}>
          <Anatomy signal={0}/>
          {points.map(([x,y],i) => (side || i===slice) ? <circle key={i} cx={x} cy={y} r={i+3} fill={i===slice?'#ffe19b':'#f5fcff'}/> : null)}
        </g>)}
        <path d="M102 49h12m-5-5 5 5-5 5" fill="none" stroke="#fff"/>
      </svg>
      <figcaption dir="ltr">T1 SUB → MIP</figcaption></figure>
    <div>
      <strong>{t('Schema · Schicht auswählen','Diagram · Select a slice','شماتیک · انتخاب برش')}</strong>
      <Switches value={slice} set={setSlice} label={t('Schicht','Slice','برش')} options={['01','02','03']}/>
      <p>{t('Links eine Schicht, rechts die Projektion aller drei Schichten. Gold markiert den Beitrag der gewählten Schicht.',
        'One slice on the left, all three projected on the right. Gold highlights the selected slice’s contribution.',
        'سمت چپ یک برش و سمت راست نمای ترکیبی هر سه برش را می‌بینید. سهم برش انتخابی با رنگ طلایی مشخص شده است.')}</p>
    </div>
  </div>
}
