import test from 'node:test'
import assert from 'node:assert/strict'
import { ADC_LIMITS, adcRelation, scoreReference } from './reference.mjs'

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
