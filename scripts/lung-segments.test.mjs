import test from 'node:test'
import assert from 'node:assert/strict'
import { segments } from '../lib/lungSegments.js'
const planes = ['axial','coronal','sagittal']
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { axisIndex, offset, pointAt, project, regionAt, paintSlice, labelAnchors, layoutLabels } from '../lib/realLungAtlas.js'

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
    if (id<2 || id>19 || (branches[n]!==0 && branches[n]!==id)) assert.fail('Unexpected region at '+n)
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
  const buf=gunzipSync(file('segments3d-av.gz'))
  let p=0
  for(let id=2;id<=20;id++){
    const vertices=buf.readUInt32LE(p),faces=buf.readUInt32LE(p+4)
    assert.ok(vertices>0&&vertices<65536&&faces>0)
    p+=8+6*vertices
    for(let i=0;i<faces*3;i++,p+=2)assert.ok(buf.readUInt16LE(p)<vertices)
    p+=2*vertices
  }
  assert.equal(p,buf.length)
  assert.equal(gunzipSync(file('arteries.gz')).length,157*512*512/8)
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
  const render=(v,m)=>paintSlice(canvas,data,'axial',3,{},0,false,v,.3,false,m)
  render(true,false)
  assert.deepEqual(rgb,[40,40,40])
  render(false,true)
  assert.deepEqual(rgb,[180,180,180])
  render(true,true)
  assert.deepEqual(rgb,[202,148,145])
  render(false,false)
  assert.deepEqual(rgb,[40,40,40])
})

test('Each 3D segment matches its CT volume, side and position',()=>{
  const ct=gunzipSync(file('territories.gz'))
  const buf=gunzipSync(file('segments3d-av.gz'))
  const {nx,ny,spacing:[sx,sy,sz]}=JSON.parse(file('manifest.json'))
  const stats=Array.from({length:20},()=>[0,0,0,0])
  for(let n=0;n<ct.length;n++){
    if(!ct[n])continue
    const row=stats[ct[n]]
    row[0]++
    row[1]+=(n%nx)*sx-160
    row[2]+=Math.floor(n/(nx*ny))*sz-140
    row[3]+=158-(Math.floor(n/nx)%ny)*sy
  }
  let p=0
  for(let id=2;id<20;id++){
    const nv=buf.readUInt32LE(p),nf=buf.readUInt32LE(p+4)
    p+=8
    const vertex=i=>[0,2,4].map(k=>buf.readInt16LE(p+i*6+k)/32)
    let volume=0
    const moment=[0,0,0]
    for(let j=0;j<nf;j++){
      const index=p+nv*6+j*6
      const [a,b,c]=[0,2,4].map(k=>vertex(buf.readUInt16LE(index+k)))
      const v=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6
      volume+=v
      for(let k=0;k<3;k++)moment[k]+=v*(a[k]+b[k]+c[k])/4
    }
    const [count,...sum]=stats[id]
    assert.ok(Math.abs(volume/(count*sx*sy*sz)-1)<.05,segments[id-2].id)
    assert.ok(Math.hypot(...moment.map((m,k)=>m/volume-sum[k]/count))<2,segments[id-2].id)
    p+=nv*8+nf*6
  }
})

test('CT label pointers stay in their own segment and visible labels do not collide',()=>{
  const data={nx:512,ny:512,nz:157,territories:gunzipSync(file('territories.gz'))}
  const palette=Object.fromEntries(segments.map((v,i)=>[i+2,v]))
  const seen=new Set()
  for(const plane of planes){
    const w=512,h=plane==='axial'?512:157
    for(let slice=0;slice<(plane==='axial'?157:512);slice++){
      const ids=new Uint8Array(w*h),centers={}
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const id=regionAt(data,pointAt(plane,x,y,slice,data))
        if(id<2)continue
        ids[y*w+x]=id
        const c=centers[id]??(centers[id]=[0,0,0])
        c[0]+=x;c[1]+=y;c[2]++
      }
      const anchors=labelAnchors(ids,w,h,centers,0)
      for(const width of [210,360,660]){
        const height=plane==='axial'?width:width*.883
        const marks=layoutLabels(anchors,width,height,palette,0)
        assert.equal(marks.length,anchors.length,plane+' '+slice+' at '+width)
        for(const m of marks){
          seen.add(plane+'-'+m.id)
          assert.equal(ids[Math.floor(m.y*h)*w+Math.floor(m.x*w)],m.id)
          for(const b of marks)if(b!==m)
            assert.ok(Math.abs(b.tx-m.tx)*width>=b.hw+m.hw-.001||Math.abs(b.ty-m.ty)*height>=b.hh+m.hh-.001)
        }
      }
    }
  }
  assert.equal(seen.size,3*18)
})

test('Atlas surfaces map to all CT regions and close at the apex and base', async () => {
  const { buildAtlasLung } = await import('../lib/lungDiagram.js')
  const palette = Object.fromEntries(segments.map((v,i)=>[i+2,v]))
  const ids = new Set()
  for (const side of [-1,1]) {
    const lung = buildAtlasLung(side,palette)
    const edges = new Map()
    assert.equal(lung.children.length,side<0 ? 10 : 9)
    for (const mesh of lung.children) {
      const {id,seg} = mesh.userData
      ids.add(id)
      assert.equal(palette[id].side,side<0 ? 'R' : 'L')
      assert.equal(palette[id].code.split('+').map(x=>Number(x.replace('S',''))).includes(seg),true)
      const {position} = mesh.geometry.attributes
      const indices = mesh.geometry.index.array
      const vertices = Array.from({length:position.count},(_,i)=>
        [position.getX(i),position.getY(i),position.getZ(i)].map(x=>Math.round(x*1000)).join(','))
      for(let i=0;i<indices.length;i+=3){
        const [a,b,c]=[vertices[indices[i]],vertices[indices[i+1]],vertices[indices[i+2]]]
        if(a===b||b===c||a===c)continue
        for(const [p,q] of [[a,b],[b,c],[c,a]]){
          const key=p<q?p+'_'+q:q+'_'+p
          edges.set(key,(edges.get(key)??0)+(p<q?1:-1))
        }
      }
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    assert.equal([...edges.values()].filter(n=>n!==0).length,0)
  }
  assert.equal(ids.size,18)
})

test('Both DRRs have three independently visible, overlapping lobe layers',async()=>{
  const {default:sharp}=await import('sharp')
  for(const name of ['pa','lateral']){
    const base=await sharp(file(name+'-drr.png')).metadata()
    const channels=await Promise.all([0,1,2].map(async j=>{
      const {data,info}=await sharp(file(name+'-lobe-'+j+'.png')).extractChannel('alpha').raw().toBuffer({resolveWithObject:true})
      assert.equal(info.width,base.width)
      assert.equal(info.height,base.height)
      assert.ok(data.filter(x=>x>50).length>1000)
      return data
    }))
    for(const j of [0,1,2]){
      assert.ok(channels[j].some((v,i)=>v>50&&channels[(j+1)%3][i]>50))
    }
  }
})
