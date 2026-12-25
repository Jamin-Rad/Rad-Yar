const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { gunzipSync } = require('node:zlib')
process.env.TSX_TSCONFIG_PATH = path.resolve(__dirname, '../jsconfig.json')
require('tsx/cjs')
const { NextRequest } = require('next/server')
const { CURRICULUM } = require('../data/curriculum.js')
const { getContentStatus, getLessonStatus } = require('../data/lessonStatus.js')
const { getLessonPreview, lessonPreviewPaths } = require('../lib/lessonPreviews.js')
const { isEarlyLesson } = require('../lib/earlyLessonAccess.js')
const inventory = require('../data/lessonRevisionIndex.json')
const early = Object.keys(inventory).filter(isEarlyLesson)
let user
const clerk = require.resolve('@clerk/nextjs/server')
require.cache[clerk] = { loaded: true, exports: {
  clerkMiddleware: handler => handler,
  clerkClient: async () => ({ users: { getUser: async () => user } }),
  currentUser: async () => user,
} }
const { default: middleware, config } = require('../middleware.js')
const { unstable_doesMiddlewareMatch } = require('next/experimental/testing/server')
const { lessonRestriction } = require('../lib/lessonRestriction.js')
const { BODY_ATLAS_PATH } = require('../data/bodyAtlas.js')
const { GET: getAtlas } = require('../app/referenzen/anatomie/koerperatlas/route.js')
const member = (...earlyAccessPaths) => ({ publicMetadata: {
  subscription: { status: 'active' }, learningAccess: { earlyAccessPaths },
} })
async function request(route, rsc = false) {
  return middleware(async () => ({ userId: user ? 'member' : null }),
    new NextRequest('https://www.rad-yar.com' + route, {
      headers: { 'x-radyar-pathname': '/thorax/kardio/arvc', ...(rsc ? { RSC: '1' } : {}) },
    }))
}

test('all early curriculum entries and unpublished lessons are gated without preview metadata', () => {
  function check(topic) {
    if (topic.link && getContentStatus(topic) === 'in_progress') {
      const route = topic.link.split(/[?#]/)[0]
      assert.ok(isEarlyLesson(route), route)
    }
    topic.sub?.forEach(check)
  }
  for (const subject of CURRICULUM) for (const chapter of subject.kapitel || []) chapter.themen?.forEach(check)
  const listed = new Set(lessonPreviewPaths())
  for (const route of early) {
    assert.ok(unstable_doesMiddlewareMatch({ config, url: route }), route)
    assert.equal(getLessonPreview(route), null)
    assert.equal(listed.has(route), false)
  }
  assert.ok(isEarlyLesson('/mamma/bildgebung/mrt/kaiser-score'))
  assert.ok(isEarlyLesson('/gefaesse/anatomie-untere-extremitaet'))
})

test('guests and unapproved Pro members get only the access screen on every early route', async () => {
  for (const route of early) {
    for (const account of [null, member()]) {
      user = account
      const response = await request(route + '/?lang=fa', !!account)
      assert.equal(new URL(response.headers.get('x-middleware-rewrite')).pathname.replace(/\/$/, ''), '/lesson-preview', route)
      assert.equal(response.headers.get('x-middleware-request-x-radyar-pathname'), route)
      assert.match(response.headers.get('cache-control'), /no-store/)
      assert.equal((await lessonRestriction(route, true)).kind, account ? 'early_access' : 'sign_in')
    }
  }
})

test('only an active entitlement and a matching grant unlock an early lesson', async () => {
  const [route, other] = early
  const pending = member()
  pending.publicMetadata.learningAccess.earlyAccessRequests = { [route]: { status: 'pending' } }
  for (const account of [pending, member(other), { createdAt: Date.now() },
    { publicMetadata: { learningAccess: { earlyAccessPaths: [route] } } }]) {
    user = account
    assert.ok((await request(route, true)).headers.has('x-middleware-rewrite'))
    assert.ok(await lessonRestriction(route, true))
  }
  for (const account of [member(route), member('*')]) {
    user = account
    assert.equal((await request(route)).headers.get('x-middleware-next'), '1')
    assert.equal(await lessonRestriction(route, true), null)
  }
  user = null
  for (const url of ['/kaiser-score', '/lernen/mamma', '/thorax/kardio/arvc', '/msk/knie/meniskus']) {
    assert.equal((await request(url)).headers.get('x-middleware-next'), '1')
  }
  assert.equal(getLessonStatus('/msk/knie/meniskus'), 'complete')
})

test('the body atlas and both private volumes require the atlas grant', async () => {
  const route = BODY_ATLAS_PATH
  assert.ok(isEarlyLesson(route))
  assert.equal(getLessonStatus(route), 'in_progress')
  assert.ok(unstable_doesMiddlewareMatch({ config, url: route }))
  for (const suffix of ['', '?volume=male', '?volume=female', '?volume=male&part=0', '?volume=female&part=0']) {
    const url = new Request('https://www.rad-yar.com' + route + suffix)
    for (const account of [null, member(), member(early[0])]) {
      user = account
      assert.equal(new URL((await request(route + suffix)).headers.get('x-middleware-rewrite')).pathname, '/lesson-preview')
      assert.equal((await getAtlas(url)).status, account ? 403 : 401)
    }
    user = member(route)
    assert.equal((await request(route + suffix)).headers.get('x-middleware-next'), '1')
    const result = await getAtlas(url)
    if (!process.env.BODY_ATLAS_KEY) {
      assert.equal(result.status, 503)
      continue
    }
    assert.equal(result.status, 200)
    assert.match(result.headers.get('cache-control'), /private, no-store/)
    if (!suffix) assert.match(await result.text(), /id="model"/)
    else if (suffix.includes('&part=')) {
      assert.equal(result.headers.get('content-type'), 'application/octet-stream')
      assert.deepEqual([...new Uint8Array(await result.arrayBuffer()).slice(0, 2)], [31, 139])
    } else {
      const { chunks, sizes, size: [width, height, depth], pad } = await result.json()
      const files = []
      for (const [i, chunk] of chunks.entries()) {
        const response = await getAtlas(new Request(url.url + '&part=' + i))
        assert.equal(response.status, 200)
        assert.match(response.headers.get('cache-control'), /private, no-store/)
        const bytes = Buffer.from(await response.arrayBuffer())
        assert.equal(bytes.length, chunk.length)
        assert.ok(bytes.length > 0 && bytes.length <= 3 * 1024 * 1024)
        assert.equal(createHash('sha256').update(bytes).digest('hex'), chunk.hash)
        files.push(bytes)
      }
      const bundle = Buffer.concat(files)
      let offset = 0
      for (const [field, length] of Object.entries(sizes)) {
        const raw = gunzipSync(bundle.subarray(offset, offset + length))
        assert.ok(raw.length > 0)
        if (field === 'ct') assert.equal(raw.length, (width - 2 * pad) * height * depth)
        if (field === 'labels') assert.equal(raw.length, 2 * width * height * depth)
        offset += length
      }
      assert.equal(offset, bundle.length)
      assert.equal(Boolean(sizes.pelvic), suffix === '?volume=female')
      assert.equal((await getAtlas(new Request(url.url + '&part=' + chunks.length))).status, 404)
    }
  }
  for (const suffix of ['?volume=invalid', '?part=0', '?volume=male&part=-1', '?volume=female&part=../']) {
    assert.equal((await getAtlas(new Request('https://www.rad-yar.com' + route + suffix))).status, 404)
  }
  user = null
})
