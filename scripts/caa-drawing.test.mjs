import test from 'node:test'
import assert from 'node:assert/strict'
import { addPoint, cloudBox, drawingPath, limit, tools } from '../lib/caaDrawing.mjs'
import { parseBatch } from '../lib/caaMarks.mjs'

const anchor = {
  type:'drawing', kind:'arrow', surface:'figure', block:1, x:.5, y:.2,
  chapterX:.2, chapterY:.4, heading:'Fall', visual:'case:46082:6', tool:'cases',
  tabs:[0], size:[300,340], points:[[0,0],[-45,42]],
}
const row = {
  id:'cafebabe-1234-1234-1234-123456789abc', revision:0, chapter:'fallbeispiele',
  color:'sky', style:'highlight', note:'', anchors:[anchor],
}

test('drawing sync retains image slice and geometry alongside a point note',()=>{
  const {kind,size,points,...point} = anchor
  const note = {...row,id:'12345678-1234-1234-1234-123456789abc',anchors:[{...point,type:'point'}],note:'Hier'}
  for (const kind of tools) {
    const batch = [note,{...row,anchors:[{...anchor,kind}]}]
    assert.deepEqual(parseBatch(batch),batch)
  }
})

test('temporary ink, invalid geometry and oversized paths cannot be synced',()=>{
  for (const invalid of [
    {kind:'magic'}, {kind:'path'}, {points:[]}, {points:[[0,0],[1,1],[2,2]]},
    {points:[[0,1],[1,2]]}, {points:[[0,0],[1,Infinity]]}, {points:[[0,0],['1',2]]},
    {size:[0,1]}, {size:[100001,1]}, {kind:'draw',points:Array(limit+1).fill([0,0])},
  ]) assert.equal(parseBatch([{...row,anchors:[{...anchor,...invalid}]}]),null)
  assert.equal(parseBatch([{...row,note:'text'}]),null)
})

test('long pen gestures remain bounded and retain both endpoints',()=>{
  const points=[[0,0]]
  for (let x=1;x<=5000;x++) addPoint(points,'draw',[x,-x])
  assert.ok(points.length<=limit)
  assert.deepEqual(points[0],[0,0])
  assert.deepEqual(points.at(-1),[5000,-5000])
  assert.match(drawingPath('draw',points),/Q.*L5000 -5000$/)
  assert.ok(parseBatch([{...row,anchors:[{...anchor,kind:'draw',points}]}]))
})

test('shape geometry uses the latest pointer position in any direction',()=>{
  for(const kind of ['arrow','circle','rectangle','cloud']) {
    const points=[[0,0]]
    for (const end of [[10,-30],[-30,-20],[-5,12],[23,16],[0,0]]) {
      addPoint(points,kind,end)
      assert.deepEqual(points,[[0,0],end])
      const path=drawingPath(kind,points)
      assert.doesNotMatch(path,/NaN|Infinity|undefined/)
      if (kind!=='arrow') assert.match(path,/Z$/)
    }
  }
})

test('resizing a cloud changes only its placement and preserves the original reference',()=>{
  const placement={dx:-8,dy:12,w:280,h:24}
  const cloud={...anchor,kind:'cloud',placement}
  const batch=[{...row,anchors:[cloud]}]
  assert.deepEqual(parseBatch(batch),batch)
  for(const invalid of [{w:0},{h:-1},{dx:Infinity},{dy:NaN},{w:100001}]) {
    assert.equal(parseBatch([{...row,anchors:[{...cloud,placement:{...placement,...invalid}}]}]),null)
  }
  assert.equal(parseBatch([{...row,anchors:[{...anchor,placement}]}]),null)
})

test('one swipe is one history entry, including undo and redo of every erased mark',async()=>{
  const {historyReducer,emptyHistory}=await import('../lib/caaHistory.mjs')
  const items=[row,{...row,id:crypto.randomUUID()}]
  let history=historyReducer(emptyHistory,{type:'record',step:{kind:'erase',items}})
  history=historyReducer(history,{type:'undo'})
  assert.deepEqual(history,{undo:[],redo:[{kind:'restore',items}]})
  history=historyReducer(history,{type:'redo'})
  assert.deepEqual(history,{undo:[{kind:'erase',items}],redo:[]})
})

test('cloud drags keep a whole line clear even when drawn backwards or nearly flat',()=>{
  assert.deepEqual(cloudBox({points:[[0,0],[-140,0]]}),{dx:-140,dy:-10,w:140,h:20})
  assert.deepEqual(cloudBox({points:[[0,0],[260,-50]]}),{dx:0,dy:-50,w:260,h:50})
})
