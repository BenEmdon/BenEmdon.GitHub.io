import sys; sys.path.insert(0,'/home/claude/work')
from conv import *
import os
D='/home/claude/work/'
SH={}
def raw(key,ids,x0,y0,s,w,h,lift=0):
    f=D+f'raw_{key}.npz'
    if not os.path.exists(f):
        F,a=figure(ids); o,c=shrink(F,a,x0,y0,s,w,h,lift=lift); np.savez(f,o=o,c=c)
    z=np.load(f); return z['o'],z['c']
def fill(m): return N.binary_fill_holes(m)
def kmeans(L,k,seed=1,it=60):
    r=np.random.default_rng(seed); c=[L[r.integers(len(L))]]
    for _ in range(k-1):
        d=np.min([((L-q)**2).sum(1) for q in c],0); c.append(L[np.argmax(d*r.random(len(L))**.3)])
    c=np.array(c)
    for _ in range(it):
        q=((L[:,None]-c[None])**2).sum(2).argmin(1)
        c=np.array([L[q==i].mean(0) if (q==i).any() else c[i] for i in range(k)])
    return c,q
WL=np.array([1.,2.2,2.2])
def palette(sets,k):
    C=np.concatenate(sets); L=tolab(C)*WL
    if len(L)>9000: s=np.random.default_rng(3).choice(len(L),9000,False); C,L=C[s],L[s]
    c,q=kmeans(L,k)
    return np.array([np.median(C[q==i],0) for i in range(k) if (q==i).sum()>2])
def index(o,m,P,edge=2,own=5):
    """every dot gets one of her colours; at the rim only the brightness is trusted, and the colour comes from what's beside it"""
    Lp=tolab(P)*WL; Lo=tolab(o)*WL
    q=((Lo[:,:,None]-Lp)**2).sum(3).argmin(2)
    d=N.distance_transform_cdt(np.pad(m,1),'chessboard')[1:-1,1:-1]
    r,g,b=o[...,0],o[...,1],o[...,2]
    pink=(d<=edge)&m&((b>g-6)|(tolab(o)[...,2]<.012)) 
    sat=np.hypot(Lp[:,1],Lp[:,2])
    safe=m&~pink
    h,w=m.shape
    for j,i in zip(*np.where(pink)):
        for R in(2,4,7,12):
            a=slice(max(0,j-R),j+R+1),slice(max(0,i-R),i+R+1)
            u=np.unique(q[a][safe[a]])
            if len(u)>=3: break
        q[j,i]=u[np.abs(Lp[u,0]-Lo[j,i,0]).argmin()] if len(u) else q[j,i]
    q[~m]=-1
    return q
def tidy(q,P,keep=None,thr=.055,rounds=2):
    """a lone dot joins its neighbours, unless it stands out on purpose"""
    Lp=tolab(P); h,w=q.shape
    for _ in range(rounds):
        o=q.copy()
        for j in range(1,h-1):
            for i in range(1,w-1):
                if q[j,i]<0 or (keep is not None and keep[j,i]): continue
                n=[q[j-1,i],q[j+1,i],q[j,i-1],q[j,i+1]]
                if q[j,i] in n: continue
                e=[q[j+a,i+b] for a in(-1,1) for b in(-1,1)]
                if q[j,i] in e and np.abs(Lp[q[j,i]]-Lp[n]).max()>.12: continue
                n=[v for v in n if v>=0]
                if not n: continue
                ds=[np.linalg.norm(Lp[v]-Lp[q[j,i]]) for v in n]
                if min(ds)<thr: o[j,i]=n[int(np.argmin(ds))]
        q=o
    return q
def pic(q,P):
    o=np.zeros(q.shape+(4,),'uint8'); o[q>=0,:3]=np.round(P[q[q>=0]]); o[q>=0,3]=255; return Image.fromarray(o)
def show(ims,z,f,bg=(90,120,90,255),cols=9):
    ims=[i.resize((i.width*z,i.height*z),0) for i in ims]
    W=sum(i.width+10 for i in ims);H=max(i.height for i in ims); o=Image.new('RGBA',(W,H),bg);x=0
    for i in ims: o.alpha_composite(i,(x,0)); x+=i.width+10
    o.save(f)
hx=lambda s:[[int(c[i:i+2],16) for i in(0,2,4)] for c in s.split()]
class Pal:
    def __init__(s,**f):
        s.c=[];s.f=[]
        for k,v in f.items():
            for q in hx(v): s.c.append(q); s.f.append(k)
        s.c=np.array(s.c,float); s.f=np.array(s.f); s.L=tolab(s.c)*WL
    def near(s,rgb,fam=None):
        d=((tolab(np.array(rgb,float))*WL-s.L)**2).sum(-1)
        if fam: d=np.where(np.isin(s.f,list(fam)),d,9)
        return int(d.argmin())
def index2(o,m,P,edge=2,force=None,skip='X'):
    Lo=tolab(o)*WL
    d2=((Lo[:,:,None]-P.L)**2).sum(3); d2[:,:,np.isin(P.f,list(skip))]=9
    q=d2.argmin(2)
    d=N.distance_transform_cdt(np.pad(m,1),'chessboard')[1:-1,1:-1]
    r,g,b=o[...,0],o[...,1],o[...,2]; lab=Lo/WL
    pink=(d<=edge)&m&((b>g-4)|(lab[...,2]<.035)|(lab[...,1]>lab[...,2]*1.0)|(d2.min(2)>.004))
    red=(r>g*2.2)&(b<g*1.35+8)&(lab[...,0]<.5)&(d>1)
    pink&=~red
    safe=m&~pink; h,w=m.shape; fam=P.f[q]
    for j,i in zip(*np.where(pink)):
        F=force(j,i) if force else None
        if not F:
            for R in(1,2,3,5,9):
                a=slice(max(0,j-R),j+R+1),slice(max(0,i-R),i+R+1)
                v=fam[a][safe[a]]
                if len(v)>=2: break
            if len(v): k,n=np.unique(v,return_counts=True); F=k[n.argmax()]
            else: F='H'
        k=np.where(np.isin(P.f,list(F)))[0]
        q[j,i]=k[np.abs(P.L[k,0]-Lo[j,i,0]).argmin()]
    q[~m]=-1
    return q
FACE=Pal(H='44220e 552f16 673a1d 774726 855329 94612e a7743e b78247 cb9e59 dfb570 eec97d f6d687 fae7a6',
 S='894732 a45f47 b56f53 c87e5e ce936e d7a782 e9bb91 f4caa1 f5d2a7',
 R='44110b 551210 661a14 7a2620 8f2b26 a0322c b8403a', C='9c663d ba9163 dfcab7 f3e3c4', D='2d1106',
 X='1c0d0a fdf6ea c4b4ae c8802c eeb04a d47c6a 7a2c26 fff3e0')
BODY=Pal(H='8e4c28 a45e30 b9733a d3954b e7af5c f2c169 f6d380 fbe49c', S='a15239 bc694a d3855b e4a072 f2b682 f3c18a f9d2a0',
 R='350b0f 4a0f1c 57111c 6b1a20 812327 912727 a63230', L='2c0f08 401b0e 502413 612e19 6f361d 803f20 79482a', C='936441 b17f55 c79563 dbad76 f6d599 faebc2',
 X='1c0a08 fff0c0 fdf6ea d8902c c86a50')
def pic2(q,P): return pic(q,P.c)
