import test from 'node:test'
import assert from 'node:assert/strict'
import { REF_DATA } from '../data/referenzen.js'
import { measurements } from '../lib/measurements.js'
import { anatomyZones, anatomyOrgans, classificationMatchesOrgan, measurementOrgan } from '../lib/referenceAnatomy.js'

const ids = items => items.map(item => item.id)
const atlas = REF_DATA.klassifikationen.flatMap(topic => topic.items)
const classifications = organ => atlas.filter(item => classificationMatchesOrgan(item, organ))

test('every existing classification and measurement remains reachable through the anatomy menu', () => {
  const regions = new Set(ids(anatomyZones))
  const organs = new Set(ids(anatomyOrgans))
  assert.equal(regions.size, anatomyZones.length)
  assert.equal(organs.size, anatomyOrgans.length)
  for (const organ of anatomyOrgans) {
    assert.ok(regions.has(organ.zone), organ.id)
    for (const language of ['de', 'en', 'fa']) assert.ok(organ.name[language], organ.id)
  }
  for (const item of atlas) {
    assert.ok(anatomyOrgans.some(o => classificationMatchesOrgan(item, o.id)), item.id)
  }
  for (const item of measurements) {
    assert.ok(organs.has(measurementOrgan(item)), item.s.de ?? item.s)
  }
})

test('specific structures filter to their own content and never fall back to another organ', () => {
  assert.deepEqual(ids(classifications('knee')), ['kellgren-lawrence'])
  assert.deepEqual(ids(classifications('heart')), ['cad-rads'])
  assert.deepEqual(ids(classifications('liver')).sort(), ['aast-ois', 'couinaud', 'li-rads'])
  assert.deepEqual(ids(classifications('stomach')), [])
  assert.equal(classifications('lung').some(i => i.id === 'stanford-debakey'), false)
  assert.ok(measurements.some(x => measurementOrgan(x) === 'knee' && x.s.de === 'Mechanischer HKA-Winkel'))
  assert.ok(measurements.some(x => measurementOrgan(x) === 'heart' && x.s.de.startsWith('Herz-Thorax')))
  assert.ok(measurements.some(x => measurementOrgan(x) === 'liver' && x.s.de.includes('kraniokaudal')))
  assert.equal(measurements.some(x => measurementOrgan(x) === 'stomach'), false)
})
