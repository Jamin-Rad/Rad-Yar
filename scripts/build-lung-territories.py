"""Build the approximate segment overlay offline from the original LIDC03 image.

Run from repository root with the de-identified BronAtlas train/LIDC03-image.nii.gz
and lungmask LTRCLobes weights. Requires lungmask 0.2.22, torch 2.8, SimpleITK,
NumPy and SciPy. Do not copy the source scan or weights into public/.
"""
import sys
import gzip
import json
from pathlib import Path
from scipy import ndimage as ndi

import SimpleITK as sitk
from lungmask import LMInferer
import numpy as np

scan, weights = sys.argv[1:]
root=Path('public/educational/lung-atlas-v2')
m=json.loads((root/'manifest.json').read_text())
a=np.frombuffer(gzip.decompress((root/'labels.gz').read_bytes()),np.uint8).reshape(m['nz'],m['ny'],m['nx'])
spacing=m['spacing'][::-1]


image=sitk.DICOMOrient(sitk.ReadImage(scan),'LPS')
print(image.GetSize(),image.GetDirection(),flush=True)
lobes=LMInferer(modelpath=weights,force_cpu=True,batch_size=4).apply(sitk.GetArrayFromImage(image))

assert image.GetSize()==(512,512,m['nz'])
assert np.allclose(image.GetDirection(), np.eye(3).ravel())
lobes=ndi.zoom(lobes,(1,288/512,288/512),order=0)
assert lobes.shape==a.shape
result=np.zeros_like(a)
for lobe, ids in [(1,[12,13,14,15]),(2,[16,17,18,19]),(3,[2,3,4]),(4,[5,6]),(5,[7,8,9,10,11])]:
    volume=lobes==lobe
    seeds=np.isin(a,ids)
    for i in ids:
        assert (lobes[a==i]==lobe).mean() > 0.5, (i, "unexpected lobe or orientation")
    lo=np.minimum(np.argwhere(volume).min(0),np.argwhere(seeds).min(0))
    hi=np.maximum(np.argwhere(volume).max(0),np.argwhere(seeds).max(0))+1
    box=tuple(map(slice,lo,hi))
    nearest=ndi.distance_transform_edt(~seeds[box],sampling=spacing,return_distances=False,return_indices=True)
    local=a[box][tuple(nearest)]
    result[box][volume[box]]=local[volume[box]]
result[a==1]=0
for i in range(2,20):
    assert result[tuple(reversed(m['centers'][str(i)]))]==i
(root/'territories.gz').write_bytes(gzip.compress(result.tobytes(),mtime=0))
