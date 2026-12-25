import { FLASHCARDS, FLASHCARD_TOPICS } from '../data/flashcards'
import { CONTRAST_GROUPS } from '../data/contrastGroups'
import { assessmentAccess, assessmentPath } from './assessmentAccess'

export function flashcardCatalog(user) {
  const allowed = assessmentAccess(user)
  return {
    topics: FLASHCARD_TOPICS.filter(topic => allowed(topic.id)),
    cards: FLASHCARDS.filter(card => allowed(card.topicId)).map(({ id, topicId }) => ({ id, topicId })),
  }
}

export function flashcardSelection(user, topicId) {
  const allowed = assessmentAccess(user)
  const group = CONTRAST_GROUPS.find(item => item.flashcardId === topicId)
  const ids = group?.topicIds || [topicId]
  const due = topicId === 'faellig'
  const cards = FLASHCARDS.filter(card => (due || ids.includes(card.topicId)) && allowed(card.topicId))
  if (!due && !cards.length) {
    const denied = ids.find(id => assessmentPath(id) && !allowed(id))
    if (denied) return { locked: assessmentPath(denied) }
  }
  const topic = FLASHCARD_TOPICS.find(item => item.id === topicId && allowed(item.id))
  return { cards, topic }
}
