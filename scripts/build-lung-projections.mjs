// Educational parallel projections from the same de-identified LIDC03 volume as MPR.
import sharp from 'sharp'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { segments } from '../lib/lungSegments.js'
const root='public/educational/lung-atlas-v2/'
const {nz,spacing}=JSON.parse(readFileSync(root+'manifest.json'))
const labels=gunzipSync(readFileSync(root+'territories.gz'))
const lobe=segments.map(s=>s.lobe==='lower'?2:s.lobe==='middle'?1:0)
const width=512, height=Math.round(nz*spacing[2]/.625), count=width*nz
const views=['pa','lateral'].map(name=>({name,density:new Float32Array(count),depth:new Uint16Array(count*3)}))
for(let sheet=0;sheet<Math.ceil(nz/16);sheet++){
 const gray=await sharp(root+'full-'+sheet+'.webp').greyscale().raw().toBuffer()
 for(let j=0;j<16&&sheet*16+j<nz;j++){
   const z=sheet*16+j, row=(nz-1-z)*width
   for(let y=0;y<width;y++){
     const mask=(z*288+Math.round(y*287/511))*288
     const offset=(Math.floor(j/4)*512+y)*2048+(j%4)*512
     for(let x=0;x<width;x++){
       const id=labels[mask+Math.round(x*287/511)]
       const g=gray[offset+x]
       const signal=g+Math.max(0,g-200)*1.6
       views[0].density[row+x]+=signal
       views[1].density[row+y]+=signal
       if(id>=2){
         const channel=lobe[id-2]
         views[0].depth[(row+x)*3+channel]++
         views[1].depth[(row+y)*3+channel]++
       }
     }
   }
 }
}
for(const {name,density,depth} of views){
 const raw={width,height:nz,channels:1}
 const maximum=[...density].sort((a,b)=>a-b)[Math.floor(count*.995)]
 const gray=Buffer.from(density.map(n=>Math.round(230*Math.min(1,n/maximum)**1.15)))
 const base=await sharp(gray,{raw}).resize(width,height,{fit:'fill'}).greyscale().raw().toBuffer()
 const blur=await sharp(base,{raw:{width,height,channels:1}}).blur(9).greyscale().raw().toBuffer()
 const pixels=Buffer.from(base.map((v,i)=>Math.max(0,Math.min(255,v+(v-blur[i])*2))))
 await sharp(pixels,{raw:{width,height,channels:1}}).png().toFile(root+name+'-drr.png')
 // Project each lobe independently. Overlapping rays retain all nonzero channels.
 const layers=Buffer.from(depth.map(v=>Math.round(255*Math.min(1,Math.sqrt(v/55)))))
 const mask=await sharp(layers,{raw:{...raw,channels:3}}).resize(width,height,{fit:'fill'}).blur(1.6).raw().toBuffer()
 for(const [j,color] of [[76,230,219],[255,188,71],[176,145,255]].entries()){
   const rgba=Buffer.alloc(width*height*4)
   for(let i=0;i<width*height;i++){
     const n=i*3+j,v=mask[n]
     if(!v)continue
     const edge=[-3,3,-3*width,3*width].some(d=>mask[n+d]<90)
     rgba.set(color,4*i)
     rgba[4*i+3]=v>=90&&edge?218:Math.round(v*.35)
   }
   await sharp(rgba,{raw:{width,height,channels:4}}).png({palette:true}).toFile(root+name+'-lobe-'+j+'.png')
 }
}
