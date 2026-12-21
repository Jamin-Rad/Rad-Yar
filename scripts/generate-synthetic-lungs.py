"""Generate this teaching phantom from analytic anatomy, without scans or external meshes.
The segment territories are schematic, not contours appropriate for case interpretation.
Requires NumPy, SciPy, scikit-image, Pillow and fast-simplification.
"""
import gzip, json, os, struct
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage.measure import marching_cubes
from fast_simplification import simplify

out='public/educational/lung-atlas-v3'
os.makedirs(out,exist_ok=True)
n,nz,dx,dz=256,144,1.46,2.1
columns,rows=8,4
rng=np.random.default_rng(692341)
xs=(np.arange(n,dtype='float32')-(n-1)/2)*dx
ys=xs.copy()
zs=(np.arange(nz,dtype='float32')-(nz-1)/2)*dz
X,Y,Z=xs[None,None,:],ys[None,:,None],zs[:,None,None]
A=np.abs(X)
def ga(x): return np.exp(-x*x)
def ell(x,y,z,a,b,c): return (x/a)**2+(y/b)**2+(z/c)**2
def sigmoid(x):return .5+.5*np.tanh(x)
# x: radiological display (right lung on screen left). y: anterior to posterior.
bodyRx=160-22*sigmoid((Z-116)/19)+5*ga((Z+99)/75)
bodyRy=114-21*sigmoid((Z-112)/27)+10*ga((Z+118)/70)
bodyr=((A/bodyRx)**2.1+(np.abs(Y-6)/bodyRy)**2.05)**.5
body=bodyr<1
hu=np.full((nz,n,n),-1000,np.float32)
hu[body]=35
hu[body & (bodyr>.89)]=-101
hu[body & (bodyr>.985)]=21
# Spatially varying body wall and fat around major soft tissue structures.
padd=ga((A-87)/47)*ga((Y+72)/39)*ga((Z+34)/90)
hu[body & (bodyr>.83) & (bodyr<.982) & (padd>.28)]=-103
hu[body & (ell(A-101,Y-57,Z-43,29,33,96)<1)]=44
hu[body & (ell(A-94,Y+73,Z-38,56,29,100)<1)]=34
hu[body & (ell(A-78,Y-79,Z,55,34,168)<1)]=42
hu[body & (ell(X+67,Y-5,Z+128,83,74,55)<1)]=63
for left,side in [(False,-1),(True,1)]:
 dome=-130+(16 if not left else 3)+28*ga((A-78)/57)*ga((Y+38)/70)
 zfactor=np.sqrt(np.clip(1-((Z+36)/172)**2,0,1))
 rx=70*zfactor*(1-.15*sigmoid((Z-59)/32))
 ry=(92-15*sigmoid((Z-35)/36))*zfactor
 cx=73-11*sigmoid((Z-50)/33)+7*ga((Z+99)/70)
 cy=11+10*sigmoid((Z-21)/66)
 outline=((A-cx)/np.maximum(rx,1))**2+((Y-cy)/np.maximum(ry,1))**2
 # Mediastinum and the left cardiac notch are built into the pleural boundary.
 mid=22+10*ga((Y+30)/39)+7*ga((Y-22)/31)*ga(Z/76)
 if left: mid=mid+38*ga((Z+53)/52)*ga((Y+51)/48)
 ap=125+.22*(Y-11)-.15*(A-68)
 l=(X*side>mid)&(outline<1+.035*np.cos(Y/10+Z/19)+.032*np.sin(A/14-Y/17+Z/26))&(Z>dome)&(Z<ap)
 if left: lungL=l
 else: lungR=l
