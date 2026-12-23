# Painted scenes: skies, clouds, hills, water. Flat tones, soft shapes, a little ordered dither only in the sky.
from clay import *
from exact import savep
B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
def vnoise(xx,yy,s):
    xi=np.floor(xx).astype(np.int64); yi=np.floor(yy).astype(np.int64); u=xx-xi; v=yy-yi; a=u*u*(3-2*u); b=v*v*(3-2*v)
    def h(x,y): z=(x*374761393+y*668265263+s*1442695041)&0xffffffff; z=((z^(z>>13))*1274126177)&0xffffffff; return ((z^(z>>16))&0xffffffff)/4294967296
    return (h(xi,yi)*(1-a)+h(xi+1,yi)*a)*(1-b)+(h(xi,yi+1)*(1-a)+h(xi+1,yi+1)*a)*b
class Scene(Clay):
    def __init__(s,w,h,ox=0,oy=0,**k): super().__init__(w,h,ox,oy,**k); s.yy,s.xx=np.mgrid[0:h,0:w].astype(float); s.yy-=oy; s.xx-=ox; s.X=range(-ox,w-ox)
    def d(s,x,y,c,clip=None): s.dot(int(math.floor(x))+s.o[0],int(math.floor(y))+s.o[1],c,clip)
    def put(s,m,c): s.a[m]=(*hx(c),255)
    def sky(s,stops,top=0,bot=None,wob=5,seed=1,dith=.55):
        bot=bot or s.h; C=np.array([hx(q) for q in stops],float); n=len(C); t=(s.yy-top)/(bot-top)*(n-1)+(vnoise(s.xx/90,s.yy/14,seed)-.5)*wob/10; t=np.clip(t,0,n-1.001); i=t.astype(int); f=t-i; b=np.tile(B4,(s.h//4+1,s.w//4+1))[:s.h,:s.w]; f=(f-.5)/dith+.5; s.a[...,:3]=C[i+(f>b)].astype(np.uint8); s.a[...,3]=255
    def stars(s,n,ymax,seed=2,c=('ffffff','c8d0f8')):
        R=random.Random(seed)
        for _ in range(n):
            x,y=R.randrange(s.w),int(R.random()**1.4*(ymax+s.o[1])); s.dot(x,y,c[0] if R.random()<.35 else c[1])
            if R.random()<.07: [s.dot(x+i,y+j,c[1]) for i,j in((1,0),(-1,0),(0,1),(0,-1))]
    def cloud(s,cx,cy,w,h,p,seed=1,flat=True,light=None,puff=1):
        """a heap of puffs: the whole heap is lit first, then each puff. p: shade to light"""
        R=random.Random(seed); lx,ly=light or (-.5,-.75); n=max(3,int(w/(h*.62))); big=[]
        for i in range(n):
            u=(i+.5)/n*2-1+R.uniform(-.1,.1); top=(1-abs(u)**1.9)*R.uniform(.78,1); r=h*(.16+.24*top); big.append((cx+u*w*.42,cy-top*h*.60,r))
        L=[]
        for x,y,r in big:
            L.append((x,y,r)); m=int(7+r*.5)
            for q in range(m): t=R.uniform(-3.3,.2); k=r*R.uniform(.28,.46)*puff; L.append((x+math.cos(t)*r*.80,y+math.sin(t)*r*.80,k))
        for i in range(int(w/7)): u=R.uniform(-1,1); r=h*R.uniform(.08,.17); L.append((cx+u*w*.5,cy-r*.5-(1-abs(u))*h*R.uniform(0,.22),r))
        best=np.full((s.h,s.w),-1e9); T=np.zeros((s.h,s.w)); gx=(s.xx-cx)/(w*.55); gy=(s.yy-(cy-h*.35))/(h*.75); gz=np.sqrt(np.clip(1-gx**2-gy**2,0,1)); G=(gx*lx+gy*ly*1.2+gz*.35)*.55
        for x,y,r in L:
            d=((s.xx+.5-x)**2+(s.yy+.5-y)**2)/r**2; m=(d<1)&((s.yy<cy) if flat else True); z=np.sqrt(np.clip(1-d,0,1)); H=z*r+y*.12; k=m&(H>best); best[k]=H[k]; T[k]=(((s.xx-x)/r*lx+(s.yy-y)/r*ly+z*.45)*.42)[k]
        T=T+G; M=best>-1e8; t=np.zeros((s.h,s.w),int)
        for c in(-.12,.16,.42,.66)[:len(p)-1]: t+=T>c
        C=np.array(p,np.uint8); s.a[M,:3]=C[np.clip(t,0,len(p)-1)][M]; s.a[M,3]=255; return M
    def ridge(s,f,p,rim=1,seed=1,tex=.35,depth=40,sx=22,sy=7,mist=None,bot=None):
        """f(x)->height of the ridge. p: dark..light"""
        y0=np.array([f(x) for x in s.X],float); d=s.yy-y0[None]; m=d>=0
        if bot is not None: m&=s.yy<bot
        sl=np.gradient(gf(np.tile(y0[None],(5,1)),2)[2]); l=.62-np.clip(d/depth,0,1)*.55+sl[None]*.55*np.clip(1-d/24,0,1)+(vnoise(s.xx/sx,s.yy/sy,seed)-.5)*tex
        n=len(p); t=np.clip((l*n).astype(int),0,n-1); C=np.array(p,np.uint8); s.a[m,:3]=C[t][m]; s.a[m,3]=255
        if rim: k=m&(d<rim+ (sl[None]>.05)*1); s.a[k,:3]=p[-1]
        if mist: C2=np.array(hx(mist[0]),float); q=np.clip((d-mist[1])/mist[2],0,1)*mist[3]; q=np.floor(q*5)/5; s.a[m,:3]=(s.a[m,:3]*(1-q[m][:,None])+C2*q[m][:,None]).astype(np.uint8)
        return m
    def trees(s,xs,f,p,r=(3,6),seed=3,trunk='4a2c34'):
        R=random.Random(seed)
        for x in sorted(xs,key=lambda q:f(q)):
            y=f(x); q=R.uniform(*r); s.limb([(x,y+1),(x,y-q)],max(.6,q*.13),pal(trunk,trunk)); s.ball(x,y-q*1.7,q,q*1.05,p,R=q); s.ball(x-q*.5,y-q*1.25,q*.7,q*.66,p,R=q); s.ball(x+q*.5,y-q*1.2,q*.7,q*.66,p,R=q)
    def grass(s,y0,y1,p,n,seed=4,h=(3,8),clip=None):
        R=random.Random(seed); L=sorted((y0(x)+R.random()**1.3*(y1-y0(x)),x) for x in(R.choice(s.X) for _ in range(int(n*s.w/320))))
        for y,x in L:
            k=(y-y0(x))/(max(1,y1-y0(x))); hh=h[0]+(h[1]-h[0])*k; 
            for i in(-1,0,1):
                c=p[R.randrange(len(p))]; g=hh*R.uniform(.6,1); 
                for j in range(int(g)): s.d(x+i*1.2+i*(j/g)**2*2.6,y-j,c,clip)
    def flowers(s,y0,y1,n,cols,seed=5):
        R=random.Random(seed)
        for _ in range(int(n*s.w/320)):
            x=R.choice(s.X); y=y0(x)+R.random()*(y1-y0(x)); c=R.choice(cols); s.d(x,int(y),c); s.d(x+1,int(y),c); s.d(x,int(y)+1,c); s.d(x+1,int(y)+1,'fff4b0' if R.random()<.5 else c); s.d(x,int(y)+2,'3c7444'); s.d(x,int(y)+3,'3c7444')
sin=math.sin
