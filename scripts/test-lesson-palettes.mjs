import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { lessonPalette } from '../components/lesson-template/lessonPalette.mjs'
import { shoulderMriTopics } from '../data/shoulderMriChapter.mjs'

const inventory = JSON.parse(readFileSync(new URL('../docs/lesson-quality/lesson-design-route-inventory.json', import.meta.url)))
const paths = new Set([
  ...inventory.routes.filter(item => item.renderer !== 'redirect').map(item => item.route),
  '/becken-m/prostata/prostatakarzinom',
  '/msk/schulter/anatomie',
  ...shoulderMriTopics.map(topic => topic.link),
])

for (const path of paths) {
  assert.deepEqual(lessonPalette(path), lessonPalette(path + '/?lang=fa#summary'))
}
for (const token of ['--alloy', '--polished']) {
  const seen = new Map()
  for (const path of paths) {
    const color = lessonPalette(path)[token]
    assert.ok(!seen.has(color), `${path} and ${seen.get(color)} share ${token} ${color}`)
    seen.set(color, path)
  }
}
console.log(`${paths.size} lesson routes have distinct light and dark accents.`)
