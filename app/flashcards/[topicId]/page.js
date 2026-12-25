import PracticeAccess from '@/components/PracticeAccess'
import { flashcardSelection } from '@/lib/flashcardAccess'
import FlashcardReview from './FlashcardReview'

export default async function Page({ params }) {
  const { topicId } = await params
  return <PracticeAccess pathname={'/flashcards/' + topicId} select={user => flashcardSelection(user, topicId)}>
    {(data, userId) => <FlashcardReview key={userId + topicId} topicId={topicId} {...data}/>}
  </PracticeAccess>
}
