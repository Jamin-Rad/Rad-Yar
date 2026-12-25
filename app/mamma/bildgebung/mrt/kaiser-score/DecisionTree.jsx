import { useRef, useState } from 'react'
import Link from 'next/link'
import { branches, example, bands, resolvePath, riskOf } from './score.mjs'
import { article } from './content'
import styles from './page.module.css'

export function Score({ score, labels, answers }) {
  return <div className={styles.result} data-tone={riskOf(score).tone}>
    <b dir="ltr">KS {score}</b>
    <div><strong>{labels[riskOf(score).tone]}</strong>
      <span>{[answers.root, answers.curve, answers.detail].filter(Boolean).map(key => labels[key]).join(' · ')}</span>
    </div>
  </div>
}

export function Introduction({ t, labels }) {
  const [detail, setDetail] = useState(example.detail)
  const answers = { ...example, detail }
  const { score } = resolvePath(answers)
  return <>
    <p className={styles.lead}>{t('Ein anreichernder Herd hat einen teilweise irregulären Rand ohne sichere Spikula. Die Kurve zeigt ein Plateau, die Diffusion ist nicht eindeutig eingeschränkt.',
      'An enhancing mass has a partly irregular margin without definite spiculation. Its enhancement plateaus, with no clear diffusion restriction.',
      'توده‌ای با جذب مادهٔ حاجب، حاشیه‌ای تا حدی نامنظم و بدون اسپیکول قطعی دیده می‌شود. منحنی به پلاتو می‌رسد و محدودیت انتشار واضحی وجود ندارد.')}</p>
    <h3>{t('Wann ist eine Biopsie angezeigt?', 'When is biopsy indicated?', 'چه زمانی بیوپسی لازم است؟')}</h3>
    <p>{t('Der Kaiser-Score verknüpft fünf MRT-Merkmale in einem Entscheidungsbaum. Zwei oder drei Entscheidungen führen zu einem Wert von 1 bis 11. Je höher der Wert, desto größer der Malignitätsverdacht.',
      'The Kaiser score combines five MRI features in a decision tree. Two or three decisions yield a score from 1 to 11. Higher scores indicate greater suspicion of malignancy.',
      'امتیاز کایزر پنج ویژگی MRI را در یک درخت تصمیم ترکیب می‌کند. با دو یا سه تصمیم به عددی بین ۱ تا ۱۱ می‌رسید. امتیاز بیشتر به معنی احتمال بالاتر بدخیمی است.')}</p>
    <div className={styles.overview}>
      <div>
        <p className={styles.caption}>{t('Ändere nur den Rand', 'Change only the margin', 'فقط حاشیه را تغییر دهید')}</p>
        <Choices name={labels.margin} options={['smooth', 'irregular']} value={detail} update={setDetail} labels={labels}/>
        <div aria-live="polite">
          <Score score={score} labels={labels} answers={answers}/>
          <p>{score === 5
            ? t('Der irreguläre Rand bringt den Herd genau an die Biopsieschwelle. Fehlende Diffusionsrestriktion hebt den Verdacht nicht auf.',
              'The irregular margin puts the mass at the biopsy threshold. Lack of restricted diffusion does not exclude malignancy.',
              'حاشیهٔ نامنظم ضایعه را درست به آستانهٔ بیوپسی می‌رساند. نبود محدودیت انتشار، بدخیمی را رد نمی‌کند.')
            : t('Mit glattem Rand bleibt derselbe Kurventyp unter der Schwelle. Prüfe, ob Klinik und übrige Bildgebung dazu passen.',
              'With a smooth margin the same curve stays below the threshold. Check for agreement with symptoms and other imaging.',
              'با حاشیهٔ صاف و همان منحنی، امتیاز زیر آستانه است. تطابق با علائم و سایر تصاویر را بررسی کنید.')}</p>
        </div>
      </div>
      <div>
        <table className={styles.table}>
          <thead><tr><th>KS</th><th>{t('Malignitätsverdacht', 'Suspicion', 'شک به بدخیمی')}</th><th>BI-RADS*</th></tr></thead>
          <tbody>{bands.map(band => <tr key={band.min} data-tone={band.tone}>
            <th scope="row"><bdi>{band.min}–{band.max}</bdi></th><td>{labels[band.tone]}</td><td><bdi>{band.birads}</bdi></td>
          </tr>)}</tbody>
        </table>
        <small>{t('* Zur Orientierung. Für KS 8–11 nennen Dietzel und Baltzer im Text BI-RADS 4C oder 5, in Abb. 7 nur 5. Die endgültige Kategorie ergibt sich aus dem Gesamtbefund.',
          '* For guidance. For KS 8–11, Dietzel and Baltzer cite BI-RADS 4C or 5 in the text and 5 in Fig. 7. The final category depends on the entire assessment.',
          '* این جدول راهنماست. برای امتیاز ۸ تا ۱۱، دیتسل و بالتسر در متن مقاله BI-RADS 4C یا 5 و در شکل ۷ فقط 5 را ذکر کرده‌اند. دستهٔ نهایی به ارزیابی کامل بستگی دارد.')}</small>
      </div>
    </div>
    <aside className={styles.note}>
      <strong>{t('Ab KS 5 empfiehlt der klassische Algorithmus eine histologische Abklärung.',
        'The classic algorithm recommends tissue diagnosis from KS 5 upwards.',
        'الگوریتم کلاسیک از امتیاز ۵ به بالا بررسی بافت‌شناسی را توصیه می‌کند.')}</strong>
      <p>{t('Ein niedriger Score hebt eine bereits begründete Biopsieindikation nicht auf. Beziehe Klinik, Voraufnahmen, Mammographie und Ultraschall ein.',
        'A low score does not cancel an established indication for biopsy. Consider symptoms, prior imaging, mammography and ultrasound.',
        'امتیاز پایین اندیکاسیون قبلی بیوپسی را لغو نمی‌کند. علائم، تصاویر قبلی، ماموگرافی و سونوگرافی را هم در نظر بگیرید.')}</p>
    </aside>
    <p className={styles.byline}>{t('Matthias Dietzel und Pascal Baltzer benannten den Score nach Werner A. Kaiser, einem Pionier der Mamma-MRT.',
      'Matthias Dietzel and Pascal Baltzer named the score after breast MRI pioneer Werner A. Kaiser.',
      'ماتیاس دیتسل و پاسکال بالتسر این امتیاز را به افتخار ورنر کایزر، از پیشگامان MRI پستان، نام‌گذاری کردند.')}</p>
  </>
}

