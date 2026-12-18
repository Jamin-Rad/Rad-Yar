'use client'
import { useLanguage } from '@/providers/LanguageProvider'
import HaemangiomaLesson from './LessonContent'
export default function LeberHaemangiomPage() {
  const { lang } = useLanguage()
  return <HaemangiomaLesson lang={lang}/>
}
