# The demon princess, as asked for: all black, tall, lanky, one white eye with a red and black dot, and a great many arms that never keep still
import sys; sys.path[:0]=['/home/claude/work/map','/home/claude/work/map/comic']
from base import *; from tall1 import small
import math,random
TAU=math.tau
W,H=360,300
BK=(3,2,8); RIM=[(14,10,26),(26,20,44),(46,38,72)]
def field(): return np.full((H,W),99.,np.float32)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); xx+=.5; yy+=.5; BB=np.tile(B4,(H//4+1,W//4+1))[:H,:W]
def tube(D,P,R): # smallest distance to a chain of tapering limbs
    for (a,b),(r0,r1) in zip(zip(P,P[1:]),zip(R,R[1:])):
        x0,x1=min(a[0],b[0])-14,max(a[0],b[0])+14; y0,y1=min(a[1],b[1])-14,max(a[1],b[1])+14
        i0,i1,j0,j1=max(0,int(y0)),min(H,int(y1)+1),max(0,int(x0)),min(W,int(x1)+1)
        if i0>=i1 or j0>=j1: continue
        X,Y=xx[i0:i1,j0:j1],yy[i0:i1,j0:j1]; dx,dy=b[0]-a[0],b[1]-a[1]; L=dx*dx+dy*dy+1e-6; h=np.clip(((X-a[0])*dx+(Y-a[1])*dy)/L,0,1); d=np.hypot(X-a[0]-h*dx,Y-a[1]-h*dy)-(r0+(r1-r0)*h); D[i0:i1,j0:j1]=np.minimum(D[i0:i1,j0:j1],d)
def ell(D,cx,cy,rx,ry,rot=0):
    c,s=math.cos(rot),math.sin(rot); X=(xx-cx)*c+(yy-cy)*s; Y=-(xx-cx)*s+(yy-cy)*c; q=np.hypot(X/rx,Y/ry); np.minimum(D,(q-1)*min(rx,ry),out=D)
R=random.Random(4)
CX=182
# where each arm leaves her, which way it goes, how long, how thick, and its own time. (whole turns in one loop, so it joins up)
ARMS=[]
for i,(y,s,ang,L,r) in enumerate([
    (96,-1,-62,150,4.4),(96,1,-58,150,4.4),(104,-1,-30,158,4.6),(104,1,-26,150,4.6),(113,-1,-4,150,4.4),(113,1,2,156,4.4),(122,-1,24,138,4.2),(122,1,28,140,4.2),(130,-1,46,132,3.8),(130,1,50,126,3.8),(100,-1,-84,118,3.6),(100,1,-80,112,3.6),(140,-1,64,112,3.6),(140,1,66,114,3.6)]):
    ARMS.append(dict(y=y,s=s,a=ang,L=L,r=r,ph=R.random(),n=1 if i%3 else 2,k=R.uniform(.9,1.5),c=R.uniform(-1,1)))
def arm(D,a,t,hands):
    s=a['s']; x=CX+s*7; y=a['y']+math.sin(t*TAU)*1.2; th=math.radians(a['a']); N=22; P=[(x,y)]; A=[a['r']+1.6]; st=a['L']/N
    for i in range(N):
        u=(i+1)/N; w=math.sin(TAU*(t*a['n']+a['ph']-u*a['k']))
        bend=w*(.10+.42*u)*(.7 if u<.3 else 1) + a['c']*.10*u # the wave runs outward, and there's more of it at the far end
        # it hooks: out, then over
        th2=th+bend+ .9*u*u*(1 if a['a']<0 else -.7)
        x+=s*math.cos(th2)*st; y+=math.sin(th2)*st; P.append((x,y)); A.append((a['r']+1.2)*(1-u)**.7+1.1)
    tube(D,P,A)
    # what it ends in: three fingers, too long, that open and shut
    (px,py),(qx,qy)=P[-2],P[-1]; d=math.atan2(qy-py,qx-px); op=.42+.26*math.sin(TAU*(t*a['n']+a['ph']+.2))
    for k in(-1,0,1):
        f=d+k*op; m=(qx+math.cos(f)*7,qy+math.sin(f)*7); g=f-k*op*.9; e=(m[0]+math.cos(g)*8,m[1]+math.sin(g)*8); tube(D,[(qx,qy),m,e],[1.5,1.2,.45])
    hands.append(P)
def demon(t,look=(0,0),lid=0,blink=False):
    w=math.sin(t*TAU); D=field(); hands=[]
    # tall. Hips no wider than a post, legs like stilts, everything a joint too many
    sway=w*2.2; top=CX+sway
    back=field(); fr=field()
    for i,a in enumerate(ARMS): arm(back if i%4>1 else fr,a,t,hands)
    B=field()
    tube(B,[(top*.0+CX+sway*.9,84),(CX+sway*.5,108),(CX+sway*.3,132),(CX,156),(CX+1,170)],[6,8.6,6.4,5,6.4])
    tube(B,[(CX+sway,82),(CX-13+sway*.8,92)],[5,4.6]); tube(B,[(CX+sway,82),(CX+13+sway*.8,92)],[5,4.6])
    for s in(-1,1): tube(B,[(CX+s*3,168),(CX+s*(11+w*.6),204),(CX+s*6,236),(CX+s*(10),272)],[5.4,3.6,3.4,2.6]); tube(B,[(CX+s*10,272),(CX+s*17,280),(CX+s*26,283)],[3,2.2,.6]); tube(B,[(CX+s*10,272),(CX+s*8,281),(CX+s*12,285)],[2.6,2,.6])
    tube(B,[(CX+sway,84),(CX+sway*1.2,70)],[4,4.4]) # neck
    hx_,hy_=CX+sway*1.3,50+math.sin(TAU*t+1)*.8
    ell(B,hx_,hy_,16.5,21); ell(B,hx_,hy_+15,9,15)
    for i,o in enumerate((-9,-4,2,8)): tube(B,[(CX+o*.6,160),(CX+o*1.1+math.sin(TAU*(t+i*.21))*1.5,182),(CX+o*1.5+math.sin(TAU*(t+i*.21-.2))*3,202+i%2*9)],[4,2.6,.4])
    # her hair, and that's all that's left of her. It hangs, and the ends come off as smoke
    for i,(o,L) in enumerate(((-15,54),(-11,70),(-17,40),(15,56),(11,72),(17,42))):
        P=[(hx_+o*.7,hy_-10)]; 
        for j in range(1,9): u=j/8; P.append((hx_+o*(1+.18*u)+math.sin(TAU*(t+i*.17-u*.8))*3.6*u,hy_-10+L*u))
        tube(B,P,[4,3.8,3.4,3,2.6,2.2,1.6,1.1,.5])
    # two points at the top, bent: a crown that grew
    for s in(-1,1): tube(B,[(hx_+s*9,hy_-17),(hx_+s*15,hy_-27),(hx_+s*14,hy_-37),(hx_+s*20,hy_-46)],[4,2.8,1.9,.4]); tube(B,[(hx_+s*3,hy_-20),(hx_+s*5,hy_-29),(hx_+s*3,hy_-36)],[2.8,1.8,.4])
    a=np.zeros((H,W,4),np.uint8); 
    allD=np.minimum(np.minimum(back,B),fr)
    for d,lit in((back,.0),(B,.5),(fr,.8)):
        m=d<0
        a[m]=(*BK,255)
        # the only light on her is a cold thin one from behind, on the upper left of each limb, and it's dots
        up=np.zeros_like(m); up[1:,1:]=~m[:-1,:-1]; e=m&up; far=np.zeros_like(m); far[2:,1:]=~m[:-2,:-1]; e2=m&far&~e
        a[e,:3]=RIM[1] if lit<.3 else RIM[2]; k=e2&(BB<.4+lit*.2); a[k,:3]=RIM[1] if lit>.3 else RIM[0]
    # the eye: one, white, in the middle, and as wide as the face
    ex,ey=hx_,hy_+1; X,Y=(xx-ex),(yy-ey); o=1-lid
    er=np.hypot(X/13.4,Y/(9.6*max(.06,o))); m=er<1; 
    if not blink:
        a[m]=(246,244,240,255); a[m&(er>.80)&(Y<0)]=(176,168,190,255); k=m&(er>.62)&(er<=.80)&(Y<0)&(BB<.5); a[k]=(206,200,214,255)
        # threads of red, coming in from the corners
        for (x0,y0,x1,y1) in((-12,1,-7,-1),(-11,3,-7,4),(12,0,7,2),(11,-3,8,-3),(-10,-4,-7,-4)):
            for q in range(8): u=q/7; X2,Y2=int(ex+x0+(x1-x0)*u),int(ey+y0+(y1-y0)*u+(q%3==1)); 
            if 0: pass
            for q in range(7): u=q/6; X2,Y2=int(ex+x0+(x1-x0)*u),int(ey+y0+(y1-y0)*u+(q%3==1)); a[Y2,X2]=(*((214,96,96)),255) if m[Y2,X2] else a[Y2,X2]
        ix,iy=look; I=np.hypot(X-ix,(Y-iy)); a[m&(I<5.6)]=(120,8,20,255); a[m&(I<4.7)]=(216,24,32,255); a[m&(I<4.7)&(Y-iy<-1.6)&(BB<.5)]=(248,84,60,255); a[m&(I<2.5)]=(4,2,8,255); g=(np.hypot(X-ix+2,Y-iy+2.4)<1.1)&m; a[g]=(255,255,255,255)
        # and a glow off it, in dots
        gl=np.hypot(X/24,Y/20); k=(a[...,3]>0)&~m&(gl<1)&(B<0)&((1-gl)*.75>BB); a[k,:3]=(56,18,34)
    else: a[(np.abs(Y)<1)&(np.abs(X)<13)&(B<0)]=(70,24,40,255)
    return a,allD
def scene(t,look,lid,blink,bg=[None]):
    WW,HH=360,300
    if bg[0] is None:
        s=Pane(WW,HH); x,y=s.xx,s.yy; hz=206
        s.tone(y<HH,np.clip(y/hz,0,1)**1.4,['070a24','101440','1e1e5c','3a2c78','6c3c84','a8506c','dc7850'],1.1); s.stars(110,100,seed=12)
        # the light behind her, low and enormous
        s.glow(182,132,150,'c8607c',.6); s.glow(182,132,122,'f0a070',.75); s.glow(182,132,92,'fcd49c',.85); s.glow(182,132,60,'fff0c8',.7)
        for f,p,sd in((lambda q:hz-9*np.sin(q*.02+1)-4*np.sin(q*.05),['241c4c','34285c','4c3468'],2),(lambda q:hz+16-8*np.sin(q*.016+2.4),['120e30','1c1640','2a2052'],5)): y0=f(x); m=y>=y0; s.tone(m,np.clip(.9-(y-y0)/30+(vnoise(x/9,y/3,sd)-.5)*.4,0,1),p)
        s.glow(36,166,34,'fcd49c',.6); tower(s,36,213,160,5,lit=1); s.glow(36,168,8,'fffbe0',1.)
        y0=250+4*np.sin(x*.02); m=y>=y0; s.tone(m,np.clip(.62-(y-y0)/60+(vnoise(x/14,y/5,7)-.5)*.6,0,1),['06060f','0c0c1c','141630','1e2140']); q=random.Random(3)
        for i in range(120): X,Y=q.uniform(0,WW),q.uniform(254,HH); [s.dot(int(X+a),int(Y+b),'2a3058') for a,b in((0,0),(-1,-1),(1,-1),(0,-2))]
        bg[0]=s.a.copy()
    s=Pane(WW,HH); s.a[...]=bg[0]; x,y=s.xx,s.yy
    a,D=demon(t,look,lid,blink)
    # the dark round her, thick near and thinner out, breathing
    DD=np.full((HH,WW),99.,np.float32); ox,oy=0,0; h=min(HH-0,H); DD[0:h,ox:ox+W]=D[:h]
    r=8+1.6*math.sin(TAU*t); k=((1-np.clip(DD,0,99)/r)*.6>s.B)&(DD>0); s.a[k]=(10,6,22,255)
    # shadow at her feet, running at you
    d=np.hypot((x-182)/104,(y-284)/12); s.a[((1-d)*1.5>s.B)]=(4,3,10,255)
    b=Image.fromarray(s.a); b.alpha_composite(Image.fromarray(a),(ox,oy)); s.a[...]=np.asarray(b)
    # bits of her, going up
    for i in range(34):
        u=(t+i*.618)%1; X=182+math.sin(i*2.4)*(60+30*u)+math.sin(TAU*(t+i*.3))*4; Y=276-u*150-(i%5)*8; n=2 if u<.4 else 1
        if u<.9: s.a[max(0,int(Y)):int(Y)+n,int(X):int(X)+n]=(6,4,14,255)
    s.shadow(58,284,13,3,170); small(s,58,283,'her',0,'idle')
    return s.im().convert('RGB')
if __name__=='__main__':
    N=36; F=[]
    for i in range(N):
        t=i/N; look=(-4.2,2.2) if i<15 else (3.6,-.4) if i<24 else (0,3.0); 
        if 15<=i<16: look=(-1,1)
        lid=0; blink=False
        if i in(29,31): lid=.72
        if i==30: blink=True
        F.append(scene(t,look,lid,blink))
    F[4].resize((1440,1200),0).save('/tmp/d2.png')
    pal_=F[0].quantize(96,dither=0); G=[f.quantize(palette=pal_,dither=0) for f in F]
    G=[g.resize((g.width*3,g.height*3),0) for g in G]; G[0].save('/tmp/d2.gif',save_all=True,append_images=G[1:],duration=95,loop=0,optimize=False,disposal=1)
    S=Image.new('RGB',(360*3,300*2)); [S.paste(F[k],(j%3*360,j//3*300)) for j,k in enumerate((0,6,12,18,24,31))]; S.save('/tmp/d2s.png')
    import os; print(os.path.getsize('/tmp/d2.gif')//1024,'KB')
