# Regenerate the RadYar educational derivatives locally; not a build-time download.
# Dependencies: nibabel, numpy, scipy, scikit-image, Pillow, fast-simplification.
# Required inputs in the working directory:
#   ct03.nii.gz    BronAtlas train/LIDC03-image.nii.gz
#   03.nii.gz      BronAtlas train/LIDC03-label.nii.gz
#   lungs03.nii.gz Extract lung_seg/train/LIDC03-label.nii.gz from lung_seg.zip
# Author-published dataset: https://huggingface.co/datasets/haifan-gong/BronAtlas
# Original imaging: https://www.cancerimagingarchive.net/collection/lidc-idri/
# No original metadata, DICOM, or NIfTI files are copied into public assets.
import os, json, gzip
import nibabel as nib
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage.measure import marching_cubes
from fast_simplification import simplify
directory='public/educational/lung-atlas-v2'
os.makedirs(directory,exist_ok=True)
def load(p):
 im=nib.as_closest_canonical(nib.load(p))
 return im,np.asanyarray(im.dataobj)
im,ct=load('ct03.nii.gz')
segim,labels=load('03.nii.gz')
assert im.shape==segim.shape and np.allclose(im.affine,segim.affine)
assert not np.any(labels>19)
spacing=np.asarray(im.header.get_zooms()[:3])
lung=np.asarray(nib.load('lungs03.nii.gz').dataobj)[::-1,::-1,:]>0
assert np.mean(ct[lung]<-500)>.9
assert np.median(np.where(lung)[2])>30
N=288; nz=ct.shape[2]; C=8; R=4; block=C*R
def imglayer(gray): return Image.fromarray(gray,'L').resize((N,N),Image.Resampling.LANCZOS)
def gray(h,lo,hi): return np.clip((h.astype('float32')-lo)/(hi-lo)*255,0,255).astype('uint8')
for b in range((nz+block-1)//block):
 # Radiological convention: patient's right on screen left, anterior at top.
 a=Image.new('L',(C*N,R*N))
 for k in range(min(block,nz-block*b)):
  sl=ct[::-1,::-1,block*b+k].T
  a.paste(imglayer(gray(sl,-1000,420)),((k%C)*N,k//C*N))
 a.save(f'{directory}/ct-{b}.webp',format='WEBP',quality=84,method=6)
 print('ct',b,flush=True)
reg=np.zeros((nz,N,N),np.uint8)
centers={}
for i in range(1,20):
 coords=np.array(np.where(labels==i)).T
 assert len(coords)
 x=np.round((511-coords[:,0])/511*(N-1)).astype(int)
 y=np.round((511-coords[:,1])/511*(N-1)).astype(int)
 z=coords[:,2]
 reg[z,y,x]=i
 # Choose an actual label voxel on a slice where the branch is well visible.
 counts=np.bincount(z,minlength=nz)
 mask=np.where(z==counts.argmax())[0]
 pick=mask[np.argmin((x[mask]-x[mask].mean())**2+(y[mask]-y[mask].mean())**2)]
 centers[i]=[int(x[pick]),int(y[pick]),int(z[pick])]
with gzip.GzipFile(f'{directory}/labels.gz','wb',mtime=0) as f:f.write(reg.tobytes())
# PA-like digitally reconstructed educational projection from the actual CT.
# Map linear attenuation to log exposure, no claim of acquired radiograph.
projection=np.clip(np.mean(np.clip((ct.astype(np.float32)+1000)/1000,0,2.4),axis=1),0,1.1)
pa=np.clip((projection.T[::-1,::-1]-.02)/.88,0,1)**.79
pa=Image.fromarray(np.uint8(pa*255),'L').resize((512,450),Image.Resampling.LANCZOS)
pa.save(f'{directory}/pa.webp',quality=90,method=6)
# Common physical geometry. Mesh units: x patient's left to right reversed for display; y anterior -> posterior.
cx=(ct.shape[0]-1)/2; cy=(ct.shape[1]-1)/2; cz=(nz-1)/2
def mesh(mask,i,steps=(2,2,2)):
 points=np.asarray(np.where(mask))
 low=np.maximum(points.min(axis=1)-3,0); high=np.minimum(points.max(axis=1)+4,mask.shape)
 out=mask[tuple(slice(a,b,t) for a,b,t in zip(low,high,steps))]
 v,f,_,_=marching_cubes(np.pad(ndi.gaussian_filter(out.astype(np.float32),.58),1),.43,allow_degenerate=False,step_size=1)
 target=7200 if i==0 else (3400 if i==1 else 600)
 if len(f)>target: v,f=simplify(v,f,target_count=target)
 if len(v)>65535: raise ValueError(f'Too many vertices for {i}: {len(v)}')
 real=(v-1)*np.array(steps)+low
 q=np.rint((real-[cx,cy,cz])*spacing*6).astype('<i2')
 q[:,0:2]*=-1
 import struct
 return struct.pack('<BII',i,len(q),len(f))+q.tobytes()+f.astype('<u2').tobytes(),len(f)
with gzip.GzipFile(f'{directory}/model.gz','wb',mtime=0) as f:
 # Author-provided binary mask, stored in acquisition index orientation. Checked against CT.
 # One surface mesh, plus one actual anatomical mesh per annotated airway branch.
 b,num=mesh(lung,0,(5,5,3)); f.write(b);print('lung mesh',num,flush=True)
 for i in range(1,20):
  b,num=mesh(labels==i,i,(2,2,2)); f.write(b);print('branch',i,num,flush=True)
meta=dict(nx=N,ny=N,nz=nz,columns=C,rows=R,ctCount=(nz+block-1)//block,centers=centers, spacing=[float(spacing[0]*512/N),float(spacing[1]*512/N),float(spacing[2])])
json.dump(meta,open(f'{directory}/manifest.json','w'),separators=(',',':'))
