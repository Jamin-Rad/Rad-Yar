// Original educational geometry. This is not a segmentation of a medical image.
const palette = ['#e8b6ff','#b38bfa','#7edaff','#ffab72','#f7d47c','#ff9cae','#b4e17d','#45d5ad','#52bbb9','#62a8ff']
const lex = (de,en,fa) => ({ de,en,fa })
const row = (side,code,lobe,color,de,en,fa) => ({ id: side+code, side, code: 'S'+code, lobe, color: palette[color], name: lex(de,en,fa) })
export const lobes = {
  upper: lex('Oberlappen','Upper lobe','لوب فوقانی'),
  middle: lex('Mittellappen','Middle lobe','لوب میانی'),
  lingula: lex('Lingula (Oberlappen)','Lingula (upper lobe)','لینگولا (لوب فوقانی)'),
  lower: lex('Unterlappen','Lower lobe','لوب تحتانی'),
}
export const segments = [
  row('R','1','upper',0,'Apikal','Apical','رأسی'),
  row('R','2','upper',1,'Posterior','Posterior','خلفی'),
  row('R','3','upper',2,'Anterior','Anterior','قدامی'),
  row('R','4','middle',3,'Lateral','Lateral','جانبی'),
  row('R','5','middle',4,'Medial','Medial','داخلی'),
  row('R','6','lower',5,'Superior','Superior','فوقانی'),
  row('R','7','lower',6,'Mediobasal','Medial basal','قاعده‌ای داخلی'),
  row('R','8','lower',7,'Anterobasal','Anterior basal','قاعده‌ای قدامی'),
  row('R','9','lower',8,'Laterobasal','Lateral basal','قاعده‌ای جانبی'),
  row('R','10','lower',9,'Posterobasal','Posterior basal','قاعده‌ای خلفی'),
  row('L','1+2','upper',0,'Apikoposterior','Apicoposterior','رأسی–خلفی'),
  row('L','3','upper',2,'Anterior','Anterior','قدامی'),
  row('L','4','lingula',3,'Lingula superior','Superior lingular','لینگولای فوقانی'),
  row('L','5','lingula',4,'Lingula inferior','Inferior lingular','لینگولای تحتانی'),
  row('L','6','lower',5,'Superior','Superior','فوقانی'),
  row('L','7+8','lower',7,'Anteromediobasal','Anteromedial basal','قاعده‌ای قدامی–داخلی'),
  row('L','9','lower',8,'Laterobasal','Lateral basal','قاعده‌ای جانبی'),
  row('L','10','lower',9,'Posterobasal','Posterior basal','قاعده‌ای خلفی'),
]
export const segmentById = Object.fromEntries(segments.map(s => [s.id,s]))
const xyz = segments.map(s => {
  const x = {1:.48,2:.54,3:.53,4:.63,5:.36,6:.53,7:.31,8:.55,9:.77,10:.55}
  const y = {1:.08,2:.40,3:-.39,4:-.52,5:-.49,6:.60,7:.10,8:-.49,9:.12,10:.53}
  const z = {1:.72,2:.55,3:.50,4:.04,5:-.18,6:.03,7:-.68,8:-.68,9:-.71,10:-.72}
  const num = Number(s.code.slice(1).split('+').at(-1))
  const left = s.side === 'L'
  return [s.id,[(left ? 1 : -1)*(s.id==='L7+8' ? .43 : x[num]),y[num],s.id==='L1+2' ? .66 : z[num]]]
})
export const focusPoints = Object.fromEntries(xyz)
const clamp = (v, min=0, max=1) => Math.min(max,Math.max(min,v))
const sq = n => n*n
const exp = Math.exp
const mix = (a,b,t) => a+(b-a)*t
const root = (v) => Math.sqrt(Math.max(0,v))

