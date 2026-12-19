const test = require('node:test')
const assert = require('node:assert/strict')
const { require: load } = require('tsx/cjs/api')
const { hasChapterPermissions } = load('../lib/lessonAccessPaths.js', __filename)
const { getLessonStatus } = load('../data/lessonStatus.js', __filename)
const previews = require('../data/lessonPreviews.json')

test('each completed gated lesson handles access on the original route', () => {
  for (const [path, preview] of Object.entries(previews)) {
    const expected = preview.gated && getLessonStatus(path) === 'complete' && !path.endsWith('/mcq')
    assert.equal(hasChapterPermissions(path), expected, path)
    assert.equal(hasChapterPermissions(path + '/'), expected, path)
  }
})

test('practice routes and unknown paths never opt in to public chapter access', () => {
  for (const path of ['/msk/knie/meniskus/mcq', '/ueben/quiz', '/flashcards/caa', '/lesson-preview', '/unknown', null]) {
    assert.equal(hasChapterPermissions(path), false)
  }
})

test('all chapter permissions are resolved on the server before member content is included', () => {
  const { readFileSync } = require('node:fs')
  for (const path of Object.keys(previews).filter(hasChapterPermissions)) {
    const page = readFileSync('app' + path + '/page.js', 'utf8')
    assert.ok(page.includes("await lessonRestriction('" + path + "')"), path)
    assert.doesNotMatch(page, /['"]use client['"]/)
    assert.match(page, /restriction=\{restriction\}/)
  }
})
