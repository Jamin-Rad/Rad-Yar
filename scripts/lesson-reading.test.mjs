import test from 'node:test'
import assert from 'node:assert/strict'
import { GEHIRN_INFEKTIONSMUSTER } from '../data/gehirnInfektionsmusterLesson.js'
import { MENISCUS_PDF_P53_P56 } from '../data/meniscusPdfAddendum.js'
import { MENISCUS_PDF_GAP_ADDENDUM } from '../data/meniscusPdfGapAddendum.js'
import { CONTRAST_LESSONS } from '../data/contrastLessons.js'

function checkRows(note) {
  const count = note.rows.de.length
  assert.ok(count >= 2)
  for (const lang of ['de', 'en', 'fa']) {
    const rows = note.rows[lang]
    assert.equal(rows.length, count)
    assert.equal(new Set(rows.map(([label]) => label)).size, count)
    for (const [label, body] of rows) {
      assert.ok(label.trim() && body.trim())
    }
    assert.equal(note.text[lang], rows.map(([, body]) => body).join(' '))
  }
}

test('Infection patterns and meniscal findings retain localized descriptions for plain text readers', () => {
  const notes = [
    ...GEHIRN_INFEKTIONSMUSTER.topics,
    ...MENISCUS_PDF_P53_P56.items,
    ...MENISCUS_PDF_GAP_ADDENDUM.tearTypes,
    ...MENISCUS_PDF_GAP_ADDENDUM.imagingPitfalls,
    MENISCUS_PDF_GAP_ADDENDUM.rootTear,
  ]
  assert.ok(notes.some(note => note.id === 'extrusion' && note.rows))
  for (const note of notes) {
    if (note.rows) checkRows(note)
    for (const lang of ['de', 'en', 'fa']) assert.equal(typeof note.text[lang], 'string')
  }
})

test('Dialysis advice distinguishes the two guidelines in every language', () => {
  const notes = Object.values(CONTRAST_LESSONS).flatMap(lesson =>
    lesson.sections.flatMap(section => section.blocks.filter(block => block.type === 'callout' && block.rows)))
  const note = notes.find(block => block.rows.de[0][0] === 'ESUR 2026')
  assert.ok(note)
  checkRows(note)
  for (const lang of ['de', 'en', 'fa']) {
    assert.match(note.rows[lang][0][1], /ESUR/)
    assert.match(note.rows[lang][1][1], /ACR/)
  }
})
