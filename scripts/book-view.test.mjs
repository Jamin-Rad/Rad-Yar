import test from 'node:test'
import assert from 'node:assert/strict'
import { pageForRect, spreadStart, mappedQuestions } from '../components/book-view/pagination.mjs'
import { BOOK_VIEW_PILOTS, BOOK_QUESTION_MAPPINGS, questionIdsForSection } from '../components/book-view/pilots.js'
import { CAA_QUESTIONS } from '../data/caaStudyBank.js'
import { CAA_CHAPTERS } from '../data/caaLesson.js'
import { composeSemanticSlides } from '../components/book-view/semanticSlides.mjs'
import { swipeAxis, swipeStep } from '../components/book-view/touchNavigation.mjs'

test('page geometry handles LTR, RTL, gutters and subpixel roundoff', () => {
  assert.equal(pageForRect({ left: 40 }, { left: 40 }, 564), 0)
  assert.equal(pageForRect({ left: 604 }, { left: 40 }, 564), 1)
  assert.equal(pageForRect({ left: 1167.7 }, { left: 40 }, 564), 2)
  assert.equal(pageForRect({ right: 1060 }, { right: 1060 }, 564, true), 0)
  assert.equal(pageForRect({ right: 496 }, { right: 1060 }, 564, true), 1)
  assert.equal(pageForRect({}, {}, 0), 0)
})
test('spread navigation never skips the last odd page or leaves the book', () => {
  assert.equal(spreadStart(99, 2, 7), 6)
  assert.equal(spreadStart(5, 2, 7), 4)
  assert.equal(spreadStart(-1, 2, 7), 0)
  assert.equal(spreadStart(99, 1, 7), 6)
  assert.equal(spreadStart(2, 2, 1), 0)
})
test('only the five contrast-media lessons are enabled', () => {
  assert.deepEqual([...BOOK_VIEW_PILOTS].sort(), ['kontrastmittel-roentgen', 'kontrastmittel-mrt', 'kontrastmittel-nierenfunktion', 'kontrastmittel-schwangerschaft', 'ref-kontrastmittel-ultraschall'].sort())
  assert.deepEqual(questionIdsForSection('another-lesson', 'grundlagen', 'de'), [])
  assert.deepEqual(questionIdsForSection('caa', 'unknown-section', 'de'), [])
})
test('CAA chapters have no presentation checkpoints in any language', () => {
  assert.equal(BOOK_QUESTION_MAPPINGS.caa, undefined)
  for (const lang of ['de', 'en', 'fa']) {
    for (const chapter of CAA_CHAPTERS) {
      assert.deepEqual(questionIdsForSection('caa', chapter.id, lang), [])
    }
  }
})
test('enabled checkpoints have one to three distinct localized question IDs', () => {
  for (const lesson of BOOK_VIEW_PILOTS) {
    for (const lang of ['de', 'en', 'fa']) {
      const seen = new Set()
      for (const section of Object.keys(BOOK_QUESTION_MAPPINGS[lesson])) {
        const ids = questionIdsForSection(lesson, section, lang)
        assert.ok(ids.length >= 1 && ids.length <= 3)
        for (const id of ids) {
          assert.ok(id.includes(`-${lang}-`))
          assert.ok(!seen.has(id))
          seen.add(id)
        }
      }
    }
  }
})
test('unmapped, missing and invalid questions are skipped without inventing replacements', () => {
  const bank = CAA_QUESTIONS.en
  assert.deepEqual(mappedQuestions(bank), [])
  assert.deepEqual(mappedQuestions(bank, ['does-not-exist']), [])
  assert.deepEqual(mappedQuestions([{ ...bank[0], correct: 'missing' }], [bank[0].id]), [])
  assert.equal(mappedQuestions(bank, [bank[0].id, bank[0].id]).length, 1)
  assert.equal(mappedQuestions(bank, bank.map(question => question.id), 99).length, 3)
})

// No dimensions or lesson IDs enter the topic planner.
const item = (id, kind = 'content') => ({ id, kind })
const group = (...children) => ({ kind: 'group', children })
const ids = slides => slides.map(slide => slide.map(node => node.id))
test('headings, introductions, tools and explanatory notes stay together in source order', () => {
  const tree = [group(item('chapter', 'heading'), group(item('topic', 'heading'), item('intro'), item('diagram', 'tool'), item('note'), item('comparison', 'tool'), item('explanation')), group(item('next topic', 'heading'), item('next tool', 'tool')), item('mark read'))]
  assert.deepEqual(ids(composeSemanticSlides(tree)), [
    ['chapter', 'topic', 'intro', 'diagram', 'note'], ['comparison', 'explanation'], ['next topic', 'next tool', 'mark read'],
  ])
})
test('each MCQ is isolated even between nested topic groups and following content', () => {
  const tree = [group(item('heading', 'heading'), item('lecture'), item('q1', 'question'), item('q2', 'question')), item('following'), group(item('q3', 'question')), item('references', 'standalone')]
  assert.deepEqual(ids(composeSemanticSlides(tree)), [['heading', 'lecture'], ['q1'], ['q2'], ['following'], ['q3'], ['references']])
  for (const slide of composeSemanticSlides(tree)) if (slide.some(node => node.kind === 'question')) assert.equal(slide.length, 1)
})
test('explicit subsection boundaries stay separate and no heading is orphaned', () => {
  assert.deepEqual(ids(composeSemanticSlides([group(item('chapter', 'heading'), item('intro'), group(item('A', 'heading'), item('A text')), group(item('B', 'heading'), item('B list')))])), [['chapter', 'intro', 'A', 'A text'], ['B', 'B list']])
})
test('a long topic remains complete instead of fragmenting to fill viewport space', () => {
  const nodes = [item('heading', 'heading'), ...Array.from({ length: 100 }, (_, i) => item('paragraph-' + i))]
  const slides = composeSemanticSlides(nodes)
  assert.equal(slides.length, 1)
  assert.deepEqual(slides.flat(), nodes)
})
test('ordinary heading-led prose also creates topic slides without special component markers', () => {
  assert.deepEqual(ids(composeSemanticSlides([item('A', 'heading'), item('A prose'), item('B', 'heading'), item('B prose')])), [['A', 'A prose'], ['B', 'B prose']])
})
test('touch navigation distinguishes reading, diagonal motion and intentional horizontal swipes', () => {
  assert.equal(swipeAxis(5, 8), null)
  assert.equal(swipeAxis(12, 2), 'horizontal')
  assert.equal(swipeAxis(8, 30), 'vertical')
  assert.equal(swipeAxis(30, 28), 'vertical')
  assert.equal(swipeStep(-80, 4, 350), 1)
  assert.equal(swipeStep(80, 4, 350), -1)
  assert.equal(swipeStep(-80, 4, 350, true), -1)
  assert.equal(swipeStep(80, 4, 350, true), 1)
})
test('taps, short drags, diagonal gestures and slow selections never turn a slide', () => {
  assert.equal(swipeStep(0, 0, 100), 0)
  assert.equal(swipeStep(30, 3, 250), 0)
  assert.equal(swipeStep(70, 65, 350), 0)
  assert.equal(swipeStep(5, 120, 300), 0)
  assert.equal(swipeStep(90, 2, 1600), 0)
})
