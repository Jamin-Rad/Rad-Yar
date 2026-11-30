import test from 'node:test'
import assert from 'node:assert/strict'
import { ADC_LIMITS, adcRelation, resolvePath, scoreReference } from './reference.mjs'

test('all 11 web decision paths reproduce the native Kaiser scores', () => {
  const cases = [
    ['no', 'persistent', 'margin', 'circumscribed'],
    ['no', 'plateau', 'margin', 'circumscribed'],
    ['no', 'persistent', 'margin', 'irregular'],
    ['no', 'washout', 'enhancement', 'homogeneous'],
    ['no', 'plateau', 'margin', 'irregular'],
    ['yes', 'persistent'],
    ['yes', 'plateau', 'edema', 'absent'],
    ['no', 'washout', 'enhancement', 'heterogeneous'],
    ['yes', 'washout', 'edema', 'absent'],
    ['yes', 'plateau', 'edema', 'present'],
    ['yes', 'washout', 'edema', 'present'],
  ]
  assert.deepEqual(resolvePath({ quality: 'qualityNo' }), { qualityIssue: true })
  for (const [index, [root, curve, question, answer]] of cases.entries()) {
    const answers = { quality: 'qualityYes', root, curve }
    if (question) {
      assert.deepEqual(resolvePath(answers), { question })
      answers[question] = answer
    }
    assert.deepEqual(resolvePath(answers), { score: index + 1 })
  }
})

test('the published reference covers all 11 scores and rejects invalid scores', () => {
  assert.deepEqual(Array.from({ length: 11 }, (_, i) => scoreReference(i + 1).label), [
    ...Array(4).fill('BI-RADS 2/3'), ...Array(3).fill('BI-RADS 4'), ...Array(4).fill('BI-RADS 5'),
  ])
  for (const invalid of [0, 12, 5.5, null, '6']) assert.equal(scoreReference(invalid), null)
})

test('ADC selection distinguishes exact equality and rejects off-grid values', () => {
  const { min, max, step, cutoff } = ADC_LIMITS
  for (let value = min; value <= max; value += step) {
    assert.equal(adcRelation(value), value === cutoff ? 'at' : value < cutoff ? 'below' : 'above')
  }
  for (const invalid of [min - step, cutoff - 1, cutoff + 1, max + step, '150', NaN]) {
    assert.equal(adcRelation(invalid), null)
  }
})