function Choices({ name, options, value, update, labels }) {
  return <div role="group" aria-label={name} className={styles.choices}>
    {options.map(key => <button key={key} type="button" aria-pressed={key === value} onClick={() => update(key)}>{labels[key]}</button>)}
  </div>
}

function DecisionTable({ root, t, labels, active, select }) {
  return <table className={styles.table}>
    <caption>{labels[root]}</caption>
    <thead><tr><th>{labels.curve}</th><th>{t('Drittes Merkmal', 'Third feature', 'ویژگی سوم')}</th><th>KS</th></tr></thead>
    <tbody>{branches.filter(branch => branch.root === root).map(({ curve, scores, score }) =>
      Object.entries(scores || { none: score }).map(([detail, value], i, group) =>
        <tr key={value} data-tone={riskOf(value).tone} data-active={value === active || undefined}>
          {!i && <th rowSpan={group.length} scope="row">{labels[curve]}</th>}
          <td>{labels[detail] || t('Keines nötig', 'None needed', 'لازم نیست')}</td>
          <td><button type="button" aria-pressed={active === value} aria-label={t('Pfad laden', 'Load path', 'انتخاب مسیر') + ' · KS ' + value}
            onClick={() => select({ root, curve, detail: scores ? detail : undefined })}>{value}</button></td>
        </tr>))}
    </tbody>
  </table>
}

function OriginalFlowchart({ t }) {
  const image = useRef(null)
  return <figure className={styles.flowchart}>
    <button type="button" aria-haspopup="dialog"
      onClick={event => { if (event.target !== image.current) image.current?.click() }}>
      <img ref={image} src="/mamma/mrt/kaiser-score/dietzel-baltzer-2018-fig7.jpg"
        width={2055} height={1068} loading="lazy"
        alt={t('Originaldiagramm mit den elf Entscheidungswegen der Tabellen und ihrer BI-RADS-Zuordnung',
          'Original Kaiser flowchart showing the eleven paths listed in the tables and their BI-RADS categories',
          'نمودار اصلی کایزر با یازده مسیر تصمیم جدول‌ها و دسته‌های متناظر BI-RADS')}/>
      <span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6M10 7v6"/>
        </svg>
        {t('Diagramm vergrößern', 'Enlarge flowchart', 'بزرگ‌نمایی نمودار')}
      </span>
    </button>
    <figcaption dir="ltr">
      <a href={article + '/figures/7'} target="_blank" rel="noreferrer">Dietzel &amp; Baltzer (2018), Fig. 7</a>
      {' · '}<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>
    </figcaption>
  </figure>
}

