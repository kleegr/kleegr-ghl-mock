"""python3 pack.py HEADS OUT.bin.gz : all of heads.py's people, 160 high, in one small file the checks can read without anything else (who, yaw, then the points)."""
import numpy as np, sys, os, gzip, json
from heads import WHO
d,out=sys.argv[1:3]; idx=[]; blob=[]
for k in WHO:
    for y in (0,25,50,75,90,180):
        a=np.load(f'{d}/{k}_{y}.npy').astype(np.float32); h,w=a.shape[0]//2,a.shape[1]//2; a=a[:h*2,:w*2]; al=a[...,3:]/255; pm=np.dstack([a[...,:3]*al,al*255]); s=(pm[::2,::2]+pm[1::2,::2]+pm[::2,1::2]+pm[1::2,1::2])/4
        s=np.clip(np.round(s),0,255).astype(np.uint8); s[...,:3]&=0xfe; idx.append([k,y,w,h]); blob.append(s.tobytes())
j=json.dumps(idx).encode(); open(out,'wb').write(gzip.compress(len(j).to_bytes(4,'little')+j+b''.join(blob),9,mtime=0)); print(os.path.getsize(out))
