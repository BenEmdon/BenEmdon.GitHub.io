# Creatures as real solids. A body is made of balls, limbs and lumps in three dimensions, with bark, stone, moss or cloth pushed into its skin,
# lit by one lamp from the upper left that throws true shadows, then cut into a few flat tones per material with dark lines where one part stands in front of another.
# x right, y up, z towards you. One unit is one dot.
import numpy as np, math
from PIL import Image
F=np.float32
def hx(s): return tuple(int(s[i:i+2],16) for i in(0,2,4))
def ramp(*c): return np.array([hx(q) for q in c],np.uint8)
def v3(*a): return np.array(a,F)
# ---- noise
def _h(i,j,k,s):
    n=(i*374761393+j*668265263+k*2147483647+s*982451653)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff)/65535.
def noise(P,f=1.,s=1):
    q=P*f; i=np.floor(q).astype(np.int64); u=q-i; u=u*u*(3-2*u); r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1): r=r+_h(i[:,0]+a,i[:,1]+b,i[:,2]+c,s)*(u[:,0] if a else 1-u[:,0])*(u[:,1] if b else 1-u[:,1])*(u[:,2] if c else 1-u[:,2])
    return r.astype(F)
def cells(P,f,s=1):
    """distance to the nearest and second nearest of scattered points: stones, scales, cobbles"""
    q=P*f; i=np.floor(q).astype(np.int64); A=np.full(len(P),9.,F); B=A.copy(); I=np.zeros(len(P),F)
    for a in(-1,0,1):
        for b in(-1,0,1):
            for c in(-1,0,1):
                x,y,z=i[:,0]+a,i[:,1]+b,i[:,2]+c; d=np.sqrt((x+.15+.7*_h(x,y,z,s)-q[:,0])**2+(y+.15+.7*_h(x,y,z,s+7)-q[:,1])**2+(z+.15+.7*_h(x,y,z,s+13)-q[:,2])**2).astype(F)
                n=d<A; B=np.where(n,A,np.minimum(B,d)); I=np.where(n,_h(x,y,z,s+21),I); A=np.where(n,d,A)
    return A/f,B/f,I
# ---- solids
def rot(P,c,rx=0,ry=0,rz=0):
    Q=P-v3(*c)
    for ang,(i,j) in((rz,(0,1)),(ry,(0,2)),(rx,(1,2))):
        if ang: a=math.radians(ang); C,S=math.cos(a),math.sin(a); u,v=Q[:,i].copy(),Q[:,j].copy(); Q=Q.copy(); Q[:,i]=u*C+v*S; Q[:,j]=-u*S+v*C
    return Q
def ell(c,r,**k):
    r=v3(*(r if hasattr(r,'__len__') else (r,)*3))
    def f(P): Q=rot(P,c,**k); a=np.linalg.norm(Q/r,axis=1); b=np.linalg.norm(Q/(r*r),axis=1); return a*(a-1)/np.maximum(b,1e-4)
    return f
def limb(pts,rs):
    pts=[v3(*p) for p in pts]; rs=rs if hasattr(rs,'__len__') else [rs]*len(pts)
    def f(P):
        D=None
        for (a,b),(ra,rb) in zip(zip(pts,pts[1:]),zip(rs,rs[1:])):
            ba=b-a; h=np.clip((P-a)@ba/max(1e-6,ba@ba),0,1); d=np.linalg.norm(P-a-h[:,None]*ba,axis=1)-(ra+(rb-ra)*h); D=d if D is None else smin(D,d,1.5)
        return D
    return f
def bend(a,b,c,n=6):
    """a smooth bow through three points"""
    a,b,c=(np.array(q,float) for q in(a,b,c)); m=2*b-(a+c)/2; return [tuple((1-t)**2*a+2*t*(1-t)*m+t*t*c) for t in np.linspace(0,1,n)]
def box(c,r,rd=1.,**k):
    r=v3(*r)-rd
    def f(P): q=np.abs(rot(P,c,**k))-r; return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-rd
    return f
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def join(k,*fs):
    def f(P):
        D=fs[0](P)
        for g in fs[1:]: D=smin(D,g(P),k)
        return D
    return f
def cut(a,b,k=1.): return lambda P: -smin(-a(P),b(P),k)
def skin(f,g,near=5.):
    """push a surface in and out: g(P) is how far out"""
    def h(P):
        d=f(P); m=d<near
        if m.any(): d=d.copy(); d[m]-=g(P[m]).astype(F)
        return d
    return h
