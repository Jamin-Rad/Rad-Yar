export const tools = ['draw','magic','marker','arrow','rectangle','circle','cloud']
export const freehand = kind=>['draw','magic','marker'].includes(kind)
export const limit = 384

// The client sends only bounded numeric offsets, never SVG or external content.
export function validDrawing({kind,points,size}) {
  const valid = n=>Number.isInteger(n) && Math.abs(n)<=100000
  return tools.includes(kind) && kind!=='magic' &&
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
  // A scalloped outline inscribed in the dragged box.
  const count=Math.max(8,Math.min(56,Math.round(Math.PI*(rx+ry)/24)))
  const bump=Math.min(10,rx*.26,ry*.26)
  const point=(i,r)=>{
    const a=2*Math.PI*i/count
    return [x/2+(rx+r)*Math.cos(a),y/2+(ry+r)*Math.sin(a)].join(' ')
  }
  let path='M'+point(0,-bump)
  for(let i=1;i<=count;i++) path+='Q'+point(i-.5,bump)+' '+point(i,-bump)
  return path+'Z'
}
