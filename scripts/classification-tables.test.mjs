import test from 'node:test'
import assert from 'node:assert/strict'
import { REF_DATA } from '../data/referenzen.js'
import { classificationTable, groupRows } from '../lib/classificationTables.js'

const items = REF_DATA.klassifikationen.flatMap(t => t.items)
const langs = ['de', 'en', 'fa']

test('all localized detail tables retain complete rows and column headings', () => {
  for (const item of items) for (const lang of langs) {
    for (const t of [...(item.tables || [item]), item.einfach].filter(Boolean)) {
      const { rows, widths, cols } = classificationTable(item, t, lang)
      assert.equal(widths.reduce((a,b) => a+b, 0), 100, item.id)
      assert.equal(widths.length, cols.length, item.id)
      assert.ok(cols.every(Boolean), item.id)
      assert.deepEqual(groupRows(rows).flat(), rows)
      if (item.id !== 'bi-rads' && !item.groupedRows) assert.equal(rows.length, t.rows.length, item.id)
      for (const row of rows) {
        assert.equal(row.values.length, cols.length, item.id)
        assert.ok(row.values.every(x => typeof x === 'string'), item.id)
        if (row.risk) {
          assert.ok(['bi-rads','ti-rads','bosniak'].includes(item.id))
          assert.ok(row.risk[0] >= 0 && row.risk[1] <= 100 && row.risk[0] <= row.risk[1])
        }
      }
    }
  }
})

test('assessment groups preserve all BI-RADS subcategories and only graph numeric risks', () => {
  const item = items.find(i => i.id === 'bi-rads')
  for (const lang of langs) {
    const { rows } = classificationTable(item,item,lang)
    assert.deepEqual(groupRows(rows).map(g=>g.length),[1,2,1,4,1])
    assert.deepEqual(rows.map(r=>r.values[1]),['0','1','2','3','4A','4B','4C','5','6'])
    assert.deepEqual(rows.map(r=>r.risk),[null,[0,0],[0,0],[0,2],[2,10],[10,50],[50,95],[95,100],null])
  }
})

test('Vancouver includes all six subtypes and Bosniak joins management by category', () => {
  for (const lang of langs) {
    const item = items.find(i=>i.id==='vancouver')
    assert.deepEqual(groupRows(classificationTable(item,item,lang).rows).map(g=>g.length),[2,3,1])
    const renal = items.find(i=>i.id==='bosniak')
    const shuffled = {...renal, einfach:{...renal.einfach,rows:[...renal.einfach.rows].reverse()}}
    assert.deepEqual(classificationTable(shuffled,shuffled,lang),classificationTable(renal,renal,lang))
  }
})
