import test from 'node:test'
import assert from 'node:assert/strict'
import { KA2_MODES, WRITING } from './mobinEnglishKA2.js'

test('five topics and two new mock exams with unambiguous options', () => {
  assert.equal(KA2_MODES.length, 7)
  assert.equal(KA2_MODES.filter(m => m.kind === 'test').length, 2)
  const questions = KA2_MODES.flatMap(m => m.questions)
  assert.equal(new Set(questions.map(q => q.prompt)).size, 70)
  assert.equal(new Set(questions.map(q => q.id)).size, 70)
  for (const q of questions) {
    assert.ok(q.answer && q.explain && q.group)
    if (!q.options) continue
    assert.equal(q.options.length, 4)
    assert.equal(new Set(q.options.map(s => s.toLowerCase())).size, 4)
    assert.ok(q.options.includes(q.answer))
  }
  for (const w of WRITING) assert.ok(w.model && w.check && w.task)
})

test('every KA2 exercise has its own German task explanation', () => {
  const tasks = [...KA2_MODES.flatMap(mode => mode.questions), ...WRITING]
  assert.equal(new Set(tasks.map(task => task.info)).size, 72)
  for (const task of tasks) assert.ok(task.info?.trim().length > 20, task.id)
})
