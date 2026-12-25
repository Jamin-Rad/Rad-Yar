import { createDecipheriv } from 'node:crypto'
import { atlasStore } from '@/lib/bodyAtlasR2.mjs'
import { open, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { BODY_ATLAS_PATH } from '@/data/bodyAtlas'
import { lessonRestriction } from '@/lib/lessonRestriction'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// The middleware shows the standard request panel. Also enforce the grant
// here, before opening any file, including requests for individual CT volumes.
export async function GET(request) {
  const headers = {
    'Cache-Control': 'private, no-store',
    'X-Robots-Tag': 'noindex, noarchive',
    'X-Content-Type-Options': 'nosniff',
  }
  const restriction = await lessonRestriction(BODY_ATLAS_PATH, true)
  if (restriction) return new Response(null, { status: restriction.kind === 'sign_in' ? 401 : 403, headers })

  const params = new URL(request.url).searchParams
  const volume = params.get('volume')
  const part = params.get('part')
  if (volume !== null && volume !== 'male' && volume !== 'female') {
    return new Response(null, { status: 404, headers })
  }
  const field = params.get('field') ?? 'model'
  if (!['model','ct0','ct1','ct2'].includes(field) ||
      (params.has('field') && part === null) ||
      (part !== null && (!volume || !/^(?:0|[1-9]\d{0,2})$/.test(part)))) {
    return new Response(null, { status: 404, headers })
  }
  const file = volume ? volume + '.index' : 'viewer.html'
  const key = Buffer.from(process.env.BODY_ATLAS_KEY || '', 'base64')
  if (key.length !== 32) return new Response(null, { status: 503, headers })
  const folder = join(process.cwd(), 'data', 'body-atlas')
  try {
    const sealed = await readFile(join(folder, file + '.enc'))
    const decipher = createDecipheriv('aes-256-gcm', key, sealed.subarray(0,12))
    decipher.setAAD(Buffer.from(file))
    decipher.setAuthTag(sealed.subarray(-16))
    const data = Buffer.concat([decipher.update(sealed.subarray(12,-16)),decipher.final()])
    if (!volume) {
      headers['Content-Type'] = 'text/html; charset=utf-8'
      headers['Referrer-Policy'] = 'no-referrer'
      return new Response(data,{headers})
    }
    const meta = JSON.parse(data)
    const store = atlasStore()
    if (part === null) {
      if (store) await Promise.all(Object.values(meta.files).map(async entry => {
        entry.url = await store.signed(entry.hash)
      }))
      return Response.json(meta,{headers})
    }
    // With direct storage enabled Vercel never proxies bulk data.
    const { offsets } = meta.files[field]
    const index = Number(part)
    if (store || index >= offsets.length-1) return new Response(null,{status:404,headers})
    const start = offsets[index]
    const bytes = Buffer.alloc(offsets[index+1]-start)
    const handle = await open(join(folder,volume+'.'+field+'.enc'),'r')
    try {
      let n = 0
      while (n < bytes.length) {
        const {bytesRead} = await handle.read(bytes,n,bytes.length-n,start+n)
        if (!bytesRead) throw Error('Unexpected EOF')
        n += bytesRead
      }
    } finally { await handle.close() }
    headers['Content-Type'] = 'application/octet-stream'
    return new Response(bytes,{headers})
  } catch {
    console.error('Unable to load protected body atlas asset', file)
    return new Response(null,{status:503,headers})
  }
}
