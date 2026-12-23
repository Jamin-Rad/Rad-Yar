import * as T from 'three'
import { atlasId } from './lungSegments.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

// The control net is in atlas units. Each transverse ring runs from the
// anterior margin around the costal surface, then back across the mediastinum.
// The three rows per level are lateral distance, cranio-caudal distance and
// anterior depth. Non-planar rings let the tip of the lingula and posterior
// costophrenic recess sit at different heights on the same closed surface.
const right=[
 [[41,50,59,63,64,64,61,56,48,41,37,35,34,34,35,38],
  [10,10,11,12,12,10,9,8,8,8,8,9,9,10,10,10],
  [31,30,25,17,7,-4,-12,-15,-16,-15,-11,-5,2,10,20,28]],
 [[24,44,66,85,96,98,93,82,66,47,34,29,25,19,15,17],
  [54,54,52,49,46,44,42,40,40,40,41,43,45,47,50,53],
  [59,60,55,43,22,-4,-27,-41,-46,-44,-35,-19,-1,20,40,54]],
 [[13,39,72,100,119,120,112,96,70,43,29,26,26,17,6,6],
  [92,92,91,88,83,81,79,75,73,73,78,83,88,90,90,91],
  [73,72,65,50,21,-12,-43,-61,-67,-64,-53,-31,-7,22,47,66]],
 [[12,43,75,108,129,132,126,104,75,46,28,30,46,30,10,6],
  [135,134,132,129,126,122,120,116,112,111,113,116,119,127,131,134],
  [81,76,59,40,17,-20,-52,-73,-81,-77,-67,-42,-12,21,50,73]],
 [[14,44,79,112,133,141,136,104,75,49,31,34,39,23,11,8],
  [165,164,162,159,156,155,154,154,155,155,153,149,147,149,154,162],
  [84,77,57,38,14,-23,-58,-79,-84,-81,-69,-42,-10,21,55,78]],
 [[24,46,78,113,136,146,137,103,80,52,32,28,27,25,19,18],
  [182,188,191,191,191,193,194,195,196,194,188,177,170,170,177,181],
  [86,78,59,37,10,-18,-43,-69,-83,-79,-65,-41,-10,23,55,79]],
 [[34,52,79,111,134,141,126,101,83,56,36,32,27,27,29,32],
  [193,201,207,230,254,262,258,256,251,238,222,203,191,187,188,190],
  [76,77,62,43,19,-15,-43,-66,-79,-77,-67,-43,-7,26,53,73]]
]
const left=[
 [[29,39,45,49,51,54,52,48,42,36,31,28,26,25,25,27],
  [14,15,15,14,13,11,10,9,9,9,10,10,11,12,13,14],
  [30,29,24,16,6,-5,-14,-19,-20,-17,-12,-6,2,12,22,28]],
 [[21,42,62,81,92,93,86,74,57,39,28,25,27,18,14,15],
  [55,53,51,48,44,40,38,38,39,40,41,42,46,48,50,53],
  [56,54,49,37,17,-8,-30,-44,-48,-43,-33,-19,-2,18,37,51]],
 [[11,36,68,97,114,116,109,91,67,44,32,38,45,23,8,6],
  [93,91,90,88,85,83,81,80,79,78,79,82,86,89,91,92],
  [72,71,62,47,20,-13,-43,-60,-66,-63,-52,-37,-20,13,46,66]],
 [[12,37,71,103,124,127,119,96,70,47,37,46,54,36,15,9],
  [136,135,132,129,126,123,121,119,116,115,117,118,121,128,133,135],
  [77,78,69,51,18,-20,-51,-69,-77,-73,-62,-41,-15,14,47,70]],
 [[55,65,87,112,129,136,132,107,77,58,47,52,67,70,55,49],
  [168,165,162,158,154,154,155,156,158,158,156,151,149,151,157,164],
  [73,74,66,46,13,-21,-52,-72,-81,-77,-67,-43,-18,14,44,67]],
 [[59,69,91,115,135,142,134,100,79,59,48,50,64,77,64,57],
  [192,192,193,191,191,195,199,201,204,202,195,186,180,178,184,190],
  [76,78,67,44,12,-18,-44,-68,-82,-79,-67,-46,-16,16,47,70]],
 [[61,73,97,114,132,137,124,99,81,66,55,50,53,66,69,62],
  [209,216,215,226,253,262,257,255,249,239,225,213,197,196,197,202],
  [64,68,59,41,13,-17,-43,-65,-80,-78,-67,-47,-15,17,42,61]]
]
const mix=(x,y,t)=>x+(y-x)*t
const bell=x=>Math.exp(-x*x)
const tau=2*Math.PI
function spline(a,b,c,d,t){
 return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
}
function around(row,u){
 const i=Math.floor(u)
 return spline(row[(i+15)%16],row[i%16],row[(i+1)%16],row[(i+2)%16],u-i)
}
function loft(side,u,h,floor=1){
 const net=side<0?right:left
 const tip=side<0?[46,0,9]:[36,0,8]
 const i=Math.min(6,Math.floor(h))
 const v=tip.map((top,axis)=>{
   const at=k=>k===0?top:around(net[k-1][axis],u)
   const a=i>0?at(i-1):(axis===1?0:2*top-at(1))
   const b=at(i),c=at(i+1)
   return spline(a,b,c,i===6?2*c-b:at(i+2),h-i)
 })
 const [x,y,z]=v
 const t=1-floor
 // Roll the basal edge under onto a concave diaphragmatic surface.
 const baseY=side<0?159:162
 const edge=1-(1-t)**3.5
 return new T.Vector3(side*(mix(x,side<0?79:89,t)-74),
   130-mix(y,baseY,edge)+6*Math.sin(t*Math.PI),mix(z,-4,t))
}