def shell(f,t): return lambda P: np.abs(f(P))-t
def comps2(v,on):
    H,W=v.shape; lab=np.zeros((H,W),int); n=0
    for y,x in zip(*np.nonzero(on)):
        if lab[y,x]: continue
        n+=1; lab[y,x]=n; Q=[(y,x)]; k=v[y,x]
        while Q:
            a,b=Q.pop()
            for c,d in((a+1,b),(a-1,b),(a,b+1),(a,b-1)):
                if 0<=c<H and 0<=d<W and on[c,d] and not lab[c,d] and v[c,d]==k: lab[c,d]=n; Q.append((c,d))
    return lab
def comps(q):
    from collections import deque
    H,W=q.shape; lab=np.zeros((H,W),int); n=0
    for y,x in zip(*np.nonzero(q)):
        if lab[y,x]: continue
        n+=1; lab[y,x]=n; Q=deque([(y,x)])
        while Q:
            a,b=Q.popleft()
            for c,d in((a+1,b),(a-1,b),(a,b+1),(a,b-1)):
                if 0<=c<H and 0<=d<W and q[c,d] and not lab[c,d]: lab[c,d]=n; Q.append((c,d))
    return lab
class Body:
    def __init__(s,W,H,ox,oy,k=1.): s.k=k; s.W,s.H,s.ox,s.oy=[int(round(v*k)) for v in(W,H,ox,oy)]; s.parts=[]; s.after=[]; s.pals=[]; s.soft=2; s.least=7; s.marks=[]
    def add(s,f,pal,key=None,lines=True,tint=None): s.parts.append((f,len(s.pals),key if key is not None else len(s.parts))); s.pals.append((pal,tint)); return s
    def dist(s,P):
        D=np.full(len(P),1e3,F); M=np.zeros(len(P),np.int32)
        for i,(f,_,_) in enumerate(s.parts): d=f(P).astype(F); n=d<D; D=np.where(n,d,D); M=np.where(n,i,M)
        return D,M
    def at(s,p): return int(round(s.ox+p[0]*s.k)),int(round(s.oy-p[1]*s.k))
    def mark(s,pts,key,by=-2,lit=0):
        """a stroke somebody meant: a crack, a tuft, a fold. pts in the figure's own space, drawn only on parts with this key, by tones darker (or lighter); lit puts a lighter dot line on its left"""
        s.marks.append((pts,key,by,lit)); return s
    def eye(s,rows,p,pal,flip=False): s.after.append((rows,p,pal,flip)); return s
    def draw(s,L=(-.52,.68,.52),zmax=70,ss=2,shadow=True,ambient=.34,ground=True,cool=(120,140,214)):
        W,H=s.W,s.H; n=W*ss; m=H*ss; X,Y=np.meshgrid(((np.arange(n)+.5)/ss-s.ox)/s.k,(s.oy-(np.arange(m)+.5)/ss)/s.k); P=np.stack([X.ravel(),Y.ravel(),np.full(n*m,zmax)],1).astype(F); t=np.zeros(n*m,F); live=np.arange(n*m); hit=np.zeros(n*m,bool)
        for _ in range(64):
            if not len(live): break
            Q=P[live]; Q=Q.copy(); Q[:,2]-=t[live]; d,_m=s.dist(Q); hit[live[d<.12]]=True; t[live]+=np.maximum(d*.8,.05); live=live[(d>=.12)&(t[live]<zmax*2)]
        I=np.nonzero(hit)[0]; Q=P[I].copy(); Q[:,2]-=t[I]; D0,M=s.dist(Q); e=.45
        N=np.stack([s.dist(Q+v3(e,0,0))[0]-s.dist(Q-v3(e,0,0))[0],s.dist(Q+v3(0,e,0))[0]-s.dist(Q-v3(0,e,0))[0],s.dist(Q+v3(0,0,e))[0]-s.dist(Q-v3(0,0,e))[0]],1); N/=np.maximum(1e-5,np.linalg.norm(N,axis=1))[:,None]
        l=v3(*L); l/=np.linalg.norm(l); dif=np.clip(N@l*1.05+.08,0,1); sh=np.ones(len(Q),F)
        if shadow:
            r=np.full(len(Q),1.6,F); go=dif>.02
            for _ in range(22): d,_m=s.dist(Q[go]+N[go]*.8+l*r[go][:,None]); sh[go]=np.minimum(sh[go],np.clip(.35+d*5/np.maximum(r[go],1),0,1)); r[go]+=np.clip(d,1.4,9)
        ao=np.zeros(len(Q),F)
        for k,(h,w) in enumerate(((1.5,.42),(3.5,.26),(7,.16),(12,.1))): ao+=w*np.clip(h-s.dist(Q+N*h)[0],0,h)/h
        ao=np.clip(1-ao*1.25,0,1); lum=ambient*ao*(.72+.28*np.clip(N[:,1]*.5+.5,0,1))+dif*sh*(.5+.5*ao)*.74; back=np.clip(N@v3(.86,.1,-.42),0,1)
        # down to dots
        A=np.zeros((m,n),F); K=np.full((m,n),-1,np.int32); Z=np.full((m,n),-999,F); B=np.zeros((m,n),F); yy,xx=np.divmod(I,n); A[yy,xx]=lum; K[yy,xx]=M; Z[yy,xx]=Q[:,2]; B[yy,xx]=back
        k4=K.reshape(H,ss,W,ss).transpose(0,2,1,3).reshape(H,W,ss*ss); on=(k4>=0).sum(2)>=(ss*ss+1)//2; mat=np.where(on,np.array([[np.bincount(c[c>=0]).argmax() if (c>=0).any() else -1 for c in r] for r in k4]),-1)
        same=(k4==mat[...,None])&on[...,None]; av=lambda G:(G.reshape(H,ss,W,ss).transpose(0,2,1,3).reshape(H,W,ss*ss)*same).sum(2)/np.maximum(1,same.sum(2)); lv,zz,bk=av(A),av(Z),av(B)
        # a sliver of something that's nearly all hidden is only noise
        for i in range(len(s.pals)):
            q=mat==i; tot=int(q.sum())
            if tot<120: continue
            lab=comps(q)
            for c in range(1,lab.max()+1):
                r=lab==c; n_=int(r.sum())
                if n_<tot*.06 and n_<90:
                    e_=np.zeros_like(r); e_[1:]|=r[:-1]; e_[:-1]|=r[1:]; e_[:,1:]|=r[:,:-1]; e_[:,:-1]|=r[:,1:]
                    if (~on&e_&~r).sum()>n_*.3: on&=~r; mat=np.where(r,-1,mat)
        out=np.zeros((H,W,4),np.uint8); tone=np.zeros((H,W),int); L_=np.array([len(p[0]) for p in s.pals])
        nt=np.where(on,L_[np.maximum(mat,0)],1); tone=np.clip(1+np.floor((lv-.09)/.93*(nt-1)),1,nt-1).astype(int)
        # shapes, not speckle: the light is evened out inside each part, then every patch smaller than a brush mark joins its neighbour
        def pads(G,v): return np.pad(G,1,constant_values=v)
        def even(G,rep):
            for _ in range(rep):
                g=pads(G,0.); k_=pads(mat,-9); num=np.zeros((H,W)); den=np.zeros((H,W))
                for a in(-1,0,1):
                    for b in(-1,0,1): q=(k_[1+a:H+1+a,1+b:W+1+b]==mat); w_=(4 if a==b==0 else 2 if a==0 or b==0 else 1); num+=g[1+a:H+1+a,1+b:W+1+b]*q*w_; den+=q*w_
                G=np.where(on,num/np.maximum(den,1),G)
            return G
        lv=even(lv,s.soft); tone=np.clip(1+np.floor((lv-.09)/.93*(nt-1)),1,nt-1).astype(int)
        for _ in range(2): # the commonest tone of the nine round it, unless it's an edge
            k_=pads(mat,-9); t_=pads(tone,0); cnt=np.zeros((H,W,12),int)
            for a in(-1,0,1):
                for b in(-1,0,1):
                    q=(k_[1+a:H+1+a,1+b:W+1+b]==mat); tt=t_[1+a:H+1+a,1+b:W+1+b]; yy_,xx_=np.nonzero(q&on); cnt[yy_,xx_,tt[yy_,xx_]]+=1+(a==b==0)
            best=cnt.argmax(2); tone=np.where(on&(cnt.max(2)>=5),best,tone)
        for size in(3,s.least):
            lab=comps2(mat*16+tone,on); n_=np.bincount(lab.ravel())
            whole=np.bincount(mat[on],minlength=len(s.pals))
            for c in np.nonzero(n_[1:]<size)[0]+1:
                yy_,xx_=np.nonzero(lab==c); m_=mat[yy_[0],xx_[0]]; near=[]
                if len(yy_)>=3 and whole[m_]<90: continue
                for y_,x_ in zip(yy_,xx_):
                    for a,b in((1,0),(-1,0),(0,1),(0,-1)):
                        if 0<=y_+a<H and 0<=x_+b<W and lab[y_+a,x_+b]!=c and mat[y_+a,x_+b]==m_: near.append(tone[y_+a,x_+b])
                if near: tone[yy_,xx_]=np.bincount(near).argmax()
        keys=np.array([p[2] for p in s.parts]+[-5]); key=np.where(on,keys[np.where(on,mat,len(s.parts))],-5); ZZ=np.where(on,zz,-999); line=np.zeros((H,W),bool)
        for a,b in((-1,0),(1,0),(0,-1),(0,1)):
            zs=np.full((H,W),-999.); ks=np.full((H,W),-5); ys=slice(max(0,-a),H-max(0,a)); xs=slice(max(0,-b),W-max(0,b)); yt=slice(max(0,a),H-max(0,-a)); xt=slice(max(0,b),W-max(0,-b)); zs[ys,xs]=ZZ[yt,xt]; ks[ys,xs]=key[yt,xt]
            line|=on&((zs-ZZ>5.5/s.k**.5)|((ks!=key)&(ks>=0)&((zs-ZZ>.2)|((np.abs(zs-ZZ)<=.2)&(ks>key))))) # drawn on the one behind
        for i,(p,tint) in enumerate(s.pals): q=on&(mat==i); out[q,:3]=p[tone[q]]; out[q,3]=255; out[q&line,:3]=p[0]
        for pts,mk,by,lit_ in s.marks:
            Pq=[(s.ox+q[0]*s.k,s.oy-q[1]*s.k) for q in pts]; seen=set()
            for (x0,y0),(x1,y1) in zip(Pq,Pq[1:]):
                n_=int(max(abs(x1-x0),abs(y1-y0)))+1
                for i in range(n_+1): seen.add((int(round(x0+(x1-x0)*i/n_-.5)),int(round(y0+(y1-y0)*i/n_-.5))))
            for x,y in seen:
                for dx,dt in(((0,by),(-1,lit_)) if lit_ else ((0,by),)):
                    X_=x+dx
                    if 0<=X_<W and 0<=y<H and on[y,X_] and key[y,X_]==mk and not line[y,X_] and not(dx and (X_,y) in seen): p=s.pals[mat[y,X_]][0]; out[y,X_,:3]=p[int(np.clip(tone[y,X_]+dt,0 if by<-2 else 1,len(p)-1))]
        rim=on&~line&(even(bk,2)>.6)&(tone<=nt//2); lb=comps(rim); nn=np.bincount(lb.ravel()); rim&=nn[lb]>=6; out[rim,:3]=(out[rim,:3]*.5+np.array(cool)*.5).astype(np.uint8)
        # a line round the outside
        o=np.zeros((H,W),bool); o[1:]|=on[:-1]; o[:-1]|=on[1:]; o[:,1:]|=on[:,:-1]; o[:,:-1]|=on[:,1:]; o&=~on; out[o]=(26,18,38,255)
        lit=np.zeros((H,W),bool); src=np.zeros((H,W),int); M2=np.where(on,mat,-1)
        for a,b in((1,0),(0,1),(1,1)): # what's just below or to the right of the line, if that's in the light
            q=np.full((H,W),-1); q[:H-a,:W-b]=M2[a:,b:]; tt=np.zeros((H,W),int); tt[:H-a,:W-b]=tone[a:,b:]; w_=o&(q>=0)&~lit&(tt>=np.where(q>=0,L_[np.maximum(q,0)],9)-2); src[w_]=q[w_]; lit|=w_
        for i,(p,_t) in enumerate(s.pals): w_=lit&(src==i); out[w_,:3]=(p[0].astype(float)*.55+p[1]*.45).astype(np.uint8)
        for rows,p,pal,flip in s.after:
            x,y=s.at(p); 
            for j,rw in enumerate(rows):
                w=len(rw)
                for i,ch in enumerate(rw[::-1] if flip else rw):
                    if ch in pal and 0<=y+j-len(rows)//2<H and 0<=x+i-w//2<W and out[y+j-len(rows)//2,x+i-w//2,3]: out[y+j-len(rows)//2,x+i-w//2,:3]=hx(pal[ch])
        s.on=on
        if ground:
            b=np.nonzero(on.any(1))[0]; f=b.max() if len(b) else H-6; cols=np.nonzero(on[max(0,f-10):f+1].any(0))[0]
            if len(cols): cx=(cols.min()+cols.max())/2+4; rx=(cols.max()-cols.min())/2+7*s.k; y,x=np.mgrid[0:H,0:W]; g=(((x-cx)/rx)**2+((y-f+.5)/(1.2+3.4*s.k))**2<1)&(out[...,3]==0); out[g]=(24,20,48,92)
        s.a=out; return s
    def im(s): return Image.fromarray(s.a)
