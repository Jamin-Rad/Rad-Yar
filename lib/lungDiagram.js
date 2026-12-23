import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

// Surface landmarks read around each lung, in 22.5° steps starting anteriorly.
// Each row gives the caudal extent of a colour, in % of apex-to-base height.
// Coincident curves close a territory on faces where it is not seen.
const edges=[
 [31,30,26,21,18,16,14,13,12,13,16,19,24,29,32,33],
 [31,30,26,34,38,40,36,32,29,29,32,39,42,29,32,33],
 [54,54,53,52,49,41,36,32,29,29,32,39,46,51,55,57],
 [54,60,76,68,54,41,36,32,29,29,32,39,46,51,55,57],
 [84,83,79,68,54,41,36,32,29,29,32,39,53,69,78,82],
 [84,83,79,68,54,55,62,66,68,67,65,60,55,69,78,82],
 [92,96,99,100,100,99,100,100,100,99,96,92,86,82,81,86]
]
const lingula=[73,70,67,61,54,41,36,32,29,29,32,39,46,58,66,72]
const mix=(x,y,t)=>x+(y-x)*t
const bell=x=>Math.exp(-x*x)
const tau=2*Math.PI
function curve(row,u){
 const i=Math.floor(u), t=u-i
 const a=row[(i+15)%16],b=row[i%16],c=row[(i+1)%16],d=row[(i+2)%16]
 if(b===c)return b
 return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
}
function surface(side,u,h,floor){
 const a=u*tau/16, front=Math.cos(a), lateral=Math.sin(a)
 const left=side>0
 const taper=Math.sqrt(Math.max(0,1-Math.pow(1-Math.min(h/68,1),2.5)))

 // Narrow the cupola, then broaden the costal surface toward the bases.
 const upper=1-.21*bell((h-14)/18)
 const width=(left?58:64)*taper*upper*(1+.11*h/100-.05*bell((h-99)/8))
 const depth=(left?81:85)*taper*upper*(1-.12*bell((h-97)/9)*Math.max(0,front))
 const medial=Math.max(0,-lateral)
 const hilum=bell((h-49)/13)*bell((u-11.6)/1.04)
 const heart=bell((h-65)/20)*bell((u-16*Math.round((u-14.2)/16)-14.2)/1.55)
 const notch=left?bell((h-64)/10)*bell((u-16*Math.round((u-15.35)/16)-15.35)/1.2):0
 const x=width*lateral*(1-.18*medial)+.29*h-18-7*bell(h/24)
   +taper*(4*bell((h-78)/25)*front+hilum*21+heart*(left?30:14)+notch*12)
 const z=depth*front-22+22*taper-taper*((left?14:7)*heart+notch*8)
 const base=bell((h-100)/26)*(11*front-9*lateral+5*medial)
 const y=119-2.38*h+taper*(base+6*front)
 return new T.Vector3(side*(x*floor+8*(1-floor)),mix(-78,y,floor*floor)+(left?4:0),z*floor)
}

// Sample the same tissue in object space across every segment. Blending the
// three projections avoids a seam on the medial side and stretching at the apex.
function pleuraShader(shader){
 const coords='varying vec3 tissuePosition, tissueNormal;\n'
 shader.vertexShader=coords+shader.vertexShader.replace('#include <begin_vertex>', `
   #include <begin_vertex>
   tissuePosition = position / 204.0 + vec3(0.47,0.52,0.51);
   tissueNormal = normal;
 `)
 shader.fragmentShader=coords+shader.fragmentShader.replace('#include <map_fragment>', `
   #ifdef USE_MAP
     vec3 weights = pow(abs(tissueNormal),vec3(4.0));
     weights /= max(dot(weights,vec3(1.0)),0.0001);
     float density = dot(weights,vec3(
       texture2D(map,tissuePosition.zy).g,
       texture2D(map,tissuePosition.xz).g,
       texture2D(map,tissuePosition.xy).g));
     diffuseColor.rgb *= clamp(1.0 + 4.5 * (density - 0.776),0.38,1.55);
   #endif
 `)
}

