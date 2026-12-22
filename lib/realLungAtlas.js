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

export function paintSlice(canvas,d,plane,slice,palette,picked,regions,vessels,alpha,numbers,mip=false,borders=false){
  const w=d.nx,h=plane==='axial'?d.ny:d.nz
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const ctx=canvas.getContext('2d')
  const pixels=ctx.createImageData(w,h), out=pixels.data
  const axis=axisIndex[plane],stride=[1,d.nx,d.nx*d.ny][axis]
  const radius=mip?Math.floor(4.5/d.spacing[axis]):0
  const start=-Math.min(slice,radius)*stride
  const end=Math.min([d.nx,d.ny,d.nz][axis]-1-slice,radius)*stride
  const lobes=Object.fromEntries(Object.entries(palette).map(([k,p])=>[k,p.lobe==='lingula'?'upper':p.lobe]))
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
    if(active)ids[i]=id
    if(active&&numbers){
      const c=centers[id]??(centers[id]=[0,0,0])
      c[0]+=u;c[1]+=v;c[2]++
    }
    if(borders&&active&&!vessel){
      // Mark only contacts between different territories, never ribs or mediastinum.
      const left=u?(picked?regionAt(d,pointAt(plane,u-1,v,slice,d)):ids[i-1]):0
      const above=v?(picked?regionAt(d,pointAt(plane,u,v-1,slice,d)):ids[i-w]):0
      const right=picked&&u+1<w?regionAt(d,pointAt(plane,u+1,v,slice,d)):0
      const below=picked&&v+1<h?regionAt(d,pointAt(plane,u,v+1,slice,d)):0
      const vertical=left&&left!==id?left:right&&right!==id?right:0
      const edge=vertical||(above&&above!==id?above:below&&below!==id?below:0)
      if(edge){
        const weight=(lobes[id]===lobes[edge] ? .48 : .82)*(vertical?1:h/w)
        for(let k=0;k<3;k++)out[i*4+k]+=weight*(250-out[i*4+k])
      }
    }
  }
  ctx.putImageData(pixels,0,0)
  return numbers&&regions?labelAnchors(ids,w,h,centers,picked):[]
}

// Distance from the nearest boundary, in display coordinates. A centroid alone
// can land in a neighbouring segment or on the rim of a crescent-shaped region.
export function labelAnchors(ids,w,h,centers,picked){
  const clearance=new Float32Array(ids.length)
  const dy=w/h
  const best={}
  for(let i=0;i<ids.length;i++){
    const id=ids[i]
    if(!id)continue
    clearance[i]=Math.min(i%w&&ids[i-1]===id?clearance[i-1]+1:0,
      ids[i-w]===id?clearance[i-w]+dy:0)
  }
  for(let i=ids.length-1;i>=0;i--){
    const id=ids[i]
    if(!id)continue
    const u=i%w,v=Math.floor(i/w)
    const gap=clearance[i]=Math.min(clearance[i],
      u<w-1&&ids[i+1]===id?clearance[i+1]+1:0,
      ids[i+w]===id?clearance[i+w]+dy:0)
    const [sx,sy,n]=centers[id]
    if(!picked&&n<w*h*.00055)continue
    const score=gap-.15*Math.hypot(u-sx/n,(v-sy/n)*dy)
    if(!best[id]||score>best[id].score)best[id]={id,x:(u+.5)/w,y:(v+.5)/h,gap:gap/w,score}
  }
  return Object.values(best).sort((a,b)=>b.gap-a.gap)
}

// Keep all pointers inside their own regions. Offset only the text when a
// segment is thin or when labels would overlap at the current viewport size.
export function layoutLabels(anchors,width,height,palette,picked){
  if(!width||!height)return []
  const font=Math.min(14,Math.max(10,width*.032))
  const placed=[]
  for(const a of anchors){
    const hw=(palette[a.id].code.length*.72*font+13)/2,hh=(1.15*font+9)/2
    const cx=a.x*width,cy=a.y*height
    let best=null
    for(let ring=0;ring<=7;ring++){
      for(let j=0;j<(ring?16:1);j++){
        const theta=j*Math.PI/8
        const x=cx+Math.sin(theta)*ring*(hw+6),y=cy-Math.cos(theta)*ring*(hh+9)
        if(x<hw||x>width-hw||y<hh||y>height-hh)continue
        if(Math.abs(x-width/2)<hw+16&&Math.min(y,height-y)<hh+22)continue
        if(Math.abs(y-height/2)<hh+15&&Math.min(x,width-x)<hw+22)continue
        if(placed.some(p=>Math.abs(p.tx*width-x)<hw+p.hw&&Math.abs(p.ty*height-y)<hh+p.hh))continue
        const penalty=anchors.some(b=>b!==a&&Math.abs(b.x*width-x)<hw+3&&Math.abs(b.y*height-y)<hh+3)?1000:0
        const cost=penalty+(ring?Math.hypot(x-cx,y-cy):picked||a.gap*width<hh*.75?80:0)
        if(!best||cost<best.cost)best={...a,tx:x/width,ty:y/height,hw,hh,cost,leader:ring>0}
      }
      if(best&&best.cost<70)break
    }
    if(best)placed.push(best)
  }
  return placed
}
