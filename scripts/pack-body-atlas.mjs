// Run with node --env-file=.env.local scripts/pack-body-atlas.mjs <private viewer directory>.
import { createCipheriv, randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const key = Buffer.from(process.env.BODY_ATLAS_KEY || '', 'base64')
if (key.length !== 32) throw new Error('Missing or invalid BODY_ATLAS_KEY')
const source = process.argv[2]
if (!source) throw new Error('Missing private input directory')
const output = new URL('../data/body-atlas/', import.meta.url)
mkdirSync(output, { recursive: true })
for (const name of ['viewer.html', 'male.json.gz', 'female.json.gz']) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  cipher.setAAD(Buffer.from(name))
  const data = cipher.update(readFileSync(join(source, name)))
  const end = cipher.final()
  writeFileSync(new URL(name + '.enc', output), Buffer.concat([iv, cipher.getAuthTag(), data, end]))
}
