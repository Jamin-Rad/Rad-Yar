"""Offline derivatives for LIDC03. Run from repo root with LIDC03-image.nii.gz.
Dependencies: nibabel, numpy, scipy, pillow.
No scan metadata is exported. Estimates are teaching aids, not clinical labels.
"""
import gzip, json, sys
from pathlib import Path
import nibabel as nib
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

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
