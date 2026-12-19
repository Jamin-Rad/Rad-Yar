import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import LessonInProgress from '@/components/LessonInProgress'
import { generateLessonMetadata } from '@/lib/lessonMetadata'
import { getLessonPreview } from '@/lib/lessonPreviews'

export const generateMetadata = generateLessonMetadata

export default async function LessonInProgressPage() {
  const pathname = (await headers()).get('x-radyar-pathname')
  const preview = getLessonPreview(pathname)
  if (!preview?.gated) notFound()
  return <>
    <Navbar />
    <LessonInProgress pathname={pathname} preview={preview} restriction={{ kind: 'sign_in' }} />
    <Footer />
  </>
}
