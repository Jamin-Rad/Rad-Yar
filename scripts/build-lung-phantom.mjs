// Synthesize a teaching volume in the coordinate system of the existing
// BronAtlas masks. Source window data is classified into bone and soft-tissue
// support masks. No patient grey levels are rendered into the output.
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import sharp from 'sharp'
const root='public/educational/lung-atlas-v2/'
const load=n=>gunzipSync(readFileSync(root+n+'.gz'))
const territories=load('territories'), airway=load('labels'), vessels=load('vessels'), arteries=load('arteries')
const {nz}=JSON.parse(readFileSync(root+'manifest.json'))
const N=512*512
let seed=62838
function uniform(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const sq=x=>x*x, bell=x=>Math.exp(-x*x)
const map=Array.from({length:512},(_,n)=>Math.round(n*287/511))
const bit=(a,n)=>a[n>>3]&(128>>(n&7))
const volume=new Uint8Array(N*nz)
// Branching distal vessels confined to the lobe masks. Only the segmental
// arterial mask is used for the red CT layer.
function branch(start,cloud,r){
 if(!cloud.length)return
 const end=[0,0,0]
 for(const p of cloud)for(let k=0;k<3;k++)end[k]+=p[k]/cloud.length
 for(let k=0;k<3;k++)end[k]=start[k]+(end[k]-start[k])*(cloud.length>2?.58:.93)
 const [dx,dy,dz]=end.map((v,k)=>v-start[k])
 const steps=Math.ceil(Math.hypot(dx,dy,dz*2.88)*1.5)
 for(let t=0;t<=steps;t++){
   const a=t/(steps||1),X=start[0]+a*dx,Y=start[1]+a*dy,Z=start[2]+a*dz
   const radius=r*(1-.18*a),lim=Math.ceil(radius)
   for(let z=Math.round(Z)-1;z<=Math.round(Z)+1;z++)
    for(let y=Math.round(Y)-lim;y<=Math.round(Y)+lim;y++)
     for(let x=Math.round(X)-lim;x<=Math.round(X)+lim;x++){
       const d=Math.sqrt(sq(x-X)+sq(y-Y)+sq(2.88*(z-Z)))
       const n=z*N+y*512+x
       if(d<radius+.65)volume[n]=Math.max(volume[n],Math.round(147*Math.min(1,radius+.65-d)))
     }
 }
 if(cloud.length<3)return
 const span=[0,1,2].map(k=>{
   const coords=cloud.map(p=>p[k])
   return (Math.max(...coords)-Math.min(...coords))*(k===2?2.88:1)
 })
 const axis=span.indexOf(Math.max(...span))
 cloud.sort((a,b)=>a[axis]-b[axis])
 const cut=Math.round(cloud.length*(.38+.24*uniform()))
 branch(end,cloud.slice(0,cut),Math.max(.55,r*.82))
 branch(end,cloud.slice(cut),Math.max(.55,r*.82))
}
const clouds=Array.from({length:20},()=>[])
for(let i=0;i<62000;i++){
 const x=uniform()*512|0,y=uniform()*512|0,z=uniform()*nz|0
 const id=territories[(z*288+map[y])*288+map[x]]
 if(id>1)clouds[id].push([x,y,z])
}
for(let id=2;id<=19;id++){
 const cloud=clouds[id]
 const center=id<12?[195,236,85]:[326,239,86]
 const distance=p=>sq(p[0]-center[0])+sq(p[1]-center[1])+sq((p[2]-center[2])*2.88)
 const near=cloud.reduce((a,b)=>distance(a)<distance(b)?a:b)
 branch(near,cloud,3.8)
}
const tissue=Buffer.alloc(N),sheet=Buffer.alloc(N*16)
for(let page=0;page<Math.ceil(nz/16);page++){
 const source=await sharp(root+'full-'+page+'.webp').greyscale().raw().toBuffer()
 sheet.fill(0)
 for(let j=0;j<16&&page*16+j<nz;j++){
   const z=page*16+j
   const half=234+32*bell((z-132)/25)-21*bell((z-5)/25)
   const depth=178+9*bell((z-67)/40)-12*bell((z-142)/22)
   const breast=42*bell((z-73)/16)
   const mid=229+9*bell((z-138)/17)
   for(let y=0;y<512;y++){
     const offset=(Math.floor(j/4)*512+y)*2048+(j%4)*512
     for(let x=0;x<512;x++){
       const i=y*512+x,n=z*N+i,m=(z*288+map[y])*288+map[x]
       const u=x-257,w=Math.abs(u),v=y-mid
       const front=breast*bell((w-121)/63)
       const scapula=30*bell((w-155)/73)*bell((z-98)/40)
       const body=sq(u/half)+sq(v/(depth+(v<0?front:scapula)))
       const lung=territories[m]>1
       const bone=source[offset+x]>222&&(w>118||y>284||y<96||z>124&&y<158)
       let value=0
       if(body<=1||lung){
         value=body>.81?155:178
         if(body>.975)value=179
         if(y<mid&&front>4&&body>.58){
           value=158
           if(sq((w-121)/52)+sq((y-63)/26)+sq((z-73)/14)<1)value=181
         }
         if(body<.81&&body>.66)value=185
         if(y>335&&sq(w/84)+sq((y-345)/46)<1)value=186
         if(w<33&&y>287&&y<361)value=180
         // Smooth soft-tissue envelopes in a lung window. No lesion,
         // calcification, or enlarged organ classes are included.
         if(body<.68)value=161
         if(sq((x-293+.34*(y-169))/93)+sq((y-176)/87)+sq((z-62)/31)<1)value=188
         if(sq((x-258)/44)+sq((y-219)/32)+sq((z-70)/20)<1)value=185
         if(sq((x-228)/14)+sq((y-196)/15)+sq((z-97)/39)<1)value=186
         if(sq((x-278)/22)+sq((y-186)/23)+sq((z-88)/28)<1)value=190
         if(sq((x-288)/17)+sq((y-275)/17)<1&&z<111)value=189
         if(sq((x-282)/21)+sq((Math.hypot((y-228)/46,(z-95)/17)-1)/.4)<1&&z>=95)value=189
         if(sq((x-164+.19*(y-185))/115)+sq((y-191)/127)+sq((z-7+.05*(x-164))/44)<1)value=188
         if(sq((x-379)/56)+sq((y-256)/80)+sq((z-18)/28)<1)value=185
         if(sq((x-326+.2*(y-150))/37)+sq((y-150)/50)+sq((z-22)/16)<1)value=19
         if(body<.96&&body>.42&&z>32&&source[offset+x]>169&&source[offset+x]<222)value=184
         if(y>274&&w<44&&body<.8)value=183
         if(bone)value=245
         if(lung)value=27+12*y/512+volume[n]
         if(bit(vessels,n)||bit(arteries,n))value=192
         if(airway[m])value=7
         else if(airway[m-288]||airway[m+288]||airway[m+1]||airway[m-1])value=167
       }
       tissue[i]=value
     }
   }
   const blurred=await sharp(tissue,{raw:{width:512,height:512,channels:1}}).blur(.84).greyscale().raw().toBuffer()
   for(let y=0;y<512;y++)for(let x=0;x<512;x++){
     const v=blurred[y*512+x]
     const noise=(uniform()+uniform()+uniform()-1.5)*(v>4?15:2)
     sheet[(Math.floor(j/4)*512+y)*2048+(j%4)*512+x]=Math.min(255,Math.max(0,Math.round(v+noise)))
   }
 }
 await sharp(sheet,{raw:{width:2048,height:2048,channels:1}}).webp({quality:94}).toFile(root+'phantom-'+page+'.webp')
}
