// Registered material phantom for the lung atlas. Run from repository root.
// The LIDC03 window is a structural prior, not an HU volume. Use it only to
// infer material classes and fractional occupancy. Intensities, surface,
// subcutaneous tissues, parenchymal texture and noise are simulated.
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import sharp from 'sharp'

const root='public/educational/lung-atlas-v2/'
const load=name=>gunzipSync(readFileSync(root+name+'.gz'))
const territories=load('territories'), airway=load('labels')
const vessels=load('vessels'), arteries=load('arteries')
const {nz}=JSON.parse(readFileSync(root+'manifest.json'))
const W=512,N=W*W,total=N*nz
const raw={width:W,height:W,channels:1}
const map=Array.from({length:W},(_,n)=>Math.round(n*287/511))
const bit=(a,n)=>a[n>>3]&(128>>(n&7))
let seed=62838
function uniform(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const sq=x=>x*x, bell=x=>Math.exp(-x*x)
const unit=x=>Math.min(1,Math.max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
const clamp=(x,high)=>Math.max(0,Math.min(x,high))
const smooth=(a,sigma)=>sharp(a,{raw}).blur(sigma).greyscale().raw().toBuffer()

// Radius-limited smooth 3D fields in native voxel coordinates. Z spacing is
// almost three times in-plane spacing. Avoid independent textures per slice.
function field(step){
 const dz=step/2.88,n=Math.ceil(W/step)+1
 const f=Float32Array.from({length:n*n*(Math.ceil(nz/dz)+1)},()=>uniform()+uniform()-1)
 const pairs=Array.from({length:W},(_,i)=>Math.floor(i/step))
 return (x,y,z)=>{
   const a=x/step-pairs[x],b=y/step-pairs[y],c=z/dz%1
   const i=(Math.floor(z/dz)*n+pairs[y])*n+pairs[x],j=i+n*n
   return mix(mix(mix(f[i],f[i+1],a),mix(f[i+n],f[i+n+1],a),b),
     mix(mix(f[j],f[j+1],a),mix(f[j+n],f[j+n+1],a),b),c)
 }
}
const broad=field(17),grain=field(4),gland=field(8)
const fine=Buffer.alloc(total),bulk=Buffer.alloc(total)
const upperSurface=new Uint16Array(nz*W),lowerSurface=new Uint16Array(nz*W)
for(let page=0;page<Math.ceil(nz/16);page++){
 const source=await sharp(root+'full-'+page+'.webp').greyscale().raw().toBuffer()
 for(let j=0;j<16&&page*16+j<nz;j++){
   const z=page*16+j,plane=Buffer.alloc(N)
   for(let y=0;y<W;y++){
     const offset=(Math.floor(j/4)*W+y)*2048+(j%4)*W
     source.copy(plane,y*W,offset,offset+W)
   }
   fine.set(await smooth(plane,.58),z*N)
   const tissue=await smooth(plane,1.55)
   bulk.set(tissue,z*N)
   for(let x=0;x<W;x++){
     let front=0,back=458
     while(front<225&&tissue[front*W+x]<125)front++
     while(back>225&&tissue[back*W+x]<125)back--
     upperSurface[z*W+x]=front+6
     lowerSurface[z*W+x]=back-5
   }
 }
}

// Reject disconnected high-density specks. Bone seeds are spatially
// restricted to the thoracic cage, vertebral column and shoulder girdle.
// Classify pulmonary branches separately, retaining their small tapering
// continuations rather than growing lines between random points.
const skeleton=Buffer.alloc(total), branches=Buffer.alloc(total)
const airspace=Buffer.alloc(total)
for(let z=0;z<nz;z++)for(let y=1;y<W-1;y++){
 const row=(z*288+map[y])*288
 for(let x=1;x<W-1;x++){
   const i=z*N+y*W+x,m=row+map[x],g=fine[i]
   const w=Math.abs(x-257)
   const lung=territories[m]>1
   const airwayHere=airway[m]>0
   if(lung||airwayHere)airspace[i]=255
   if(lung&&g>50)branches[i]=1
   if(g>208&&(w>132||y>292||y<99||z>120&&y<165)&&!lung&&y<425)skeleton[i]=1
 }
}
function filterComponents(mask,minimum){
 const queue=new Int32Array(mask.reduce((sum,n)=>sum+n,0))
 const offsets=[]
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++)
   if(a||b||c)offsets.push(a*N+b*W+c)
 for(let i=0;i<total;i++){
   if(mask[i]!==1)continue
   let length=1
   queue[0]=i
   mask[i]=2
   for(let k=0;k<length;k++){
     const p=queue[k]
     for(const delta of offsets){
       const q=p+delta
       if(mask[q]!==1)continue
       mask[q]=2
       queue[length++]=q
     }
   }
   if(length<minimum)for(let k=0;k<length;k++)mask[queue[k]]=0
 }
}
filterComponents(skeleton,240)
filterComponents(branches,9)

// Account for small disagreements between the native anatomy and the
// downsampled annotation grid, especially at the costophrenic recesses.
for(let z=0;z<nz;z++)airspace.set(await smooth(airspace.subarray(z*N,(z+1)*N),3.2),z*N)

// A smooth skin envelope must enclose the ribs and both scapulae even at
// shoulder level. Fit periodic support curves around the thoracic axis.
const bins=240
const polar=Float32Array.from({length:N},(_,i)=>(Math.atan2((i>>9)-226,i%W-256)/Math.PI+1)*bins/2)
const radius=Float32Array.from({length:N},(_,i)=>Math.hypot((i>>9)-226,i%W-256))
const extent=new Float32Array(nz*bins)
for(let z=0;z<nz;z++){
 const span=218+42*bell((z-133)/24)+10*bell((z-33)/30)
 for(let b=0;b<bins;b++){
   const a=(b*2/bins-1)*Math.PI
   const depth=Math.sin(a)>0?182+6*bell((z-101)/32):168+24*bell((z-20)/45)-47*bell((z-144)/27)*bell(Math.cos(a)/.71)
   extent[z*bins+b]=1/Math.sqrt(sq(Math.cos(a)/span)+sq(Math.sin(a)/depth))
 }
 for(let i=0;i<N;i++){
   const p=z*N+i
   if(!skeleton[p]&&airspace[p]<128)continue
   const j=z*bins+(Math.round(polar[i])%bins)
   extent[j]=Math.max(extent[j],radius[i]+(skeleton[p]?22:32))
 }
}
const contour=new Float32Array(extent.length)
for(let z=0;z<nz;z++)for(let b=0;b<bins;b++){
 let sum=0,weight=0
 for(let dz=-6;dz<=6;dz++)for(let da=-10;da<=10;da++){
   const w=bell(da/5)*bell(dz/3)
   sum+=w*extent[clamp(z+dz,nz-1)*bins+(b+da+bins)%bins]
   weight+=w
 }
 contour[z*bins+b]=sum/weight
}

// Model tissue classes with partial-volume transitions. Tones are defined in
// display space for the teaching lung window, not calibrated clinical HU.
function material(x,y,z,n,depth,edge){
 const patch=broad(x,y,z),texture=grain(x,y,z)
 const w=Math.abs(x-257)
 const g=fine[n],avg=bulk[n]
 const local=airspace[n]
 const arterial=bit(arteries,n)
 if(local>2||arterial){
   // The airway mask localizes the hilar lumina. Classify their walls at
   // native resolution rather than outlining the coarse 288-pixel mask.
   const m=(z*288+map[y])*288+map[x]
   const lumen=airway[m]&&g<58
   const gas=clamp(27+7*(y-225)/150+patch*8+texture*6,50)
   if(lumen)return mix(7,gas,unit((g-14)/40))
   if(arterial&&g>115)return 190+texture*4
   if(local>24&&g<175){
     const distal=branches[n]||bit(vessels,n)
     // The difference between the two scales increases the occupancy of
     // slender ridges while keeping diffuse lung background dark.
     const ridge=Math.max(0,g-avg)
     const occupancy=distal?unit((g-33+.36*ridge)/139):unit((g-32+.38*ridge)/125)*.84
     const fraction=distal?Math.round(occupancy*10)/10:Math.round(occupancy*18)/18
     const wall=local<211&&g>60?unit((g-42)/128):fraction
     return mix(gas,186+5*texture,wall)
   }
   if(local>6&&g<80)return gas
 }
 const cortical=skeleton[n]
 if(cortical)return (g>232?251:225)+texture*5
 if(depth<2.6)return mix(163,181,unit(depth/1.5))
 const side=x<257?-1:1
 const a=(w-126-7*side)/72,b=(z-73+side*1.6)/18
 const subcutaneous=y<=upperSurface[z*W+x]||y>=lowerSurface[z*W+x]
 if(y<115&&a*a+b*b<1.6&&depth<edge+15&&(subcutaneous||avg<177)){
   const fibrous=unit((1-a*a-b*b-sq((depth-23)/23)+.96*gland(x,y,z)+.48*texture-.54)*2.1)
   return 156+fibrous*29+texture*6+patch*3
 }
 if(subcutaneous||depth<10&&avg<177)return 155+texture*5+patch*3
 if(avg<158&&depth<46&&local===0)return 157+texture*5+patch*3
 if(g<110&&z<48&&w<152&&y>65&&y<336&&avg<125&&depth>42){
   return mix(9,161,Math.round(unit((g-12)/143)*8)/8)
 }
 const mixLevel=.55*avg+.45*g
 const lean=unit((mixLevel-162)/19)
 const muscle=Math.round(lean*6)/6
 let tissue=mix(156,187,muscle)
 // No high attenuation material in the mediastinal or aortic compartment.
 if(mixLevel>191)tissue=191
 if((w>132||y>292||y<99)&&mixLevel>194&&depth>10)
   tissue+=Math.round(unit((mixLevel-194)/18)*3)*5
 return tissue+texture*4+patch*3
}

const sheet=Buffer.alloc(N*16),plane=Buffer.alloc(N)
for(let page=0;page<Math.ceil(nz/16);page++){
 sheet.fill(0)
 for(let j=0;j<16&&page*16+j<nz;j++){
   const z=page*16+j
   const prominence=56*bell((z-74)/18)
   for(let y=0;y<W;y++)for(let x=0;x<W;x++){
     const i=y*W+x,n=z*N+i
     const a=Math.floor(polar[i])
     const edge=y<180?prominence*bell((Math.abs(x-257)-127)/74)*unit((180-y)/60):0
     const boundary=mix(contour[z*bins+a%bins],contour[z*bins+(a+1)%bins],polar[i]-a)
     const depth=boundary+edge-radius[i]
     plane[i]=depth<-.7?0:clamp(Math.round(unit(.5+depth*.72)*material(x,y,z,n,depth,edge)),255)
   }
   const blurred=await smooth(plane,.49)
   for(let y=0;y<W;y++)for(let x=0;x<W;x++){
     const i=y*W+x,v=mix(blurred[i],plane[i],.42)
     const noise=(uniform()+uniform()+uniform()-1.5)*(v>4?17:2)
     sheet[(Math.floor(j/4)*W+y)*2048+(j%4)*W+x]=clamp(Math.round(v+noise),255)
   }
 }
 await sharp(sheet,{raw:{width:2048,height:2048,channels:1}}).webp({quality:95}).toFile(root+'phantom-'+page+'.webp')
}
