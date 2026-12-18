'use client'

import PublicFirstChapter from './PublicFirstChapter'
import LessonRevision from '@/components/LessonRevision'
import LessonSurface from './lesson-template/LessonSurface'
import Image from 'next/image'
import { useLanguage } from '@/providers/LanguageProvider'
import styles from './LessonPublicPreview.module.css'

const labels = {
  de: ['Lektionsvorschau', 'In dieser Lektion', 'Vollständige Lektion und Übungen'],
  en: ['Lesson preview', 'In this lesson', 'Full lesson and exercises'],
  fa: ['پیش‌نمایش درس', 'در این درس', 'درس کامل و تمرین‌ها'],
}

export default function LessonPublicPreview({ preview, chapter, children }) {
  const { lang } = useLanguage()
  const [eyebrow, contents, locked] = labels[lang] || labels.de
  const pick = copy => copy?.[lang] || copy?.de || copy?.en || copy?.fa
  const title = pick(preview.title)
  const excerpt = pick(preview.excerpt)
  const imageCredit = preview.imageCredit
  const sizedImage = preview.imageSize
  const Surface = chapter ? LessonSurface : 'main'
  const first = { de: 'Erstes Kapitel · Kostenlos lesen', en: 'First chapter · Free to read', fa: 'سرفصل اول · مطالعهٔ رایگان' }
  return <Surface className={styles.preview} lang={lang} dir={lang === 'fa' ? 'rtl' : 'ltr'}>
    <article className={styles.article}>
      <div>
        <p className={styles.eyebrow}>{chapter ? first[lang] : eyebrow}</p>
        <h1>{title}</h1>
        <div className={styles.byline}>
          <img src="/meniskus/dr-zia.svg" width="104" height="32" alt="Dr. Zia" data-no-zoom />
          {chapter && <LessonRevision path={chapter.path} lang={lang} />}
        </div>
        {!chapter && excerpt && <p className={styles.excerpt} lang={preview.excerpt[lang] ? lang : 'de'}>{excerpt}</p>}
        {!chapter && !!preview.headings?.length && <>
          <h2>{contents}</h2>
          <ul>{preview.headings.map((heading, index) => <li key={index}>{pick(heading)}</li>)}</ul>
        </>}
      </div>
      {preview.image && <figure className={sizedImage ? styles.sizedFigure : styles.figure}>
        <Image src={preview.image} unoptimized={preview.image.startsWith("/")} alt={pick(preview.imageAlt) || title} {...(sizedImage || { fill: true })} sizes="(max-width: 700px) 90vw, 400px" priority data-no-zoom={imageCredit ? true : undefined} />
        {imageCredit && <figcaption dir="ltr"><a href={imageCredit.href}>{imageCredit.label}</a><span aria-hidden="true"> · </span><a href={imageCredit.licenseHref}>{imageCredit.license}</a></figcaption>}
      </figure>}
    </article>
    {chapter && <PublicFirstChapter {...chapter} />}
    <section className={styles.locked} aria-label={locked}>
      <div className={styles.fade} aria-hidden="true"><i/><i/><i/></div>
      {children}
    </section>
  </Surface>
}
