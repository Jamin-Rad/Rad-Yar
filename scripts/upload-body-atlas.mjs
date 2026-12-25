// Run from the production build with existing server credentials. Never upload
// the private manifests, viewer, raw CT or data keys to object storage.
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { normalizeSupabaseUrl } from '../lib/supabase/url.js'

if (process.env.VERCEL_ENV !== 'production') process.exit(0)
const url = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL)
if (url !== 'https://rqqywyollxbcbzeodpto.supabase.co') throw Error('Unexpected atlas project')
const {storage} = createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY,{
  auth:{persistSession:false,autoRefreshToken:false}
})
const bucket = 'body-atlas-private'
const {data:buckets,error} = await storage.listBuckets()
if (error) throw Error('Cannot list storage buckets')
if (!buckets.some(b=>b.name===bucket)) {
  const {error} = await storage.createBucket(bucket,{public:false,allowedMimeTypes:['application/octet-stream']})
  if (error) throw Error('Unable to create private bucket: '+error.message)
}
const {data:config} = await storage.getBucket(bucket)
if (config?.public !== false) throw Error('Atlas storage must be private')
const store = storage.from(bucket)
const origin = 'https://www.rad-yar.com'
const paths=[]
for (const sex of ['male','female']) {
  for (const field of ['model','ct0','ct1','ct2']) {
    const name=sex+'.'+field+'.enc'
    const bytes=await readFile(new URL('../data/body-atlas/'+name,import.meta.url))
    const path=createHash('sha256').update(bytes).digest('hex')+'.enc'
    const {data:found,error}=await store.list('',{search:path,limit:1})
    if (error) throw Error('Storage listing failed')
    if (!found.some(o=>o.name===path && Number(o.metadata?.size)===bytes.length)) {
      const {error:failed}=await store.upload(path,bytes,{
        contentType:'application/octet-stream',cacheControl:'0',upsert:false
      })
      if (failed) throw Error(name+' upload failed: '+failed.message)
    }
    paths.push({name,path,bytes:bytes.subarray(101,165).toString('hex')})
    console.log('Private atlas object ready',name,bytes.length)
  }
}
const {data:signed,error:failed} = await store.createSignedUrls(paths.map(p=>p.path),600)
if (failed) throw Error('Cannot authorize atlas reads')
for (const {name,path,bytes} of paths) {
  const link=signed?.find(file=>file.path===path)?.signedUrl
  if (!link || new URL(link).origin!==url) throw Error('Missing private link')
  const response=await fetch(link,{headers:{Origin:origin,Range:'bytes=101-164'}})
  const allow=response.headers.get('access-control-allow-origin')
  if (response.status!==206 || ![origin,'*'].includes(allow) ||
      Buffer.from(await response.arrayBuffer()).toString('hex')!==bytes) {
    throw Error(name+' invalid storage response: '+response.status+' CORS '+String(allow))
  }
}
console.log('Verified private atlas ranges and CORS for all eight objects')
