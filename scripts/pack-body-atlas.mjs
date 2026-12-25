// Generate <sex>.geometry.gz with encode-mesh.mjs first. Run with node --env-file=.env.local scripts/pack-body-atlas.mjs <private viewer directory>.
import { createCipheriv, createHash, randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'

const key = Buffer.from(process.env.BODY_ATLAS_KEY || '', 'base64')
if (key.length !== 32) throw new Error('Missing or invalid BODY_ATLAS_KEY')
const source = process.argv[2]
if (!source) throw new Error('Missing private input directory')
const output = new URL('../data/body-atlas/', import.meta.url)
mkdirSync(output, { recursive: true })
function encrypt(key, name, bytes) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  cipher.setAAD(Buffer.from(name))
  const data = Buffer.concat([cipher.update(bytes), cipher.final()])
  return Buffer.concat([iv, data, cipher.getAuthTag()])
}
function save(name, bytes) {
  writeFileSync(new URL(name + '.enc', output), bytes)
}
save('viewer.html', encrypt(key, 'viewer.html', readFileSync(join(source, 'viewer.html'))))
if (process.argv.includes('--viewer-only')) process.exit(0)

// Separate run lengths from their uint16 organ IDs before gzip.
function packLabels(raw) {
  const values = new Uint16Array(raw.buffer, raw.byteOffset, raw.length/2)
  const lengths = Buffer.alloc(values.length), ids = Buffer.alloc(raw.length)
  let n = 0
  for (let i=0; i<values.length;) {
    const start = i, id = values[i++]
    while (i<values.length && values[i] === id && i-start < 255) i++
    lengths[n] = i-start
    ids.writeUInt16LE(id,2*n++)
  }
  return gzipSync(Buffer.concat([lengths.subarray(0,n),ids.subarray(0,2*n)]))
}

// Reorder original bytes into planar runs. No interpolation or requantization.
function block(ct, [w,h,d], axis, first, count) {
  if (axis === 2) return ct.subarray(first*w*h,(first+count)*w*h)
  const out = Buffer.alloc(count*d*(axis === 0 ? h : w))
  let p = 0
  for (let i=first; i<first+count; i++) {
    for (let z=0; z<d; z++) {
      if (axis === 0) {
        for (let y=0; y<h; y++) out[p++] = ct[(z*h+y)*w+i]
      } else {
        const pos = (z*h+i)*w
        ct.copy(out,p,pos,pos+w)
        p += w
      }
    }
  }
  return out
}
for (const sex of ['male','female']) {
  const { ct, mesh, labels, pelvic, ...metadata } = JSON.parse(gunzipSync(readFileSync(join(source, sex+'.json.gz'))))
  // Only this per-release, per-volume key goes to the authorized viewer.
  const dataKey = randomBytes(32)
  const files = {}
  function archive(field, inputs) {
    const pieces = [], offsets = [0]
    for (const bytes of inputs) {
      const piece = encrypt(dataKey, sex+'.'+field+'.'+pieces.length, bytes)
      if (piece.length > 3*1024*1024) throw Error('Oversize atlas piece')
      pieces.push(piece)
      offsets.push(offsets.at(-1)+piece.length)
    }
    const bundle = Buffer.concat(pieces)
    const hash = createHash('sha256').update(bundle).digest('hex')
    files[field] = { hash, offsets }
    save(sex+'.'+field, bundle)
    console.log(sex,field,pieces.length,bundle.length)
  }
  const model = [readFileSync(join(source,sex+'.geometry.gz')),packLabels(gunzipSync(Buffer.from(labels,'base64')))]
  if (pelvic) {
    const { bytes, ...info } = pelvic
    metadata.pelvic = info
    model.push(Buffer.from(bytes, 'base64'))
  }
  const sizes = model.map(b=>b.length)
  const all = Buffer.concat(model)
  const chunkSize = 2*1024*1024
  archive('model',Array.from({ length: Math.ceil(all.length/chunkSize) }, (_,i)=>all.subarray(i*chunkSize,(i+1)*chunkSize)))
  const raw = gunzipSync(Buffer.from(ct,'base64'))
  const dims = metadata.size.slice()
  dims[0] -= 2*metadata.pad
  if (raw.length !== dims[0]*dims[1]*dims[2]) throw Error('CT layout mismatch')
  const steps = [2,2,8]
  for (const axis of [0,1,2]) {
    const step = steps[axis]
    const runs = []
    for (let i=0; i<dims[axis]; i+=step) {
      runs.push(gzipSync(block(raw,dims,axis,i,Math.min(step,dims[axis]-i))))
    }
    archive('ct'+axis,runs)
  }
  const name = sex+'.index'
  save(name, encrypt(key,name,Buffer.from(JSON.stringify({
    ...metadata, sizes, steps, files, dataKey:dataKey.toString('base64')
  }))))
}