// Round the peripheral rim in one pass shared by costal and diaphragm faces.
function surface(side,u,h,floor=1){
 const s=(h-7)/.42+(1-floor)/.18
 if(Math.abs(s)>=1)return loft(side,u,h,floor)
 const a=loft(side,u,6.58),b=loft(side,u,7),c=loft(side,u,7,.82)
 const t=(s+1)/2
 return a.multiplyScalar((1-t)**2).addScaledVector(b,2*t*(1-t)).addScaledVector(c,t*t)
}

// Landmarks along each contour, expressed in ring coordinates. Matching
// values end a segment exactly at a junction with the next two territories.
const rightCuts=[
 [2.26,2.32,2.31,2.16,1.72,1.69,1.84,1.96,1.97,1.96,2,2.6,3.54,2.82,2.4,2.28],
 [2.26,2.32,2.31,2.16,2.52,3.91,3.44,2.95,2.73,2.76,3.12,3.69,3.54,2.82,2.4,2.28],
 [3.76,3.96,4.04,3.9,3.74,3.91,3.44,2.95,2.73,2.76,3.12,3.69,3.95,3.9,3.84,3.67],
 [3.76,3.96,6.83,6.12,4.08,3.91,3.44,2.95,2.73,2.76,3.12,3.69,3.91,3.87,3.84,3.57],
 [7,7,6.83,6.12,4.19,3.91,3.44,2.95,2.73,2.76,3.12,3.69,4.45,6.47,6.84,7],
 [7,7,6.83,6.12,4.19,4.42,5.04,5.24,5.26,5.32,5.22,5,4.83,6.47,6.84,7]
]
const leftCuts=[
 [2.31,2.52,2.6,2.63,2.34,1.65,1.88,2,2.01,1.87,1.73,2.19,3.4,2.63,2.39,2.3],
 [2.31,2.52,2.6,2.63,2.8,3.11,3.34,3.16,2.84,2.95,3.41,3.75,3.4,2.63,2.39,2.3],
 [4.55,4.34,3.86,3.6,3.7,3.81,3.75,3.16,2.84,2.95,3.41,3.75,4.14,4.13,4.27,4.5],
 [5.53,5.66,5.48,5.24,5.26,5.08,3.75,3.16,2.84,2.95,3.41,3.75,4.58,4.6,5.22,5.66],
 [7,7,6.95,6.47,5.84,5.08,3.75,3.16,2.84,2.95,3.41,3.75,4.75,6.25,6.76,7],
 [7,7,6.95,6.47,5.84,5.08,4.78,5.01,5.18,5.31,5.17,5.01,4.89,6.25,6.76,7]
]
// Monotone cubic interpolation avoids overshoot into the neighbouring lobe.
function boundary(row,u){
 const i=Math.floor(u),t=u-i
 const a=row[(i+15)%16],b=row[i%16],c=row[(i+1)%16],d=row[(i+2)%16]
 const slope=(p,q)=>p*q>0?2*p*q/(p+q):0
 return b+(c-b)*t*t*(3-2*t)+t*(1-t)*((1-t)*slope(b-a,c-b)-t*slope(c-b,d-c))
}

