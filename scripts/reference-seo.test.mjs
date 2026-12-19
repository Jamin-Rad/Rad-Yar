import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { REF_DATA } from '../data/referenzen.js'
import { TOOLS } from '../components/rechner/catalog.js'
import { pageLang, referenceMetadata, referenceSitemap } from '../lib/referenceSeo.js'

const entries = referenceSitemap()
const urls = new Set(entries.map(entry => entry.url))
test('each directory, classification and canonical calculator has three unique URLs', () => {
  const paths = ['/klassifikationen', '/rechner',
    ...REF_DATA.klassifikationen.flatMap(topic => topic.items.map(item => '/referenzen/' + topic.id + '/' + item.id)),
    ...TOOLS.map(tool => tool.href || '/rechner/' + tool.id)]
  assert.equal(entries.length, urls.size)
  assert.equal(urls.size, paths.length * 3)
  assert.deepEqual(new Set(entries.map(entry => new URL(entry.url).pathname)), new Set(paths))
  assert.equal(pageLang({ lang: 'other' }), 'de')
})

test('localized metadata matches sitemap, including reciprocal alternates and local images', () => {
  const titles = new Set()
  for (const { url, alternates, images } of entries) {
    const { pathname, searchParams } = new URL(url)
    const lang = pageLang({ lang: searchParams.get('lang') })
    const meta = referenceMetadata(pathname, lang)
    assert.equal(meta.alternates.canonical, url)
    assert.equal(meta.openGraph.url, url)
    assert.deepEqual(meta.alternates.languages, alternates.languages)
    assert.equal(alternates.languages[lang], url)
    assert.equal(alternates.languages['x-default'], alternates.languages.de)
    for (const code of ['de','en','fa']) assert.ok(urls.has(alternates.languages[code]))
    assert.ok(meta.description.length > 10 && meta.description.length <= 165, url)
    assert.doesNotMatch(meta.title + meta.description, /undefined|\[object Object\]/)
    const key = lang + meta.title
    assert.ok(!titles.has(key), key)
    titles.add(key)
    for (const src of images || []) {
      assert.ok(existsSync('public' + new URL(src).pathname), src)
      assert.ok(meta.openGraph.images.some(image => image.url === src && image.alt))
    }
  }
})
