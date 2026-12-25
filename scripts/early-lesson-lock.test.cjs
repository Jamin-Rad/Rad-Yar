const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const { createHash, createDecipheriv } = require('node:crypto')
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
  const remote = process.env.VERCEL_ENV === 'production' || process.env.ATLAS_USE_STORAGE === '1'
  assert.ok(isEarlyLesson(route))
  assert.equal(getLessonStatus(route), 'in_progress')
  assert.ok(unstable_doesMiddlewareMatch({ config, url: route }))
  for (const suffix of ['', '?volume=male', '?volume=female', '?volume=male&part=0', '?volume=female&part=0', '?volume=male&field=ct2&part=1', '?volume=female&field=ct0&part=0']) {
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
    if (remote && suffix.includes('&part=')) {
      assert.equal(result.status,404)
      continue
    }
    assert.equal(result.status, 200)
    assert.match(result.headers.get('cache-control'), /private, no-store/)
    if (!suffix) assert.match(await result.text(), /id="model"/)
    else if (suffix.includes('&part=')) {
      assert.equal(result.headers.get('content-type'), 'application/octet-stream')
      assert.ok((await result.arrayBuffer()).byteLength > 28)
    } else {
      const { files, sizes, dataKey, size: [width,height,depth], pad, steps } = await result.json()
      const key = Buffer.from(dataKey,'base64')
      assert.equal(key.length,32)
      assert.ok(dataKey !== process.env.BODY_ATLAS_KEY)
      const sex = new URL(url.url).searchParams.get('volume')
      const dims = [width-2*pad,height,depth]
      assert.deepEqual(Object.keys(files),['model','ct0','ct1','ct2'])
      for (const [field,{hash,offsets,url:link}] of Object.entries(files)) {
        const path = url.url + '&field=' + field + '&part='
        if (remote) {
          const signed = new URL(link)
          assert.ok(signed.hostname.endsWith('.supabase.co'))
          assert.ok(signed.pathname.endsWith('/body-atlas-private/'+hash+'.enc'))
          assert.ok(signed.searchParams.has('token'))
          continue
        }
        assert.equal(link,undefined)
        const digest = createHash('sha256')
        const model = []
        const axis = Number(field.at(-1))
        if (field !== 'model') assert.equal(offsets.length-1,Math.ceil(dims[axis]/steps[axis]))
        for (let i=0; i<offsets.length-1; i++) {
          const response = await getAtlas(new Request(path+i))
          assert.equal(response.status,200)
          assert.match(response.headers.get('cache-control'), /private, no-store/)
          const bytes = Buffer.from(await response.arrayBuffer())
          digest.update(bytes)
          assert.equal(bytes.length,offsets[i+1]-offsets[i])
          assert.ok(bytes.length>28 && bytes.length<=3*1024*1024)
          const decipher = createDecipheriv('aes-256-gcm',key,bytes.subarray(0,12))
          decipher.setAAD(Buffer.from(sex+'.'+field+'.'+i))
          decipher.setAuthTag(bytes.subarray(-16))
          const plain = Buffer.concat([decipher.update(bytes.subarray(12,-16)),decipher.final()])
          if (field === 'model') model.push(plain)
          else {
            const count = Math.min(dims[axis]-i*steps[axis],steps[axis])
            assert.equal(gunzipSync(plain).length,count*dims[0]*height*depth/dims[axis])
          }
        }
        assert.equal(digest.digest('hex'),hash)
        if (field === 'model') {
          const all = Buffer.concat(model)
          let offset = 0
          for (const n of sizes) {
            assert.ok(gunzipSync(all.subarray(offset,offset+n)).length>0)
            offset += n
          }
          assert.equal(offset,all.length)
          assert.equal(sizes.length,sex==='female'?3:2)
        }
        assert.equal((await getAtlas(new Request(path+(offsets.length-1)))).status,404)
      }
    }
  }
  for (const suffix of ['?volume=invalid', '?part=0', '?volume=male&part=-1', '?volume=female&part=../', '?volume=male&field=../&part=1', '?volume=male&field=ct3&part=0']) {
    assert.equal((await getAtlas(new Request('https://www.rad-yar.com' + route + suffix))).status, 404)
  }
  user = null
})