// Sample the same tissue in object space across every segment. Blending the
// three projections avoids a seam on the medial side and stretching at the apex.
function pleuraShader(shader){
 const coords='varying vec3 tissuePosition, tissueNormal;\n'
 shader.vertexShader=coords+shader.vertexShader.replace('#include <begin_vertex>', `
   #include <begin_vertex>
   tissuePosition = position / 133.0 + vec3(0.47,0.52,0.51);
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
     diffuseColor.rgb *= clamp(1.0 + 3.1 * (density - 0.776) - 0.2 * (1.0 - smoothstep(0.692,0.735,density)),0.38,1.55);
   #endif
 `)
}

// Keep only one vertex per shared landmark inside a segment. A single
// index across adjacent strips gives continuous normals on the costal face.
function vertex(part,v,dim){
 const x=Math.fround(v.x),y=Math.fround(v.y),z=Math.fround(v.z)
 const key=x+','+y+','+z
 let idx=part.indices.get(key)
 if(idx===undefined){
   idx=part.xyz.length/3
   part.indices.set(key,idx)
   part.xyz.push(x,y,z)
   part.shade.push(dim,dim,dim)
 }
 return idx
}

function atlasCuts(isLeft){
 const rows=isLeft?leftCuts:rightCuts
 const sweep=isLeft?[0,0,-.1,-.28,-.45,-.6,-.99,-.29,-.06,0,0,0,0,0,0,0]:
   [0,0,-.14,-.38,-.72,-.87,-.99,-.26,-.1,0,0,-.23,0,.24,.1,0]
 return Array.from({length:161},(_,i)=>{
   const u=i/10,bounds=[0]
   for(const row of rows)bounds.push(Math.max(bounds.at(-1),boundary(row,u)))
   // The steep S4/S5 and S2/S3 interfaces need finer angular control
   // than the horizontal and oblique fissures that bound them.
   if(isLeft){
     if(i>=30&&i<=50)bounds[4]=mix(bounds[4],bounds[5],T.MathUtils.smoothstep(u,3.48,4.22))
   }else{
     if(i>=110&&i<=120)bounds[5]=mix(bounds[4],bounds[5],T.MathUtils.smoothstep(u,11.6,12))
     if(i>=10&&i<=30)bounds[4]=mix(bounds[3],bounds[5],T.MathUtils.smoothstep(u,1.56,2.21))
     if(i>=30&&i<=50)bounds[2]=mix(bounds[1],bounds[3],T.MathUtils.smoothstep(u,3.54,4.02))
     if(i>=30&&i<=110)bounds[4]=bounds[5]
     if(i>=40&&i<=50){
       const edge=mix(bounds[3],bounds[5],T.MathUtils.smoothstep(u,4,4.3))
       bounds[2]=mix(bounds[2],edge,T.MathUtils.smoothstep(u,4,4.3))
       bounds[3]=Math.max(bounds[2],edge)
     }
   }
   bounds.push(7)
   return {u,bounds,sweep:around(sweep,u)}
 })
}

