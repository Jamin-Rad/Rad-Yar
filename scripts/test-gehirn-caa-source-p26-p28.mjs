import assert from 'node:assert/strict'
import fs from 'node:fs'
import { CAA_RADIOPAEDIA_CASES, CAA_REPORTS } from '../data/caaRadiopaedia.js'
import { CAA_CHAPTERS } from '../data/caaLesson.js'
import { CURRICULUM } from '../data/curriculum.js'
import { CAA_QUESTIONS, CAA_FLASHCARDS } from '../data/caaStudyBank.js'

const brain = CURRICULUM.find(subject => subject.id === 'gehirn')
const entry = brain.kapitel.flatMap(chapter => chapter.themen || []).find(topic => topic.id === 'caa')
assert.ok(entry, 'CAA curriculum entry exists')
assert.equal(entry.mcqLink, '/ueben/quiz?fach=gehirn&n=23&themen=caa', 'curriculum action matches the lesson MCQ count')
assert.equal(entry.flashcardLink, '/flashcards/caa')
assert.equal(entry.fallLink, '/faelle?thema=caa', 'curriculum retains the case selection flow')
for (const lang of ['de', 'en', 'fa']) {
  assert.equal(CAA_QUESTIONS[lang].length, 23, `${lang}: 23 localized CAA MCQs`)
  const questions = CAA_QUESTIONS[lang]
  const images = questions.filter(q => q.image)
  assert.equal(new Set(images.map(q => q.image.src)).size, 5)
  assert.equal(images.length, 5)
  assert.equal(questions.find(q => q.id.endsWith('caa-13')).correct, 'A')
  for (const q of images) {
    assert.ok(fs.existsSync('public' + q.image.src) && q.image.credit && q.image.sourceUrl)
    assert.ok(q.options.every(o => o.text && (o.id === q.correct || q.wrongExplanations[o.id])))
  }
  for (const {id} of CAA_RADIOPAEDIA_CASES) {
    assert.ok(CAA_REPORTS[id].findings[lang] && CAA_REPORTS[id].impression[lang])
  }
  assert.ok(CAA_QUESTIONS[lang].every(question => question.options.length === 4 && question.explanation), `${lang}: complete option/explanation schema`)
}
assert.equal(CAA_FLASHCARDS.length, 20)
assert.equal(new Set(CAA_FLASHCARDS.map(card => card.id)).size, 20)
for (const card of CAA_FLASHCARDS) {
  for (const lang of ["de", "en", "fa"]) assert.ok(card.front[lang] && card.answer[lang] && card.explanation[lang])
}
assert.ok(CAA_CHAPTERS.some(chapter => chapter.id === "ct-edinburgh"))
assert.ok(CAA_FLASHCARDS.every(card => !card.image))
assert.ok(CAA_CHAPTERS.some(chapter => chapter.id === 'fallbeispiele'))
assert.ok(fs.existsSync('app/gehirn/vaskulaer/caa/page.js'), 'CAA lesson route remains available')
console.log('CAA pp.26–28 wiring PASS: curriculum, 23-item localized MCQs, flashcards, case selection route and lesson page.')
