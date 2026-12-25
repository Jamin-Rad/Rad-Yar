import PracticeAccess from '@/components/PracticeAccess'
import { quizCatalog } from '@/lib/quizAccess'
import QuizPicker from './QuizPicker'

export default function Page() {
  return <PracticeAccess pathname="/ueben" select={quizCatalog}>
    {(data, userId) => <QuizPicker key={userId} {...data}/>}
  </PracticeAccess>
}
