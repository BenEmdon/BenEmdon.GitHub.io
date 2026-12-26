from PIL import Image; import numpy as np
from scipy import ndimage as N
Z=np.load('cut.npz'); im,part,bg=Z['im'],Z['part'],Z['bg']
lab,_=N.label(part<.5,np.ones((3,3)))
def lin(c): c=c/255.; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def tolab(c):
    l=lin(np.asarray(c,float)); M=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
    x=np.cbrt(l@M.T); return x@np.array([[.2104542553,1.9779984951,.0259040371],[.7936177850,-2.4285922050,.7827717662],[-.0040720468,.4505937099,-.8086757660]]).astype(float)
def tolab(c):
    l=lin(np.asarray(c,float)); M=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
    x=np.cbrt(l@M.T); return np.stack([x@[.2104542553,.7936177850,-.0040720468],x@[1.9779984951,-2.4285922050,.4505937099],x@[.0259040371,.7827717662,-.8086757660]],-1)
def figure(ids):
    m=np.isin(lab,ids)
    a=np.where(N.binary_dilation(m,np.ones((3,3)),2),1-part,0)
    a=np.clip(a,0,1)
    inner=N.binary_erosion(m,np.ones((3,3)))
    a[inner]=1                      # the red skirt isn't see-through
    # take the magenta back out of the rim
    F=im.copy(); rim=(a>.02)&~inner
    F[rim]=np.clip((im-(1-a[...,None])*bg)/np.maximum(a[...,None],.35),0,255)[rim]
    # what's still purple there takes the colour beside it
    r,g,b=F[...,0],F[...,1],F[...,2]
    pur=(b>g+14)&(b>r*.42)&~N.binary_erosion(m,np.ones((3,3)),2)
    good=(a>.6)&~pur
    k=N.distance_transform_edt(~good,return_indices=True)[1]
    near=im[k[0],k[1]]
    F[pur]=near[pur]*.82
    F[a<=.02]=near[a<=.02]
    return F,a
def shrink(F,a,x0,y0,s,w,h,up=8,lift=0):
    """w by h dots, each s across, from x0,y0. Every dot takes the colour most of it has."""
    X=(x0+(np.arange(w*up)+.5)*s/up)-.5; Y=(y0+(np.arange(h*up)+.5)*s/up)-.5
    g=np.meshgrid(Y,X,indexing='ij')
    C=np.stack([N.map_coordinates(F[...,c],g,order=1,mode='nearest') for c in range(3)],-1)
    A=N.map_coordinates(a,g,order=1,mode='constant')
    C=C.reshape(h,up,w,up,3).transpose(0,2,1,3,4).reshape(h,w,up*up,3); A=A.reshape(h,up,w,up).transpose(0,2,1,3).reshape(h,w,up*up)
    cov=A.mean(-1); out=np.zeros((h,w,3))
    L=tolab(C)
    for j in range(h):
        for i in range(w):
            if cov[j,i]<.4: continue
            wt=A[j,i]+1e-3; c=C[j,i]; l=L[j,i]
            t=l[:,0]; md=(t.min()+t.max())/2; hi=t>md; 
            if t.max()-t.min()<.10: out[j,i]=(c*wt[:,None]).sum(0)/wt.sum(); continue
            p=(wt*hi).sum()/wt.sum(); q=hi if p>.5+lift else ~hi
            out[j,i]=(c*(wt*q)[:,None]).sum(0)/(wt*q).sum()
    return out,cov
