import { lessonRestriction } from '@/lib/lessonRestriction'
import Lesson, { MemberChapters } from './Lesson'

export default async function Page() {
  const restriction = await lessonRestriction('/thorax/kardio/myokardinfarkt-differentialdiagnosen')
  return <Lesson restriction={restriction}>
    {!restriction && <MemberChapters />}
  </Lesson>
}
