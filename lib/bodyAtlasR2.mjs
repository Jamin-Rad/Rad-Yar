import { AwsClient } from 'aws4fetch'

export function atlasStore() {
  const { ATLAS_R2_ACCOUNT: account, ATLAS_R2_BUCKET: bucket,
    ATLAS_R2_ACCESS_KEY_ID: accessKeyId, ATLAS_R2_SECRET_ACCESS_KEY: secretAccessKey } = process.env
  if (!account && !bucket && !accessKeyId && !secretAccessKey) return null
  if (!/^[a-f0-9]{32}(?:\.eu)?$/.test(account || '') ||
      !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket || '') || !accessKeyId || !secretAccessKey) {
    throw Error('Invalid atlas storage configuration')
  }
  const client = new AwsClient({ accessKeyId, secretAccessKey, service:'s3', region:'auto' })
  const object = hash => {
    if (!/^[a-f0-9]{64}$/.test(hash)) throw Error('Invalid asset ID')
    return 'https://' + account + '.r2.cloudflarestorage.com/' + bucket + '/atlas/' + hash + '.enc'
  }
  return {
    client, object,
    async signed(hash) {
      return (await client.sign(object(hash) + '?X-Amz-Expires=600', {method:'GET', aws:{signQuery:true}})).url
    },
  }
}
