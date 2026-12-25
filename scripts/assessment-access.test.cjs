process.env.TSX_TSCONFIG_PATH = require('node:path').resolve(__dirname, '../jsconfig.json')
require('tsx/cjs')
const test = require('node:test')
const assert = require('node:assert/strict')
const { assessmentPath, assessmentAccess } = require('../lib/assessmentAccess')
const { canonicalAssessmentId } = require('../lib/assessmentIdentity')
const { quizSelection, quizCatalog } = require('../lib/quizAccess')
const { flashcardSelection, flashcardCatalog } = require('../lib/flashcardAccess')
const { catalog } = require('../lib/kartino/catalog')
const { QUESTION_BANK } = require('../data/questions')
const { FLASHCARDS } = require('../data/flashcards')
const { CONTRAST_GROUPS } = require('../data/contrastGroups')
const inventory = require('../data/lessonRevisionIndex.json')
const { isEarlyLesson } = require('../lib/earlyLessonAccess')
const member = (...earlyAccessPaths) => ({ createdAt: 0, publicMetadata: {
  subscription: { status: 'active' }, learningAccess: { earlyAccessPaths },
} })
const topic = 'mamma-mrt-kaiser-score'
const path = '/mamma/bildgebung/mrt/kaiser-score'
const questions = QUESTION_BANK.de
const question = questions.find(q => q.tags.includes(topic))

test('all questions and cards resolve to lessons, and every early topic requires its own grant', () => {
  const topics = new Set(FLASHCARDS.map(card => card.topicId))
  for (const q of questions) {
    const owners = q.tags.filter(tag => assessmentPath(tag))
    assert.ok(owners.length, q.id)
    owners.forEach(id => topics.add(id))
  }
  const basic = assessmentAccess(member())
  const single = assessmentAccess(member(path))
  assert.equal(single('unknown-topic'), false)
  for (const id of topics) {
    const route = assessmentPath(id)
    assert.ok(Object.hasOwn(inventory, route), id)
    assert.equal(basic(id), !isEarlyLesson(route), id)
    assert.equal(single(id), !isEarlyLesson(route) || route === path, id)
  }
})

test('direct links and translated question IDs cannot use another lesson as permission', () => {
  const expired = member(path)
  expired.publicMetadata.subscription.status = 'expired'
  for (const user of [null, member(), expired, member('/thorax/kardio/arvc')]) {
    assert.equal(flashcardSelection(user, topic).locked, path)
    assert.equal(quizSelection(user, { themen: topic }).locked, path)
    for (const lang of ['de', 'fa', 'en']) {
      const fragen = question.id.replace('-de-', '-' + lang + '-')
      assert.equal(quizSelection(user, { fragen, themen: 'arvc', from: '/thorax/kardio/arvc' }).locked, path)
    }
  }
  assert.ok(flashcardSelection(member(path), topic).cards.length)
  assert.ok(quizSelection(member(path), { themen: topic }).ids.includes(question.id))
})

test('mixed sets only serialize authorized questions in each language', () => {
  const fragen = questions.map(q => q.id).join(',')
  for (const user of [member(), member(path), member('*')]) {
    const allowed = assessmentAccess(user)
    const expected = questions.filter(q => q.tags.filter(tag => assessmentPath(tag)).every(allowed))
    const result = quizSelection(user, { fragen })
    assert.deepEqual(result.selectedIds, expected.map(q => q.id))
    for (const lang of ['de', 'en', 'fa']) {
      assert.deepEqual(result.localized[lang].map(q => canonicalAssessmentId(q.id)), result.selectedIds)
    }
    assert.equal(quizCatalog(user).questionTags.length, expected.length)
  }
  const mixed = quizSelection(member(), { themen: 'arvc,' + topic })
  assert.ok(mixed.ids.length && !mixed.ids.includes(question.id))
})

test('library, due review, grouped decks and mobile sync filter before returning cards', () => {
  const progress = Object.fromEntries(FLASHCARDS.map(c => [c.id, {}]))
  for (const user of [member(), member(path), member('*')]) {
    const allowed = assessmentAccess(user)
    const expected = FLASHCARDS.filter(c => allowed(c.topicId))
    const ids = cards => cards.map(c => c.id).sort()
    assert.deepEqual(ids(flashcardCatalog(user).cards), ids(expected))
    assert.deepEqual(ids(flashcardSelection(user, 'faellig').cards), ids(expected))
    assert.deepEqual(ids(catalog(user, 'fa', progress).decks.flatMap(d => d.cards)), ids(expected))
    for (const group of CONTRAST_GROUPS) {
      const result = flashcardSelection(user, group.flashcardId)
      assert.deepEqual(ids(result.cards || []), ids(expected.filter(c => group.topicIds.includes(c.topicId))))
    }
  }
})
