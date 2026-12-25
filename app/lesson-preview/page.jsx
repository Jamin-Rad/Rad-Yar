import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import LearningAccessPanel from '@/components/LearningAccessPanel'
import { isEarlyLesson } from '@/lib/earlyLessonAccess'
import { lessonRestriction } from '@/lib/lessonRestriction'

export const metadata = { title: 'RadYar', robots: { index: false, follow: false } }

export default async function LessonInProgressPage() {
  const pathname = (await headers()).get('x-radyar-pathname')
  if (!isEarlyLesson(pathname)) notFound()
  const restriction = await lessonRestriction(pathname, true)
  if (!restriction) notFound()
  return <>
    <Navbar />
    <LearningAccessPanel pathname={pathname} {...restriction} />
    <Footer />
  </>
}
