"""Regenerate matching fallback renders. Requires Node.js, NumPy and Pillow."""
import json,subprocess
from pathlib import Path
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[1]
width,height=1200,842
script="""const house=require('./house.js');const p=+process.argv[1],v=house.view(p,1200/842);console.log(JSON.stringify(house.geometry(p).map(f=>[f.pts.map(v),house.rgb(f)])));"""
for i,value in enumerate([0,.48,1]):
    fs=json.loads(subprocess.check_output(['node','-e',script,str(value)],cwd=root))
    depth=np.full((height,width),np.inf)
    pixels=np.zeros((height,width,4),dtype=np.uint8)
    for xyz,rgb in fs:
        pts=np.asarray(xyz);pts[:,0]=(pts[:,0]+1)*width/2;pts[:,1]=(1-pts[:,1])*height/2
        color=[*(np.asarray(rgb)*255).round().astype(int),255]
        for k in range(1,len(pts)-1):
            a,b,c=pts[[0,k,k+1]]
            x0=max(0,int(min(a[0],b[0],c[0])));x1=min(width-1,int(max(a[0],b[0],c[0]))+1)
            y0=max(0,int(min(a[1],b[1],c[1])));y1=min(height-1,int(max(a[1],b[1],c[1]))+1)
            if x1<x0 or y1<y0:continue
            yy,xx=np.ogrid[y0:y1+1,x0:x1+1];xx=xx+.5;yy=yy+.5
            den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
            if abs(den)<1e-6:continue
            u=((b[1]-c[1])*(xx-c[0])+(c[0]-b[0])*(yy-c[1]))/den
            v=((c[1]-a[1])*(xx-c[0])+(a[0]-c[0])*(yy-c[1]))/den;w=1-u-v
            z=u*a[2]+v*b[2]+w*c[2];sub=depth[y0:y1+1,x0:x1+1]
            mask=(u>=-1e-7)&(v>=-1e-7)&(w>=-1e-7)&(z<=sub+1e-9)
            sub[mask]=z[mask];pixels[y0:y1+1,x0:x1+1][mask]=color
    im=Image.fromarray(pixels).resize((900,632),Image.Resampling.LANCZOS)
    im.save(root/'assets/images'/f'stage-{i}.webp',lossless=True,method=6)