export function DecisionTree({ t, lang, labels }) {
  const [answers, setAnswers] = useState(example)
  const trainer = useRef(null)
  const loadPath = next => {
    setAnswers(next)
    trainer.current.focus({ preventScroll: true })
    trainer.current.scrollIntoView({ block: 'center' })
  }
  const { branch, score } = resolvePath(answers)
  const change = (key, value) => {
    const next = { ...answers, [key]: value }
    if (resolvePath(next).branch.question !== branch.question) next.detail = undefined
    setAnswers(next)
  }
  return <>
    <p>{t('Beginne mit dem Root Sign und der Spätphase. Der gewählte Ast bestimmt die letzte Frage. Punkte werden nicht addiert.',
      'Start with the root sign and the delayed phase. The chosen branch determines the last question. There are no points to add.',
      'با علامت ریشه و فاز تأخیری شروع کنید. شاخهٔ انتخابی پرسش آخر را مشخص می‌کند. نیازی به جمع کردن امتیازها نیست.')}</p>
    <p>{t('Wähle zuerst einen glatten Rand, dann Washout. Welches Merkmal brauchst du jetzt?',
      'First choose a circumscribed margin, then select washout. Which feature do you need now?',
      'اول حاشیهٔ صاف و سپس شست‌وشو را انتخاب کنید. حالا به کدام ویژگی نیاز دارید؟')}</p>
    <div className={styles.trainer} ref={trainer} tabIndex={-1} role="group" aria-label={t('Übung', 'Exercise', 'تمرین')}>
      <div className={styles.heading}>
        <h3>{t('Selbst ausprobieren', 'Try it yourself', 'خودتان امتحان کنید')}</h3>
        <button type="button" onClick={() => setAnswers(example)}>{t('Ausgangsfall', 'Reset example', 'بازگشت به مثال اول')}</button>
      </div>
      {[['root', ['no', 'yes']], ['curve', ['persistent', 'plateau', 'washout']],
        ...(branch.question ? [[branch.question, Object.keys(branch.scores)]] : [])].map(([key, options], i) =>
        <div key={key} className={styles.step}>
          <span><b>{i + 1}</b>{labels[key]}</span>
          <Choices name={labels[key]} value={i === 2 ? answers.detail : answers[key]} options={options}
            labels={labels} update={value => change(i === 2 ? 'detail' : key, value)}/>
        </div>)}
      <div aria-live="polite" aria-atomic="true">
        {score ? <>
          <Score score={score} labels={labels} answers={answers}/>
          <p>{score === 6 && t('Bei Spikulation und Typ I entfällt die dritte Frage. ', 'Spiculation with type I requires no third question. ', 'با اسپیکول و نوع I پرسش سوم لازم نیست. ')}
            {score >= 5 ? t('Die Schwelle zur histologischen Abklärung ist erreicht.', 'The tissue diagnosis threshold is met.', 'امتیاز به آستانهٔ بررسی بافت‌شناسی رسیده است.')
              : t('Unter der Schwelle von 5. Prüfe den Gesamtbefund.', 'Below the threshold of 5. Review the full clinical picture.', 'امتیاز زیر آستانهٔ ۵ است. تمام یافته‌ها را بررسی کنید.')}</p>
        </> : <p className={styles.note}>{t('Bitte das dritte Merkmal auswählen.', 'Select the third feature.', 'ویژگی سوم را انتخاب کنید.')} <b>{labels[branch.question]}</b></p>}
      </div>
    </div>
    <h3>{t('Alle elf Entscheidungswege', 'All eleven paths', 'هر یازده مسیر تصمیم')}</h3>
    <p>{t('Wähle eine Scorezahl, um den Pfad oben zu prüfen.', 'Select a score to load its path above.', 'با انتخاب هر امتیاز، مسیر آن را در بالا بررسی کنید.')}</p>
    <div className={styles.matrices}>{['no', 'yes'].map(root =>
      <DecisionTable key={root} root={root} labels={labels} t={t} active={score} select={loadPath}/>)}
    </div>
    <OriginalFlowchart t={t}/>
    <div className={styles.links}>
      <Link href={'/kaiser-score?lang=' + lang}>{t('Kaiser-Rechner öffnen', 'Open Kaiser calculator', 'باز کردن محاسبه‌گر کایزر')}</Link>
    </div>
  </>
}
