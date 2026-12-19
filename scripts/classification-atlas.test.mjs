import test from 'node:test'
import assert from 'node:assert/strict'
import { REF_DATA } from '../data/referenzen.js'
import { subjects } from '../data/classificationSubjects.js'
import { buildClassificationTopics, searchClassifications } from '../lib/classificationAtlas.js'

const topics = REF_DATA.klassifikationen
const groups = buildClassificationTopics(topics)
const items = groups.flatMap(group => group.items.map(item => ({
  ...item, group, description: item.kompakt, subject: subjects[item.id],
})))

test('atlas groups retain each original detail route exactly once', () => {
  assert.deepEqual(items.map(i => (i.group.sourceTopicId || i.group.id) + '/' + i.id).sort(),
    topics.flatMap(t => t.items.map(i => t.id + '/' + i.id)).sort())
  for (const item of items) {
    for (const lang of ['fa', 'en', 'de']) assert.ok(item.subject[lang], item.id)
  }
})

test('aliases, punctuation, Arabic characters and misspellings', () => {
  for (const [q, id] of [['pi-rads','pi-rads'],['dalonzo','anderson-dalonzo'],['Bosnak','bosniak'],['موديك','modic'],['vancouvver','vancouver']]) {
    assert.deepEqual(searchClassifications(items, q, 'de').map(i => i.id), [id])
  }
})

test('each classification has its own icon', async () => {
  const { readFileSync } = await import('node:fs')
  const { classificationIcon } = await import('../lib/classificationAtlas.js')
  const icons = items.map(({ id }) => readFileSync(new URL('../public' + classificationIcon(id), import.meta.url), 'base64'))
  assert.equal(new Set(icons).size, items.length)
})
