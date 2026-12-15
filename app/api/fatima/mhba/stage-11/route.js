import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { supabaseAdmin } from '@/lib/supabase/server'
import { FATIMA_MHBA_BUCKET } from '@/lib/fatimaMhbaMaterials'

export const runtime = 'nodejs'
export const maxDuration = 60
const sha = value => createHash('sha256').update(value).digest('hex')
// One-time authenticated import. Only these three exact, pre-approved archives
// can be opened, and existing objects can never be overwritten.
const allowed = new Set(["4d5c24e95d3680079264b6e2e5508a9f0a3d45d8e8e767fad60853f92eb3d694","ed8d69240c2364bc519091e9534ae850753b97f6dab6717b1aaf38a7a2aeb286","70c2d501d52c8b12e64eae2ec4210599645d92d6b2dde784d6a5de08a9954988"])
export async function POST(request) {
  if (Date.now() > 1797344153722 ||
      sha(request.headers.get('x-import-token') || '') !== 'b03f50fabc83cf8342c308e6074ac339a7253c43588361961ea89cb5b93398a8') {
    return new Response(null, {status:404})
  }
  const bytes = Buffer.from(await request.arrayBuffer())
  if (!allowed.has(sha(bytes))) return new Response(null, {status:400})
  const files = JSON.parse(gunzipSync(bytes, {maxOutputLength: 5000000}).toString())
  const bucket = supabaseAdmin.storage.from(FATIMA_MHBA_BUCKET)
  const { data: config, error } = await supabaseAdmin.storage.getBucket(FATIMA_MHBA_BUCKET)
  if (error || config?.public !== false) return new Response(null, {status:503})
  let verified = 0
  for (let i=0; i<files.length; i+=5) {
    await Promise.all(files.slice(i,i+5).map(async ([name,encoded]) => {
      const file = Buffer.from(encoded,'base64')
      const contentType = name.endsWith('.pdf') ? 'application/pdf' :
        name.endsWith('.webp') ? 'image/webp' : 'application/json'
      await bucket.upload(name,file,{contentType,upsert:false})
      const {data} = await bucket.download(name)
      if (data && sha(Buffer.from(await data.arrayBuffer())) === sha(file)) verified++
    }))
  }
  return Response.json({verified,expected:files.length},{status:verified===files.length?200:409})
}
