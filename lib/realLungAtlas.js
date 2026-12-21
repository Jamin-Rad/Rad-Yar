export const modeKeys=['3d','axial','coronal','sagittal','xray']
const loadImage=(src)=>new Promise((resolve,reject)=>{
  const im=new Image()
  im.onload=()=>resolve(im)
  im.onerror=()=>reject(new Error('Missing atlas image'))
  im.src=src
})
async function request(root,path) {
  const r=await fetch(root+'/'+path)
  if(!r.ok)throw new Error('Missing atlas data')
  return r
}
async function gzip(root,path) {
  const r=await request(root,path)
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
const cache=new Map()
export function loadAtlas(real=false) {
  const root=real?'/educational/lung-atlas-v2':'/educational/lung-atlas-v3'
  if(cache.has(root))return cache.get(root)
  const promise=(async()=>{
    const m=await (await request(root,'manifest.json')).json()
    const sources=Array.from({length:m.ctCount},(_,i)=>loadImage(root+'/ct-'+i+'.webp'))
    const [images,labels,model,pa,regions]=await Promise.all([Promise.all(sources),gzip(root,'labels.gz'),gzip(root,'model.gz'),loadImage(root+'/pa.webp'),real?gzip(root,'territories.gz'):null])
    const {nx,ny,nz,columns,rows}=m, count=columns*rows
    const gray=new Uint8Array(nx*ny*nz)
    const canv=document.createElement('canvas'), ctx=canv.getContext('2d',{willReadFrequently:true})
    if(!ctx||labels.byteLength!==gray.length||(real&&regions.byteLength!==gray.length))throw new Error('Atlas geometry mismatch')
    canv.width=nx;canv.height=ny
    for(let k=0;k<nz;k++){
      const i=k%count
      ctx.drawImage(images[Math.floor(k/count)],(i%columns)*nx,Math.floor(i/columns)*ny,nx,ny,0,0,nx,ny)
      const d=ctx.getImageData(0,0,nx,ny).data
      for(let j=0;j<nx*ny;j++)gray[k*nx*ny+j]=d[j*4]
    }
    const dv=new DataView(model), meshes=[]
    for(let p=0;p<dv.byteLength;){
      const id=dv.getUint8(p),nv=dv.getUint32(p+1,true),nf=dv.getUint32(p+5,true)
      p+=9
      const vertices=new Float32Array(nv*3),faces=new Uint16Array(nf*3)
      for(let i=0;i<vertices.length;i++,p+=2)vertices[i]=dv.getInt16(p,true)/6
      for(let i=0;i<faces.length;i++,p+=2)faces[i]=dv.getUint16(p,true)
      meshes.push({id,vertices,faces})
    }
    const mask=new Uint8Array(labels)
    function indexSlices(values){
      const visible=[nx,ny,nz].map(size=>Array.from({length:size},()=>new Set()))
      for(let i=0;i<values.length;i++){
        const id=values[i]
        if(id<2)continue
        visible[0][i%nx].add(id)
        visible[1][Math.floor(i/nx)%ny].add(id)
        visible[2][Math.floor(i/(nx*ny))].add(id)
      }
      return visible
    }
    const territories=real?new Uint8Array(regions):mask
    return {...m,real,gray,labels:mask,visible:indexSlices(mask),territories,regionSlices:real?indexSlices(territories):null,meshes,pa}
  })().catch(e=>{cache.delete(root);throw e})
  cache.set(root,promise)
  return promise
}
export const axisIndex={axial:2,coronal:1,sagittal:0}
export function geometry(mode,d) {
  if(mode==='axial')return [d.nx,d.ny,d.spacing[0],d.spacing[1]]
  if(mode==='coronal')return [d.nx,d.nz,d.spacing[0],d.spacing[2]]
  return [d.ny,d.nz,d.spacing[1],d.spacing[2]]
}
export const pointAt = (mode,u,v,s,d) => mode==='axial'?[u,v,s]:mode==='coronal'?[u,s,d.nz-1-v]:[s,u,d.nz-1-v]
export const offset = (d,[x,y,z])=>(z*d.ny+y)*d.nx+x

function badge(ctx,x,y,text,color,align) {
  ctx.font='bold 10px system-ui'
  const w=ctx.measureText(text).width+11, a=align==='left'?x: x-w/2
  ctx.fillStyle='#061322';ctx.strokeStyle=color;ctx.lineWidth=1
  ctx.beginPath();ctx.roundRect(a,y-7,w,14,4);ctx.fill();ctx.stroke()
  ctx.fillStyle='#fff';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(text,a+w/2,y+.5)
}
export function paintSlice(canvas,d,mode,point,picked,overlay,palette,contrast,showRegions=false,opacity=.44,bronchi=false,numbers=true) {
  const values=showRegions?d.territories:d.labels
  const airwayOnly=d.real&&!showRegions
  const [w,h]=geometry(mode,d), s=point[axisIndex[mode]], ctx=canvas.getContext('2d')
  canvas.width=w;canvas.height=h
  const pixels=ctx.createImageData(w,h), centers={}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const n=offset(d,pointAt(mode,x,y,s,d)), j=(y*w+x)*4
    const tone=contrast ? Math.max(0,Math.min(255,(d.gray[n]-135)*2.1+135)) : d.gray[n]
    const id=values[n]
    const branch=showRegions&&bronchi&&d.labels[n]>1&&(!picked||picked===d.labels[n])
    const color=branch?[255,235,139]:palette[id]?.rgb
    const strength=showRegions ? opacity : airwayOnly ? .9 : picked ? .58 : .36
    const a=branch ? .97 : overlay&&color&&(!picked||id===picked) ? strength : 0
    for(let k=0;k<3;k++)pixels.data[j+k]=tone*(1-a)+(color?.[k]??tone)*a
    pixels.data[j+3]=255
    if((!showRegions||numbers)&&overlay&&id>1&&(!picked||id===picked)){
      const c=centers[id]??(centers[id]=[0,0,0]);c[0]+=x;c[1]+=y;c[2]++
    }
  }
  ctx.putImageData(pixels,0,0)
  const used=[]
  for(const [id,[tx,ty,n]] of Object.entries(centers).sort((a,b)=>b[1][2]-a[1][2])){
    if(n<(airwayOnly?5:30)&&!picked)continue
    // A branching airway can have its centroid outside its own mask.
    let x,y,best=Infinity
    for(let v=0;v<h;v++)for(let u=0;u<w;u++){
      const distance=(u-tx/n)**2+(v-ty/n)**2
      if(distance<best&&values[offset(d,pointAt(mode,u,v,s,d))]===+id){
        best=distance;x=u;y=v
      }
    }
    if(!picked&&used.some(([a,b])=>Math.abs(a-x)<24&&Math.abs(b-y)<14))continue
    used.push([x,y])
    if(showRegions){
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(1,mode==='axial'?1:d.spacing[0]/d.spacing[2])
      badge(ctx,0,0,palette[id].code,palette[id].color)
      ctx.restore()
      continue
    }
    const X=Math.max(24,Math.min(w-24,x+(x<w/2?-34:34))),Y=Math.max(12,y-17)
    ctx.beginPath();ctx.arc(x,y,3.8,0,Math.PI*2);ctx.strokeStyle='#061322';ctx.lineWidth=2;ctx.stroke()
    ctx.lineWidth=1;ctx.strokeStyle=palette[id].color;ctx.stroke()
    ctx.lineWidth=.85;ctx.strokeStyle=palette[id].color;ctx.beginPath();ctx.moveTo(x+(X-x)*.12,y+(Y-y)*.12);ctx.lineTo(X,Y);ctx.stroke()
    badge(ctx,X,Y,palette[id].code,palette[id].color)
  }
}
const paCache=new WeakMap()
function paMap(d,picked) {
  let maps=paCache.get(d)
  if(!maps){maps=new Map();paCache.set(d,maps)}
  if(maps.has(picked))return maps.get(picked)
  const map=new Uint8Array(d.nx*d.nz), count=new Float32Array(20)
  for(let z=0;z<d.nz;z++)for(let x=0;x<d.nx;x++) {
    count.fill(0)
    for(let y=0;y<d.ny;y++) {
      const id=d.labels[(z*d.ny+y)*d.nx+x]
      if(id>1 && (!picked||id===picked))count[id]+=1.7-y/d.ny
    }
    let id=0,best=5
    for(let i=2;i<count.length;i++)if(count[i]>best){best=count[i];id=i}
    map[(d.nz-1-z)*d.nx+x]=id
  }
  maps.set(picked,map)
  return map
}
export function paintPA(canvas,d,picked,overlay,palette) {
  const w=d.pa.naturalWidth,h=d.pa.naturalHeight
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  canvas.width=w;canvas.height=h
  ctx.drawImage(d.pa,0,0,w,h)
  if(!overlay)return
  const map=paMap(d,picked), pixels=ctx.getImageData(0,0,w,h), centers={}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=Math.min(d.nx-1,Math.floor(x/w*d.nx)),v=Math.min(d.nz-1,Math.floor(y/h*d.nz))
    const id=map[v*d.nx+u], color=palette[id]?.rgb
    if(!color)continue
    const right=u+1<d.nx?map[v*d.nx+u+1]:0,bottom=v+1<d.nz?map[(v+1)*d.nx+u]:0
    const a=(right!==id||bottom!==id) ? .68 : picked ? .52 : .39, j=(y*w+x)*4
    for(let k=0;k<3;k++)pixels.data[j+k]=pixels.data[j+k]*(1-a)+color[k]*a
    const c=centers[id]??(centers[id]=[0,0,0]);c[0]+=x;c[1]+=y;c[2]++
  }
  ctx.putImageData(pixels,0,0)
  const placed=[]
  for(const [id,[tx,ty,n]] of Object.entries(centers).sort((a,b)=>b[1][2]-a[1][2])){
    if(n<(picked?100:440))continue
    const x=tx/n,y=ty/n
    if(placed.some(([a,b])=>Math.abs(a-x)<32&&Math.abs(b-y)<19))continue
    placed.push([x,y]);badge(ctx,x,y,palette[id].code,palette[id].color)
  }
}
export function paintModel(canvas,d,angle,tilt,selected,palette,showShell=true) {
  const step=Math.PI/180, ca=Math.cos(angle*step),sa=Math.sin(angle*step), cb=Math.cos(tilt*step),sb=Math.sin(tilt*step)
  const plane=440
  canvas.width=plane;canvas.height=plane
  const ctx=canvas.getContext('2d'), gradient=ctx.createRadialGradient(220,192,36,220,220,310)
  gradient.addColorStop(0,'#1c3550');gradient.addColorStop(1,'#080e1a')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,plane,plane)
  const zoom=1.37
  const s=[],b=[]
  for(const mesh of d.meshes){
    if(mesh.id===0&&!showShell)continue
    const v=mesh.vertices.map((_,i)=>0)
    const p=mesh.vertices
    for(let i=0;i<p.length;i+=3){
      const col=p[i]*ca+p[i+1]*sa
      const depth=-p[i]*sa+p[i+1]*ca
      const y=p[i+2]*cb-depth*sb,z=depth*cb+p[i+2]*sb
      const persp=710/(710+z)
      v[i]=220+col*zoom*persp;v[i+1]=223-y*zoom*persp;v[i+2]=z
    }
    for(let i=0;i<mesh.faces.length;i+=3){
      const u=mesh.faces[i]*3,j=mesh.faces[i+1]*3,k=mesh.faces[i+2]*3
      const normal=(v[j]-v[u])*(v[k+1]-v[u+1])-(v[j+1]-v[u+1])*(v[k]-v[u])
      const depth=(v[u+2]+v[j+2]+v[k+2])/3
      const x1=v[j]-v[u],y1=v[j+1]-v[u+1],z1=v[j+2]-v[u+2]
      const x2=v[k]-v[u],y2=v[k+1]-v[u+1],z2=v[k+2]-v[u+2]
      const nx=y1*z2-z1*y2,ny=z1*x2-x1*z2
      const light=.63+.37*Math.abs((nx*.26+ny*.39+normal*.88)/(Math.hypot(nx,ny,normal)||1))
      const face=[v[u],v[u+1],v[j],v[j+1],v[k],v[k+1],depth,mesh.id,light]
      ;(mesh.id?s:b).push(face)
    }
  }
  // Draw the true outer surface as a translucent cutaway, then the labeled airway tree.
  for(const [list,shell] of [[b,true],[s,false]]){
    list.sort((a,b)=>b[6]-a[6])
    for(const [x,y,a,b,c,d,z,id,l] of list){
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineTo(c,d);ctx.closePath()
      const base=palette[id]?.rgb??(id===1?[169,190,211]:[111,160,193])
      const mean=selected&&id&&selected!==id?.53:1
      const color=base.map(m=>Math.round(m*l*mean))
      ctx.fillStyle='rgba('+color.join(',')+','+(shell?.22:1)+')'
      ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=shell?.30:.65
      ctx.fill();ctx.stroke()
    }
  }
}
