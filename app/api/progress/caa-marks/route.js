import chapterIndex from '@/data/annotationChapters.json'
import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/server'
import { parseMark, parseBatch } from '@/lib/caaMarks.mjs'

const fields = 'id,chapter,style,color,note,anchors,revision'
const reply = (value, status = 200) => Response.json(value, { status, headers: { 'Cache-Control': 'private, no-store' } })

async function handle(request) {
  const { userId } = await auth()
  if (!userId || request.headers.get('x-radyar-user-id') !== userId) return reply(null, 401)
  const params = new URL(request.url).searchParams
  const lang = params.get('lang')
  // Tabs opened before the site-wide rollout send only lang.
  const lesson = params.get('lesson') ?? 'caa'
  if (!Object.hasOwn(chapterIndex,lesson)) return reply(null,400)
  const chapters = chapterIndex[lesson]
  if (!['de','en','fa'].includes(lang)) return reply(null, 400)
  if (!isSupabaseAdminConfigured) return reply(null, 503)
  const scope = { user_id: userId, lesson, lang }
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
  if (request.method==='PUT') {
    if (body.length>128000) return reply(null,413)
    let changes
    try { changes = parseBatch(JSON.parse(body),chapters) } catch { return reply(null,400) }
    if (!changes) return reply(null,400)
    const {data,error} = await supabaseAdmin.rpc('sync_lesson_marks',{account_id:userId,lesson_key:lesson,language_code:lang,changes})
    return error ? reply(null,503) : reply(data)
  }
  // Existing open tabs can still use the original single-mark API.
  if (body.length > 24000) return reply(null, 413)
  let mark
  try { mark = parseMark(request.method, JSON.parse(body),chapters) } catch { return reply(null, 400) }
  if (!mark) return reply(null, 400)
  let query
  if (request.method === 'POST') query = table().insert({ ...scope, ...mark })
  else {
    if ('placement' in mark) return reply(null,400)
    const { id, revision, ...changes } = mark
    query = (request.method === 'DELETE' ? table().delete() : table().update({ ...changes, revision: revision + 1 }))
      .match({ ...scope, id, revision })
  }
  const { data, error } = await query.select(fields).maybeSingle()
  if (error) return reply(null, 503)
  return data ? reply(data) : reply(null, 409)
}

export { handle as GET, handle as PUT, handle as POST, handle as PATCH, handle as DELETE }
