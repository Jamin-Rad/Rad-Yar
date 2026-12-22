"""Offline derivatives for LIDC03. Run from repo root with LIDC03-image.nii.gz.
Dependencies: nibabel, numpy, scipy, pillow, scikit-image, fast-simplification.
No scan metadata is exported. Estimates are teaching aids, not clinical labels.
"""
import gzip, json, struct, sys
from pathlib import Path
import nibabel as nib
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage.measure import marching_cubes
from fast_simplification import simplify

root=Path('public/educational/lung-atlas-v2')
m=json.loads((root/'manifest.json').read_text())
shape=(m['nz'],m['ny'],m['nx'])
spacing=np.array(m['spacing'][::-1])
def mask(name):
    return np.frombuffer(gzip.decompress((root/name).read_bytes()),np.uint8).reshape(shape)

regions=mask('territories.gz')
scan=nib.as_closest_canonical(nib.load(sys.argv[1]))
ct=np.asarray(scan.dataobj)[::-1,::-1,:].T.astype(np.float32)
assert ct.shape==(157,512,512)
assert np.allclose(scan.header.get_zooms()[:3],[.625,.625,1.8],atol=.001)
native=(1,512/288,512/288)
assert np.median(ct[ndi.zoom(regions,native,order=0)>0])<-500
if 'ct' in sys.argv:
    for start in range(0,len(ct),16):
        sheet=Image.new('L',(2048,2048))
        for i,sl in enumerate(ct[start:start+16]):
            gray=np.clip((sl+1000)*255/1420,0,255).astype('uint8')
            sheet.paste(Image.fromarray(gray),(512*(i%4),512*(i//4)))
        sheet.save(root/f'full-{start//16}.webp',quality=95,method=5)

def surface(binary,step,sigma,level,budget):
    coords=np.where(binary)
    low=np.maximum([v.min()-6 for v in coords],0)
    high=[v.max()+7 for v in coords]
    crop=binary[tuple(map(slice,low,high))]
    field=ndi.gaussian_filter(crop.astype('float32'),sigma)
    points,faces,_,_=marching_cubes(field,level,allow_degenerate=False)
    # LPS volume -> camera facing the patient, superior up.
    points=((points+low)*step-[140,158,160])[:,[2,0,1]]*[1,1,-1]
    if len(faces)>budget:
        points,faces=simplify(points,faces,target_count=budget)
    signed=np.einsum('ij,ij->i',points[faces[:,0]],np.cross(points[faces[:,1]],points[faces[:,2]])).sum()
    if signed<0:
        faces=faces[:,::-1]
    assert len(points)<65536
    # Bake soft contact shading and local CT attenuation into surface vertices.
    if budget==14500:
        sample=(points[:,[1,2,0]]*[1,-1,1]+[140,158,160]).T
        depth=ndi.map_coordinates(bulk,sample/spacing[:,None],order=1)
        density=ndi.map_coordinates(ct,sample/np.array([[1.8],[.625],[.625]]),order=1)
        shade=np.clip(1.05-.83*(depth-.4)+.09*(density+400)/450,.42,1.12)
    else:
        shade=np.ones(len(points))
    return np.rint(shade*1024).astype('<u2').tobytes(),struct.pack('<II',len(points),len(faces))+np.rint(points*32).astype('<i2').tobytes()+faces.astype('<u2').tobytes()

if 'mesh' in sys.argv:
    bulk=ndi.gaussian_filter((regions>0).astype('float32'),(5,8,8))
    with gzip.GzipFile(root/'segments3d-av.gz','wb',mtime=0) as out:
        for i in range(2,20):
            part=ndi.binary_fill_holes(regions==i)
            shade,geo=surface(part,spacing,(.75,1.25,1.25),.495,14500)
            out.write(geo+shade)
        arteries=np.unpackbits(np.frombuffer(gzip.decompress((root/'arteries.gz').read_bytes()),np.uint8)).reshape(157,512,512)
        shade,geo=surface(arteries,[1.8,.625,.625],(.6,1.1,1.1),.45,56000)
        out.write(geo+shade)
