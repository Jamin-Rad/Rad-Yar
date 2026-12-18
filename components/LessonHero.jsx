"use client"

import Image from 'next/image'
import { Children, isValidElement } from 'react'

import { usePathname } from 'next/navigation'
import { LESSON_DESIGN_HEROES } from '@/data/lessonDesignHeroes'
import styles from './LessonHero.module.css'

const textContent = node => Children.toArray(node).map(child => typeof child === 'string' || typeof child === 'number' ? String(child) : isValidElement(child) ? textContent(child.props.children) : '').join(' ').replace(/\s+/g, ' ').trim()

export default function LessonHero({ title, imageSrc, imageAlt, imageClassName, titleClassName, visual, visualCaption, lang = 'de', lessonId }) {
  const pathname = usePathname()
  const altTitle = textContent(title)
  const altDescription = textContent(imageAlt || title)
  const designedImage = LESSON_DESIGN_HEROES[pathname]
  const source = designedImage || imageSrc
  const raster = Boolean(source && !source.endsWith('.svg'))
  return <div className={styles.hero} data-lesson-hero data-hero-topic={lessonId || pathname} lang={lang}>
    <h1 className={titleClassName}>{title}</h1>
    <figure className={styles.visual}>
      {raster ? <Image src={source} unoptimized={source.startsWith("/")} alt={designedImage && designedImage !== imageSrc ? (lang === 'fa' ? `تصویر مفهومی ${altTitle}` : lang === 'en' ? `Concept illustration: ${altTitle}` : `Schematische Illustration: ${altTitle}`) : altDescription} className={imageClassName} fill sizes="(max-width: 760px) 46vw, (max-width: 1428px) 39vw, 540px" priority data-designed-illustration={source?.startsWith('/educational/lesson-design/') ? 'true' : undefined} data-no-zoom /> : (visual || (source ? <Image src={source} alt={altDescription} fill sizes="(max-width: 760px) 160px, 525px" priority data-designed-illustration={source?.startsWith('/educational/lesson-design/') ? 'true' : undefined} data-no-zoom /> : null))}
      {!raster && visualCaption ? <figcaption className={styles.visualCaption}>{visualCaption}</figcaption> : null}
    </figure>
  </div>
}