lung=lungL|lungR
hu[lung]=np.broadcast_to(-868+.41*(Y-8)+7*np.cos(Z/26+Y/22),hu.shape)[lung]
# Heart, mediastinal vessels, vertebrae, sternum and rib cortices.
heart=(ell(X-26-.16*(-Z-45),Y+29,Z+56,65,57,58)<1)&body&~lung
hu[heart]=np.broadcast_to(49+7*np.sin(X/36+Y/22-Z/28),hu.shape)[heart]
hu[body & ~lung & ~heart & (ell(X-5,Y+54,Z,39,20,114)<1)]=-77
hu[body & ~lung & ~heart & (ell(X,Y-44,Z+29,20,16,122)<1)]=-71
ao=(ell(X-25,Y-38,Z-9,13,14,145)<1)&~lung
hu[ao]=54
ascending=(ell(X-16,Y+30,Z-4,17,17,52)<1)&~lung
hu[ascending]=58
svc=(ell(X+23,Y+13,Z-24,10.5,12,41)<1)&~lung
hu[svc]=55
for zz in range(-144,150,22):
 d=ell(X,Y-65,Z-zz,15.1,13.2,10.0)
 hu[d<1]=133
 hu[(d<1)&(d>.72)]=366
 proc=(ell(X,Y-86,Z-zz+4,5.2,9,5.1)<1)
 hu[proc]=332
stern=(ell(X,Y+82,Z-1,12,5.2,99)<1)&~lung
hu[stern]=276
rib_angle=np.arctan2(Y-8,A*.73+1e-4)
rib_ring=np.sqrt((A/(bodyRx*.91))**2+((Y-8)/(bodyRy*.87))**2)
rib_level=(Z-30*np.sin(rib_angle)+128)%23.7-11.85
rib=((rib_ring-.987)/.031)**2+(rib_level/3.3)**2
ribs=(rib<1)&(A>20)&(Z>-124)&(Z<113)&~lung
hu[ribs]=386; hu[ribs & (rib<.37)]=146
clav=(ell(A-60,Y+56+.34*(A-60),Z-105+.18*(A-50),51,5,7)<1)&~lung
hu[clav]=407
scap=((np.abs(A-106-.49*(98-Z))<2.1)&(Y>51)&(Y<86)&(Z>18)&(Z<100)&body&~lung)
hu[scap]=340

# Coordinates of segmental bronchial trajectories; hand-authored, not traced.
# Common left B1+2 and B7+8 configuration.
paths={
 2:[(-52,3,33),(-66,2,66),(-68,-1,102)],3:[(-52,3,33),(-71,28,47),(-94,56,61)],
 4:[(-52,3,33),(-64,-24,42),(-93,-48,42)],5:[(-60,14,-20),(-75,-17,-30),(-113,-32,-53)],
 6:[(-60,14,-20),(-65,-22,-35),(-58,-53,-52)],7:[(-66,22,-34),(-76,44,-14),(-105,70,-7)],
 8:[(-71,34,-63),(-58,24,-86),(-46,24,-113)],9:[(-71,34,-63),(-83,12,-86),(-93,-29,-108)],
 10:[(-71,34,-63),(-98,43,-85),(-123,44,-110)],11:[(-71,34,-63),(-84,59,-89),(-93,70,-120)],
 12:[(53,5,13),(66,12,53),(71,17,100)],13:[(53,5,13),(69,-20,29),(96,-48,49)],
 14:[(55,7,-4),(77,-19,-25),(106,-43,-45)],15:[(55,7,-4),(82,-19,-40),(103,-45,-73)],
 16:[(63,24,-34),(77,45,-17),(104,70,-6)],17:[(72,34,-63),(76,17,-92),(85,-21,-117)],
 18:[(72,34,-63),(101,40,-92),(125,43,-117)],19:[(72,34,-63),(85,58,-91),(99,71,-127)]
}
bronchi=np.zeros_like(hu,dtype='uint8')
def pathcurve(points):
 if len(points)==2: return np.linspace(*points,max(3,int(np.linalg.norm(np.subtract(*points))*1.6)+1))
 from scipy.interpolate import CubicSpline
 d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(points,axis=0),axis=1))]
 return CubicSpline(d,np.array(points),axis=0,bc_type='natural')(np.linspace(0,d[-1],int(d[-1]*1.6)+1))
