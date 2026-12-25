import test from 'node:test'
import assert from 'node:assert/strict'
import { branches, example, resolvePath, riskOf } from './score.mjs'

test('all eleven endpoints and their third questions match figure 7', () => {
  const paths = [
    ['no', 'persistent', 'margin', 'smooth', 1],
    ['no', 'plateau', 'margin', 'smooth', 2],
    ['no', 'persistent', 'margin', 'irregular', 3],
    ['no', 'washout', 'pattern', 'uniform', 4],
    ['no', 'plateau', 'margin', 'irregular', 5],
    ['yes', 'persistent', undefined, undefined, 6],
    ['yes', 'plateau', 'edema', 'absent', 7],
    ['no', 'washout', 'pattern', 'mixed', 8],
    ['yes', 'washout', 'edema', 'absent', 9],
    ['yes', 'plateau', 'edema', 'present', 10],
    ['yes', 'washout', 'edema', 'present', 11],
  ]
  assert.equal(branches.length, 6)
  for (const [root, curve, question, detail, expected] of paths) {
    const { branch, score } = resolvePath({ root, curve, detail })
    assert.equal(branch.question, question)
    assert.equal(score, expected)
    assert.equal(riskOf(score).tone, expected <= 4 ? 'low' : expected <= 7 ? 'medium' : 'high')
  }
})

test('incomplete or stale input cannot determine a score', () => {
  assert.equal(resolvePath(example).score, 5)
  assert.equal(resolvePath({ ...example, detail: 'smooth' }).score, 2)
  for (const answers of [{}, { root: 'yes' }, { ...example, root: 'yes' },
    { ...example, curve: 'washout' }, { root: 'no', curve: 'persistent' }]) {
    assert.equal(resolvePath(answers).score, undefined)
  }
  assert.equal(resolvePath({ root: 'yes', curve: 'persistent', detail: 'present' }).score, 6)
})
