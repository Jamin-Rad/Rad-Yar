import { lessonRestriction } from '@/lib/lessonRestriction'
import Lesson, { MemberChapters } from './Lesson'

export default async function Page() {
  const restriction = await lessonRestriction('/mamma/bildgebung/mammographie/verkalkungen')
  return <Lesson restriction={restriction}>
    {!restriction && <MemberChapters />}
  </Lesson>
}