def draw(points,r0,r1,value,label=0,clip=False,wall=False):
 for point,r in zip(pathcurve(points),np.linspace(r0,r1,len(pathcurve(points)))):
  x,y,z=point; d=r+(1 if wall else 0)
  x0=max(0,np.searchsorted(xs,x-d));x1=np.searchsorted(xs,x+d,side='right')
  y0=max(0,np.searchsorted(ys,y-d));y1=np.searchsorted(ys,y+d,side='right')
  z0=max(0,np.searchsorted(zs,z-d));z1=np.searchsorted(zs,z+d,side='right')
  roi=np.s_[z0:z1,y0:y1,x0:x1]
  ds=(xs[x0:x1][None,None,:]-x)**2+(ys[y0:y1][None,:,None]-y)**2+(zs[z0:z1][:,None,None]-z)**2
  lim=lung[roi] if clip else body[roi]
  if wall: hu[roi][(ds<d*d)&lim&(hu[roi]>-900)]=-250
  mark=(ds<=r*r)&lim
  hu[roi][mark]=value
  if label: bronchi[roi][mark]=label
# Draw pulmonary vessels before airways. Model a tapering tree with varied branch angles.
for side in [-1,1]:
 draw([(5,-17,27),(side*37,-7,14),(side*59,12,-10),(side*78,31,-61)],11,5,68)
for id,pts in paths.items():
 p=np.array(pts,dtype=float);sgn=np.sign(p[0,0]); v=p+np.array([3*sgn,-6,5])
 draw(v,4.2,1.3,61,clip=True)
 for j in range(4):
  t=(j+1)/5; origin=v[1]*(1-t)+v[2]*t
  end=origin+np.array([sgn*rng.uniform(12,35),rng.uniform(-26,27),rng.uniform(-24,32)])
  halfway=(origin+end)/2+rng.uniform(-6,6,3)
  draw([origin,halfway,end],2.65-j*.28,.6,55,clip=True)
  for k in range(2):
   stem=halfway*.45+end*.55
   draw([stem,end+rng.uniform(-16,16,3)],1.25,.65,51,clip=True)
 # A denser branching plexus, varying calibre and direction in each territory.
 lmask=lungL if sgn>0 else lungR
 coords=np.argwhere(lmask[::2,::2,::2])
 world=np.column_stack((xs[2*coords[:,2]],ys[2*coords[:,1]],zs[2*coords[:,0]]))
 near=world[(np.linalg.norm(world-v[2],axis=1)<49)&(np.linalg.norm(world-v[1],axis=1)>18)]
 for j in range(13):
  end=near[rng.integers(len(near))]
  t=rng.uniform(.25,1.05);origin=v[1]*(1-t)+v[2]*t
  midpt=.49*origin+.51*end+rng.uniform(-6,6,3)
  draw([origin,midpt,end],rng.uniform(1.55,2.52),rng.uniform(.52,.98),rng.uniform(27,65),clip=True)
for pts,a,b in [
 ([(0,-4,144),(0,0,66),(1,5,35)],10,8),
 ([(1,5,35),(-29,6,27),(-52,3,33)],8,5),
 ([(-31,8,24),(-48,11,2),(-60,14,-20),(-71,34,-63)],7,4.5),
 ([(1,5,35),(29,8,23),(53,5,13),(55,7,-4)],7,5),
 ([(53,5,13),(61,15,-11),(63,24,-34),(72,34,-63)],6,4.5)
]:
 draw(pts,a,b,-972,label=1,wall=True)
for id,pts in paths.items(): draw(pts,4.0,1.8,-968,label=id,wall=True)
# CT texture and point spread; keep the volume intensity consistent across all views.
hu=ndi.gaussian_filter(hu,(.51,.66,.66))
hu+=rng.normal(0,8.5,hu.shape).astype('float32')
coarse=ndi.gaussian_filter(rng.normal(0,1,hu.shape).astype('float32'),(1.7,2.3,2.3))*103
hu[lung]+=coarse[lung]

