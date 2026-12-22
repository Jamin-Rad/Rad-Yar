import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { QUESTION_BANK } from '../data/questions.js'
import { FLASHCARDS } from '../data/flashcards.js'
import { routeCoverage } from '../data/assessmentQuality/mammaCoverage.js'
import { lessonContent } from '../app/mamma/bildgebung/mrt/basics/content.js'
import { lessonAssessmentActions } from '../lib/lessonAssessmentLinks.js'
import { canonicalAssessmentId } from '../lib/assessmentIdentity.js'

const topic = 'mamma-mrt-basics'
const { route, learningGoals } = routeCoverage.find(entry => entry.topicId === topic)
const cards = FLASHCARDS.filter(card => card.topicId === topic)
const expected = new Set(learningGoals.flatMap(goal => goal.questionIds))
const keys = new Map()
const valid = value => assert.ok(typeof value === 'string' && value.trim())
assert.equal(cards.length, 26)
assert.deepEqual(new Set(cards.map(card => card.id)), new Set(learningGoals.flatMap(goal => goal.cardIds)))
for (const lang of ['de', 'en', 'fa']) {
  const pool = QUESTION_BANK[lang].filter(q => q.tags.includes(topic))
  const actions = lessonAssessmentActions(route, lang)
  assert.equal(pool.length, 20)
  assert.equal(Number(new URL(actions.mcq.href, 'https://rad-yar.com').searchParams.get('n')), pool.length)
  assert.deepEqual(new Set(pool.map(q => canonicalAssessmentId(q.id))), expected)
  assert.equal(new Set(pool.map(q => q.question)).size, pool.length)
  assert.equal(new Set(cards.map(card => card.front[lang])).size, cards.length)
  assert.equal(lessonContent(lang).sections.some(section => section.id === 'technik'), false)
  for (const card of cards) {
    for (const field of ['category', 'front', 'answer', 'explanation']) valid(card[field][lang])
  }
  for (const q of pool) {
    const id = canonicalAssessmentId(q.id)
    if (lang === 'de') keys.set(id, q.correct)
    assert.equal(q.correct, keys.get(id))
    assert.equal(q.options.length, 4)
    assert.equal(new Set(q.options.map(option => option.text)).size, 4)
    assert.ok(q.options.some(o => o.id === q.correct))
    assert.equal(Object.keys(q.wrongExplanations).length, 3)
    valid(q.question)
    valid(q.explanation)
    valid(q.source)
    for (const option of q.options) {
      valid(option.text)
      if (option.id !== q.correct) valid(q.wrongExplanations[option.id])
    }
  }
  const images = pool.filter(q => q.image)
  assert.equal(images.length, 2)
  for (const {image} of images) {
    assert.ok(existsSync('public' + image.src))
    valid(image.alt)
    const [x,y,w,h] = image.panel.viewBox.split(' ').map(Number)
    assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x+w <= image.panel.width && y+h <= image.panel.height)
  }
}
console.log('Breast MRI Basics: 20 MCQs, two clinical panels and 26 cards in DE/EN/FA passed.')
