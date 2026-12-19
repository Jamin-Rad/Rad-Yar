import test from 'node:test'
import assert from 'node:assert/strict'
import {emptyBook,stageMark,prepareBatch,acknowledge,visibleMarks,mergeRemote} from '../lib/caaQueue.mjs'
import {parseBatch} from '../lib/caaMarks.mjs'

const mark = {id:crypto.randomUUID(),chapter:'grundlagen',style:'solid',color:'mint',revision:0,note:'Text',
  anchors:[{quote:'CAA',heading:'',before:'',after:'',block:0,offset:0,tool:'',visual:'',tabs:[]}]}
const send = b=>prepareBatch(b).map(p=>p.row)

test('30 small highlights share one request, identities and scope are validated',()=>{
  const b = emptyBook()
  for (let i=0;i<30;i++) stageMark(b,{...mark,id:crypto.randomUUID()})
  const rows = send(b)
  assert.equal(rows.length,30)
  assert.deepEqual(parseBatch(rows.map(m=>({...m,user_id:'foreign'}))),rows)
  assert.equal(parseBatch([...rows,rows[0]]),null)
  assert.equal(parseBatch([{...mark,revision:-1}]),null)
  assert.equal(parseBatch([{...mark,chapter:'other'}]),null)
  assert.equal(parseBatch(Array(41).fill(mark)),null)
})
test('new note, drag, undo and erase can cancel without a write',()=>{
  const b = emptyBook()
  stageMark(b,mark)
  stageMark(b,{...mark,note:'edited'})
  assert.equal(visibleMarks(b)[0].note,'edited')
  stageMark(b,mark,true)
  assert.deepEqual(send(b),[])
})
test('a late GET cannot erase an edit, even after the PUT completes',()=>{
  const b = emptyBook()
  stageMark(b,mark)
  acknowledge(b,prepareBatch(b),[{id:mark.id,revision:1}])
  assert.equal(mergeRemote(b,[],0),false)
  assert.equal(visibleMarks(b)[0].revision,1)
})
test('durable replay before sending a newer local edit or deletion',()=>{
  let b = emptyBook()
  stageMark(b,mark)
  const batch = prepareBatch(b)
  stageMark(b,{...mark,note:'later'})
  b = structuredClone(b)
  assert.deepEqual(prepareBatch(b),batch)
  acknowledge(b,batch,[{id:mark.id,revision:1}])
  assert.deepEqual(send(b),[{...mark,note:'later',revision:1}])
  const edit = prepareBatch(b)
  stageMark(b,mark,true)
  acknowledge(b,edit,[{id:mark.id,revision:2}])
  assert.deepEqual(send(b),[{id:mark.id,revision:2,deleted:true}])
  acknowledge(b,prepareBatch(b),[{id:mark.id,revision:0}])
  assert.deepEqual(visibleMarks(b),[])
  assert.deepEqual(send(b),[])
})
test('device conflicts keep the remote edit and a separate local copy',()=>{
  const b = emptyBook()
  mergeRemote(b,[{...mark,revision:1}],0)
  stageMark(b,{...mark,note:'offline'})
  const other = {...mark,revision:2,note:'elsewhere'}
  assert.equal(acknowledge(b,prepareBatch(b),[{id:mark.id,revision:2,conflict:other}]),true)
  assert.deepEqual(visibleMarks(b).map(r=>r.note).sort(),['elsewhere','offline'])
  assert.notEqual(send(b)[0].id,mark.id)
  assert.equal(send(b)[0].revision,0)
})
