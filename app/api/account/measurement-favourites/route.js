import { auth, clerkClient, currentUser } from '@clerk/nextjs/server'
import { measurements } from '../../../../lib/measurements.js'

const ids = measurements.map(item => item.id)

function favourites(user) {
  const saved = user.privateMetadata.measurementFavourites
  return Response.json({
    userId: user.id,
    ids: ids.filter(id => saved?.[id] === true),
  }, { headers: { 'Cache-Control': 'private, no-store' } })
}

export async function GET() {
  const user = await currentUser()
  return user ? favourites(user) : new Response(null, { status: 401 })
}

export async function PATCH(request) {
  const { userId } = await auth()
  if (!userId) return new Response(null, { status: 401 })
  const body = await request.json().catch(() => null)
  if (typeof body?.id !== 'string' || !ids.includes(body.id) || typeof body.saved !== 'boolean') {
    return new Response(null, { status: 400 })
  }
  // Reject stale tabs after an account switch. Only the authenticated ID selects the user.
  if (body.userId !== userId) return new Response(null, { status: 409 })
  const client = await clerkClient()
  // Clerk deep-merges metadata and removes keys set to null.
  const user = await client.users.updateUserMetadata(userId, {
    privateMetadata: { measurementFavourites: { [body.id]: body.saved || null } },
  })
  return favourites(user)
}
