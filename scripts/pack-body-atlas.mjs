// Run with node --env-file=.env.local scripts/pack-body-atlas.mjs <private viewer directory>.
import { createCipheriv, createHash, randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'

const key = Buffer.from(process.env.BODY_ATLAS_KEY || '', 'base64')
if (key.length !== 32) throw new Error('Missing or invalid BODY_ATLAS_KEY')
const source = process.argv[2]
if (!source) throw new Error('Missing private input directory')
const output = new URL('../data/body-atlas/', import.meta.url)
mkdirSync(output, { recursive: true })
function seal(name, bytes) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  cipher.setAAD(Buffer.from(name))
  const data = cipher.update(bytes)
  const end = cipher.final()
  writeFileSync(new URL(name + '.enc', output), Buffer.concat([iv, cipher.getAuthTag(), data, end]))
}
seal('viewer.html', readFileSync(join(source, 'viewer.html')))
if (process.argv.includes('--viewer-only')) process.exit(0)
// Transfer the compressed binary streams directly. Each part is authenticated
// separately so a retry never has to reopen the entire volume.
const partSize = 3 * 1024 * 1024
for (const sex of ['male','female']) {
  const { ct, mesh, labels, pelvic, ...metadata } = JSON.parse(gunzipSync(readFileSync(join(source, sex+'.json.gz'))))
  const files = { ct, mesh, labels }
  if (pelvic) {
    const { bytes, ...info } = pelvic
    metadata.pelvic = info
    files.pelvic = bytes
  }
  const sizes = {}, chunks = []
  for (const [field, encoded] of Object.entries(files)) {
    const file = Buffer.from(encoded, 'base64')
    sizes[field] = file.length
    chunks.push(file)
  }
  const bytes = Buffer.concat(chunks)
  const parts = []
  for (let offset=0; offset<bytes.length; offset+=partSize) {
    const part = bytes.subarray(offset, offset+partSize)
    seal(sex+'.'+parts.length, part)
    parts.push({ length: part.length, hash: createHash('sha256').update(part).digest('hex') })
  }
  seal(sex+'.index', Buffer.from(JSON.stringify({ ...metadata, sizes, chunks: parts })))
}
