import { MENISCUS_PDF_GAP_ADDENDUM } from '@/data/meniscusPdfGapAddendum'
import { lessonRestriction } from '@/lib/lessonRestriction'
import Lesson, { MemberChapters } from './Lesson'

export default async function Page() {
  const restriction = await lessonRestriction('/msk/knie/meniskus')
  const chapters = restriction ? null : Object.fromEntries(['mrt','grading','risstypen','discoider','therapie','lernvideo']
    .map(id => [id, <MemberChapters key={id} id={id} />]))
  return <Lesson restriction={restriction} chapters={chapters} evidence={MENISCUS_PDF_GAP_ADDENDUM.rootTear.evidence} />
}
