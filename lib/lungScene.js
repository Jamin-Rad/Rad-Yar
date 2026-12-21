import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { compressed } from './realLungAtlas'

let buffer
export async function sceneData(){
  buffer??=compressed('segments3d.gz').catch(err=>{buffer=null;throw err})
  return buffer
}

export function createScene(canvas,bytes,palette,choose){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true})
  const scene=new THREE.Scene()
  const camera=new THREE.PerspectiveCamera(32,1,1,1600)
  const controls=new OrbitControls(camera,canvas)
  controls.enablePan=false
  controls.enableDamping=true
  controls.dampingFactor=.13
  controls.minDistance=185
  controls.maxDistance=1100
  controls.rotateSpeed=.85
  const group=new THREE.Group()
  scene.add(group,new THREE.HemisphereLight(0xfffaff,0x899ac0,1.35))
  const key=new THREE.DirectionalLight(0xfff5ec,2)
  key.position.set(-3,6,5)
  const rim=new THREE.DirectionalLight(0xc3eeff,2.1)
  rim.position.set(3,3,-4)
  scene.add(key,rim)
  const dv=new DataView(bytes)
  let pos=0
  for(let id=2;id<=20;id++){
    const nv=dv.getUint32(pos,true),nf=dv.getUint32(pos+4,true)
    pos+=8
    const xyz=Float32Array.from(new Int16Array(bytes,pos,nv*3),n=>n/32)
    pos+=nv*6
    const geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.BufferAttribute(xyz,3))
    geo.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes,pos,nf*3),1))
    pos+=nf*6
    const light=new Uint16Array(bytes,pos,nv)
    pos+=nv*2
    const colors=new Float32Array(nv*3)
    for(let i=0;i<nv;i++)colors.fill(light[i]/1024,i*3,i*3+3)
    geo.setAttribute('color',new THREE.BufferAttribute(colors,3))
    geo.computeVertexNormals()
    geo.computeBoundingBox()
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.59,color:id===20?0xff4036:palette[id].color})
    const part=new THREE.Mesh(geo,mat)
    part.userData={id,center:geo.boundingBox.getCenter(new THREE.Vector3())}
    group.add(part)
  }
  const bounds=new THREE.Box3().setFromObject(group)
  group.position.copy(bounds.getCenter(new THREE.Vector3())).negate()
  let frame=0,dirty=true
  function render(){
    frame=0
    const moving=controls.update()
    if(dirty||moving)renderer.render(scene,camera)
    dirty=false
    if(moving)wake()
  }
  function wake(){
    dirty=true
    if(!frame)frame=requestAnimationFrame(render)
  }
  controls.addEventListener('change',wake)
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2))
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    wake()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  function preset(index){
    const a=[0,Math.PI,-Math.PI/2,Math.PI/2][index]
    const distance=Math.max(512,550/camera.aspect)
    camera.position.set(distance*Math.sin(a),20,distance*Math.cos(a))
    controls.update()
    wake()
  }
  preset(0)
  let start
  function down(e){start=[e.clientX,e.clientY]}
  function pick(e){
    if(!start||Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>5)return
    const b=canvas.getBoundingClientRect(),ray=new THREE.Raycaster()
    ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
    const hit=ray.intersectObjects(group.children.filter(p=>p.visible&&p.userData.id!==20),false)[0]
    if(hit)choose(hit.object.userData.id)
  }
  canvas.addEventListener('pointerdown',down)
  canvas.addEventListener('pointerup',pick)
  return {
    preset,
    update(selected,regions,vessels,spread){
      for(const part of group.children){
        const {id,center}=part.userData,mat=part.material
        if(id===20){part.visible=vessels;continue}
        mat.color.set(regions?palette[id].color:0xd9a6a4)
        mat.opacity=selected&&id!==selected ? .065 : vessels ? .13 : 1
        if(mat.transparent!==(mat.opacity<1)){
          mat.transparent=mat.opacity<1
          mat.needsUpdate=true
        }
        mat.depthWrite=!mat.transparent
        part.position.copy(center).multiplyScalar(vessels?0:spread/100)
      }
      wake()
    },
    dispose(){
      observer.disconnect()
      canvas.removeEventListener('pointerdown',down)
      canvas.removeEventListener('pointerup',pick)
      controls.dispose()
      cancelAnimationFrame(frame)
      group.children.forEach(p=>{p.geometry.dispose();p.material.dispose()})
      renderer.dispose()
    }
  }
}
