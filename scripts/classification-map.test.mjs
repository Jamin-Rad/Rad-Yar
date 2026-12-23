import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { anatomyOrgans } from '../lib/referenceAnatomy.js'
import { views, targets, viewFor } from '../lib/classificationMap.js'

test('each selectable anatomical structure has a distinct WebP illustration', () => {
  const schemas = new Set()
  for (const { id } of anatomyOrgans) {
    if (id === 'oncology' || id === 'ct-density') continue
    const file = id === 'breast' ? 'breast-schema.webp' : 'organs/' + id + '.webp'
    const image = readFileSync(new URL('../public/images/classifications/' + file, import.meta.url))
    assert.equal(image.toString('ascii', 8, 12), 'WEBP', id)
    const data = image.toString('base64')
    assert.ok(!schemas.has(data), id)
    schemas.add(data)
  }
})

test('each mapped structure has a visible label and an anchor inside its view', () => {
  const mapped = new Set()
  for (const { top, size, width = size, left, right } of Object.values(views)) {
    for (const side of [left, right]) {
      let previous = 0
      for (const [id, y] of side) {
        mapped.add(id)
        assert.ok(y > previous && y < 100, id)
        previous = y
        const [cx, cy] = side === left ? targets[id][0] : targets[id].at(-1)
        assert.ok(Math.abs(cx - 443.5) < width / 2 && cy > top && cy < top + size, id)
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

test('overview fits the full image and exposes paired breast and leg targets', () => {
  const { top, size, width, left, right } = views.overview
  assert.ok(top <= 0 && top + size >= 1774 && width >= 887)
  for (const id of ['breast', 'knee', 'ankle']) {
    assert.ok([...left,...right].some(([key]) => key === id))
    assert.equal(targets[id].length, 2)
    assert.equal(viewFor(id), 'overview')
  }
})
