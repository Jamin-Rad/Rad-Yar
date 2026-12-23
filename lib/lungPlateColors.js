import { atlasId } from './lungSegments.js'

// Decode the unlabelled plate's original ink into segment IDs, then apply
// the viewer palette while retaining the illustration's modelling and grain.
// All sides are anatomical. The posterior view reverses the order on the page.
const meanLight=[0,178,169,210,174,166,185,203,188,192,159]
function segmentAt(h){
 if(h<30||h>=359)return 5
 if(h<68)return 7
 if(h<121)return 8
 if(h<157)return 10
 if(h<176)return 9
 if(h<195)return 1
 if(h<217)return 3
 if(h<278)return 2
 return h<337?6:4
}
function onLeft(x,y){
 if(y<835)return x>490
 if(y<1150)return x>527&&x<838
 return x>278&&x<530||x>776
}
export function paintPlate({data,width,height},palette){
 for(let y=0;y<height;y++){
   const v=y*1464/height,tree=v<835
   for(let x=0;x<width;x++){
     const i=(y*width+x)*4
     const r=data[i],g=data[i+1],b=data[i+2]
     const chroma=Math.max(r,g,b)-Math.min(r,g,b)
     // Keep the paper, cartilage and lumina neutral.
     if(chroma<8)continue
     const hue=(Math.atan2(Math.sqrt(3)*(g-b),2*r-g-b)*180/Math.PI+360)%360
     const seg=segmentAt(hue),left=onLeft(x*1015/width,v)
     const id=atlasId(left,seg)
     const rgb=palette[id].rgb
     const light=(r+2*g+b)/4
     const amount=Math.min(1,(chroma-8)/(tree?30:14))
     const offset=light-meanLight[seg]+(tree?20:0)
     for(let c=0;c<3;c++){
       const value=offset>0?rgb[c]+(255-rgb[c])*offset/(255-meanLight[seg]):rgb[c]+offset
       data[i+c]+=amount*(value-data[i+c])
     }
   }
 }
}
