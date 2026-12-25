import { createClient } from '@supabase/supabase-js'
import { normalizeSupabaseUrl } from '../lib/supabase/url.js'
if (process.env.VERCEL_ENV !== 'production') process.exit(0)
const url = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL)
if (url !== 'https://rqqywyollxbcbzeodpto.supabase.co') throw Error('Wrong project')
const {storage} = createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}})
const bucket='body-atlas-private'
const targets=[
  "b16b68e91ad0995b7f77c5bb011e2546094b16dbf920c94c40d1740972b60133.enc",
  "c307e113f125bcca8799a11631d1d01f1005c6d8a3bb5d5266b18e5280634a52.enc",
  "565060dad055b8060aff624780ce43b7248a79216023dff2b0f6dcd0456b7bba.enc",
  "fd37d62edbd71d3db2253bdceb707f7cd5e88928c5276c186e243d16108f3711.enc",
  "41e8f395d1c8cb871abc084fd2dfd2e52779b9b11aec7c128b9b0990e09ed734.enc",
  "9bb81c74b406b718bc22dbaa3242bb89b5ea80b109e05d7c99a8489c84a41bb6.enc",
  "d0a30f38447bbf276f63ca86b1012de630b12d84e5f6d822541d3ab468448468.enc",
  "91834124b0facffab1c68162f93cffecad5f748e46419ead1f8a9abb154dcf33.enc"
]
const {data:all,error}=await storage.listBuckets()
if (error) throw Error('Cannot list buckets')
const found=all.find(b=>b.name===bucket)
if(!found)process.exit(0)
if(found.public!==false)throw Error('Unexpected public bucket')
const files=storage.from(bucket)
const {data:list,error:failed}=await files.list('',{limit:20})
if(failed||list.some(f=>!targets.includes(f.name)))throw Error('Unexpected bucket contents')
if(list.length){
  const {error}=await files.remove(list.map(f=>f.name))
  if(error) throw Error('Failed to remove retired CT files')
}
const {data:remaining,error:check}=await files.list('',{limit:1})
if(check||remaining.length)throw Error('Unexpected remaining objects')
const {error:del}=await storage.deleteBucket(bucket)
if(del)throw Error('Could not delete empty private CT bucket')
console.log('Retired CT objects and empty bucket removed')
