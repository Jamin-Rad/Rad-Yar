import { lessonRestriction } from '@/lib/lessonRestriction'
import ArvcLesson, { MemberChapters } from './ArvcLesson'

export const metadata = {
  title: 'ACM & ARVC verstehen · Kardio-MRT | RadYar',
  description: 'ACM und ARVC verständlich erklärt: Formen, MRT-Workflow, echte Bildbeispiele, Diagnosekriterien nach ETF 2023 sowie wichtige Differenzialdiagnosen.',
}

export default async function Page() {
  const restriction = await lessonRestriction('/thorax/kardio/arvc')
  return <ArvcLesson restriction={restriction}>
    {!restriction && <MemberChapters />}
  </ArvcLesson>
}
