# the comic pages: panels drawn one by one, then cut to shape on a page. One dot size all over.
import sys; sys.path.insert(0,'/home/claude/work/map')
import numpy as np, math, random; from PIL import Image, ImageDraw
from clay import *; from paint import Scene, vnoise, B4
import hero as HR, becalyn as BC
def rgb(h): return hx(h)
class Pane(Scene):
    def __init__(s,w,h,**k): super().__init__(w,h,0,0,**k); s.B=np.tile(B4,(h//4+2,w//4+2))[:h,:w]
    def tone(s,m,v,p,k=1.):
        """p from dark to light, v 0..1, whole dots in the map's checker where two meet"""
        P=np.array([hx(c) for c in p],np.uint8); n=len(P); i=np.clip(np.floor(np.clip(v,0,.9999)*n+(s.B-.5)*k),0,n-1).astype(int)*np.ones((s.h,s.w),int); s.a[m]=np.concatenate([P[i[m]],np.full((int(m.sum()),1),255,np.uint8)],1)
    def glow(s,cx,cy,r,c,al=1.,sq=1.,m=None):
        """light in the air: a colour laid on in dots, thinning outwards"""
        d=np.hypot(s.xx-cx,(s.yy-cy)*sq)/r; k=(1-d)*al>s.B; 
        if m is not None: k&=m
        s.a[k]=(*hx(c),255)
    def mixdots(s,k,c,a): C=np.array(hx(c)); s.a[k,:3]=(s.a[k,:3]*(1-a)+C*a).astype(np.uint8)
    def poly(s,pts): return s.mask([pts])
    def line(s,pts,c,w=1): s.ink(pts,c,w)
def ellm(s,cx,cy,rx,ry): return ((s.xx+.5-cx)/rx)**2+((s.yy+.5-cy)/ry)**2<=1
STONE=['343c5c','545c7c','7c84a0','a4acc0','ccd2dc']; ROOF=['101c54','1c2c84','2c48b8','5474dc','90acf4']
def tower(s,cx,base,top,hw,lit=0,night=1,side=1):
    """Dawnspire, the same one everywhere: grey brick, a ring of battlements, an open lamp room, a blue roof with a red flag"""
    st=STONE if not night else ['1c2448','30406c','4c5c8c','6c7cac','98a8d0']; rf=ROOF if not night else ['0c1440','18246c','24389c','3c58c0','6c88e0']
    def drum(x0,y0,y1,w,p=st,bh=5,bw=11):
        m=(s.xx>=x0-w)&(s.xx<x0+w)&(s.yy>=y0)&(s.yy<y1); u=(s.xx+.5-x0)/w; r=np.floor(s.yy/bh); q=np.arcsin(np.clip(u,-1,1))/1.571*w*1.25+(r%2)*bw/2; seam=(s.yy%bh==bh-1)|(np.floor(q)%bw==0)
        n=vnoise(np.floor(q/bw)*1.7,r*1.3,5); v=.86-np.abs(u+.38)**1.35*.72+(n-.5)*.22; s.tone(m,v,p,.9); k=m&seam; s.a[k,:3]=(s.a[k,:3]*.72).astype(np.uint8); s.a[m&((s.xx<x0-w+1)|(s.xx>=x0+w-1)),:3]=hx('141430'); return m
    def teeth(x0,y,w,t=4,g=3,h=4):
        x=-w
        while x<w: 
            u=(x+t/2)/w; c=st[max(0,min(4,int(4.2-abs(u+.4)*3)))]; s.a[int(y-h):int(y),max(0,int(x0+x)):int(min(x0+x+t,x0+w))]=(*hx(c),255); s.a[int(y-h-1):int(y-h),max(0,int(x0+x)):int(min(x0+x+t,x0+w))]=(*hx('141430'),255); x+=t+g
    def cone(x0,y0,y1,w):
        for y in range(int(y0),int(y1)):
            t=max(0,(y-y0)/(y1-y0)); r=w*t**.92; m=(s.yy==y)&(np.abs(s.xx+.5-x0)<=r); u=(s.xx+.5-x0)/max(r,.6); v=.8-np.abs(u+.4)**1.2*.75-(.16 if (y-int(y0))%5==4 else 0); s.tone(m,v,rf,.8); e=m&(np.abs(s.xx+.5-x0)>r-1); s.a[e,:3]=hx('0c1030')
        s.a[int(y1)-1:int(y1)+1,max(0,int(x0-w)):int(x0+w+1)]=(*hx('0c1030'),255)
    H=base-top; k=hw/16
    if side:
        for sx,sh,sw in((-1.72,.40,.62),(1.86,.50,.66)):
            x0=cx+sx*hw; w=hw*sw; y=base-H*sh; drum(x0,y,base,w); teeth(x0,y,w+1); cone(x0,y-w*2.1,y-1,w*1.35); s.a[int(y+10*k):int(y+17*k),int(x0-1):int(x0+2)]=(*hx('f8c860' if sx>0 else '141838'),255)
    y=top+int(38*k); drum(cx,y+int(9*k),base,hw); 
    for i,yy in enumerate(range(int(y+22*k),int(base-14*k),max(16,int(24*k)))): s.a[yy:yy+int(8*k),int(cx-1.5*k):int(cx+1.5*k)+1]=(*hx('fcd070' if i%3==1 else '10142c'),255)
    # the lamp room
    w=hw*.86; l0,l1=int(y-15*k),int(y); m=(np.abs(s.xx+.5-cx)<w)&(s.yy>=l0)&(s.yy<l1); 
    if lit: s.tone(m,1-np.abs(s.xx+.5-cx)/w*.9,['fcb040','fcd870','fff4b8','ffffff'],.8)
    else: s.a[m]=(*hx('0c1028'),255)
    for q in(-1,-.36,.36,1): x=int(cx+q*w*.95); s.a[l0:l1,max(0,x-1 if q>0 else x):x+(1 if q>0 else 2)]=(*hx('fff8e0' if lit else 'a8b4d0'),255)
    drum(cx,y,y+int(9*k),hw*1.16); teeth(cx,y,hw*1.18,max(3,int(4*k)),max(2,int(3*k)),max(3,int(4*k))); cone(cx,top,l0,hw*1.22)
    s.a[int(top-12*k):int(top+1),int(cx)]=(*hx('c8b890'),255); f=[(0,8),(0,9),(0,9),(1,8),(2,6)]; [s.a.__setitem__((int(top-12*k)+j,slice(int(cx+1+a),int(cx+1+b*k))),(*hx('d8483c' if j<3 else '9c2c38'),255)) for j,(a,b) in enumerate(f)]
    return (cx,(l0+l1)/2)
def over(s,t):
    """t laid over s"""
    b=Image.fromarray(s.a); b.alpha_composite(Image.fromarray(t.a)); s.a[...]=np.asarray(b)
def shade(t,v,mul,soft=.35):
    """a band of shadow (or light) over a figure: whole dots only where it turns"""
    k=(np.clip(v/soft+.5,0,1)>t.B)&(t.a[...,3]>0); t.a[k,:3]=np.clip(t.a[k,:3]*np.array(mul),0,255).astype(np.uint8)
