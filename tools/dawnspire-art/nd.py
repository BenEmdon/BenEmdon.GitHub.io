import numpy as np
def edt(m):
    h,w=m.shape; big=1e6
    g=np.zeros((h,w)); 
    for r in range(h):
        z=np.nonzero(~m[r])[0]
        g[r]=big if len(z)==0 else np.abs(np.arange(w)[:,None]-z[None]).min(1)
    g2=np.minimum(g**2,big); yy=np.arange(h); D=(yy[:,None]-yy[None])**2  # h x h
    return np.sqrt((g2[None,:,:]+D[:,:,None]).min(1))
def gf(a,s):
    if s<=0: return a
    r=max(1,int(3*s)); k=np.exp(-np.arange(-r,r+1)**2/(2*s*s)); k/=k.sum()
    p=np.pad(a,r,mode='edge'); p=sum(k[i]*p[:,i:i+a.shape[1]] for i in range(2*r+1)); return sum(k[i]*p[i:i+a.shape[0],:] for i in range(2*r+1))
def dil(m):
    o=m.copy(); o[1:]|=m[:-1]; o[:-1]|=m[1:]; o[:,1:]|=m[:,:-1]; o[:,:-1]|=m[:,1:]; return o
def ero(m,border_value=0,iterations=1):
    for _ in range(iterations):
        p=np.pad(m,1,constant_values=bool(border_value)); m=m&p[2:,1:-1]&p[:-2,1:-1]&p[1:-1,2:]&p[1:-1,:-2]
    return m