function sampleStrip(part,side,band,cut,t){
 const {bounds,u,sweep}=cut
 // Bend the basal sectors forward, resampling their cranial margin as
 // the meridian changes so no sector extends above the oblique fissure.
 const progress=band===6?t:band===7?1:0
 const angle=u+sweep*progress*(1.38-.38*progress)
 const floor=band===7?1-t**1.45:1
 let h=7
 if(band<6)h=mix(bounds[band],bounds[band+1],band===0?t*t:t)
 if(band===6){
   const rows=side>0?leftCuts:rightCuts
   const start=t===0?bounds[6]:Math.max(boundary(rows[4],angle),boundary(rows[5],angle))
   h=mix(start,7,t)
 }
 const v=surface(side,angle,h,floor)
 const oblique=bell((h-bounds[5])/.079)
 const horizontal=side>0?0:bell((h-bounds[3])/.064)
 const groove=Math.max(oblique,horizontal)*floor
 v.x-=side*Math.sin(angle*tau/16)*1.25*groove
 v.z-=Math.cos(angle*tau/16)*1.25*groove
 const socket=bell((h-3.95)/1.62)*bell((u-11.94)/1.09)
 const arch=side>0?bell((h-2.95)/.54)*bell((u-11.95)/.69):0
 const edge=bell((h-6.9)/.34)*floor
 const seam=side>0?bell((h-bounds[1])/.08):0
 const dim=(1-.30*seam)*(1-.57*socket)*(1-.52*arch)*(1-.56*groove)*(1-.13*edge)*(1-.28*(1-floor))
 return vertex(part,v,dim)
}

function basalSegment(left,i){
 if(i<(left?60:59))return 8
 if(i<68)return 9
 if(i<115)return 10
 return !left&&i<126?7:8
}