// World coordinates: x patient right -> left, y anterior -> posterior, z inferior -> superior.
function ring(z,left) {
  const t=(z+.24)/1.17, r=root(1-t*t)
  return [(.49-.085*t)+(left?.065*exp(-sq((z+.23)/.33)):0), .085-.028*t, (.437-.067*t)*r, (.77-.09*t)*r]
}
function base(x,y,left) {
  return -.89+(left?0:.055)+.11*exp(-sq((Math.abs(x)-.54)/.27)-sq((y+.14)/.49))+.08*clamp(-y+.2)
}
export function lungSide(x,y,z) {
  const left=x>0
  if (z>.929 || z<base(x,y,left)) return null
  const [cx,cy,rx,ry]=ring(z,left)
  if (sq((Math.abs(x)-cx)/rx)+sq((y-cy)/ry)>1) return null
  return left?'L':'R'
}
export function labelAt(x,y,z,side=lungSide(x,y,z)) {
  if (!side) return null
  const left=side==='L', d=Math.abs(x)
  const curve=.034*Math.sin(4*y+2.6*z)+.025*Math.cos(7*z-3*d)
  if (z > -.28+.72*y+.06*(d-.48)+curve) {
    if (y<.22 && z < (left ? .22 : .17)+curve) {
      return side+(left ? (z>-.015+curve?'4':'5') : (d>.52+curve?'4':'5'))
    }
    return side+(left ? (z>.59 || y>.05 ? '1+2' : '3') : (z>.62?'1':y>.035?'2':'3'))
  }
  if (z>-.28-.11*y && y>.13) return side+'6'
  if (y>.33+curve) return side+'10'
  if (d>.65+curve && y>-.29) return side+'9'
  if (left) return 'L7+8'
  return d<.43 && y>-.36 ? 'R7' : 'R8'
}
export const angles = { anterior:0, posterior:180, right:90, left:-90 }
const xyzBounds = { x:1.13, y:1.01, z:1.02 }
function frac(value,key) { return value/xyzBounds[key] }
export function sliceOf(plane,pos) {
  return (pos/100*2-1)*xyzBounds[{axial:'z',coronal:'y',sagittal:'x'}[plane]]
}
export function positionFor(plane,point) {
  const axis = { axial:2, coronal:1, sagittal:0 }[plane]
  return Math.round(50+50*frac(point[axis], 'xyz'[axis]))
}
export function slicePoint(plane,u,v,slice) {
  if (plane==='axial') return [u*xyzBounds.x, v*xyzBounds.y, slice]
  if (plane==='coronal') return [u*xyzBounds.x, slice, -v*xyzBounds.z]
  return [slice, u*xyzBounds.y, -v*xyzBounds.z]
}
const rgb = Object.fromEntries(segments.map(s=>[s.id,s.color.match(/\w\w/g).map(x=>parseInt(x,16))]))
function noisy(i,j){ const x=Math.imul(i+3,1597334677)^Math.imul(j+13,3812015801);return ((x^(x>>>11))&255)/255-.5 }
function tube(a,b,r,air=false) {
  const d=b.map((v,i)=>v-a[i])
  return [a,d,1/d.reduce((s,v)=>s+v*v,0),r*r,air]
}
const hilar=[
  tube([0,.045,.58],[0,.06,.33],.069,true),
  tube([0,.06,.33],[-.28,.074,.18],.057,true), tube([0,.06,.33],[.29,.072,.15],.056,true),
  ...[-1,1].flatMap(k=>[
    tube([k*.25,.06,.2],[k*.43,.02,.50],.036,true),
    tube([k*.28,.08,.17],[k*.40,.20,-.23],.038,true),
    tube([k*.25,-.13,.14],[k*.58,-.38,.29],.047),
    tube([k*.27,-.12,.15],[k*.47,.42,.28],.036),
    tube([k*.29,.16,-.16],[k*.56,.35,-.67],.037),
    tube([k*.28,.15,-.14],[k*.56,-.42,-.49],.032),
  ]),
]
function vessel(x,y,z){
  for(const [[a,b,c],[dx,dy,dz],inv,r,air] of hilar){
    const u=x-a,v=y-b,w=z-c
    const t=clamp((u*dx+v*dy+w*dz)*inv)
    const dist=sq(u-dx*t)+sq(v-dy*t)+sq(w-dz*t)
    if(dist<r*(.8+.28*(1-t))) return air ? (dist<r*.57?13:102) : 113
  }
  return null
}
function ctLevel(x,y,z,side,n,detail=false) {
  const taper=1-.12*sq(z+.1), thorax=root(sq(x/(1.045*taper))+sq((y-.02)/(.93*taper)))
  if(thorax>1) return 7+n*4
  const vertebra=sq(x/.127)+sq((y-.68)/.134)
  const heart=sq((x-.19)/.39)+sq((y+.40)/.38)+sq((z+.30)/.44)
  const trachea=sq(x/.071)+sq((y+.025)/.091)<1&&z>.25
  const radial=thorax-(.88+.023*Math.sin(12*y+5*z)), ribHeight=Math.sin(25*(z+.15*y-.09*Math.abs(x)))
  const rib=sq(radial/.043)+sq(ribHeight/.43)<1 && Math.abs(x)>.20 && z<.88
  const sternum=sq(x/.127)+sq((y+.76)/.044)<1 && z>-.54
  const spinous=sq(x/.052)+sq((y-.82)/.083)<1
  if (rib || sternum || spinous || vertebra<1) return (vertebra<.55?173:218)+n*19
  if(trachea) return 14+n*6
  if(detail){
    const branch=vessel(x,y,z)
    if(branch!==null)return branch+n*12
  }
  if(side) {
    const d=Math.abs(x), ray=Math.atan2(y-.05,d-.16)
    const strands=exp(-19*Math.abs(Math.sin(ray*8.4+5*z)))*exp(-2.2*(d-.25)**2)
    return 32+n*16+strands*(33-18*d)
  }
  if(heart<1) return 144+n*13
  if(z<base(x,y,x>0)&&z<-.64) return (x<0?132:107)+n*17
  return (thorax>.92?98:116)+n*17
}
export function ctPixels(plane,pos,size,selection,overlay) {
  const buf=new Uint8ClampedArray(size*size*4), at=sliceOf(plane,pos)
  const present= new Set(), centers={}
  for(let j=0;j<size;j++) for(let i=0;i<size;i++){
    const [x,y,z]=slicePoint(plane,i/(size-1)*2-1,j/(size-1)*2-1,at)
    const side=lungSide(x,y,z), id=labelAt(x,y,z,side)
    const tone=ctLevel(x,y,z,side,noisy(i,j),true)
    const color=rgb[id], k=(j*size+i)*4
    if(id) { present.add(id); const c=centers[id]??(centers[id]=[0,0,0]);c[0]+=i;c[1]+=j;c[2]++ }
    const alpha=overlay&&id?(selection?selection===id?.57:.10:.31):0
    for(let n=0;n<3;n++) buf[k+n]=mix(tone,color?.[n]??tone,alpha)
    buf[k+3]=255
  }
  return {buf,present,centers}
}
export function xrayPixels(size,selected,overlay) {
  const buf=new Uint8ClampedArray(size*size*4), footprint=new Uint8Array(size*size)
  for(let j=0;j<size;j++) for(let i=0;i<size;i++){
    const x=(i/(size-1)*2-1)*xyzBounds.x,z=(1-j/(size-1)*2)*xyzBounds.z
    let total=0, count=0
    for(let k=0;k<34;k++){
      const y=-.97+k/33*1.94,side=lungSide(x,y,z)
      total+=ctLevel(x,y,z,side,0)
      if(selected&&labelAt(x,y,z,side)===selected)count++
    }
    footprint[j*size+i]=count
    const d=Math.abs(x)
    const ribs=exp(-92*sq(Math.sin(24*(z+.17*d+.12*d*d))))*clamp((d-.18)*4)*clamp((.98-d)*6)*clamp((.84-z)*6)
    const clavicle=exp(-sq((z-(.72+.16*exp(-sq((d-.52)/.31))))/.034))*clamp((d-.09)*11)*clamp((.96-d)*7)
    const heartDepth=root(1-sq((x-.19+.13*(z+.38))/.48)-sq((z+.39)/.40))
    const tone=clamp(7+Math.pow(total/34/180,1.08)*202+22*ribs+49*clavicle+70*heartDepth+noisy(i,j)*9,0,250)
    const k=(j*size+i)*4
    for(let n=0;n<3;n++)buf[k+n]=tone
    buf[k+3]=255
  }
  if(overlay&&selected) {
    const c=rgb[selected]
    for(let j=1;j<size-1;j++)for(let i=1;i<size-1;i++){
      const k=j*size+i
      if(footprint[k]===0)continue
      const edge=[-1,1,-size,size].some(a=>footprint[k+a]===0)
      for(let n=0;n<3;n++)buf[k*4+n]=mix(buf[k*4+n],c[n],edge?.82:.13)
    }
  }
  return buf
}

let mesh
export function surface() {
  if(mesh)return mesh
  mesh=[]
  const loops=52, levels=43
  function vertex(i,j,left){
    const a=2*Math.PI*i/loops, h=j/levels
    let z=mix(-.83,.928,h), x,y
    for(let k=0;k<3;k++){
      const [cx,cy,rx,ry]=ring(z,left)
      x=(left?1:-1)*(cx+rx*Math.cos(a));y=cy+ry*Math.sin(a)
      z=mix(base(x,y,left),.928,h)
    }
    return [x,y,z]
  }
  for(const left of [false,true])for(let j=0;j<levels;j++)for(let i=0;i<loops;i++){
    const points=[vertex(i,j,left),vertex(i+1,j,left),vertex(i+1,j+1,left),vertex(i,j+1,left)]
    const c=points[0].map((_,k)=>points.reduce((sum,p)=>sum+p[k],0)/4)
    mesh.push({points,id:labelAt(...c,left?'L':'R'),a:(i+.5)*2*Math.PI/loops,j})
  }
  return mesh
}
