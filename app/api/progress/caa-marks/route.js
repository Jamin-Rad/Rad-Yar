import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/server'
import { parseMark } from '@/lib/caaMarks.mjs'

const fields = 'id,chapter,style,color,note,anchors,revision'
const reply = (value, status = 200) => Response.json(value, { status, headers: { 'Cache-Control': 'private, no-store' } })

async function handle(request) {
  const { userId } = await auth()
  if (!userId || request.headers.get('x-radyar-user-id') !== userId) return reply(null, 401)
  const lang = new URL(request.url).searchParams.get('lang')
  if (!['de','en','fa'].includes(lang)) return reply(null, 400)
  if (!isSupabaseAdminConfigured) return reply(null, 503)
  const scope = { user_id: userId, lesson: 'caa', lang }
  const table = () => supabaseAdmin.from('lesson_annotations')
  if (request.method === 'GET') {
    const marks = []
    for (;;) {
      const { data, error } = await table().select(fields).match(scope).order('id').range(marks.length,marks.length + 199)
      if (error) return reply(null, 503)
      marks.push(...data)
      if (data.length < 200) return reply(marks)
    }
  }
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(null, 415)
  const body = await request.text()
  if (body.length > 24000) return reply(null, 413)
  let mark
  try { mark = parseMark(request.method, JSON.parse(body)) } catch { return reply(null, 400) }
  if (!mark) return reply(null, 400)
  let query
  if (request.method === 'POST') query = table().insert({ ...scope, ...mark })
  else {
    const { id, revision, ...changes } = mark
    query = (request.method === 'DELETE' ? table().delete() : table().update({ ...changes, revision: revision + 1 }))
      .match({ ...scope, id, revision })
  }
  const { data, error } = await query.select(fields).maybeSingle()
  if (error) return reply(null, 503)
  return data ? reply(data) : reply(null, 409)
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE }
