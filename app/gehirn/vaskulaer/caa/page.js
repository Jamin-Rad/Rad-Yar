import { lessonRestriction } from '@/lib/lessonRestriction'
import { CAA_CHAPTERS } from '@/data/caaOutline'
import Lesson, { MemberChapters } from './Lesson'

export default async function Page() {
  const restriction = await lessonRestriction('/gehirn/vaskulaer/caa')
  const chapters = restriction ? null : Object.fromEntries(CAA_CHAPTERS.slice(1).filter(chapter => !chapter.emphasis)
    .map(({ id }) => [id, <MemberChapters key={id} id={id} />]))
  return <Lesson restriction={restriction} chapters={chapters} />
}
