"""Offline LIDC03 inference with TotalSegmentator weights (torch 2.8,
dynamic-network-architectures 0.4.4, scipy, nibabel). Run from repo root.
Place de-identified train/LIDC03-image.nii.gz and the two release archives
in the parent folder as atlas-lidc03.nii.gz, atlas-av.zip and atlas-lob.zip.
See public/educational/lung-atlas-v2/SOURCES.txt for archive versions.
Run: python scripts/lung-ct-inference.py av lob
Then: python scripts/build-lung-territories.py ../atlas-lob.npy ../atlas-av.npy
Then: python scripts/build-lung-display.py ../atlas-lidc03.nii.gz mesh
"""
import torch, io, time, sys, numpy as np, nibabel as nib
from scipy import ndimage as ndi
from dynamic_network_architectures.architectures.unet import PlainConvUNet
torch.set_num_threads(5)
torch.serialization.add_safe_globals([np._core.multiarray.scalar,(np._core.multiarray.scalar,'numpy.core.multiarray.scalar'),np.dtype,np.dtypes.Float64DType,np.dtypes.Float32DType,np.dtypes.Int64DType,np.dtypes.Int32DType])
import zipfile,json
f=zipfile.ZipFile('../atlas-av.zip')
def read(name): return f.read(next(k for k in f.namelist() if k.endswith(name)))
p=json.loads(read('/plans.json'))
c=p['configurations']['3d_fullres']

kwargs=c['architecture']['arch_kwargs']
kwargs.update(conv_op=torch.nn.Conv3d,norm_op=torch.nn.InstanceNorm3d,nonlin=torch.nn.LeakyReLU)
ct=np.asarray(nib.as_closest_canonical(nib.load('../atlas-lidc03.nii.gz')).dataobj)[::-1,::-1,:].T.astype('float32')
assert sys.argv[1:]==['av','lob']
for task in sys.argv[1:]:
 f=zipfile.ZipFile('../atlas-'+task+'.zip')
 p=json.loads(read('/plans.json'))
 if task=='lob': kwargs['strides']=[[1]*3]+[[2]*3]*5
 net=PlainConvUNet(input_channels=1,num_classes=5 if task=='av' else 25,deep_supervision=False,**kwargs)
 state=torch.load(io.BytesIO(read('/checkpoint_final.pth')),map_location='cpu',weights_only=True)['network_weights']
 net.load_state_dict(state)
 net.eval().to(memory_format=torch.channels_last_3d)
 stats=p['foreground_intensity_properties_per_channel']['0']
 norm=(np.clip(ct,stats['percentile_00_5'],stats['percentile_99_5'])-stats['mean'])/stats['std']
 if task=='av':
    bounds=[(44,119),(155,353),(99,417)]
    size=[128,160,288]
    cuts=[(0,160),(128,288)]
 else:
    bounds=[(0,157),(55,452),(26,486)]
    size=[160,160,192]
    cuts=[(0,192)]
 vol=norm[tuple(slice(*b) for b in bounds)]
 cropped=ndi.zoom(vol,np.array(size)/vol.shape,order=1)
 mask=np.zeros(size,np.uint8)
 for x,y in cuts:
    t=time.time()
    data=torch.from_numpy(cropped[:,::-1,x:y][:,:,::-1].copy())[None,None]
    print(task,x,y,data.shape,flush=True)
    with torch.inference_mode(): out=net(data)[0].argmax(0).numpy()[:,::-1,::-1]
    skip=16 if x else 0
    mask[:,:,x+skip:y]=out[:,:,skip:]
    print(time.time()-t,np.bincount(out.ravel()),flush=True)
 output=np.zeros(ct.shape,np.uint8)
 output[tuple(slice(*b) for b in bounds)]=ndi.zoom(mask,np.array(vol.shape)/size,order=0)
 np.save('../atlas-'+task+'.npy',output)
