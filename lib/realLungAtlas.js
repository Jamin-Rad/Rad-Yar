export const root='/educational/lung-atlas-v2'
export const axisIndex={axial:2,coronal:1,sagittal:0}
export const pointAt = (mode,u,v,s,d) => mode==='axial'?[u,v,s]:mode==='coronal'?[u,s,d.nz-1-v]:[s,u,d.nz-1-v]
export const project = (mode,[x,y,z],d) => [mode==='sagittal'?y:x,mode==='axial'?y:d.nz-1-z]
export const offset = (d,[x,y,z])=>(z*d.ny+y)*d.nx+x
export const toMask = v=>Math.round(v*287/511)
export const regionAt = (data,[x,y,z])=>data.territories[(z*288+toMask(y))*288+toMask(x)]

export async function compressed(file) {
  const r=await fetch(root+'/'+file)
  if(!r.ok)throw Error(file)
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}

async function volume(nz){
  const gray=new Uint8Array(512*512*nz)
  // Two parallel decoders bound peak memory on phones.
  let next=0
  async function decode(){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=512
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    while(next*16<nz){
      const sheet=next++
      const im=new Image()
      im.src=root+'/full-'+sheet+'.webp'
      await im.decode()
      for(let j=0;j<16&&sheet*16+j<nz;j++){
        ctx.drawImage(im,(j%4)*512,Math.floor(j/4)*512,512,512,0,0,512,512)
        const pixels=ctx.getImageData(0,0,512,512).data
        const base=(sheet*16+j)*512*512
        for(let i=0;i<512*512;i++)gray[base+i]=pixels[i*4]
      }
    }
  }
  await Promise.all([decode(),decode()])
  return gray
}

let cache
export function loadAtlas(){
  if(!cache)cache=(async()=>{
    const m=await (await fetch(root+'/manifest.json')).json()
    const [gray,regions,vessels]=await Promise.all([volume(m.nz),compressed('territories.gz'),compressed('arteries.gz')])
    if(regions.byteLength!==288*288*m.nz||vessels.byteLength*8!==gray.length)throw Error('Volume dimensions')
    const centers=Object.fromEntries(Object.entries(m.centers).map(([id,[x,y,z]])=>
      [id,[Math.round(x*511/287),Math.round(y*511/287),z]]))
    return {gray,territories:new Uint8Array(regions),vessels:new Uint8Array(vessels),centers,
      nx:512,ny:512,nz:m.nz,spacing:[.625,.625,m.spacing[2]]}
  })().catch(e=>{cache=null;throw e})
  return cache
}

export function paintSlice(canvas,d,plane,slice,palette,picked,regions,vessels,alpha,numbers,mip=false){
  const w=d.nx,h=plane==='axial'?d.ny:d.nz
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const ctx=canvas.getContext('2d')
  const pixels=ctx.createImageData(w,h), out=pixels.data
  const axis=axisIndex[plane],stride=[1,d.nx,d.nx*d.ny][axis]
  const radius=mip?Math.floor(4.5/d.spacing[axis]):0
  const start=-Math.min(slice,radius)*stride
  const end=Math.min([d.nx,d.ny,d.nz][axis]-1-slice,radius)*stride
  const centers={},ids=new Uint8Array(w*h)
  for(let v=0;v<h;v++)for(let u=0;u<w;u++){
    const xyz=pointAt(plane,u,v,slice,d), n=offset(d,xyz), i=v*w+u
    const id=regionAt(d,xyz)
    let tone=d.gray[n],vessel=false
    for(let j=n+start;j<=n+end;j+=stride){
      if(d.gray[j]>tone)tone=d.gray[j]
      if(vessels&&(d.vessels[j>>3]&(128>>(j&7))))vessel=true
    }
    const active=regions&&id>1&&(!picked||id===picked)
    const color=vessel?[255,74,63]:active?palette[id].rgb:null
    const opacity=vessel ? .78 : alpha
    for(let k=0;k<3;k++)out[i*4+k]=color?tone*(1-opacity)+color[k]*opacity:tone
    out[i*4+3]=255
    if(active&&numbers){
      ids[i]=id
      const c=centers[id]??(centers[id]=[0,0,0])
      c[0]+=u;c[1]+=v;c[2]++
    }
  }
  ctx.putImageData(pixels,0,0)
  const marks=[]
  for(const [id,[sx,sy,count]] of Object.entries(centers).sort((a,b)=>b[1][2]-a[1][2])){
    if(!picked&&count<w*h*.002)continue
    let x,y,best=Infinity
    for(let i=0;i<ids.length;i++){
      if(ids[i]!==+id)continue
      const u=i%w,v=Math.floor(i/w),dist=((u-sx/count)/w)**2+((v-sy/count)/h)**2
      if(dist<best){best=dist;x=(u+.5)/w;y=(v+.5)/h}
    }
    if(!marks.some(p=>Math.abs(p.x-x)<.105&&Math.abs(p.y-y)<.077))marks.push({x,y,id})
  }
  return marks
}
