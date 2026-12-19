import test from 'node:test'
import assert from 'node:assert/strict'

test('measurement favourites follow the authenticated account', async t => {
  let userId = null
  const users = new Map()
  const currentUser = async () => {
    if (!userId) return null
    if (!users.has(userId)) users.set(userId, { id: userId, privateMetadata: {} })
    return users.get(userId)
  }
  async function updateUserMetadata(id, patch) {
    assert.equal(id, userId)
    const user = await currentUser()
    const saved = user.privateMetadata.measurementFavourites ??= {}
    Object.assign(saved, patch.privateMetadata.measurementFavourites)
    return user
  }
  t.mock.module('@clerk/nextjs/server', { exports: {
    auth: async () => ({ userId }), currentUser,
    clerkClient: async () => ({ users: { updateUserMetadata } }),
  } })
  const { GET, PATCH } = await import('../app/api/account/measurement-favourites/route.js')
  const change = (id, saved, owner = userId) => PATCH(new Request('https://localhost/', {
    method: 'PATCH', body: JSON.stringify({ id, saved, userId: owner }),
  }))
  const ids = async () => (await (await GET()).json()).ids
  assert.equal((await GET()).status, 401)
  assert.equal((await change('aa3a25b8b8f6c7', true)).status, 401)
  userId = 'a'
  assert.equal((await change('unknown', true)).status, 400)
  await change('aa3a25b8b8f6c7', true)
  await change('1578b15c7d1a4a', true)
  await change('aa3a25b8b8f6c7', false)
  assert.deepEqual(await ids(), ['1578b15c7d1a4a'])
  userId = 'b'
  assert.deepEqual(await ids(), [])
  assert.equal((await change('1578b15c7d1a4a', false, 'a')).status, 409)
  userId = 'a'
  assert.deepEqual(await ids(), ['1578b15c7d1a4a'])
})

test('all measurements have distinct keys and the liver example matches its source', async () => {
  const { measurements } = await import('../lib/measurements.js')
  assert.equal(new Set(measurements.map(x=>x.id)).size, measurements.length)
  assert.equal(measurements.find(x=>x.id==='aa3a25b8b8f6c7').v,'≤ 15,5 cm')
})
