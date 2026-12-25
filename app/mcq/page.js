import PracticeAccess from '@/components/PracticeAccess'
import { quizCatalog } from '@/lib/quizAccess'
import McqPicker from './McqPicker'

export default function Page() {
  return <PracticeAccess pathname="/mcq" select={quizCatalog}>
    {(data, userId) => <McqPicker key={userId} availableIds={[...new Set(data.questionTags.flat())]}/>}
  </PracticeAccess>
}
