import PracticeAccess from '@/components/PracticeAccess'
import { quizSelection } from '@/lib/quizAccess'
import QuizClient from './QuizClient'

export default async function Page({ searchParams }) {
  const query = await searchParams || {}
  return <PracticeAccess pathname="/ueben/quiz" select={user => quizSelection(user, query)}>
    {(data, userId) => <QuizClient key={userId} bank={data}/>}
  </PracticeAccess>
}
