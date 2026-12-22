import test from 'node:test'
import assert from 'node:assert/strict'
import { anatomyOrgans } from '../lib/referenceAnatomy.js'
import { views, targets, viewFor } from '../lib/classificationMap.js'

test('each mapped structure has a visible label and an anchor inside its view', () => {
  const mapped = new Set()
  for (const { top, size, left, right } of Object.values(views)) {
    for (const side of [left, right]) {
      let previous = 0
      for (const [id, y] of side) {
        mapped.add(id)
        assert.ok(y > previous && y < 100, id)
        previous = y
        const [cx, cy] = side === left ? targets[id][0] : targets[id].at(-1)
        assert.ok(Math.abs(cx - 443.5) < size / 2 && cy > top && cy < top + size, id)
      }
    }
  }
  assert.deepEqual(mapped, new Set(Object.keys(targets)))
  assert.deepEqual(mapped, new Set(anatomyOrgans.map(o => o.id)
    .filter(id => !['prostate', 'oncology', 'ct-density'].includes(id))))
  assert.equal(viewFor('prostate'), 'pelvis')
  for (const id of mapped) {
    const view = views[viewFor(id)]
    assert.ok([...view.left,...view.right].some(([key]) => key === id))
  }
})