export function buildAtlasLung(side,palette){
 const lung=new T.Group(), left=side>0
 const rows=edges.map(row=>row.slice())
 if(left){
   rows[3]=lingula
   rows[2].splice(0,5,60,55,50,48,46)
   rows[4].splice(0,4,87,82,74,67)
   rows[5].splice(0,4,87,82,74,67)
 }
 const cuts=Array.from({length:161},(_,i)=>{
   const u=i/10
   const values=[0]
   for(const row of rows)values.push(Math.max(values.at(-1),curve(row,u)))
   return values
 })
 const parts=new Map()
 for(let band=0;band<=7;band++){
   const n=band===7?12:18
   for(let i=0;i<160;i++){
     const seg=band<6?band+1:i<45?8:i<62?9:i<112?10:i<129&&!left?7:8
     const id=left?(seg<=2?12:seg<=6?seg+10:seg+9):seg+1
     if(!parts.has(seg))parts.set(seg,{id,xyz:[],tri:[],shade:[]})
     const {xyz,tri,shade}=parts.get(seg)
     const first=xyz.length/3
     for(let j=0;j<=n;j++){
       const t=j/n
       for(let k=i;k<=i+1;k++){
         const bounds=cuts[k],u=k/10
         const h=band===7?bounds[7]:mix(bounds[band],bounds[band+1],band===0?t*t:t)
         const floor=band===7?1-t:1
         const twist=-.64*Math.max(0,Math.sin(tau*u/16))
         const angle=u+(band===6?twist*t:band===7?twist:0)
         const v=surface(side,angle,h,floor)
         // Shared coordinates on both sides of each interlobar fissure.
         const oblique=bell((h-bounds[5])/1.28)
         const horizontal=left?0:bell((h-bounds[3])/1.1)
         const groove=Math.max(oblique,horizontal)*floor
         v.x-=side*Math.sin(angle*tau/16)*1.5*groove
         v.z-=Math.cos(angle*tau/16)*1.5*groove
         const dim=1-.46*bell((h-49)/12)*bell((u-11.6)/1.2)-.26*groove
         xyz.push(...v.toArray())
         shade.push(dim,dim,dim)
       }
       if(j<n){
         const q=first+2*j
         if(left)tri.push(q,q+2,q+1,q+1,q+2,q+3)
         else tri.push(q,q+1,q+2,q+1,q+3,q+2)
       }
     }
   }
 }
 // Share normals across strips of the same colour, preserving the intersegmental seams.
 for(const [seg,{id,xyz,tri,shade}] of parts){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(shade,3))
   geo.setIndex(tri)
   geo.computeVertexNormals()
   const normals=geo.attributes.normal, smooth=new Map(), keys=[]
   for(let i=0;i<normals.count;i++){
     const key=xyz.slice(3*i,3*i+3).map(v=>Math.round(v*100)).join(',')
     keys.push(key)
     if(!smooth.has(key))smooth.set(key,new T.Vector3())
     smooth.get(key).add(new T.Vector3().fromBufferAttribute(normals,i))
   }
   keys.forEach((key,i)=>{const v=smooth.get(key).normalize();normals.setXYZ(i,v.x,v.y,v.z)})
   const color=new T.Color(left&&seg===2?palette[3].color:palette[id].color).lerp(new T.Color(0xffefe8),.12)
   const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,vertexColors:true,roughness:.49}))
   mesh.material.onBeforeCompile=pleuraShader
   mesh.userData={id,seg,color}
   lung.add(mesh)
 }
 return lung
}

// Medial view of the root. Sample the curved surface rather than placing
// a flat cutout over it. Local coordinates are relative to the hilar fossa.
function addHilum(lung,side){
 const root=new T.Group()
 lung.add(root)
 const holes=side<0?[[-6,-11,4],[4,-10,4],[-8,-1,3],[2,0,4],[-5,8,3],[5,13,3.8]]:
   [[-6,-10,4],[4,-8,5],[-5,1,4],[5,4,3],[-1,12,4]]
 const at=(x,y)=>{
   const p=surface(side,11.65+x/30,48+y/2.38,1)
   p.x-=side*(2.5+3*bell(y/22))
   return p
 }
 const xyz=[],rgb=[],tri=[]
 const radial=64,around=112
 for(let j=0;j<=radial;j++)for(let i=0;i<=around;i++){
   const a=tau*i/around,r=j/radial
   const contour=1+.07*Math.cos(3*a)+.035*Math.sin(5*a)
   const x=(14.5-2.7*Math.sin(a))*r*Math.cos(a)*contour+r*Math.sin(a)*side*1.6,y=24*r*Math.sin(a)*contour
   const p=at(x,y)
   const d=Math.min(...holes.map(([u,v,radius])=>Math.hypot(x-u,(y-v)*.87)/radius))
   const light=.32+.38*bell((d-1.05)/.21)-.30*bell(d/.91)-.11*bell((r-1)/.05)
     +.035*Math.cos(2*x+Math.sin(y))*Math.sin(y)
   p.x+=side*(3.9*bell(d/.85)-1.0*bell((d-1.05)/.2))
   xyz.push(...p.toArray())
   rgb.push(light*.9,light*.93,light)
   const k=j*(around+1)+i
   if(i<around&&j<radial)tri.push(k,k+1,k+around+1,k+1,k+around+2,k+around+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(tri)
 geo.computeVertexNormals()
 root.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})))
 return root
}

