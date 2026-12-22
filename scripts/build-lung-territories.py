"""Regenerate teaching masks from LIDC03. Run scripts/lung-ct-inference.py first.
Dependencies: scipy, scikit-image, numpy, networkx. Output arrays are z,y,x.
"""
import sys
import gzip,json,numpy as np
from pathlib import Path
from scipy import ndimage as ndi
root=Path('public/educational/lung-atlas-v2')
m=json.loads((root/'manifest.json').read_text())
a=np.frombuffer(gzip.decompress((root/'labels.gz').read_bytes()),np.uint8).reshape(m['nz'],m['ny'],m['nx'])
spacing=m['spacing'][::-1]
lob=ndi.zoom(np.load(sys.argv[1]),(1,288/512,288/512),order=0)
result=np.zeros_like(a)
def main_part(region):
    c,count=ndi.label(region)
    assert count>0
    return c==np.bincount(c.ravel())[1:].argmax()+1
# Regularize the resampled lobe interfaces before growing segments.
strength=np.zeros_like(lob,dtype=np.float32)+.41
smooth=np.zeros_like(lob)
for l in range(10,15):
    score=ndi.gaussian_filter((lob==l).astype('float32'),(.75,1.3,1.3))
    smooth[score>strength]=l
    np.maximum(strength,score,out=strength)
for lobe,ids in [(10,[12,13,14,15]),(11,[16,17,18,19]),(12,[2,3,4]),(13,[5,6]),(14,[7,8,9,10,11])]:
    volume=main_part((smooth==lobe)&(a!=1))
    seeds=np.isin(a,ids)&volume
    box=ndi.find_objects(volume,1)[0]
    nearest=ndi.distance_transform_edt(~seeds[box],sampling=spacing,return_distances=False,return_indices=True)
    local=a[box][tuple(nearest)]
    keep=volume[box]
    field=np.zeros_like(local)
    best=np.zeros_like(local,dtype='float32')
    for i in ids:
        score=ndi.gaussian_filter((local==i).astype('float32'),(1.7,2.7,2.7))
        field[score>best]=i
        np.maximum(score,best,out=best)
    field[seeds[box]]=a[box][seeds[box]]
    field[~keep]=0
    for attempt in range(6):
        bad=np.zeros_like(keep)
        for i in ids:
            bad|=(field==i)&~main_part(field==i)
        if not bad.any():break
        field[bad]=0
        # Neighbours along face-connected paths only.
        while np.any(keep&(field==0)):
            vacant=keep&(field==0)
            field[vacant]=ndi.grey_dilation(field,footprint=ndi.generate_binary_structure(3,1))[vacant]
    result[box][keep]=field[keep]
# At the hilum a labelled bronchus can touch another lobe after resampling.
# Leave that ambiguous sample uncoloured instead of assigning the wrong label.
result[(a>1)&(result!=a)]=0
assert not np.any((a>1)&(result>0)&(a!=result))
for i in range(2,20):
    print(i,int((result==i).sum()),ndi.label(result==i)[1],round((result[a==i]==i).mean(),2),result[tuple(reversed(m['centers'][str(i)]))])
    assert ndi.label(result==i)[1]==1 and (result[a==i]==i).mean()>.85
    assert result[tuple(reversed(m['centers'][str(i)]))]==i
(root/'territories.gz').write_bytes(gzip.compress(result.tobytes(),mtime=0))
av=np.load(sys.argv[2])
box=np.s_[44:119,155:353,99:417]
artery=av[box]==3
from skimage.morphology import skeletonize
from scipy.spatial import cKDTree
import networkx as nx
start=np.array([44,155,99])
step=np.array([1.8,.625,.625])
iso=ndi.zoom(artery.astype('float32'),step/.75,order=1)
binary=ndi.gaussian_filter(iso,.67)>.45
dist=ndi.distance_transform_edt(binary)*.75
points=np.argwhere(skeletonize(binary))
rad=dist[tuple(points.T)]
coord=(start+points*(np.array(artery.shape)-1)/(np.array(binary.shape)-1))*step/spacing
tree=nx.Graph()
for i,j in cKDTree(points).query_pairs(1.75):
 tree.add_edge(i,j,weight=np.linalg.norm(points[i]-points[j])/(rad[i]+rad[j]))
g=nx.minimum_spanning_tree(tree.subgraph(max(nx.connected_components(tree),key=len)))
origin=max(g,key=lambda i:rad[i])
def desc(i):
 return ','.join(map(str,np.round(coord[i]).astype(int)))+' r%.1f'%rad[i]
print('root',desc(origin))
paths=nx.single_source_shortest_path(g,origin)
# Manually selected proximal stop points on the LIDC03 arterial centreline.
# z,y,x in atlas coordinates. Stop near first division within a segment.
targets=[
(110,136,113),(105,139,92),(100,117,110),
(79,114,91),(78,110,98),(89,153,106),
(70,145,108),(73,143,88),(72,154,86),(69,170,99),
(101,141,181),(102,147,200),(96,122,193),
(85,130,206),(77,133,206),(85,168,192),
(75,142,202),(70,153,205),(71,162,201)]
nodes=sorted(g)
lookup=cKDTree(coord[nodes]*spacing)
keep=np.zeros(len(points),bool)
for target in targets:
    err,n=lookup.query(np.array(target)*spacing)
    end=nodes[n]
    print(desc(end),round(err,1),len(paths[end]))
    assert err<5
    keep[paths[end]]=True
full=np.zeros(av.shape,bool)
voxels=np.argwhere(artery)
# Use the union of local luminal cross-sections. Nearest-centreline
# partitioning alone cuts triangular holes near bifurcations.
accepted=np.zeros(len(voxels),bool)
voxel_tree=cKDTree(voxels*step)
for node in np.where(keep)[0]:
    radius=rad[node]
    neighbours=voxel_tree.query_ball_point(points[node]*.75,radius*(1.55 if radius>6 else 1.15)+.65)
    accepted[neighbours]=True
# Discard continuations beyond each chosen endpoint.
distances,indices=cKDTree(points*.75).query(voxels*step,workers=4)
accepted&=keep[indices]|(rad[indices]>4.5)
local=np.zeros_like(artery)
local[tuple(voxels[accepted].T)]=1
# One connected arterial tree only.
cc,_=ndi.label(local,np.ones((3,3,3)))
full[box]=cc==np.argmax(np.bincount(cc.ravel())[1:])+1
print('retained',full.sum(),accepted.sum())
assert np.all(av[full]==3)
assert 120000 < full.sum() < 135000
(root/'arteries.gz').write_bytes(gzip.compress(np.packbits(full).tobytes(),mtime=0))
