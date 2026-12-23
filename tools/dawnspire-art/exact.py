import numpy as np
from PIL import Image
def savep(im,f):
    """exact palette png when there are 256 colours or fewer"""
    a=np.asarray(im.convert('RGBA')).copy(); a[a[...,3]==0]=0; u=a.view(np.uint32)[...,0]; c,i=np.unique(u,return_inverse=True)
    if len(c)>256: im.save(f,optimize=True); return
    p=c.view(np.uint8).reshape(-1,4); q=Image.fromarray(i.reshape(u.shape).astype(np.uint8),'P'); q.putpalette(p[:,:3].tobytes()); q.save(f,optimize=True,transparency=bytes(p[:,3].tolist()))
def trimpack(frames,W=1024):
    """frames: list of images, same size. Returns sheet and [x,y,w,h,ox,oy] for each"""
    box=[f.getbbox() or (0,0,1,1) for f in frames]; cut=[f.crop(b) for f,b in zip(frames,box)]; seen={}; q=[None]*len(frames); order=sorted(range(len(frames)),key=lambda i:-cut[i].height); W=max(W,max(c.width for c in cut)+1); x=y=rh=0; put=[]
    for i in order:
        k=(cut[i].size,cut[i].tobytes()); b=box[i]
        if k in seen: X,Y=seen[k]
        else:
            if x+cut[i].width>W: x=0;y+=rh+1;rh=0
            X,Y=x,y; seen[k]=(X,Y); put.append((cut[i],X,Y)); x+=cut[i].width+1; rh=max(rh,cut[i].height)
        q[i]=[X,Y,cut[i].width,cut[i].height,b[0],b[1]]
    S=Image.new('RGBA',(W,y+rh)); [S.paste(c,(X,Y)) for c,X,Y in put]; return S,q