export function createDiagram(canvas,labels,palette,choose){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,2000)
 const controls=new OrbitControls(camera,canvas)
 controls.enablePan=false
 controls.enableDamping=true
 controls.minZoom=.65
 controls.maxZoom=3.5
 controls.dampingFactor=.15
 const lungs=[buildAtlasLung(-1,palette),buildAtlasLung(1,palette)]
 const key=new T.DirectionalLight(0xfffaf3,2.1)
 key.position.set(-4,6,6)
 const rim=new T.DirectionalLight(0xf3faff,1.85)
 rim.position.set(3,3,-4)
 scene.add(...lungs,key,rim,new T.HemisphereLight(0xffffff,0xd3c5bf,1.95))
 const parts=lungs.flatMap(l=>l.children)
 let disposed=false
 const texture=new T.TextureLoader().load('/educational/lung-atlas-v2/pleura.png',map=>{
   if(disposed)return
   map.wrapS=map.wrapT=T.MirroredRepeatWrapping
   map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
   for(const part of parts){
     part.material.map=map
     part.material.needsUpdate=true
   }
   wake()
 })
 const roots=lungs.map((lung,i)=>addHilum(lung,i?1:-1))
 const tags=parts.map(part=>{
   const {seg,id}=part.userData
   const tag=document.createElement('button')
   tag.type='button'
   tag.textContent=id===17?'S7+8':'S'+seg
   tag.setAttribute('aria-label',palette[id].side+' · '+tag.textContent)
   tag.onclick=()=>choose(id)
   labels.appendChild(tag)
   return tag
 })
 const ray=new T.Raycaster(), point=new T.Vector3()
 function at(x,y){
   ray.setFromCamera({x,y},camera)
   return ray.intersectObjects(parts,false)[0]?.object
 }
 let mode=0,frame=0,numbers=true,selected=0
 // Rasterize the visible surface at label resolution. A distance transform
 // keeps each number inside the widest visible part, even in oblique views.
 const matrix=new T.Matrix4(),projection=new T.Matrix4()
 const vertices=new Float32Array(Math.max(...parts.map(p=>p.geometry.attributes.position.count))*3)
 const width=210,height=160,length=width*height
 const depth=new Float32Array(length),owner=new Uint8Array(length),dist=new Float32Array(length)
 function mark(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   labels.hidden=!numbers
   if(!numbers||!w||!h)return
   depth.fill(Infinity)
   owner.fill(0)
   projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   parts.forEach((mesh,index)=>{
     matrix.multiplyMatrices(projection,mesh.matrixWorld)
     const coords=mesh.geometry.attributes.position.array,indices=mesh.geometry.index.array
     for(let i=0;i<coords.length;i+=3){
       point.fromArray(coords,i).applyMatrix4(matrix)
       vertices[i]=(1+point.x)*width/2
       vertices[i+1]=(1-point.y)*height/2
       vertices[i+2]=point.z
     }
     for(let i=0;i<indices.length;i+=3){
       const a=3*indices[i],b=3*indices[i+1],c=3*indices[i+2]
       const x=vertices[a],y=vertices[a+1],bx=vertices[b],by=vertices[b+1],cx=vertices[c],cy=vertices[c+1]
       const det=(bx-x)*(cy-y)-(by-y)*(cx-x)
       if(det>=0)continue
       const x0=Math.max(1,Math.ceil(Math.min(x,bx,cx))),x1=Math.min(width-2,Math.max(x,bx,cx))
       const y0=Math.max(1,Math.ceil(Math.min(y,by,cy))),y1=Math.min(height-2,Math.max(y,by,cy))
       for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){
         const u=((px-x)*(cy-y)-(py-y)*(cx-x))/det,v=((py-y)*(bx-x)-(px-x)*(by-y))/det
         if(u<0||v<0||u+v>1)continue
         const z=vertices[a+2]*(1-u-v)+vertices[b+2]*u+vertices[c+2]*v
         const j=py*width+px
         if(z<depth[j]){depth[j]=z;owner[j]=index+1}
       }
     }
   })
   const dx=w/width,dy=h/height,diag=Math.hypot(dx,dy)
   const best=new Array(parts.length+1).fill(0)
   dist.fill(0)
   for(let j=width;j<length-width;j++){
     const id=owner[j]
     if(id)dist[j]=Math.min(dx+(owner[j-1]===id?dist[j-1]:0),dy+(owner[j-width]===id?dist[j-width]:0),diag+(owner[j-width-1]===id?dist[j-width-1]:0),diag+(owner[j-width+1]===id?dist[j-width+1]:0))
   }
   for(let j=length-width-1;j>=width;j--){
     const id=owner[j]
     if(!id)continue
     dist[j]=Math.min(dist[j],dx+(owner[j+1]===id?dist[j+1]:0),dy+(owner[j+width]===id?dist[j+width]:0),diag+(owner[j+width+1]===id?dist[j+width+1]:0),diag+(owner[j+width-1]===id?dist[j+width-1]:0))
     if(dist[j]>dist[best[id]])best[id]=j
   }
   const placed=[]
   best.slice(1).map((j,i)=>({i,j})).sort((a,b)=>dist[b.j]-dist[a.j]).forEach(({i,j})=>{
     const tag=tags[i],id=parts[i].userData.id,x=j%width*dx,y=Math.floor(j/width)*dy
     const small=w<550,half=id===17?(small?19:29):(small?13:19)
     tag.hidden=!j||dist[j]<(small?8:Math.min(18,h*.035))||!!(selected&&selected!==id)||placed.some(([a,b,r])=>Math.abs(a-x)<half+r&&Math.abs(b-y)<(small?21:30))
     if(!tag.hidden){
       placed.push([x,y,half])
       tag.style.color=selected?'#081726':'#142335'
       tag.style.left=x+'px'
       tag.style.top=y+'px'
     }
   })
 }
 function render(){
   frame=0
   const moving=controls.update()
   renderer.render(scene,camera)
   mark()
   if(moving)wake()
 }
 function wake(){if(!frame)frame=requestAnimationFrame(render)}
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const a=w/h,r=Math.max(151,(mode>1?193:159)/a)
   Object.assign(camera,{left:-r*a,right:r*a,top:r,bottom:-r})
   camera.updateProjectionMatrix()
   renderer.setPixelRatio(Math.min(window.devicePixelRatio,2))
   renderer.setSize(w,h,false)
   wake()
 }
 function preset(index){
   mode=index
   lungs.forEach((lung,i)=>{
     const sign=i?1:-1
     lung.rotation.y=index===0?-sign*.105:index===1?sign*.32:(index===2?-1:1)*sign*Math.PI/2
     lung.position.x=sign*(index===0?65:index===1?70:94)
   })
   camera.position.set(0,index===0?244:index===1?-32:0,index===1?-600:600)
   camera.zoom=1
   controls.update()
   resize()
 }
 let start
 function down(e){start=[e.clientX,e.clientY]}
 function up(e){
   if(!start||Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>5)return
   const b=canvas.getBoundingClientRect()
   const part=at(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height)
   if(part)choose(part.userData.id)
 }
 const observer=new ResizeObserver(resize)
 observer.observe(canvas)
 controls.addEventListener('change',wake)
 canvas.addEventListener('pointerdown',down)
 canvas.addEventListener('pointerup',up)
 preset(0)
 return {preset,update(id,regions,showNumbers){
   selected=id
   roots.forEach(r=>{r.visible=!id})
   numbers=showNumbers
   for(const part of parts){
     const m=part.material
     m.color.set(regions?part.userData.color:0xe1b4ae)
     if(id&&id!==part.userData.id)m.color.lerp(new T.Color(0x8995a2),.78).multiplyScalar(.48)
   }
   wake()
 },dispose(){
   disposed=true
   texture.dispose()
   observer.disconnect()
   cancelAnimationFrame(frame)
   controls.dispose()
   canvas.removeEventListener('pointerdown',down)
   canvas.removeEventListener('pointerup',up)
   tags.forEach(tag=>tag.remove())
   scene.traverse(p=>{if(p.isMesh){p.geometry.dispose();p.material.dispose()}})
   renderer.dispose()
 }}
}
