import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {PGlite} from '@electric-sql/pglite'
import {colors,parseBatch} from '../lib/caaMarks.mjs'

test('the annotation migrations retain old marks and sync all colours and resized clouds',async()=>{
  const db=new PGlite()
  const migrate=async name=>db.exec(await readFile(new URL('../supabase/migrations/'+name+'.sql',import.meta.url),'utf8'))
  try {
    await db.exec('create role anon; create role authenticated; create role service_role;')
    await migrate('20261218170000_private_lesson_annotations')
    await migrate('20261219090000_sync_caa_marks')
    const anchor={type:'drawing',kind:'cloud',surface:'block',block:1,x:.1,y:.3,
      chapterX:.2,chapterY:.3,heading:'Fall',visual:'',tool:'',tabs:[],size:[720,340],points:[[0,0],[180,22]]}
    const batch=colors.map(color=>({color,id:crypto.randomUUID(),revision:0,chapter:'grundlagen',
      style:'highlight',note:'',anchors:[anchor]}))
    const sync=async rows=>(await db.query("select public.sync_caa_marks('test','de',$1::jsonb) as result",
      [JSON.stringify(parseBatch(rows))])).rows[0].result
    const [existing,...added]=batch
    assert.equal((await sync([existing]))[0].revision,1)
    await migrate('20261219130000_annotation_palette')
    const results=await sync(added)
    assert.equal(results.length,added.length)
    assert.ok(results.every(r=>r.revision===1))
    const placement={dx:3,dy:-4,w:233,h:30}
    const [updated]=await sync([{...existing,revision:1,color:'gold',anchors:[{...anchor,placement}]}])
    assert.equal(updated.revision,2)
    assert.deepEqual((await db.query('select color,anchors from public.lesson_annotations where id=$1',[existing.id])).rows,
      [{color:'gold',anchors:[{...anchor,placement}]}])
  } finally {await db.close()}
})
