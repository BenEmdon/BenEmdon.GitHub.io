# Views for the fights: a horizon with some distance in it, on top of the map's own ground. 640 x 340, the ground starts at 190,
# and a phone sees the middle 230 or so, from about 75 down. One dot size, light from the upper left, dithered where two tones meet.
import json,math,os; import numpy as np; from PIL import Image
W,H,L=640,340,190; D=os.path.dirname(os.path.abspath(__file__))+'/'; G=D+'../../../assets/img/game/'
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32; B=np.tile(B,(H//4,W//4)); yy,xx=np.mgrid[0:H,0:W].astype(float)
hx=lambda h:tuple(int(h.lstrip('#')[i:i+2],16) for i in(0,2,4)); R=lambda *c:np.array([hx(k) for k in ' '.join(c).split()],np.uint8)
def grain(a,b,s=1):
    n=(np.asarray(a,np.int64)*374761393+np.asarray(b,np.int64)*668265263+s*982451653)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffffffff)/4294967296
def swell(x,y,z,s=1):
    x=np.asarray(x,float)/z; y=np.asarray(y,float)/z; i=np.floor(x); j=np.floor(y); u=x-i; v=y-j; u=u*u*(3-2*u); v=v*v*(3-2*v)
    return (grain(i,j,s)*(1-u)+grain(i+1,j,s)*u)*(1-v)+(grain(i,j+1,s)*(1-u)+grain(i+1,j+1,s)*u)*v
# the day sky, dark to light. Nothing else may use these: the game knows the sky by them and changes it after dark
SKY=R('3f79c9 5a97dd 82b6ed abd3f5 cfe7f9 e9f4fa')
class View:
    def __init__(s,plain): s.a=np.asarray(Image.open(D+f'plain-{plain}.png').convert('RGB')).copy()
    def tone(s,m,v,p,k=1.):
        n=len(p); i=np.clip(np.floor(np.clip(v,0,.9999)*n+(B-.5)*k),0,n-1).astype(int)*np.ones((H,W),int); s.a[m]=p[i[m]]; return s
    def flat(s,m,c): s.a[m]=hx(c); return s
    def mix(s,m,c,k): m=m&~((s.a[...,0]==255)&(s.a[...,1]==0)&(s.a[...,2]==255)); s.a[m]=(s.a[m]*(1-k)+np.array(hx(c))*k).astype(np.uint8); return s
    def light(s,v,c,k): return s.mix(v>B,c,k)
    # The sky itself is left open: the game paints it, by the hour and the weather, and this goes over it.
    def sky(s,y1,p=None,m=None): return s.flat((yy<y1) if m is None else m,'ff00ff')
    def skyed(s,y1,p=SKY,m=None): return s.tone((yy<y1) if m is None else m,(yy/y1)**1.1+(swell(xx,yy*3,90,3)-.5)*.10,p,1.)
    def cloud(s,cx,by,w,seed=1,p=R('8fb0dc b4cdea d8e6f5 f2f8fc ffffff')):
        n=int(7+w/12); m=np.zeros((H,W),bool); v=np.zeros((H,W))
        for i in range(n):
            u=(i+.5)/n*2-1; r=w*(.10+.17*(1-u*u)*(.7+.6*grain(i,seed))); x=cx+u*w*.44; y=by-r*.55-(1-u*u)*w*.10*(.4+grain(i,seed,2)); d=np.hypot(xx-x,yy-y)/r; k=d<1; vv=.60-((xx-x)*.42+(yy-y)*.8)/r*.46+(grain(i,seed,5)-.5)*.1; v=np.where(k&(vv>v),vv,v); m|=k
        m&=yy<by-((np.abs(xx-cx)/(w*.5))**4)*2; v-=np.clip((yy-by+w*.09)/(w*.09),0,1)*.34; s.tone(m,v,p,1.1); return s
    def edge(s,m,c,up=True):
        """a line along the top of a shape"""
        e=m&~np.roll(m,1,0); return s.flat(e,c)
    def ridge(s,f,p,line=None,v=None,to=L,k=1.):
        """everything under a line across the picture. f(x) is how high it stands"""
        t=f(xx); m=(yy>=np.floor(t))&(yy<to); d=yy-t; s.tone(m,(v if v is not None else .75-d/60),p,k); 
        if line: s.flat(m&(d<1),line)
        return m
    def clumps(s,f,p,line,r=7,rows=3,seed=1,to=L,x0=0,x1=W,step=1.3,lit=.0):
        """leaves seen from afar: round heads of trees, the nearer row over the further"""
        for q in range(rows):
            n=int((x1-x0)/(r*step))+2
            for i in np.argsort(grain(np.arange(n),q,seed+5)):
                x=x0+(i+grain(i,q,seed)*.9-.2)*r*step+(q%2)*r*.6; t=float(np.ravel(f(np.array([x])))[0]); y=t+r*.7+q*r*1.0+(grain(i,q,seed+1)-.5)*r*.7; rr=r*(.8+grain(i,q,seed+2)*.5)
                if x<x0-r or x>x1+r: continue
                s.ball(x,y,rr,rr*.92,p,line,to,lit-q*.10,int(i*7+q*31+seed))
            m=(yy>=f(xx)+r*(1.2+q))&(yy<to)&(xx>=x0)&(xx<x1)
        return s
    def ball(s,x,y,rx,ry,p,line,to=H,lift=0.,seed=1):
        X0,X1,Y0,Y1=int(max(0,x-rx-2)),int(min(W,x+rx+3)),int(max(0,y-ry-2)),int(min(to,y+ry+3))
        if X1<=X0 or Y1<=Y0: return
        X=xx[Y0:Y1,X0:X1]+.5; Y=yy[Y0:Y1,X0:X1]+.5; n=(swell(X,Y,4,seed)-.5)*.34; d=np.hypot((X-x)/rx,(Y-y)/ry)+n*.55; m=d<1; v=.60+lift-((X-x)/rx*.34+(Y-y)/ry*.62)*.62+n*.5; b=B[Y0:Y1,X0:X1]; c=len(p); i=np.clip(np.floor(np.clip(v,0,.999)*c+(b-.5)*.9),0,c-1).astype(int); A=s.a[Y0:Y1,X0:X1]; A[m]=p[i[m]]
        if line: e=m&(d>1-1.15/min(rx,ry))&(((Y-y)/ry<.2)|(d>1-.9/min(rx,ry))); A[e]=hx(line)
    def tree(s,x,foot,h,p,line,trunk=R('3c2430 6c4030 a0643c'),seed=1,w=1.):
        """a whole tree in as many dots as it needs"""
        tw=max(1.2,h*.055); m=(np.abs(xx+.5-x)<tw*(1+np.clip((yy-foot+h*.12)/(h*.12),0,1)*.6))&(yy>=foot-h*.55)&(yy<foot); s.tone(m,.8-(xx-x+tw)/(tw*2)*.9,trunk,.8); s.flat(m&(np.abs(np.abs(xx+.5-x)-tw)<.6),line)
        N=[(0,-.42,.30),(-.24,-.46,.22),(.24,-.45,.22),(-.13,-.62,.24),(.14,-.64,.23),(0,-.80,.20),(-.30,-.58,.15),(.31,-.58,.15)]
        for i,(a,b,r) in enumerate(N): s.ball(x+a*h*w,foot+b*h,r*h*w,r*h*.9,p,line,H,-.10 if i<3 else .06 if i<5 else .14,seed+i)
    def put(s,name,x,foot,flip=False,to=None,k=0.,frame=0,cut=None):
        """something off the map, feet at x, foot. to and k: the colour distance turns it"""
        A=getattr(View,'atlas',None)
        if A is None: A=View.atlas=json.load(open(G+'atlas.json')); View.sh={}
        e=A[name]; im=View.sh.setdefault(e['s'],np.asarray(Image.open(G+e['s']+'.png').convert('RGBA')))
        if 'q' in e: qx,qy,w,h,ox,oy=e['q'][frame]; q=im[qy:qy+h,qx:qx+w]; ax,ay=e['ax']-ox,e['ay']-oy
        else: w,h=e['w'],e['h']; q=im[e['y']:e['y']+h,e['x']+frame*w:e['x']+frame*w+w]; ax,ay=e['ax'],e['ay']
        q=q.astype(float).copy()
        if flip: q=q[:,::-1]; ax=w-1-ax
        if cut: q=q[:cut]
        X,Y=int(round(x-ax)),int(round(foot-ay)); x0,y0=max(0,-X),max(0,-Y); q=q[y0:max(y0,H-Y),x0:max(x0,W-X)]; X+=x0; Y+=y0
        if not q.size: return s
        al=q[...,3:]/255; c=q[...,:3]
        if to: c=c*(1-k)+np.array(hx(to))*k
        T=s.a[Y:Y+q.shape[0],X:X+q.shape[1]]; T[...]=(T*(1-al)+c*al).astype(np.uint8); return s
    def shafts(s,at,c='fff4b0',k=.24,slant=.62,y1=L+60,how=.62):
        v=np.zeros((H,W))
        for x,w in at: d=np.abs(xx+yy*slant-x)/w; v=np.maximum(v,np.clip((1-d)*1.7,0,1)*how*np.clip(1-(yy/y1)**2*.8,0,1)*(yy<y1))
        return s.light(v,c,k)
    def mist(s,y,h,c='e4f0f0',k=.5,how=.6,seed=1): v=np.clip(1-np.abs(yy-y)/h,0,1)*how*(.4+swell(xx,yy*3,60,seed)*1.1); return s.light(v,c,k)
    def shadow(s,x,y,rx,ry,c='14203c',k=.28): v=np.clip((1-np.hypot((xx-x)/rx,(yy-y)/ry))*2.2,0,1); return s.light(v,c,k)
    def tufts(s,n,y0,y1,p,seed=1,h=5):
        for i in range(n):
            x=int(grain(i,1,seed)*W); y=int(y0+grain(i,2,seed)*(y1-y0))
            for a in range(-2,3):
                t=int(h*(1-abs(a)*.18)*(.7+grain(i,a+9,seed)*.5))
                for j in range(t):
                    X=x+a+int(round(a*.5*j/h)); Y=y-j
                    if 0<=X<W and 0<=Y<H: s.a[Y,X]=p[min(len(p)-1,int(j/t*len(p)))]
        return s
    def save(s,name):
        k=(s.a[...,0]==255)&(s.a[...,1]==0)&(s.a[...,2]==255); Image.fromarray(np.dstack([np.where(k[...,None],0,s.a),np.where(k,0,255)]).astype(np.uint8)).save(D+'cut-'+name+'.png'); s.skyed(L-20,m=k); Image.fromarray(s.a).save(D+name+'.png'); return s
def sheet(names,out='/tmp/fx.png',phone=False):
    cols=2; I=[Image.open(D+n+'.png') for n in names]; I=[i.crop((203,78,437,278)) if phone else i.crop((80,40,560,290)) for i in I]; k=3 if phone else 2; w,h=I[0].size; S=Image.new('RGB',(cols*(w*k+6),((len(I)+1)//cols)*(h*k+6)))
    for j,i in enumerate(I): S.paste(i.resize((w*k,h*k),0),(j%cols*(w*k+6),j//cols*(h*k+6)))
    S.save(out)
