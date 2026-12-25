import PracticeAccess from '@/components/PracticeAccess'
import { flashcardCatalog } from '@/lib/flashcardAccess'
import FlashcardLibrary from './FlashcardLibrary'

export default function Page() {
  return <PracticeAccess pathname="/flashcards" select={flashcardCatalog}>
    {(data, userId) => <FlashcardLibrary key={userId} {...data}/>}
  </PracticeAccess>
}