# Approximate 3D territory partition, constrained by oblique/horizontal fissures.
# Nearest bronchial endpoint(s) within each lobe; not a segmentation of a real scan.
labels=np.zeros_like(bronchi); best=np.full_like(hu,np.inf)
for side,mask,offset in [(-1,lungR,0),(1,lungL,10)]:
 ob=Z-(-30+.91*(Y-12)+.09*(A-70))
 inf=ob<0
 mid=(Z<9+.08*(Y+16))&~inf
 for id,points in paths.items():
  if (id<12)!=(side<0):continue
  if id in [2,3,4,12,13]: eligible=~inf & ~mid
  elif id in [5,6,14,15]:eligible=mid
  else:eligible=inf
  q=np.array(points[-1],dtype=float)
  dist=((X-q[0])/1.08)**2+((Y-q[1])/.97)**2+((Z-q[2])/.92)**2
  good=mask & eligible & (dist<best)
  labels[good]=id;best[good]=dist[good]
# Subtle fissure density only along the lobar divisions, not every segment boundary.
ob=Z-(-30+.91*(Y-12)+.09*(A-70)); hor=Z-(9+.08*(Y+16))
fiss=lung & ((np.abs(ob)<1.65)|(lungR&(np.abs(hor)<1.4)&(ob>0)))
hu[fiss]=np.maximum(hu[fiss],-800)
centers={}
for id,points in paths.items():
 xyz=np.argwhere(labels==id)
 assert len(xyz)>800,(id,len(xyz))
 target=np.array([np.searchsorted(zs,points[1][2]),np.searchsorted(ys,points[1][1]),np.searchsorted(xs,points[1][0])])
 p=xyz[np.argmin(np.sum((xyz-target)**2,axis=1))]
 centers[id]=list(map(int,p[::-1]))
ct=np.uint8(np.clip((hu+1015)/1390,0,1)*255)
for b in range((nz+31)//32):
 sheet=Image.new('L',(n*columns,n*rows))
 for i,sl in enumerate(ct[b*32:b*32+32]):
  sheet.paste(Image.fromarray(sl),((i%columns)*n,(i//columns)*n))
 sheet.save(f'{out}/ct-{b}.webp',quality=84,method=4)
# Thickness-weighted synthetic PA projection from the same analytic volume.
atten=np.sum(np.clip((hu+1000)/1000,0,2.3),axis=1)
pa=np.clip((atten[::-1]-10)/155,0,1)**.86
pa=Image.fromarray(np.uint8(pa*255)).resize((512,416),Image.Resampling.LANCZOS)
pa.save(f'{out}/pa.webp',quality=91,method=4)
with gzip.GzipFile(f'{out}/labels.gz','wb',mtime=0) as f:f.write(labels.tobytes())
def mesh(mask,i,step,target):
 p=np.argwhere(mask)
 lo=np.maximum(p.min(axis=0)-2,0)
 hi=np.minimum(p.max(axis=0)+3,mask.shape)
 cut=mask[tuple(slice(a,b,t) for a,b,t in zip(lo,hi,step))]
 v,f,_,_=marching_cubes(np.pad(ndi.gaussian_filter(cut.astype('float32'),.51),1),.43,allow_degenerate=False)
 if len(f)>target:v,f=simplify(v,f,target_count=target)
 world=(v-1)*step+lo-(np.array(mask.shape)-1)/2
 q=np.rint(world[:,::-1]*[dx,dx,dz]*6).astype('<i2')
 return struct.pack('<BII',i,len(q),len(f))+q.tobytes()+f.astype('<u2').tobytes()
with gzip.GzipFile(f'{out}/model.gz','wb',mtime=0) as f:
 f.write(mesh(lung,0,(2,3,3),9000))
 for id in range(1,20):
  f.write(mesh(bronchi==id,id,(1,1,1),2200 if id==1 else 430))
with open(f'{out}/manifest.json','w') as f:
 json.dump(dict(nx=n,ny=n,nz=nz,columns=columns,rows=rows,ctCount=(nz+31)//32,centers=centers,spacing=[dx,dx,dz]),f,separators=(',',':'))
with open(f'{out}/SOURCES.txt','w') as f:
 f.write('Original RadYar synthetic educational phantom. No scans, patient data or third-party image assets were used. Anatomical naming reference: https://pmc.ncbi.nlm.nih.gov/articles/PMC10902601/ and https://academic.oup.com/imaging/article/22/1/20120007/7641659 . Segment contours and geometries are illustrative. Specialist review pending. Not for diagnosis.\n')
