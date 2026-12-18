import test from 'node:test'
import assert from 'node:assert/strict'
import { colors, styles, parseMark, locate } from '../lib/caaMarks.mjs'

const anchor = {
  quote: 'CAA', block: 1, offset: 4, before: 'Die ', after: ' betrifft',
  tool: 'vessel', tabs: [1], heading: 'Pathologie', visual: 'vessel:1',
}
const mark = { chapter: 'grundlagen', style: 'highlight', color: 'mint', note: 'یادداشت', anchors: [anchor] }
const identity = { id: 'cab27991-c0da-4a65-a716-e7f391256a11', revision: 1 }

test('Only annotation fields can be created, never an account, language or revision', () => {
  for (const style of styles) for (const color of colors) {
    const input = { ...mark, style, color }
    assert.deepEqual(parseMark('POST', { ...input, ...identity, user_id: 'other', lang: 'en', lesson: 'other' }), input)
  }
})
test('Edits keep the original anchor and require a revision', () => {
  const update = { ...identity, ...mark }
  assert.deepEqual(parseMark('PATCH', update), { ...identity, style: mark.style, color: mark.color, note: mark.note })
  assert.deepEqual(parseMark('DELETE', update), identity)
  for (const method of ['PATCH', 'DELETE']) {
    assert.equal(parseMark(method, { ...update, revision: 0 }), null)
    assert.equal(parseMark(method, { ...update, id: 'invalid' }), null)
  }
})
test('Invalid marks and excessive payloads are rejected', () => {
  for (const field of [
    { anchors: [] }, { anchors: [{ ...anchor, tabs: [-1] }] }, { anchors: [{ ...anchor, quote: ' ' }] },
    { anchors: Array(25).fill(anchor) }, { anchors: Array(2).fill({ ...anchor, quote: 'a'.repeat(1501) }) },
    { chapter: 'foreign' }, { style: 'other' }, { color: 'black' }, { note: 'a'.repeat(1501) },
  ]) assert.equal(parseMark('POST', { ...mark, ...field }), null)
})
test('Text and context take priority after the lesson layout or introductory text changes', () => {
  const original = { ...anchor, text: 'Das CAA Risiko' }
  const moved = { ...anchor, block: 7, text: 'Hinweis. Die CAA betrifft' }
  assert.deepEqual(locate(anchor, [original, moved]), { block: moved, at: 13, score: 8 })
})
test('Identical text on another tab, removed content and ambiguous matches stay unmarked', () => {
  const current = { ...anchor, text: 'Die CAA betrifft' }
  assert.equal(locate(anchor, [{ ...current, tabs: [0] }]), null)
  assert.equal(locate(anchor, [{ ...current, text: 'Die Krankheit betrifft' }]), null)
  assert.equal(locate(anchor, [{ ...current, block: 2 }, { ...current, block: 3 }]), null)
})
