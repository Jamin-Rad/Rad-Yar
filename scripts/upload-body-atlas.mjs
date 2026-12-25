// Use a private, CORS-enabled bucket and bucket-scoped upload credentials.
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { atlasStore } from '../lib/bodyAtlasR2.mjs'

const store = atlasStore()
if (!store) throw Error('Set ATLAS_R2_* before uploading')
for (const sex of ['male','female']) {
  for (const field of ['model','ct0','ct1','ct2']) {
    const name = sex+'.'+field+'.enc'
    const body = await readFile(new URL('../data/body-atlas/'+name,import.meta.url))
    const hash = createHash('sha256').update(body).digest('hex')
    const url = store.object(hash)
    const head = await store.client.fetch(url,{ method:'HEAD' })
    if (head.status === 404) {
      const put = await store.client.fetch(url,{method:'PUT',body,headers:{
        'Content-Type':'application/octet-stream','Cache-Control':'private, no-store','If-None-Match':'*'
      }})
      if (!put.ok) throw Error(name+' upload failed: '+put.status)
    } else if (!head.ok) throw Error(name+' HEAD failed: '+head.status)
    const origin='https://www.rad-yar.com'
    const check = await fetch(await store.signed(hash),{headers:{Origin:origin,Range:'bytes=0-63'}})
    if (check.status!==206 || check.headers.get('access-control-allow-origin')!==origin ||
      !Buffer.from(await check.arrayBuffer()).equals(body.subarray(0,64))) throw Error(name+' CORS/range check failed')
    console.log(name,'verified')
  }
}
