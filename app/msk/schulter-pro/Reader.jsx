'use client'

import { useEffect, useRef, useState } from 'react'
import AtlasViewer from './AtlasViewer'
import { chapters, references } from './chapters'
import { cases, reportPoints } from './practice'
import s from './reader.module.css'

const naturalUrl = src => src
const number = n => n.toLocaleString('fa')

function Check({ check: [question, options, answer, reason] }) {
  const [pick, setPick] = useState(null)
  return <div className={s.exercise}>
    <h3>خودت امتحان کن</h3><p>{question}</p>
    <div className={s.answers} role="group" aria-label={question}>
      {options.map((option, index) => <button key={option} type="button" aria-pressed={pick === index} onClick={() => setPick(index)}>{option}</button>)}
    </div>
    <div aria-live="polite">{pick !== null && <p className={s.feedback}><strong>{pick === answer ? 'درست است.' : 'یک بار دیگر به مسیر ساختار نگاه کن.'}</strong> {reason}</p>}</div>
  </div>
}

function CaseBook({ assetUrl }) {
  const [index, setIndex] = useState(0)
  const [stage, setStage] = useState(0)
  const item = cases[index]
  return <>
    <div className={s.caseNav} role="group" aria-label="انتخاب پرونده">
      {cases.map((c, i) => <button key={c.label} aria-pressed={i === index} onClick={() => { setIndex(i); setStage(0) }}>{number(i + 1)}. {c.label}</button>)}
    </div>
    <h3>شرح حال</h3><p>{item.history}</p>
    <AtlasViewer key={item.label} frames={item.frames} assetUrl={assetUrl} />
    <p className={s.prompt}>{item.ask}</p>
    <button className={s.action} aria-expanded={stage >= 1} onClick={() => setStage(stage >= 1 ? 0 : 1)}>{stage >= 1 ? 'بستن یافته‌ها' : 'مشاهدهٔ یافته‌ها و اندازه‌گیری'}</button>
    {stage >= 1 && <div className={s.answerBlock}>
      <h3>یافته‌ها</h3><p>{item.findings}</p>
      <h3>اندازه‌گیری</h3><p>{item.measurement}</p>
      <button className={s.action} aria-expanded={stage === 2} onClick={() => setStage(stage === 2 ? 1 : 2)}>{stage === 2 ? 'پنهان کردن تشخیص' : 'مشاهدهٔ تشخیص و دلیل'}</button>
      {stage === 2 && <div className={s.feedback}><strong>{item.diagnosis}</strong><p>{item.reason}</p></div>}
    </div>}
  </>
}

function Report({ assetUrl, draft, setDraft }) {
  const [show, setShow] = useState(false)
  const [checked, setChecked] = useState([])
  return <>
    <h3>شرح حال و داده‌های پرونده</h3><p>{cases[0].history} در سری اصلی، بخش تمام‌ضخامت ۱۹ × ۱۶ میلی‌متر اندازه‌گیری شده است. طبق گزارش اصلی، در عضلهٔ سوپرااسپیناتوس آتروفی یا رگه‌های چربی دیده نشده است.</p>
    <AtlasViewer frames={cases[0].frames} assetUrl={assetUrl} />
    <label className={s.formLabel} htmlFor="shoulder-report">یافته و نتیجه‌گیری تو</label>
    <textarea id="shoulder-report" className={s.draft} rows={4} value={draft} onChange={e => setDraft(e.target.value)} placeholder="در بخش … تاندون …، نقصی دیده می‌شود که …" />
    <button className={s.action} onClick={() => setShow(!show)} aria-expanded={show}>{show ? 'بستن گزارش الگو' : 'مقایسه با گزارش الگو'}</button>
    {show && <div className={s.answerBlock}>
      <h3>یک گزارش ممکن</h3>
      <p>در بخش قدامی محل اتصال سوپرااسپیناتوس، پارگی تمام‌ضخامت به ابعاد ۱۹ × ۱۶ میلی‌متر دیده می‌شود. پارگی در سمت خلف به‌صورت نسبی در سطح مفصلی ادامه می‌یابد. بخشی از عرض تاندون حفظ شده است. در ارزیابی سری اصلی، آتروفی یا رگه‌های چربی در عضلهٔ سوپرااسپیناتوس دیده نشده است. عدد مستقلی برای عقب‌کشیدگی در داده‌های این تمرین نداریم.</p>
      <h3>گزارشت را بازخوانی کن</h3>
      {reportPoints.map(([key, text]) => <label className={s.checkRow} key={key}>
        <input type="checkbox" checked={checked.includes(key)} onChange={e => setChecked(e.target.checked ? [...checked, key] : checked.filter(value => value !== key))} />
        <span><strong>{key}</strong> · {text}</span>
      </label>)}
      <p aria-live="polite">{number(checked.length)} از {number(reportPoints.length)} مورد را در نوشته‌ات بررسی کرده‌ای.</p>
    </div>}
    <details className={s.details}><summary>ترتیب مرور یک مطالعهٔ کامل شانه</summary>
      <ol><li>اندیکاسیون، سمت و تکنیک مطالعه را مشخص کن.</li><li>هم‌راستایی، استخوان، مغز استخوان و غضروف را ببین.</li><li>هر چهار تاندون کاف و عضلاتشان را از مبدأ تا محل اتصال مرور کن.</li><li>بایسپس، قرقره و محل اتصال فوقانی آن را دنبال کن.</li><li>لابروم، کپسول، مفصل AC و بورس‌ها را بررسی کن.</li><li>در نتیجه‌گیری، اول یافته‌ای را بیاور که به سؤال بالینی پاسخ می‌دهد.</li></ol>
    </details>
  </>
}