export function buildAtlasLung(side,palette){
 const lung=new T.Group(), left=side>0
 lung.userData.side=left?'L':'R'
 const cuts=atlasCuts(left),parts=new Map()
 for(let band=0;band<=7;band++){
   const n=band===7?18:20
   let previous=null,lastPart=null
   for(let i=0;i<160;i++){
     const seg=band<6?band+1:basalSegment(left,i)
     const id=atlasId(left,seg)
     if(!parts.has(seg))parts.set(seg,{id,xyz:[],tri:[],shade:[],indices:new Map()})
     const part=parts.get(seg)
     const line=k=>Array.from({length:n+1},(_,j)=>sampleStrip(part,side,band,cuts[k],j/n))
     const a=part===lastPart?previous:line(i),b=line(i+1)
     const connect=(p,q,r)=>{
       if(p!==q&&q!==r&&r!==p)part.tri.push(p,left?r:q,left?q:r)
     }
     for(let j=0;j<n;j++){
       connect(a[j],b[j],a[j+1])
       connect(b[j],b[j+1],a[j+1])
     }
     previous=b
     lastPart=part
   }
 }
 for(const [seg,{id,xyz,tri,shade}] of parts){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(shade,3))
   geo.setIndex(tri)
   geo.computeVertexNormals()
   const color=new T.Color(palette[id].color)
   const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,vertexColors:true,roughness:.62}))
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
 // The root has a wider upper pole and a narrower inferior venous opening.
 // Offsets and elliptical lumina follow the medial plate on each side.
 const holes=side<0?[
   [-4,-15,4.1,5.6,-.38],[6,-12,4,5.1,.38],[-10,-6,3.2,4.8,-.25],
   [0,-5,3.5,4.4,.42],[8,-1,3.8,4.5,.12],[2,5,5.7,4.1,.34],[-5,18,4.8,6.6,.25]
 ]:[
   [4,-15,4.2,5.8,-.45],[-5,-8,4.7,6.8,-.45],[5,-4,4,4.4,-.23],
   [1,5,4.9,4.8,.34],[-1,16,3.8,5.6,.02]
 ]
 // Invert the medial surface locally. This keeps the openings aligned in
 // the medial projection without pushing the rim through the curved wall.
 const at=(x,y,r)=>{
   const height=9-y,depth=-14+x-(side>0?.33:.035)*y
   let u=11.94+(x-.1*y)/27,h=4.05+y/27
   for(let n=0;n<4;n++){
     const p=surface(side,u,h)
     u=T.MathUtils.clamp(u+(depth-p.z)/32,10.6,13.4)
     h=T.MathUtils.clamp(h+(p.y-height)/33,2.4,5.7)
   }
   const p=surface(side,u,h)
   p.x-=side*(.7+6.6*(1-T.MathUtils.smoothstep(r,.8,1)))
   return p
 }
 const xyz=[],rgb=[],tri=[]
 const radial=64,around=112
 for(let j=0;j<=radial;j++)for(let i=0;i<=around;i++){
   const a=tau*i/around,r=j/radial
   const contour=1+.09*Math.cos(3*a)+.058*Math.sin(5*a)+.025*Math.cos(7*a)
   const y=32*r*Math.sin(a)*contour
   const waist=1-(side>0?.07:.32)*bell((y-12)/5)
   const x=(17.4-5.3*Math.sin(a))*r*Math.cos(a)*contour*waist+(side<0?-3.7:1.1)*Math.tanh(y/9)
   const p=at(x,y,r)
   let d=Infinity
   for(const [u,v,rx,ry,angle] of holes){
     const c=Math.cos(angle),s=Math.sin(angle)
     d=Math.min(d,Math.hypot(((x-u)*c+(y-v)*s)/rx,((y-v)*c-(x-u)*s)/ry))
   }
   const light=.43+.19*bell((d-1.12)/.19)-.405*bell((d-.34)/.72)+.23*bell((r-.964)/.061)
     +.035*Math.cos(2*x+Math.sin(y))*Math.sin(y)
   p.x+=side*(3.6*bell(d/.81)-.9*bell((d-1.08)/.22))*(1-T.MathUtils.smoothstep(r,.84,1))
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

// Each lung is modelled around its own axis. Only the paired views need
// a lateral offset from the orbit target at the origin.
export function positionAtlasLungs(lungs,index,side){
 for(const lung of lungs){
   const left=lung.userData.side==='L',sign=left?1:-1
   lung.visible=index<2||lung.userData.side===side
   const yaw=sign*[-.052,left ? .605 : .39,-1.653,Math.PI/2][index]
   lung.rotation.set(index>1?-.105:0,yaw,0,'YXZ')
   lung.position.set(index<2?sign*(index===0?80:87):0,index<2?0:-9,0)
 }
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
 const key=new T.DirectionalLight(0xfffaf3,2.02)
 key.position.set(-4,6,6)
 const rim=new T.DirectionalLight(0xf3faff,1.5)
 rim.position.set(3,3,-4)
 scene.add(...lungs,key,rim,new T.HemisphereLight(0xffffff,0xe0d5cd,1.67))
 const parts=lungs.flatMap(l=>l.children)
 let visibleParts=parts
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
   tag.hidden=true
   tag.textContent=id===17?'S7+8':'S'+seg
   tag.setAttribute('aria-label',palette[id].side+' · '+tag.textContent)
   tag.onclick=()=>choose(id)
   labels.appendChild(tag)
   return tag
 })
 const ray=new T.Raycaster(), point=new T.Vector3()
 function at(x,y){
   ray.setFromCamera({x,y},camera)
   return ray.intersectObjects(visibleParts,false)[0]?.object
 }
 let mode=null,frame=0,numbers=true,selected=0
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
     if(!mesh.parent.visible)return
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
   // A wider label needs more horizontal clearance at the same font size.
   const dx=w/width,dy=h/height
   const stride=[0,...parts.map(({userData})=>dx*(userData.id===17 ? .53 : userData.seg===10 ? .64 : .84))]
   const diagonal=stride.map(step=>Math.hypot(step,dy))
   const best=new Array(parts.length+1).fill(0)
   dist.fill(0)
   for(let j=width;j<length-width;j++){
     const id=owner[j]
     if(!id)continue
     const diag=diagonal[id]
     dist[j]=Math.min(stride[id]+(owner[j-1]===id?dist[j-1]:0),dy+(owner[j-width]===id?dist[j-width]:0),diag+(owner[j-width-1]===id?dist[j-width-1]:0),diag+(owner[j-width+1]===id?dist[j-width+1]:0))
   }
   for(let j=length-width-1;j>=width;j--){
     const id=owner[j]
     if(!id)continue
     const diag=diagonal[id]
     dist[j]=Math.min(dist[j],stride[id]+(owner[j+1]===id?dist[j+1]:0),dy+(owner[j+width]===id?dist[j+width]:0),diag+(owner[j+width+1]===id?dist[j+width+1]:0),diag+(owner[j+width-1]===id?dist[j+width-1]:0))
     if(dist[j]>dist[best[id]])best[id]=j
   }
   const placed=[]
   best.slice(1).map((j,i)=>({i,j})).sort((a,b)=>dist[b.j]-dist[a.j]).forEach(({i,j})=>{
     const tag=tags[i],id=parts[i].userData.id,x=j%width*dx,y=Math.floor(j/width)*dy
     const small=w<550,half=id===17?(small?14:23):(small?10:17)
     tag.hidden=!j||dist[j]<(small?5:Math.min(id===17?9:11,h*.024))||!!(selected&&selected!==id)||placed.some(([a,b,r])=>Math.abs(a-x)<half+r&&Math.abs(b-y)<(small?14:25))
     if(!tag.hidden){
       placed.push([x,y,half])
       tag.style.fontSize=id===17?(small?'10px':dist[j]<12?'14px':'16px'):''
       tag.style.color=parts[i].userData.color.g<.23?'#fff':'#101e32'
       tag.style.left=x+'px'
       tag.style.top=y+'px'
     }
   })
 }
 // Fit the unzoomed projection to the visible silhouettes. Use object
 // coordinates, so a user's explicit zoom is independent of the fit.
 function fit(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   const a=w/h
   let r=mode>1?132:Math.max(142,170/a)
   camera.updateMatrixWorld()
   scene.updateMatrixWorld()
   for(const mesh of visibleParts){
     matrix.multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld)
     const e=matrix.elements,xyz=mesh.geometry.attributes.position.array
     for(let i=0;i<xyz.length;i+=3){
       const x=xyz[i],y=xyz[i+1],z=xyz[i+2]
       const u=e[0]*x+e[4]*y+e[8]*z+e[12]
       const v=e[1]*x+e[5]*y+e[9]*z+e[13]
       r=Math.max(r,(Math.abs(u)+6)/a,Math.abs(v)+6)
     }
   }
   if(camera.top===r&&camera.right===r*a)return
   Object.assign(camera,{left:-r*a,right:r*a,top:r,bottom:-r})
   camera.updateProjectionMatrix()
 }
 function render(){
   frame=0
   // Wait for the chosen preset, including when switching directly from 2D.
   if(mode===null)return
   const moving=controls.update()
   fit()
   renderer.render(scene,camera)
   mark()
   if(moving)wake()
 }
 function wake(){if(!frame)frame=requestAnimationFrame(render)}
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   renderer.setPixelRatio(Math.min(window.devicePixelRatio,2))
   renderer.setSize(w,h,false)
   wake()
 }
 function preset(index,side='R'){
   mode=index
   positionAtlasLungs(lungs,index,side)
   // Raycaster ignores ancestor visibility when passed the individual meshes.
   visibleParts=parts.filter(part=>part.parent.visible)
   controls.enableDamping=false
   controls.update()
   controls.enableDamping=true
   camera.position.set(0,index===0?108:index===1?91:0,index===1?-600:600)
   camera.zoom=1
   camera.updateProjectionMatrix()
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
