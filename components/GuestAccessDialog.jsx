'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { Icon } from './caa-reader/ReaderTools'
import styles from './GuestAccessDialog.module.css'

const messages = {
  de: {
    chapter: ['Weiterlesen mit RadYar Pro', 'Melde dich an, um die nächsten Kapitel zu öffnen. Du hast noch kein Konto? Die Registrierung ist kostenlos.'],
    marks: ['Deine persönliche Mitschrift', 'Mit deinem RadYar-Konto kannst du Text markieren, auf Bildern zeichnen und deine Notizen auf allen Geräten wiederfinden.'],
    progress: ['Deinen Lesestand speichern', 'Melde dich an, um gelesene Kapitel zu speichern und später an derselben Stelle weiterzulernen.'],
    practice: ['Dein Wissen testen', 'Melde dich an, um mit MCQs und Flashcards zu üben und deinen Fortschritt zu verfolgen.'],
    draft: ['Lektion in Arbeit', 'Mit RadYar Pro kannst du den Frühzugriff auf diese Lektion anfragen.'],
    join: 'Kostenlos registrieren', login: 'Anmelden', close: 'Schließen',
  },
  en: {
    chapter: ['Continue this lesson', 'Sign in to read the remaining chapters with RadYar Pro. Creating an account is free.'],
    marks: ['Make this lesson your own', 'Sign in to highlight text, draw on images and keep your notes in sync across devices.'],
    progress: ['Save your progress', 'Sign in to track the chapters you’ve read and pick up where you left off.'],
    practice: ['Test your knowledge', 'Sign in to practise with MCQs and flashcards and track your progress.'],
    draft: ['Lesson in progress', 'With RadYar Pro you can request early access to this lesson.'],
    join: 'Create a free account', login: 'Sign in', close: 'Close',
  },
  fa: {
    chapter: ['ادامهٔ مطالعه', 'برای خواندن فصل‌های بعدی با دسترسی Pro وارد رادیار شوید. ساخت حساب رایگان است.'],
    marks: ['جزوهٔ شخصی شما', 'با ورود به حساب خود می‌توانید متن را هایلایت کنید، روی تصاویر بکشید و یادداشت‌هایتان را در همهٔ دستگاه‌ها ببینید.'],
    progress: ['ذخیرهٔ پیشرفت مطالعه', 'وارد حساب خود شوید تا فصل‌های خوانده‌شده ذخیره شوند و بعداً مطالعه را از همین‌جا ادامه دهید.'],
    practice: ['دانشتان را بسنجید', 'برای تمرین با سؤال‌ها و فلش‌کارت‌ها و پیگیری پیشرفتتان وارد حساب خود شوید.'],
    draft: ['این درس در حال تکمیل است', 'با عضویت Pro می‌توانید برای مطالعهٔ این درس درخواست دسترسی زودهنگام بدهید.'],
    join: 'ساخت حساب رایگان', login: 'ورود', close: 'بستن',
  },
}

export default function GuestAccessDialog({ lang, path, prompt, onDismiss, children }) {
  const ref = useRef(null)
  const t = messages[lang] || messages.de
  const [title, body] = t[prompt.feature]
  const target = path + '?lang=' + lang + (prompt.id ? '#' + encodeURIComponent(prompt.id) : '')
  const params = '?lang=' + lang + '&redirect_url=' + encodeURIComponent(target)
  useEffect(() => {
    const dialog = ref.current
    const dismiss = () => { if (!dialog.open) onDismiss() }
    dialog.showModal()
    dialog.addEventListener('close', dismiss)
    return () => {
      dialog.removeEventListener('close', dismiss)
      dialog.close()
    }
  }, [])
  return <dialog ref={ref} className={styles.dialog}
    aria-labelledby={children ? 'learning-access-title' : 'guest-access-title'}
    aria-describedby={children ? undefined : 'guest-access-description'}
    onClick={event => { if (event.target === event.currentTarget) ref.current.close() }}>
    <div className={styles.content}>
      <button type="button" className={styles.close} aria-label={t.close} onClick={() => ref.current.close()}><Icon name="close" /></button>
      {children || <>
        <span className={styles.symbol}><Icon name={prompt.feature === 'marks' ? 'mark' : 'lock'} /></span>
        <h2 id="guest-access-title">{title}</h2>
        <p id="guest-access-description">{body}</p>
        <div className={styles.links}>
          <Link prefetch={false} href={'/sign-up' + params}>{t.join}</Link>
          <Link prefetch={false} href={'/sign-in' + params}>{t.login}</Link>
        </div>
      </>}
    </div>
  </dialog>
}
