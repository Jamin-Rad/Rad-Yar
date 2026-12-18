'use client'

import { useLanguage } from '@/providers/LanguageProvider'
import SteatosisLesson from './SteatosisLesson'


export default function HepaticSteatosisPage() {
  const { lang } = useLanguage()
  return <SteatosisLesson lang={lang} />
}
