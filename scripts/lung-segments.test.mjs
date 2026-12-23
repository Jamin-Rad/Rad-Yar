import test from 'node:test'
import assert from 'node:assert/strict'
import { atlasPalette, segments } from '../lib/lungSegments.js'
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
test('The segmental arterial overlay covers the entire 512 × 512 × 157 grid',()=>{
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

test('CT highlights only interlobar contacts, including during selection',()=>{
  const d={nx:512,ny:512,nz:3,spacing:[.625,.625,1.8],gray:new Uint8Array(512*512*3),territories:new Uint8Array(288*288*3)}
  const palette=Object.fromEntries(segments.map((s,i)=>[i+2,{...s,rgb:[0,0,0]}]))
  let pixels
  const canvas={getContext:()=>({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData:({data})=>{pixels=data}
  })}
  for(const plane of planes){
    for(const [a,b,expected] of [[2,5,250],[5,7,250],[14,16,250],[13,14,0],[2,3,0],[2,0,0],[2,16,0]]){
      for(let z=0;z<3;z++)for(let y=0;y<288;y++)for(let x=0;x<288;x++)
        d.territories[(z*288+y)*288+x]=(plane==='sagittal'?y:x)<144?a:b
      const anchors=paintSlice(canvas,d,plane,1,palette,a,true,false,.3,true,false,true)
      assert.deepEqual(anchors.map(m=>m.id),[a])
      for(const x of [255,256])assert.equal(pixels[(512+x)*4],expected,plane+' '+a+' '+b)
    }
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
      assert.equal(mesh.material.color.getHexString(),atlasPalette[id].color.slice(1))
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

test('Atlas picking follows the plate landmarks on the costal, mediastinal, anterior and posterior surfaces',async()=>{
  const { buildAtlasLung }=await import('../lib/lungDiagram.js')
  const { Raycaster,Vector3 }=await import('three')
  const palette=Object.fromEntries(segments.map((v,i)=>[i+2,v]))
  for(const side of [-1,1]){
    const lung=buildAtlasLung(side,palette)
    const observed=new Set()
    // Look along the four principal axes. Each sample is a transverse
    // coordinate, cranio-caudal position and expected plate number.
    function sample(direction,landmarks){
      const [x,,z]=direction
      const ray=new Raycaster()
      for(const [u,y,seg] of landmarks){
        ray.set(new Vector3(x?200*x:side*u,y,z?200*z:u),new Vector3(-x,0,-z))
        const hit=ray.intersectObjects(lung.children,false)[0]
        assert.equal(hit?.object.userData.seg,seg,JSON.stringify({side,direction,u,y}))
        observed.add(seg)
      }
    }
    sample([0,0,1],[[-20,100,1],[-20,40,3],[20,-20,4],side<0?[-20,-40,5]:[20,-60,5]])
    sample([0,0,-1],[[0,80,2],[0,0,6],[10,-80,10]])
    sample([side,0,0],[[-65,-80,10],[-35,-80,9],[10,-80,8],[40,20,3]])
    sample([-side,0,0],[[50,40,3],[-60,0,6],[0,-40,side<0?7:8]])
    assert.equal(observed.size,lung.children.length)
    lung.children.forEach(mesh=>{mesh.geometry.dispose();mesh.material.dispose()})
  }
})

test('3D side views isolate one lung at the orbit centre and paired views restore both',async()=>{
  const { buildAtlasLung,positionAtlasLungs }=await import('../lib/lungDiagram.js')
  const { Box3, Vector3 }=await import('three')
  const lungs=[-1,1].map(side=>buildAtlasLung(side,atlasPalette))
  for(const view of [2,3]){
    for(const side of ['R','L']){
      positionAtlasLungs(lungs,view,side)
      const visible=lungs.filter(lung=>lung.visible)
      assert.deepEqual(visible.map(lung=>lung.userData.side),[side])
      const lung=visible[0]
      const center=new Box3().setFromObject(lung,true).getCenter(new Vector3())
      assert.ok(center.length()<6)
      const outward=new Vector3(side==='R'?-1:1,0,0).applyQuaternion(lung.quaternion)
      assert.ok(view===2?outward.z>.98:outward.z<-.98)
    }
    positionAtlasLungs(lungs,view-2,'L')
    assert.ok(lungs.every(lung=>lung.visible))
    assert.ok(lungs[0].position.x<0&&lungs[1].position.x>0)
  }
  for(const lung of lungs)lung.children.forEach(mesh=>{mesh.geometry.dispose();mesh.material.dispose()})
})

test('The plate and CT palette agree for each branch and for combined left territories',async()=>{
  const {default:sharp}=await import('sharp')
  const {paintPlate}=await import('../lib/lungPlateColors.js')
  const {data,info:{width,height}}=await sharp(file('bronchi-unlabelled.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  const pixels=new Uint8ClampedArray(data)
  paintPlate({data:pixels,width,height},atlasPalette)
  const probes=[
    [468,902,2],[414,944,3],[472,968,4],[434,1015,5],[491,1030,6],
    [900,975,7],[667,1350,8],[418,1076,9],[944,1067,10],[880,1078,11],
    [590,902,12],[793,909,12],[583,968,13],[611,1010,14],[615,1050,15],
    [787,975,16],[649,1090,17],[743,1071,18],[795,1076,19],
    [139,533,5],[154,580,6],[181,306,2],[202,744,10]
  ]
  for(const [x,y,id] of probes){
    const i=4*(Math.round(x*width/1015)+width*Math.round(y*height/1464))
    const [r,g,b]=pixels.slice(i,i+3)
    const [R,G,B]=atlasPalette[id].rgb
    // Allow local shading, but preserve hue and chromatic direction.
    const delta=Math.atan2(Math.sqrt(3)*(g-b),2*r-g-b)-Math.atan2(Math.sqrt(3)*(G-B),2*R-G-B)
    assert.ok(Math.cos(delta)>.97,atlasPalette[id].id+' at '+x+','+y)
  }
  assert.notEqual(atlasPalette[5].color,atlasPalette[14].color)
  assert.notEqual(atlasPalette[6].color,atlasPalette[15].color)
})

test('Simulated PA and lateral views share a plate with two distinct panels',async()=>{
  const {default:sharp}=await import('sharp')
  const plate=sharp(file('chest-teaching.png'))
  const {width,height,format}=await plate.metadata()
  assert.deepEqual([width,height,format],[1839,855,'png'])
  for(const [left,w] of [[0,920],[1040,720]]){
    const panel=await plate.clone().extract({left,top:0,width:w,height}).greyscale().toBuffer()
    assert.ok((await sharp(panel).stats()).channels[0].stdev>25)
  }
})

test('All synthetic CT sheets cover the full registered grid and differ from the source',async()=>{
  const {default:sharp}=await import('sharp')
  const {nz}=JSON.parse(file('manifest.json'))
  for(let i=0;i<Math.ceil(nz/16);i++){
    const sheet=file('phantom-'+i+'.webp')
    const {width,height}=await sharp(sheet).metadata()
    assert.deepEqual([width,height],[2048,2048])
    assert.equal(sheet.equals(file('full-'+i+'.webp')),false)
  }
})
