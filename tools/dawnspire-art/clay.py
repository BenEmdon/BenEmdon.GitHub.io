# Clay: a figure is a stack of soft shapes. Each is puffed up from its outline, lit from the upper left, cut into flat tones,
# and gets a dark line where it lies over another. Works at 24 px and at 170 px.
import numpy as np, math, random, sys
from PIL import Image, ImageDraw
from nd import edt,gf,dil,ero
sys.path.insert(0,'/home/claude/work/ill')
from ill import curve
def hx(s): return tuple(int(s[i:i+2],16) for i in (0,2,4)) if isinstance(s,str) else tuple(s)
def pal(*c): return [hx(q) for q in c]
Q=4
class Clay:
    OCC=0 # how far a part throws its shadow on what's behind it, in dots; 0 is off
    def __init__(s,w,h,ox=0,oy=0,light=(-.52,-.66,.54),cuts=(-.02,.30,.62,.86)):
        s.w,s.h=w,h; s.a=np.zeros((h,w,4),np.uint8); s.L=light; s.cuts=cuts; s.xf=None; s.last=None; s.o=(ox,oy); s.k=1; s.occ=np.zeros((h,w),bool)
    # transform for everything that follows: move, turn, stretch about a point
    def pose(s,dx=0,dy=0,rot=0,cx=0,cy=0,sx=1,sy=1):
        if (dx,dy,rot,sx,sy)==(0,0,0,1,1): s.xf=None; return s
        c,q=math.cos(math.radians(rot)),math.sin(math.radians(rot)); s.xf=lambda p:(cx+dx+(p[0]-cx)*sx*c-(p[1]-cy)*sy*q,cy+dy+(p[0]-cx)*sx*q+(p[1]-cy)*sy*c); return s
    def T(s,P):
        q=[s.xf(p) for p in P] if s.xf else P; return [((p[0]+s.o[0])*s.k,(p[1]+s.o[1])*s.k) for p in q]
    def mask(s,polys):
        im=Image.new('L',(s.w*Q,s.h*Q)); d=ImageDraw.Draw(im)
        for P in polys: 
            if len(P)>2: d.polygon([(x*Q,y*Q) for x,y in P],fill=255)
        return np.asarray(im.resize((s.w,s.h),Image.BOX))>127
    def part(s,m,p,R=None,tex=None,line=True,sharp=0,cuts=None,bias=0,inner=None,clip=None,soft=.7):
        if clip is not None: m=m&clip
        if not m.any(): s.last=m; return m
        ys,xs=np.nonzero(m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; mm=m[y0:y1,x0:x1]
        d=edt(np.pad(mm,3)); mx=d.max(); R=min((R or 0)*s.k or mx,mx+.001); u=np.clip(d/R,0,1); H=np.sqrt(np.clip(1-(1-u)**2,0,1))*R
        if sharp: H=u*R
        H=gf(H,soft); gy,gx=np.gradient(H); n=np.sqrt(gx**2+gy**2+1); l=((-gx*s.L[0]-gy*s.L[1]+s.L[2])/n+bias)[3:-3,3:-3]
        if tex is not None: yy,xx=np.mgrid[y0:y1,x0:x1]; l=l+tex(xx,yy)
        tt=np.ones(mm.shape,int)
        for c in (cuts or s.cuts)[:len(p)-2]: tt+=l>c
        t=np.ones((s.h,s.w),int); t[y0:y1,x0:x1]=np.clip(tt,1,len(p)-1)
        was=s.a[...,3]>0; C=np.array([q for q in p],np.uint8)
        if s.OCC:
            k=s.OCC; big=mx>4 # little things (teeth, nails) throw a short one
            for j in range(1,(k if big else 1)+1): 
                dx,dy=round(j*.55),j; q=np.zeros_like(m); q[dy:,dx:]=m[:s.h-dy,:s.w-dx]; s.occ|=q&was
            s.occ[m]=False
        s.a[m]=np.concatenate([C[t[m]],np.full((m.sum(),1),255,np.uint8)],1)
        if line: # dark line where this lies over something, and round its own edge
            e=m&~ero(m,border_value=0); under=dil(was&~m); o=e&under if line=='over' else e
            s.a[o,:3]=inner and hx(inner) or p[0]
        s.last=m; return m
    # ---- shapes
    def ball(s,cx,cy,rx,ry,p,rot=0,**k):
        r=math.radians(rot); P=[(cx+math.cos(t)*rx*math.cos(r)-math.sin(t)*ry*math.sin(r),cy+math.cos(t)*rx*math.sin(r)+math.sin(t)*ry*math.cos(r)) for t in [i*math.tau/40 for i in range(40)]]
        return s.part(s.mask([s.T(P)]),p,**k)
    def shape(s,pts,p,raw=False,**k): return s.part(s.mask([s.T(pts if raw else curve(pts,True))]),p,**k)
    def limb(s,pts,r,p,**k):
        q=curve(pts) if len(pts)>2 else [(pts[0][0]+(pts[1][0]-pts[0][0])*i/14,pts[0][1]+(pts[1][1]-pts[0][1])*i/14) for i in range(15)]; n=len(q); polys=[]
        rr=lambda u:np.interp(u,[i/(len(r)-1) for i in range(len(r))],r) if isinstance(r,(list,tuple)) else r
        for i,(x,y) in enumerate(q): R=rr(i/(n-1)); polys.append(s.T([(x+math.cos(t)*R,y+math.sin(t)*R) for t in [j*math.tau/16 for j in range(16)]]))
        for i in range(n-1):
            (x0,y0),(x1,y1)=q[i],q[i+1]; l=math.dist(q[i],q[i+1]) or 1; nx,ny=-(y1-y0)/l,(x1-x0)/l; a,b=rr(i/(n-1)),rr((i+1)/(n-1)); polys.append(s.T([(x0+nx*a,y0+ny*a),(x1+nx*b,y1+ny*b),(x1-nx*b,y1-ny*b),(x0-nx*a,y0-ny*a)]))
        return s.part(s.mask(polys),p,**k)
    def ink(s,pts,c,w=1,clip=None,taper=0):
        q=s.T(curve(pts) if len(pts)>2 else [(pts[0][0]+(pts[1][0]-pts[0][0])*i/30,pts[0][1]+(pts[1][1]-pts[0][1])*i/30) for i in range(31)]); c=hx(c); n=len(q)
        for i in range(n-1):
            (x0,y0),(x1,y1)=q[i],q[i+1]; m=max(1,int(math.dist(q[i],q[i+1])*2)); W=w*(1-taper*i/n) if taper else w
            for j in range(m+1):
                x=x0+(x1-x0)*j/m;y=y0+(y1-y0)*j/m
                if W<=1.2: s.dot(int(x),int(y),c,clip)
                else:
                    for yy in range(int(y-W/2),int(y+W/2)+1):
                        for xx in range(int(x-W/2),int(x+W/2)+1):
                            if (xx+.5-x)**2+(yy+.5-y)**2<=W*W/4: s.dot(xx,yy,c,clip)
    def dot(s,x,y,c,clip=None,al=255):
        if 0<=x<s.w and 0<=y<s.h and (clip is None or clip[y,x]):
            c=hx(c)
            if al<255 and s.a[y,x,3]: s.a[y,x,:3]=[int(s.a[y,x,i]+(c[i]-s.a[y,x,i])*al/255) for i in range(3)]
            else: s.a[y,x]=(*c,al)
    def cells(s,rows,x,y,p,flip=False):
        x,y=(int(round(v)) for v in (s.T([(x,y)])[0]))
        for j,r in enumerate(rows):
            for i,c in enumerate(r[::-1] if flip else r):
                if c not in '. ': s.dot(x+i,y+j,p[c])
    def px(s,x,y,c): s.cells(['x'],x,y,dict(x=c))
    def tint(s,m,c,a): 
        C=np.array(hx(c)); f=m&(s.a[...,3]>0); s.a[f,:3]=(s.a[f,:3]*(1-a)+C*a).astype(np.uint8)
    def alpha(s,m,a): f=m&(s.a[...,3]>0); s.a[f,3]=a
    def outline(s,c,out=True):
        m=s.a[...,3]>0; o=dil(m)&~m if out else m&~ero(m,border_value=0); s.a[o]=(*hx(c),255); return s
    def rim(s,c,side=1,w=1,m=None):
        """cool light from behind, on the right edge"""
        f=s.a[...,3]>0; k=f&~np.roll(f,-side*(w+1),1); k&=np.roll(f,side,1); k&=ero(f,iterations=1)|False
        if m is not None: k&=m
        s.a[k,:3]=hx(c)
    def shadow(s,cx,cy,rx,ry,al=80):
        cx=(cx+s.o[0])*s.k; cy=(cy+s.o[1])*s.k; rx*=s.k; ry=max(1.4,ry*s.k)
        yy,xx=np.mgrid[0:s.h,0:s.w]; m=(((xx+.5-cx)/rx)**2+((yy+.5-cy)/ry)**2<=1)&(s.a[...,3]==0); s.a[m]=(30,30,56,al)
    def volume(s,R=.5,dark=(.77,.63,.75),lite=1.13,rim=(196,206,246)):
        """the whole figure lit as one solid: a side in shade, creases, a thin cool light down the far edge"""
        f=s.a[...,3]>250; ys,xs=np.nonzero(f)
        if not len(xs): return s
        P=6; mm=np.pad(f,P); d=edt(mm); RR=max(6,d.max()*(R*2)); u=np.clip(d/RR,0,1); H=np.sqrt(np.clip(1-(1-u)**2,0,1))*RR; H=gf(H,5); gy,gx=np.gradient(H); n=np.sqrt(gx**2+gy**2+1); l=((-gx*s.L[0]-gy*s.L[1]+s.L[2])/n)[P:-P,P:-P]
        low=(np.arange(s.h)[:,None]-ys.min())/max(1,ys.max()-ys.min()); l=l-.22*np.clip(low-.45,0,1) # it darkens towards the feet
        A=s.a[...,:3].astype(float); lum=A.max(2); line=lum<62; sh=f&~line&((l<.20)|(s.occ&(l<.9))); core=f&~line&(l<.20)&s.occ; hi=f&~line&(l>.90)&~s.occ
        A[sh]*=dark; A[core]*=(.84,.80,.90); A[hi]=np.minimum(255,A[hi]*lite+(6,5,0))
        e=f&~np.roll(f,-2,1); e=np.roll(e,-1,1)&f&np.roll(f,2,1)&~line&sh; e&=(l<.12); A[e]=A[e]*.45+np.array(rim)*.55
        s.a[...,:3]=np.clip(A,0,255).astype(np.uint8); return s
    def im(s): return Image.fromarray(s.a)
def strip(fn,n,*a,**k):
    F=[fn(i/n,*a,**k) for i in range(n)]; F=[f.im() if isinstance(f,Clay) else f for f in F]; return F
def join(F): S=Image.new('RGBA',(F[0].width*len(F),F[0].height)); [S.paste(f,(i*F[0].width,0)) for i,f in enumerate(F)]; return S

def fall(hurt,n=4,seed=3):
    """goes down: sinks, then comes apart into dots that drift up"""
    a=np.asarray(hurt).copy(); h,w=a.shape[:2]; R=np.random.RandomState(seed); N=R.rand(h,w); F=[]; foot=np.nonzero(a[...,3]>200)[0].max()
    for i in range(n):
        k=(i+1)/n; b=np.zeros_like(a); sq=1-.52*k**1.4; ys=np.arange(h); src=np.round(foot-(foot-ys)/sq).astype(int); ok=(src>=0)&(src<h)&(ys<=foot); b[ok]=a[src[ok]]; b[foot+1:]=a[foot+1:]
        th=max(0,(k-.3)*1.35); lift=np.zeros_like(b); m=(N<th)&(b[...,3]>0)
        for y,x in zip(*np.nonzero(m&(R.rand(h,w)<.16))):
            yy=int(y-4-22*k*R.rand()); xx=int(x+R.randint(-3,4)); 
            if 0<=yy<h and 0<=xx<w: lift[yy,xx]=b[y,x]
        b[m]=0; q=lift[...,3]>0; b[q]=lift[q]; F.append(Image.fromarray(b))
    return F
def fur(seed=1,amp=.16,sx=.5,sy=.12,ang=0):
    """short strokes, for feathers, fur and grain"""
    c,q=math.cos(math.radians(ang)),math.sin(math.radians(ang))
    def f(x,y):
        u=(x*c+y*q)*sx; v=(-x*q+y*c)*sy; i=np.floor(u).astype(int); j=np.floor(v+((i*7919)%13)/13).astype(int); h=((i*374761393+j*668265263+seed*1442695041)&0xffffffff); h=((h^(h>>13))*1274126177)&0xffffffff; return ((h^(h>>16))%1000/1000-.5)*2*amp
    return f
