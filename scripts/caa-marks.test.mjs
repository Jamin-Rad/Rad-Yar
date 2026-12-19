import test from 'node:test'
import { historyReducer, emptyHistory } from '../lib/caaHistory.mjs'
import assert from 'node:assert/strict'
import { colors, styles, parseMark, locate, matchingMark, undoRequest } from '../lib/caaMarks.mjs'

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
test('Reselecting a saved passage opens only the same occurrence, tab and chapter', () => {
  const block = { ...anchor, text: 'Die CAA betrifft auch CAA' }
  const saved = { ...mark, ...identity }
  const pick = changes => ({ ...mark, anchors: [{ ...anchor, ...changes }] })
  assert.equal(matchingMark(mark, [saved], [block]), saved)
  assert.equal(matchingMark(pick({offset:22}), [saved], [block]), null)
  assert.equal(matchingMark(pick({tabs:[0]}), [saved], [block]), null)
  assert.equal(matchingMark({...mark, chapter:'klinik'}, [saved], [block]), null)
  assert.equal(matchingMark(pick({quote:'CA'}), [saved], [block]), null)
})
test('Reselecting a passage works after its paragraph has moved', () => {
  const moved = { ...anchor, block:8, offset:13 }
  assert.equal(matchingMark({ ...mark, anchors:[moved] }, [mark],
    [{...moved, text:'Hinweis. Die CAA betrifft'}]), mark)
})

test('Undo a new highlight by its saved identity, without deleting another occurrence', () => {
  const {method,body} = undoRequest('add', {...identity,...mark})
  assert.equal(method,'DELETE')
  assert.deepEqual(parseMark(method,body),identity)
})
test('Undo an edit using the new revision and the old appearance and note', () => {
  const before = {...identity,...mark}
  const after = {...before,color:'rose',style:'double',note:'',revision:2}
  const {method,body} = undoRequest('edit',after,before)
  assert.equal(method,'PATCH')
  assert.deepEqual(parseMark(method,body),{...identity,revision:2,color:mark.color,style:mark.style,note:mark.note})
})
test('Undo a deletion recreates the note and anchors without reusing its id', () => {
  const {method,body} = undoRequest('delete', {...identity,...mark})
  assert.equal(method,'POST')
  assert.deepEqual(body,mark)
  assert.deepEqual(parseMark(method,body),mark)
})


test('Undo and redo across an edit and a restored deletion use the live id and revision', () => {
  const saved = {...identity,...mark}
  const edited = {...saved,note:'changed',revision:2}
  let h = emptyHistory
  for (const step of [{kind:'add',mark:saved},{kind:'edit',mark:edited,before:saved},{kind:'delete',mark:edited}]) {
    h = historyReducer(h,{type:'record',step})
  }
  const restored = {...edited,id:'e7a5a892-59c4-4622-8923-37d22ba8bf4f',revision:1}
  h = historyReducer(h,{type:'undo',row:restored})
  assert.deepEqual(h.undo.at(-1).mark,restored)
  const original = {...restored,note:mark.note,revision:2}
  h = historyReducer(h,{type:'undo',row:original})
  assert.deepEqual(h.undo.at(-1).mark,original)
  const step = h.redo.at(-1)
  assert.equal(undoRequest(step.kind,step.mark,step.before).body.note,'changed')
  h = historyReducer(h,{type:'redo',row:{...restored,revision:3}})
  assert.equal(h.redo.at(-1).mark.revision,3)
  h = historyReducer(h,{type:'record',step:{kind:'add',mark:saved}})
  assert.equal(h.redo.length,0)
})
test('Concurrent additions keep selection order and failed additions leave no history', () => {
  let h = emptyHistory
  for (const id of ['a','b','c']) h = historyReducer(h,{type:'record',step:{kind:'add',mark:{...mark,id}}})
  h = historyReducer(h,{type:'resolve',id:'b',row:identity})
  h = historyReducer(h,{type:'resolve',id:'a',row:null})
  assert.deepEqual(h.undo.map(s=>s.mark.id),[identity.id,'c'])
})

test('Point notes round-trip through the same account API without becoming text selections', () => {
  const point = {type:'point', surface:'figure',block:2, x:0.23,y:0.76,chapterX:0.35,chapterY:0.09,
    tabs:[1],heading:'Bild',visual:'vessel:1',tool:'vessel'}
  const saved = {...mark,anchors:[point]}
  assert.deepEqual(parseMark('POST',{...saved,anchors:[{...point,selector:'#foreign'}]}),saved)
  assert.equal(locate(point,[{...point,text:'Bild'}]),null)
  assert.deepEqual(parseMark('POST',undoRequest('delete',{...saved,...identity}).body),saved)
  assert.equal(parseMark('POST',{...saved,note:'  '}),null)
  assert.equal(parseMark('POST',{...saved,anchors:[point,anchor]}),null)
  for (const change of [{x:-0.001},{y:1.02},{x:NaN},{chapterX:'1'},{surface:'script'},{block:-1},{tabs:[NaN]}]) {
    assert.equal(parseMark('POST',{...saved,anchors:[{...point,...change}]}),null)
  }
})
