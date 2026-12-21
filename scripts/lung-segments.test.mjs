import test from 'node:test'
import assert from 'node:assert/strict'
import { ctPixels, focusPoints, labelAt, positionFor, segments, surface, xrayPixels } from '../lib/lungSegments.js'
const planes = ['axial','coronal','sagittal']
test('18 labeled teaching territories with distinct sides and shared CT coordinates', () => {
  assert.equal(segments.filter(s=>s.side==='R').length,10)
  assert.equal(segments.filter(s=>s.side==='L').length,8)
  for(const segment of segments) {
    const {id}=segment, point=focusPoints[id]
    assert.equal(labelAt(...point),id)
    assert.ok(segment.side==='R'?point[0]<0:point[0]>0)
    for(const plane of planes) {
      const slice=positionFor(plane,point)
      assert.ok(ctPixels(plane,slice,80,id,true).present.has(id),id+' / '+plane)
    }
  }
})
test('right/left segment groupings and color overlay do not modify the underlying image', () => {
  assert.equal(segments.find(x=>x.id==='L4').lobe,'lingula')
  assert.equal(segments.find(x=>x.id==='R4').lobe,'middle')
  assert.ok(segments.find(x=>x.id==='L1+2')&&segments.find(x=>x.id==='L7+8'))
  assert.deepEqual(xrayPixels(60,'R5',false),xrayPixels(60,'L7+8',false))
  assert.notDeepEqual(xrayPixels(60,'R5',true),xrayPixels(60,'R5',false))
  const ids=new Set(surface().map(face=>face.id))
  for(const x of segments)assert.ok(ids.has(x.id),x.id)
})

import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { axisIndex, offset, pointAt } from '../lib/realLungAtlas.js'

for (const version of [2,3]) {
  test('Every segment opens on its own mask in all three planes, atlas v'+version, () => {
    const read = name => readFileSync(new URL('../public/educational/lung-atlas-v'+version+'/'+name, import.meta.url))
    const data = JSON.parse(read('manifest.json'))
    const mask = gunzipSync(read('labels.gz'))
    assert.equal(mask.length, data.nx*data.ny*data.nz)
    segments.forEach((segment,i) => {
      const id = i+2
      const center = data.centers[id]
      const [x,y,z] = center
      assert.equal(x < data.nx/2, segment.side === 'R')
      for (const plane of planes) {
        const u = plane === 'sagittal' ? y : x
        const v = plane === 'axial' ? y : data.nz-1-z
        const xyz = pointAt(plane,u,v,center[axisIndex[plane]],data)
        assert.deepEqual(xyz,center)
        assert.equal(mask[offset(data,xyz)],id,segment.id+' / '+plane)
      }
    })
  })
}

test('Estimated CT regions cover all 18 segment centres without colouring central airways', () => {
  const read = name => readFileSync(new URL('../public/educational/lung-atlas-v2/'+name, import.meta.url))
  const data = JSON.parse(read('manifest.json'))
  const mask = gunzipSync(read('territories.gz'))
  const branches = gunzipSync(read('labels.gz'))
  assert.equal(mask.length, data.nx*data.ny*data.nz)
  const counts = new Uint32Array(20)
  for (let n=0; n<mask.length; n++) {
    const id = mask[n]
    if (!id) continue
    if (id<2 || id>19 || branches[n]===1) assert.fail('Unexpected region at '+n)
    counts[id]++
  }
  segments.forEach((segment,i) => {
    const id = i+2
    assert.equal(mask[offset(data,data.centers[id])],id,segment.id)
    assert.ok(counts[id]>5000,segment.id)
  })
})
