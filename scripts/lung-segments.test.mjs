import test from 'node:test'
import assert from 'node:assert/strict'
import { segments } from '../lib/lungSegments.js'
const planes = ['axial','coronal','sagittal']
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { axisIndex, offset, pointAt, project, regionAt, paintSlice } from '../lib/realLungAtlas.js'

{
  const version=2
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

const file = name => readFileSync(new URL('../public/educational/lung-atlas-v2/'+name, import.meta.url))
test('All native CT crosshairs resolve to the selected segment in each plane',()=>{
  const data = JSON.parse(file('manifest.json'))
  data.nx=data.ny=512
  data.territories=gunzipSync(file('territories.gz'))
  for(let id=2;id<20;id++){
    const [x,y,z]=data.centers[id]
    const point=[Math.round(x*511/287),Math.round(y*511/287),z]
    for(const plane of planes){
      const [u,v]=project(plane,point,data)
      const xyz=pointAt(plane,u,v,point[axisIndex[plane]],data)
      assert.deepEqual(xyz,point)
      assert.equal(regionAt(data,xyz),id)
    }
  }
})
test('3D surfaces have valid indices and complete vertex shading',()=>{
  const buf=gunzipSync(file('segments3d.gz'))
  let p=0
  for(let id=2;id<=20;id++){
    const vertices=buf.readUInt32LE(p),faces=buf.readUInt32LE(p+4)
    assert.ok(vertices>0&&vertices<65536&&faces>0)
    p+=8+6*vertices
    for(let i=0;i<faces*3;i++,p+=2)assert.ok(buf.readUInt16LE(p)<vertices)
    p+=2*vertices
  }
  assert.equal(p,buf.length)
  assert.equal(gunzipSync(file('vessels.gz')).length,157*512*512/8)
})

test('MIP and vessel overlay respect slab position and leave source voxels intact',()=>{
  const data={nx:512,ny:512,nz:7,spacing:[.625,.625,1.8],
    territories:new Uint8Array(288*288*7),gray:new Uint8Array(512*512*7),
    vessels:new Uint8Array(512*512*7/8)}
  const center=offset(data,[100,50,3])
  data.gray[center]=40
  data.gray[center+512*512*2]=180
  data.gray[center+512*512*3]=250
  data.vessels[(center+512*512*2)>>3]=128>>(center&7)
  let rgb
  const canvas={getContext:()=>({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData:({data})=>{rgb=Array.from(data.slice((50*512+100)*4,(50*512+100)*4+3))}
  })}
  const render=(v,m)=>paintSlice(canvas,data,'axial',3,{},0,false,v,0,false,m)
  render(true,false)
  assert.deepEqual(rgb,[40,40,40])
  render(false,true)
  assert.deepEqual(rgb,[180,180,180])
  render(true,true)
  assert.ok(rgb[0]>rgb[1])
  render(false,false)
  assert.deepEqual(rgb,[40,40,40])
})
