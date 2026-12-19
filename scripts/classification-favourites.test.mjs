import test from 'node:test'
import assert from 'node:assert/strict'

test('classification favourites follow the authenticated account', async t => {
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
    const saved = user.privateMetadata.classificationFavourites ??= {}
    Object.assign(saved, patch.privateMetadata.classificationFavourites)
    return user
  }
  t.mock.module('@clerk/nextjs/server', { exports: {
    auth: async () => ({ userId }), currentUser,
    clerkClient: async () => ({ users: { updateUserMetadata } }),
  } })
  const { GET, PATCH } = await import('../app/api/account/classification-favourites/route.js')
  const change = (id, saved, owner = userId) => PATCH(new Request('https://localhost/', {
    method: 'PATCH', body: JSON.stringify({ id, saved, userId: owner }),
  }))
  const ids = async () => (await (await GET()).json()).ids
  assert.equal((await GET()).status, 401)
  assert.equal((await change('aspects', true)).status, 401)
  userId = 'a'
  assert.equal((await change('unknown', true)).status, 400)
  await change('aspects', true)
  await change('fisher', true)
  await change('aspects', false)
  assert.deepEqual(await ids(), ['fisher'])
  userId = 'b'
  assert.deepEqual(await ids(), [])
  assert.equal((await change('fisher', false, 'a')).status, 409)
  userId = 'a'
  assert.deepEqual(await ids(), ['fisher'])
})
