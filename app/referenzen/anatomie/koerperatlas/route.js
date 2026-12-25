import { createDecipheriv } from 'node:crypto'
import { readFile } from 'node:fs/promises'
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

  const volume = new URL(request.url).searchParams.get('volume')
  if (volume !== null && volume !== 'male' && volume !== 'female') {
    return new Response(null, { status: 404, headers })
  }
  const file = volume ? volume + '.json.gz' : 'viewer.html'
  const key = Buffer.from(process.env.BODY_ATLAS_KEY || '', 'base64')
  if (key.length !== 32) return new Response(null, { status: 503, headers })
  try {
    const sealed = await readFile(join(process.cwd(), 'data', 'body-atlas', file + '.enc'))
    const decipher = createDecipheriv('aes-256-gcm', key, sealed.subarray(0, 12))
    decipher.setAAD(Buffer.from(file))
    decipher.setAuthTag(sealed.subarray(12, 28))
    const data = decipher.update(sealed.subarray(28))
    // Authenticate the full payload before sending the first byte.
    decipher.final()
    headers['Content-Type'] = volume ? 'application/octet-stream' : 'text/html; charset=utf-8'
    let offset = 0
    return new Response(new ReadableStream({
      pull(controller) {
        const chunk = data.subarray(offset, offset + 128 * 1024)
        controller.enqueue(chunk)
        offset += chunk.length
        if (offset >= data.length) controller.close()
      },
    }), { headers })
  } catch {
    console.error('Unable to load protected body atlas asset', file)
    return new Response(null, { status: 503, headers })
  }
}
