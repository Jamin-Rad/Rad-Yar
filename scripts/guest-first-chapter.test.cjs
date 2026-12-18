const test = require('node:test')
const assert = require('node:assert/strict')
const { require: load } = require('tsx/cjs/api')
const { publicLessonChapter } = load('../lib/publicLessonChapter.js', __filename)
const { getLessonStatus } = load('../data/lessonStatus.js', __filename)
const previews = require('../data/lessonPreviews.json')

test('each completed gated lesson has a trilingual opening and other previews stay unchanged', () => {
  for (const [path, preview] of Object.entries(previews)) {
    const chapter = publicLessonChapter(path)
    if (preview.gated && getLessonStatus(path) === 'complete' && !path.endsWith('/mcq')) {
      assert.equal(chapter?.path, path, path)
      assert.deepEqual(publicLessonChapter(path + '/'), chapter)
      for (const lang of ['de', 'en', 'fa']) assert.ok(chapter.title[lang]?.trim(), path)
    } else {
      assert.equal(chapter, null, path)
    }
  }
})

test('practice routes and unknown paths never opt in to public chapter access', () => {
  for (const path of ['/msk/knie/meniskus/mcq', '/ueben/quiz', '/flashcards/caa', '/lesson-preview', '/unknown', null]) {
    assert.equal(publicLessonChapter(path), null)
  }
})

test('guest chapters do not import member pages, progress controls or exercise banks', () => {
  const { buildSync } = require('esbuild')
  const { metafile } = buildSync({
    entryPoints: ['components/PublicFirstChapter.jsx'],
    bundle: true, write: false, metafile: true, packages: 'external',
    alias: { '@': process.cwd() }, loader: { '.js': 'jsx', '.module.css': 'empty', '.css': 'empty' },
    logLevel: 'silent',
  })
  const inputs = Object.keys(metafile.inputs)
  for (const path of Object.keys(previews)) {
    if (!publicLessonChapter(path)) continue
    assert.ok(inputs.some(file => file.startsWith('app' + path + '/')), path)
  }
  for (const file of inputs) {
    assert.doesNotMatch(file, /^(app\/.*\/page\.jsx?|data\/(questions|flashcards|caaStudyBank)\.js|components\/lesson-template\/StandardLessonShell\.jsx|hooks\/usePersistedSectionProgress\.js)$/)
  }
})
