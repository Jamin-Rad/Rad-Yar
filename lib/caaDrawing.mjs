export const tools = ['draw','marker','arrow','rectangle','circle','cloud']
export const freehand = kind=>['draw','marker'].includes(kind)
export const limit = 384

// The client sends only bounded numeric offsets, never SVG or external content.
export function validDrawing({kind,points,size}) {
  const valid = n=>Number.isInteger(n) && Math.abs(n)<=100000
  return tools.includes(kind) &&
    Array.isArray(size) && size.length===2 && size.every(n=>valid(n) && n>0) &&
    Array.isArray(points) && points.length>=2 && points.length<=(freehand(kind)?limit:2) &&
    points.every(p=>Array.isArray(p) && p.length===2 && p.every(valid)) &&
    points[0][0]===0 && points[0][1]===0
}

export function addPoint(points,kind,p) {
  const [x,y] = points.at(-1)
  if (p[0]===x && p[1]===y) return
  if (!freehand(kind)) points.length=1
  if (points.length===limit) {
    for (let i=1;i<limit/2;i++) points[i]=points[2*i]
    points.length=limit/2
  }
  points.push(p)
}

export function drawingPath(kind,points) {
  const [x,y] = points.at(-1)
  if (freehand(kind)) {
    let path='M0 0'
    for (let i=1;i<points.length-1;i++) {
      const [a,b]=points[i], [c,d]=points[i+1]
      path+='Q'+a+' '+b+' '+(a+c)/2+' '+(b+d)/2
    }
    return path+'L'+x+' '+y
  }
  if (kind==='arrow') {
    const length=Math.hypot(x,y) || 1
    const scale=Math.min(14,length*.4)/length
    const dx=x*scale,dy=y*scale
    return `M0 0L${x} ${y}M${x-dx+dy*.5} ${y-dy-dx*.5}L${x} ${y}L${x-dx-dy*.5} ${y-dy+dx*.5}`
  }
  if (kind==='rectangle') return `M0 0H${x}V${y}H0Z`
  const rx=Math.abs(x)/2,ry=Math.abs(y)/2
  if (kind==='circle') return `M0 ${y/2}A${rx} ${ry} 0 1 1 ${x} ${y/2}A${rx} ${ry} 0 1 1 0 ${y/2}Z`
  // Keep the entire text rectangle clear, including the first and last letters.
  const left=Math.min(0,x)-3, top=Math.min(0,y)-2
  const w=Math.abs(x)+6, h=Math.abs(y)+4
  const depth=Math.min(6,h*.2,w*.2)
  let path='M'+left+' '+top
  for (const [dx,dy] of [[w,0],[0,h],[-w,0],[0,-h]]) {
    const length=Math.abs(dx+dy)
    const n=Math.max(1,Math.min(90,Math.round(length/22)))
    const a=dx/n,b=dy/n, bulge=2*Math.min(depth,length/n*.33)
    const curve='q'+(a/2+dy/length*bulge)+' '+(b/2-dx/length*bulge)+' '+a+' '+b
    path+=curve.repeat(n)
  }
  return path+'Z'
}

// Resizing preserves the original surface and image slice. Placement is in
// the same local coordinates as the points, independent of screen zoom.
export function cloudBox(anchor) {
  if (anchor.placement) return anchor.placement
  const [x,y]=anchor.points[1]
  // A nearly horizontal drag follows the centre of one line of type.
  const h=Math.max(20,Math.abs(y))
  return {dx:Math.min(0,x),dy:(y-h)/2,w:Math.abs(x),h}
}

export function validCloudBox(p) {
  return ['dx','dy','w','h'].every(key=>Number.isFinite(p?.[key]) && Math.abs(p[key])<=100000)
    && p.w>0 && p.h>0
}
