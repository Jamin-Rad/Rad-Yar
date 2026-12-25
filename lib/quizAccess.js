import { QUESTION_BANK, MCQ_TOPIC_GROUPS, getQuestionsForIds, getQuestionSetRevision } from '../data/questions'
import { canonicalAssessmentId } from './assessmentIdentity'
import { assessmentAccess, assessmentPath } from './assessmentAccess'

// Resolve ownership from canonical German questions before looking up translations.
// General tags without a lesson (such as "abdomen") cannot grant access.
const rows = QUESTION_BANK.de.map(({ id, tags }) => ({
  id, tags, owners: tags.filter(tag => assessmentPath(tag)),
}))

function permitted(row, allowed) {
  return row.owners.length > 0 && row.owners.every(allowed)
}

export function quizCatalog(user) {
  const allowed = assessmentAccess(user)
  const questionTags = rows.filter(row => permitted(row, allowed)).map(row => row.owners)
  const available = new Set(questionTags.flat())
  const availableGroups = MCQ_TOPIC_GROUPS.map(group => ({
    ...group, topics: group.topics.filter(topic => available.has(topic.id)),
  })).filter(group => group.topics.length)
  return { availableGroups, questionTags }
}

function split(value) {
  return ((Array.isArray(value) ? value[0] : value) || '').split(',').filter(Boolean)
}

export function quizSelection(user, query) {
  const allowed = assessmentAccess(user)
  const topics = split(query.themen)
  const requested = split(query.fragen).map(canonicalAssessmentId)
  const wanted = new Set(requested.length ? requested : topics)
  const matching = rows.filter(row => requested.length ? wanted.has(row.id) : row.tags.some(tag => wanted.has(tag)))
  const ids = matching.filter(row => permitted(row, allowed)).map(row => row.id)
  if (!ids.length) {
    const denied = matching.flatMap(row => row.owners).find(id => !allowed(id))
      || topics.find(id => assessmentPath(id) && !allowed(id))
    if (denied) return { locked: assessmentPath(denied) }
  }
  const visible = new Set(ids)
  const selectedIds = requested.length ? requested.filter(id => visible.has(id)) : ids
  const localized = Object.fromEntries(['de', 'en', 'fa'].map(lang => [lang, getQuestionsForIds(ids, lang)]))
  const revision = getQuestionSetRevision(topics.filter(allowed), requested.length ? selectedIds : [])
  return { ids, selectedIds, localized, revision }
}
