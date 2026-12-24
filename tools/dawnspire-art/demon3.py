# The demon princess in a fight: demon2.py's drawing at the size a phone can hold, with her arms folded, loose, and pulled back from inside
import sys; sys.path[:0]=['/home/claude/work/map','/home/claude/work/map/comic']
from base import *; import tall1
import math,random; from clay import hx
TAU=math.tau; W,H=268,206; BK=(3,2,8); RIM=[(14,10,26),(30,24,52),(58,48,92)]; CX=134; FT=199; K=.60
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); xx+=.5; yy+=.5; BB=np.tile(B4,(H//4+1,W//4+1))[:H,:W]
field=lambda: np.full((H,W),99.,np.float32)
def tube(D,P,R):
    for (a,b),(r0,r1) in zip(zip(P,P[1:]),zip(R,R[1:])):
        i0,i1=max(0,int(min(a[1],b[1])-12)),min(H,int(max(a[1],b[1])+13)); j0,j1=max(0,int(min(a[0],b[0])-12)),min(W,int(max(a[0],b[0])+13))
        if i0>=i1 or j0>=j1: continue
        X,Y=xx[i0:i1,j0:j1],yy[i0:i1,j0:j1]; dx,dy=b[0]-a[0],b[1]-a[1]; L=dx*dx+dy*dy+1e-6; h=np.clip(((X-a[0])*dx+(Y-a[1])*dy)/L,0,1); d=np.hypot(X-a[0]-h*dx,Y-a[1]-h*dy)-(r0+(r1-r0)*h); D[i0:i1,j0:j1]=np.minimum(D[i0:i1,j0:j1],d)
def ell(D,cx,cy,rx,ry): np.minimum(D,(np.hypot((xx-cx)/rx,(yy-cy)/ry)-1)*min(rx,ry),out=D)
R=random.Random(4); ARMS=[]
for i,(y,s,ang,L,r) in enumerate([(96,-1,-62,150,4.4),(96,1,-58,150,4.4),(104,-1,-30,158,4.6),(104,1,-26,150,4.6),(113,-1,-4,150,4.4),(113,1,2,156,4.4),(122,-1,24,138,4.2),(122,1,28,140,4.2),(130,-1,46,132,3.8),(130,1,50,126,3.8),(100,-1,-84,118,3.6),(100,1,-80,112,3.6),(140,-1,64,112,3.6),(140,1,66,114,3.6)]):
    ARMS.append(dict(y=y,s=s,a=ang,L=L,r=r,ph=R.random(),n=1 if i%3 else 2,k=R.uniform(.9,1.5),c=R.uniform(-1,1),i=i))
ease=lambda x:max(0,min(1,x))**2*(3-2*max(0,min(1,x)))
def demon(t,fold=0.,reach=0.,back=0.,eye=1.,look=(-3,1),k=K,many=14,her=0.,lean=0.,up=0.,wide=1.):
    """fold: arms wrapped round. reach: all of them at you. back: dragged away from you by whoever's inside. eye: 0 shut, 1 open. her: how much of her shows"""
    q=k/K; Z=lambda x,y:(CX+(x-182)*k+lean*(285-y)*k*.01*6,FT-(285-y)*k-up); r_=max(.75,.72*q); w=math.sin(t*TAU); sway=w*2.2-back*7
    far,B,fr=field(),field(),field(); S=[]
    for a in ARMS[:many]:
        s=a['s']; D=far if a['i']%4>1 else fr; N=20; x,y=182+s*7,a['y']+w*1.2; P=[(x,y)]; A=[a['r']+1.8]; th=math.radians(a['a']); st=a['L']*wide*(1-.42*fold)/N
        # loose: it hooks, and the wave runs outward
        for j in range(N):
            u=(j+1)/N; v=math.sin(TAU*(t*a['n']+a['ph']-u*a['k'])); th2=th+v*(.10+.42*u)*(.7 if u<.3 else 1)+a['c']*.10*u+.9*u*u*(1 if a['a']<0 else -.7); dx,dy=s*math.cos(th2),math.sin(th2)
            if reach: g=reach*ease((u-.12)*2.2); tx,ty=-1,.10+.55*(a['i']/13-.45)+v*.22; dx,dy=dx*(1-g)+tx*g,dy*(1-g)+ty*g; l_=math.hypot(dx,dy) or 1; dx,dy=dx/l_*(1+.35*g),dy/l_
            if back: g=back*ease((u-.05)*1.6); tx,ty=.92,-.35+.08*(a['i']-6)+v*.3; dx,dy=dx*(1-g)+tx*g,dy*(1-g)+ty*g
            x+=dx*st; y+=dy*st; P.append((x,y)); A.append((a['r']+1.4)*(1-u)**.7+1.3)
        if fold and a['i']<10: # wrapped round herself, over and under, holding on tight
            y0=96+a['i']*7.2; Q=[]
            for j in range(N+1): u=j/N; f=u*(4.3+a['c']*.5)+.2; rad=(22+7*math.sin(f*.5))*(1+.05*math.sin(TAU*(t+a['ph']))); Q.append((182+s*math.cos(f)*rad*(1.04),y0+u*18+math.sin(f)*5+a['c']*4))
            P=[(p[0]*(1-fold)+g[0]*fold,p[1]*(1-fold)+g[1]*fold) for p,g in zip(P,Q)]; A=[v*(1-fold)+(a['r']*(1.45-.5*j/N))*fold for j,v in enumerate(A)]
        P=[Z(*p) for p in P]; tube(D,P,[v*r_ for v in A]); (px,py),(qx,qy)=P[-2],P[-1]; d=math.atan2(qy-py,qx-px); op=.42+.26*math.sin(TAU*(t*a['n']+a['ph']+.2))+reach*.25
        for z in(-1,0,1): f=d+z*op; m=(qx+math.cos(f)*5*q,qy+math.sin(f)*5*q); g=f-z*op*.9; tube(D,[(qx,qy),m,(m[0]+math.cos(g)*6*q,m[1]+math.sin(g)*6*q)],[1.4*r_/.72,1.1,.5])
    T=lambda P,A:tube(B,[Z(*p) for p in P],[v*r_*1.02 for v in A])
    T([(182+sway*.9,84),(182+sway*.5,108),(182+sway*.3,132),(182,156),(183,170)],[6,8.6,6.4,5,6.4]); T([(182+sway,82),(169+sway*.8,92)],[5,4.6]); T([(182+sway,82),(195+sway*.8,92)],[5,4.6])
    for s in(-1,1): T([(182+s*3,168),(182+s*(11+w*.6),204),(182+s*6,236),(182+s*10,272)],[5.4,3.8,3.6,2.8]); T([(182+s*10,272),(182+s*17,280),(182+s*26,283)],[3,2.2,.8]); T([(182+s*10,272),(182+s*8,281),(182+s*12,285)],[2.6,2,.8])
    T([(182+sway,84),(182+sway*1.2,70)],[4,4.4]); hx_,hy_=Z(182+sway*1.3,50+math.sin(TAU*t+1)*.8); h=q*.72; ell(B,hx_,hy_,16.5*h,20*h); ell(B,hx_,hy_+14*h,9*h,14*h)
    for i,o in enumerate((-9,-4,2,8)): T([(182+o*.6,160),(182+o*1.1+math.sin(TAU*(t+i*.21))*1.5,182),(182+o*1.5+math.sin(TAU*(t+i*.21-.2))*3,202+i%2*9)],[4,2.8,.5])
    for i,(o,L) in enumerate(((-15,54),(-11,70),(-17,40),(15,56),(11,72),(17,42))): tube(B,[(hx_+o*.7*h,hy_-10*h)]+[(hx_+(o*(1+.18*j/8)+math.sin(TAU*(t+i*.17-j/10))*3.6*j/8+back*-14*(j/8)**2)*h,hy_+(-10+L*j/8)*h) for j in range(1,9)],[v*h for v in(4,3.8,3.4,3,2.6,2.2,1.6,1.1,.6)])
    for s in(-1,1): tube(B,[(hx_+s*9*h,hy_-17*h),(hx_+s*15*h,hy_-27*h),(hx_+s*14*h,hy_-37*h),(hx_+s*20*h,hy_-44*h)],[4*h,3*h,2*h,.5]); tube(B,[(hx_+s*3*h,hy_-20*h),(hx_+s*5*h,hy_-29*h),(hx_+s*3*h,hy_-36*h)],[2.8*h,1.9*h,.5])
    a=np.zeros((H,W,4),np.uint8)
    def lay(d,lit):
        m=d<0; a[m]=(*BK,255); up_=np.zeros_like(m); up_[1:,1:]=~m[:-1,:-1]; e=m&up_; fa=np.zeros_like(m); fa[2:,1:]=~m[:-2,:-1]; e2=m&fa&~e; a[e,:3]=RIM[1] if lit<.3 else RIM[2]; k_=e2&(BB<.4+lit*.2); a[k_,:3]=RIM[1] if lit>.3 else RIM[0]
    lay(far,0.); lay(B,.5)
    if fold>.5: # each arm on its own, or they'd be one black lump
        for n_ in range(6):
            sd=-1 if n_%2 else 1; y0=98+n_*13+1.5*math.sin(TAU*(t+n_*.23)); g_=1+.04*math.sin(TAU*(t+n_*.4)); th_=(6.6-n_*.35)*r_; D=field(); Q=[Z(182+sway*.6+sd*(30-60*u)*g_,y0+u*22+math.sin(u*math.pi)*5) for u in(j/12 for j in range(13))]; tube(D,Q,[th_*(1.1-.45*j/12) for j in range(13)]); lay(D,.8)
            (px,py),(qx,qy)=Q[-2],Q[-1]; D=field(); [tube(D,[(qx,qy),(qx+sd*(4-z),qy+z*3.4),(qx+sd*(1.5-z),qy+z*4.4+5)],[2,1.5,.6]) for z in(-1,0,1)]; lay(D,.8) # and the fingers hold on
    else: lay(fr,.8)
    if her>0: # a crack of light down the front of it, and somebody in there, holding on
        x0,y0=Z(182+sway*.4,118); X,Y=xx-x0,yy-y0; wd=(7.5*her+1)*np.sqrt(np.clip(1-(Y/25)**2,0,1))+np.sin(yy*1.3)*.8; m=(np.abs(X)<wd)&(np.abs(Y)<25); gl=np.hypot(X/22,Y/38); g=(a[...,3]>0)&(gl<1)&((1-gl)*her*.95>BB); a[g,:3]=(66,40,84); a[m]=(252,226,150,255); e=m&(np.abs(X)>wd-1.6); a[e]=(232,150,72,255); a[m&(np.abs(X)<wd*.62)]=(255,248,214,255)
        if her>.6:
            C=dict(h=(134,84,50),H=(176,118,70),s=(252,214,184),k=(60,30,40),t=(34,130,132),T=(74,180,172),d=(20,84,96))
            G=["...hhhh...","..hHHHhh..","..hssssh..",".hhkssksh.",".hhsssshh.",".hhhsshhh.","..hTttThh.",".hTtttttT.","sTTttttTTs",".s.tttt.s.","...dttd...","...tttt...","..Ttttt...","..tttttd..","..tTtttd..",".Tttttttd.",".tttTtttd.",".ttttttdd."]
            for j,r in enumerate(G):
                for i,c in enumerate(r):
                    if c!='.': X2,Y2=int(x0)-5+i,int(y0)-9+j; a[Y2,X2]=(*C[c],255) if a[Y2,X2,3] else a[Y2,X2]
    ew,eh=13.6*h*1.12,9.8*h*1.12; X,Y=xx-hx_,yy-hy_-h; o=max(.0,eye); er=np.hypot(X/ew,Y/(eh*max(.06,o))); m=er<1
    if o>.12:
        a[m]=(246,244,240,255); a[m&(er>.80)&(Y<0)]=(176,168,190,255); p,z=look[0]*h,look[1]*h; I=np.hypot(X-p,Y-z)/h; a[m&(I<6.2)]=(120,8,20,255); a[m&(I<5.2)]=(216,24,32,255); a[m&(I<5.2)&(Y-z<-1.4*h)&(BB<.5)]=(248,84,60,255); a[m&(I<2.7)]=(4,2,8,255); a[(np.hypot(X-p+2*h,Y-z+2.4*h)<.9)&m]=(255,255,255,255)
        for sx,sy in((-1,.2),(1,-.1),(-1,-.3)): 
            for j in range(4): X2,Y2=int(hx_+sx*(ew-1.5-j)),int(hy_+h+sy*8+(j%2)); a[Y2,X2]=(214,96,96,255) if m[Y2,X2] else a[Y2,X2]
        gl=np.hypot(X/(ew*1.8),Y/(eh*2.1)); g=(a[...,3]>0)&~m&(gl<1)&(B<0)&((1-gl)*.75>BB); a[g,:3]=(56,18,34)
    else: g=(np.abs(Y-np.cos(X/ew*1.5)*1.6*h)<.9)&(np.abs(X)<ew*.95); a[g]=(150,60,76,255); g=(np.abs(Y-1.8*h-np.cos(X/ew*1.5)*1.6*h)<.6)&(np.abs(X)<ew*.7)&((xx.astype(int)%3)==0); a[g]=(90,34,52,255)
    # the dark that comes off her
    D=np.minimum(np.minimum(far,B),fr if fold<.5 else B); g=(D>=0)&(a[...,3]==0)&((1-D/(6+1.4*w))*.55>BB); a[g]=(10,6,22,255)
    s=np.hypot((xx-CX)/(52*q+8),(yy-FT)/5.4); g=(s<1)&(a[...,3]==0); a[g]=(30,30,56,120)
    return Image.fromarray(a)
def her_(dark=0.,y=0):
    s=Pane(W,H); s.a[...]=0; tall1.weebec(s,CX,FT-1,False) if 'flip' in tall1.weebec.__code__.co_varnames else tall1.weebec(s,CX,FT-1); a=s.a.copy(); b=a[...,3]>0; ys=np.nonzero(b.any(1))[0]; v=(yy-ys[0])/(ys[-1]-ys[0]); g=b&((dark*1.5-(1-v)*.5)>BB*.6+.1) if dark else np.zeros_like(b); a[g]=(*BK,255); q=np.hypot((xx-CX)/18,(yy-FT)/4)<1; a[q&(a[...,3]==0)]=(30,30,56,120); return Image.fromarray(a)
def N(act,ph,n): return int(ph*n+.01)
def frame(act,i,n):
    t=i/n
    if act=='idle': return demon(t,look=(-4,1.6))
    if act=='fold': return demon(t,fold=1,look=(-4,1.4),eye=.62,wide=.9)
    if act=='pull': return demon(t,back=.42,her=.45,eye=1.05,look=(-4.4,1.2),lean=.25)
    if act=='shut': return demon(t,back=.85,her=1,eye=0,lean=.55)
    if act=='wind': return demon(.1+.12*i,back=.5,eye=1.12,look=(-4.6,0),up=0,lean=.4)
    if act=='attack': return demon((.1,.2,.3,.4)[i],reach=(.35,1,.95,.4)[i],eye=1.15,look=(-5,1.4),lean=(-.1,-.7,-.7,-.2)[i])
    if act=='hurt': return demon(.6+.1*i,back=.3,eye=(.0,.5)[i],look=(3,-1),lean=(.8,.4)[i])
    if act=='trick': return demon(.3+.1*i,fold=(.4,1,.5)[i],eye=(.8,.3,.8)[i])
    if act=='ult': return demon((.0,.3,.55,.8)[i],reach=(0,0,.9,.6)[i],eye=1.3,look=((0,0),(0,0),(-5,1),(-4,1))[i],wide=(1.05,1.12,1.1,1)[i],lean=(0,.2,-.6,-.2)[i])
    if act=='grow':
        if i<4: return her_((0,.34,.7,1.4)[i])
        u=(i-4)/(n-5); return demon(.1+u*.9,k=K*(.20+.80*u**1.25),many=int(2+12*u),eye=(0,0,.4,1,1.1,1.2,1.2,1.1,1,1)[min(9,i-4)],look=(0,0) if u<.6 else (-4,1.6),wide=.6+.4*u)
ACTS=dict(idle=8,wind=2,attack=4,hurt=2,trick=3,ult=4,fold=6,pull=6,shut=6,grow=12)
if __name__=='__main__':
    L=[('idle',0),('fold',1),('fold',0),('fold',3),('pull',0),('pull',3),('shut',0),('shut',3),('attack',1),('attack',2),('hurt',0),('ult',1)]+[('grow',i) for i in range(12)]; S=Image.new('RGBA',(W*6,H*4),(120,96,140,255)); [S.alpha_composite(frame(a,i,ACTS[a]),(j%6*W,j//6*H)) for j,(a,i) in enumerate(L)]; S.convert('RGB').resize((int(W*7.2),int(H*4.8)),0).save('/tmp/fx.png')
