import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { getKapitel } from '../data/curriculum.js'
import { getContentStatus } from '../data/lessonStatus.js'
import { FLASHCARDS } from '../data/flashcards.js'
import { getQuestionsForIds, shuffleQuestionIds } from '../data/questions.js'
import { schulterProTopics, SCHULTER_PRO_PATH, schulterProTopicId } from '../data/schulterProTopics.js'
import { chapters } from '../app/msk/schulter-pro/chapters.js'
import { cases } from '../app/msk/schulter-pro/practice.js'
import { lessonAssessmentActions } from '../lib/lessonAssessmentLinks.js'

const original = getKapitel('msk', 'msk-schulter')
const pro = getKapitel('msk', 'msk-schulter-pro')
assert.equal(original.title.de, '11. Schulter')
assert.ok(original.themen.some(topic => topic.id === 'rotatorenmanschette'))
assert.ok(original.themen.every(topic => topic.course !== 'schulter-pro'))
assert.equal(pro.title.de, 'Schulter Pro')
assert.deepEqual(pro.themen, schulterProTopics)
assert.deepEqual(schulterProTopics.map(topic => topic.id), chapters.map(chapter => schulterProTopicId(chapter.id)))
chapters.forEach((chapter, index) => {
  const topic = schulterProTopics[index]
  const url = new URL(topic.link, 'http://localhost')
  assert.deepEqual([url.pathname, url.search, url.hash], [SCHULTER_PRO_PATH, '?lang=de', '#' + chapter.id])
  assert.equal(getContentStatus(topic), 'complete')
  assert.equal(chapter.title, topic.title.de)
  assert.ok(!/[\u0600-\u06ff]/u.test(chapter.title + chapter.question + chapter.lead))
})

for (const frame of [...chapters, ...cases].flatMap(item => item.frames || [])) {
  assert.ok(existsSync(new URL('../public' + frame.src, import.meta.url)), frame.src)
  if (frame.category === 'patient') assert.ok(frame.credit && frame.url, frame.src)
}

const { mcq, flashcards } = lessonAssessmentActions(SCHULTER_PRO_PATH, 'de')
const quiz = new URL(mcq.href, 'http://localhost')
const deck = new URL(flashcards.href, 'http://localhost')
assert.equal(quiz.pathname, '/ueben/quiz')
assert.equal(quiz.searchParams.get('themen'), 'schulter-pro')
assert.equal(deck.pathname, '/flashcards/schulter-pro')
for (const url of [quiz, deck]) {
  assert.equal(url.searchParams.get('lang'), 'de')
  assert.equal(url.searchParams.get('from'), SCHULTER_PRO_PATH + '?lang=de')
}
const ids = shuffleQuestionIds(['schulter-pro'], Number(quiz.searchParams.get('n')))
const questions = getQuestionsForIds(ids, 'de')
assert.equal(new Set(ids).size, 24)
assert.equal(questions.length, 24)
for (const q of questions) {
  assert.equal(q.options.length, 4)
  assert.ok(q.options.some(option => option.id === q.correct))
  assert.equal(Object.keys(q.wrongExplanations).length, 3)
}
const cards = FLASHCARDS.filter(card => card.topicId === 'schulter-pro')
assert.equal(new Set(cards.map(card => card.id)).size, 24)
assert.ok(cards.every(card => card.front.de && card.answer.de))
console.log('Schulter Pro: curricular entry, chapter targets, clinical images, native MCQ and flashcards verified.')