export default function Reader({ assetUrl = naturalUrl, standalone = false }) {
  const [index, setIndex] = useState(0)
  const [draft, setDraft] = useState('')
  const [night, setNight] = useState(false)
  const heading = useRef(null)
  const focusNext = useRef(false)
  useEffect(() => {
    const sync = () => {
      const chapter = chapters.findIndex(c => '#' + c.id === window.location.hash)
      setIndex(chapter < 0 ? 0 : chapter)
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    if (!focusNext.current) return
    focusNext.current = false
    heading.current?.focus({ preventScroll: true })
    heading.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [index])
  function select(i) {
    if (i === index) return
    focusNext.current = true
    window.location.hash = chapters[i].id
    setIndex(i)
  }
  const chapter = chapters[index]
  return <main lang="fa" dir="rtl" className={s.reader} data-reader-theme={standalone ? (night ? 'dark' : 'light') : undefined}>
    <div className={s.sheet}>
      <header className={s.mast}>
        <div className={s.topline}>
          <nav aria-label="مسیر درس"><a href={standalone ? 'https://www.rad-yar.com/lernen/msk?lang=fa' : '/lernen/msk?lang=fa'}>مفاصل مهم</a><span aria-hidden="true"> / </span> شانه پرو</nav>
          {standalone && <button onClick={() => setNight(!night)} aria-pressed={night}>{night ? 'نمای روشن' : 'نمای تیره'}</button>}
        </div>
        <h1>شانه پرو</h1><p>چطور MRI شانه را بخوانیم و آنچه دیده‌ایم گزارش کنیم؟</p>
      </header>
      <div className={s.spread}>
        <nav className={s.rail} aria-label="فصل‌های شانه پرو">
          <h2>فصل‌ها</h2>
          <div className={s.chapterList}>{chapters.map((c, i) => <button type="button" key={c.id} onClick={() => select(i)} aria-current={index === i ? 'step' : undefined}><span>{number(i + 1)}</span>{c.title}</button>)}</div>
          <label className={s.mobileNav}>فصل <select aria-label="انتخاب فصل" value={index} onChange={e => select(Number(e.target.value))}>{chapters.map((c, i) => <option value={i} key={c.id}>{number(i + 1)}. {c.title}</option>)}</select></label>
        </nav>
        <article className={s.article}>
          <h2 ref={heading} tabIndex={-1}>{chapter.question}</h2><p className={s.lead}>{chapter.lead}</p>
          <div key={chapter.id}>
            {chapter.frames && <AtlasViewer frames={chapter.frames} assetUrl={assetUrl} />}
            {chapter.notes && <dl className={s.notes}>{chapter.notes.map(([label, copy]) => <div key={label}><dt>{label}</dt><dd>{copy}</dd></div>)}</dl>}
            {chapter.check && <Check check={chapter.check} />}
            {chapter.id === 'cases' && <CaseBook assetUrl={assetUrl} />}
            {chapter.id === 'report' && <Report assetUrl={assetUrl} draft={draft} setDraft={setDraft} />}
          </div>
          <nav className={s.pager} aria-label="ورق زدن جزوه">
            <button type="button" disabled={index === 0} onClick={() => select(index - 1)}>→ فصل قبل</button>
            <span>{number(index + 1)} / {number(chapters.length)}</span>
            {index < chapters.length - 1 ? <button type="button" onClick={() => select(index + 1)}>فصل بعد ←</button> : <button type="button" onClick={() => select(0)}>بازگشت به آغاز</button>}
          </nav>
          <details className={s.details}><summary>منابع و منشأ تصاویر</summary>
            <p>مدل‌های سه‌بعدی و دو شبیه‌سازی MRI برای تمرین تشخیص ساختار با هوش مصنوعی ساخته شده‌اند. تصاویر بیماران برش‌های منتخب از پرونده‌های Radiopaedia هستند. نام پدیدآورنده و پیوند پرونده زیر هر تصویر آمده است.</p>
            <ul>{references.map(([label, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
          </details>
        </article>
      </div>
    </div>
  </main>
}
