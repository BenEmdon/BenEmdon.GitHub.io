# The Wardens: fired clay and brass, thrown on a wheel a very long time ago to look after a light. Each one is a pot that got up.
import sys; sys.path.insert(0,'/home/claude/work/map')
from clay import *
CL=pal('0a0e1a','1e2a40','34465f','4e6480','7388a4','a8bccf'); CD=pal('080b14','182234','28374c','3c4e68','586c88'); BR=pal('070a12','161e2e','2a364a','46566e','7c90a8'); GN=CD; GL=CL
LF=pal('0c1c1c','1c3c34','2c5c48','44805c','78a878'); DK=pal('04050a','080a12','0e1220')
C3=(-.05,.32,.68,.93); PH=[0.]
def blue(k=0): # what runs in them: it swells and sinks, and it starts from the middle
    v=round((.5+.5*math.cos(math.tau*(PH[0]-k)))*5)/5 if PH[0] is not None else -.12; A=[hx(q) for q in('0a1838','123c84','1c64c0','3494ec')]; B=[hx(q) for q in('123c84','2c88ec','74ccff','e8fcff')]; return [tuple(int(a+(b-a)*v) for a,b in zip(p,q)) for p,q in zip(A,B)]
WEE=False # at the size of the map: the same pot, with the small things left off
def lamp(c,x,y,r,on=1,side=None): # an eye: a slit under a heavy brow, and the red in it
    c.n=getattr(c,'n',0)+1; sd=side if side is not None else (-1 if c.n%2 else 1)
    P=lambda k:[(x-sd*r*1.25*k,y+r*.55*k),(x-sd*r*.2*k,y+r*.75*k),(x+sd*r*1.3*k,y-r*.1*k),(x+sd*r*1.3*k,y-r*.8*k),(x-sd*r*1.2*k,y+r*.0*k)]
    if on: c.shape(P(1.6),pal('3c0810','5c0c14'),raw=True,line=False,clip=c.a[...,3]>0)
    c.shape(P(1.15),pal('8c1018','e82c24','ff6c3c','ffd0a0') if on else DK,raw=True,line=False,R=r,cuts=(.2,.86))
def hoop(c,m,x0,x1,y,h=4,sag=2.6,rivets=5): # a brass band round a belly
    if WEE: P=[(x0,y+h*.5),((x0+x1)/2,y+h*.5+sag),(x1,y+h*.5)]; return c.ink(P,BR[4],h*.7,m)
    P=[(x0,y),((x0+x1)/2,y+sag),(x1,y)]; Q=[(x1,y+h),((x0+x1)/2,y+h+sag),(x0,y+h)]
    c.shape(curve(P)+curve(Q),BR,raw=True,clip=m,R=h*.7,cuts=(-.15,.3,.85)); b=c.last
    for i in range(rivets): t=(i+.5)/rivets; x=x0+(x1-x0)*t; c.dot(*map(int,c.T([(x,y+h*.45+sag*(1-(2*t-1)**2)*.75)])[0]),BR[4],b)
def crack(c,m,P,staples=()): # where it's split, the blue shows
    B=blue(.35); c.ink([(x+1,y) for x,y in P],B[0],1 if WEE else 2.4,m); c.ink(P,B[2],1,m)
def band(c,m,x0,x1,y,sag,n,col=None,h=4): # a row of cells let into it, lighting one after another
    f=lambda t:(x0+(x1-x0)*t,y+sag*(1-(2*t-1)**2))
    if WEE: B=blue(0); c.ink([f(i/12) for i in range(13)],DK[1],2.4,m); return c.ink([f(i/12) for i in range(1,12)],B[2],1.2,m)
    c.ink([(a,b+h*.5+1) for a,b in(f(i/16) for i in range(17))],DK[0],h+3,m)
    for i in range(n): B=blue(abs((i+.5)/n-.5)*.8); a,b=f((i+.5)/n); w=(x1-x0)/n*.33; c.shape([(a-w,b+.4),(a+w,b+.4),(a+w,b+h+1),(a-w,b+h+1)],[B[0],B[1],B[2],B[3]],raw=True,line=False,clip=m,R=3,cuts=(.1,.8))
def core(c,x,y,rx,ry,clip=None): # and the big one, where a heart would go
    B=blue(0); c.ball(x,y,rx+3,ry+3,BR,cuts=C3,clip=clip); c.ball(x,y,rx,ry,[B[0],B[1],B[2],B[3]],line=False,cuts=(-.1,.62),clip=clip,R=max(rx,ry)); 
    if not WEE: m_=c.last; [c.ink([(x-rx,y+q*ry),(x+rx,y+q*ry)],BR[0],1.6,m_) for q in(-.36,.36)]
def key(c,x,y,ang=0,k=1): # the key in its back. It turns, a tooth at a time
    if WEE: c.limb([(x-9*k,y),(x,y)],1.8*k,BR,line=False); return c.ball(x+2*k,y,3*k,9*k,BR,line=False)
    c.limb([(x-7*k,y),(x,y)],1.6*k,BR,cuts=C3); a=math.cos(ang)
    for s in(-1,1): c.ball(x+1.4*k,y+s*(5.4*k)*max(.35,abs(a)),2.8*k,5*k*max(.35,abs(a)),BR,cuts=C3); c.ball(x+1.4*k,y+s*5.6*k*max(.35,abs(a)),1.1*k,2.2*k*max(.35,abs(a)),DK,line=False)
def rings(c,pts,r,p=CL,n=4): # an arm or a leg: cups threaded on a rod
    c.limb(pts,1.8,BR,cuts=C3); q=curve(pts) if len(pts)>2 else [(pts[0][0]+(pts[1][0]-pts[0][0])*i/20,pts[0][1]+(pts[1][1]-pts[0][1])*i/20) for i in range(21)]
    for i in range(n):
        j=int((i+.25)/n*(len(q)-1)); l=int((i+.95)/n*(len(q)-1)); a,b=q[j],q[l]; R=r[0]+(r[1]-r[0])*i/max(1,n-1) if isinstance(r,tuple) else r; dx,dy=b[0]-a[0],b[1]-a[1]; d=math.hypot(dx,dy) or 1; nx,ny=-dy/d,dx/d
        c.shape([(a[0]+nx*R*.72,a[1]+ny*R*.72),(a[0]-nx*R*.72,a[1]-ny*R*.72),(b[0]-nx*R,b[1]-ny*R),(b[0]+dx/d*R*.35,b[1]+dy/d*R*.35),(b[0]+nx*R,b[1]+ny*R)],p,R=R*.9,cuts=C3)
def sprig(c,x,y,L=((-8,-10),(-2,-15),(6,-12)),r=3.2):
    if WEE:
        for a,b in L: c.limb([(x,y),(x+a*1.3,y+b*1.2)],[1.4,2.6],[LF[0],LF[2],LF[3],LF[4]],line=False,bias=.1)
        return
    for a,b in L: c.ink([(x,y),(x+a*.3,y+b*.6),(x+a,y+b)],LF[1],1.6)
    for a,b in L:
        d=math.atan2(b,a)
        for t,s in((.6,1),(.7,-1),(1,0)): px,py=x+a*t*(.6 if t<.8 else .95),y+b*t; g=d+s*1.0; q=(px+math.cos(g)*r,py+math.sin(g)*r); c.shape([(px,py),(q[0]-math.sin(g)*r*.62,q[1]+math.cos(g)*r*.62),(px+math.cos(g)*r*2.3,py+math.sin(g)*r*2.3),(q[0]+math.sin(g)*r*.62,q[1]-math.cos(g)*r*.62)],[LF[0],LF[2],LF[3],LF[4]],R=2.4,cuts=(.35,.9),bias=.1)
def foot(c,x,y,w=9,p=CL):
    c.shape([(x-w,y),(x-w-2,y-3),(x-w+2,y-8),(x+w-3,y-9),(x+w,y-3),(x+w,y)],p,R=6,cuts=C3); c.ink([(x-w-1,y-3),(x-1,y-2.4),(x+w,y-3)],p[1],1,c.last)
def mitt(c,x,y,r=6,s=-1,open_=0): # a brass hand: a palm, a thumb, three thick fingers
    if WEE: return c.ball(x,y+r*.4,r*1.05,r*1.25,BR,line=False,cuts=(-.3,.3,.8))
    c.ball(x,y,r,r*.92,BR,cuts=C3)
    for i in(-1,0,1): c.limb([(x+i*r*.62,y+r*.4),(x+i*r*.78+s*open_,y+r*1.5)],r*.3,BR,cuts=C3)
    c.limb([(x+s*r*.7,y-r*.1),(x+s*r*1.25,y+r*.8)],r*.32,BR,cuts=C3)
def tree(c,x,y,k=1): # a small one, bent by the wind up there
    c.limb([(x,y),(x+2*k,y-8*k),(x-2*k,y-15*k)],[2.4*k,1.6*k,1.2*k],pal('241410','54341c','84542c','b48048'))
    for a,b,r in((6,-17,7),(-9,-18,7.4),(-1,-24,8.6)): c.ball(x+a*k,y+b*k,r*k,r*.8*k,LF,cuts=(-.1,.3,.72),R=6*k)
    for a,b in((-10,-22),(-3,-29),(3,-26),(7,-20),(-5,-19),(1,-21)): c.cells(['.x','x.'],x+a*k,y+b*k,dict(x=LF[4]))
# ---- 1: the Keeper. A storage jar with a lid, and what looks out from under the lid
def keeper(ph=0,W=100,H=104,on=1):
    PH[0]=ph
    c=Clay(W,H); w=math.sin(ph*math.tau); cx,by=50,96; u=w*.7
    rings(c,[(70,48+u),(80,60+u),(78,74+u)],(6,7),CD,3); mitt(c,78,80+u,6,1)
    key(c,85,50+u,ph*math.tau)
    foot(c,cx-13,by); foot(c,cx+13,by,9,CD)
    c.shape([(cx-14,24+u),(cx+14,24+u),(cx+17,30+u),(cx+27,42+u),(cx+29,56+u),(cx+22,74+u),(cx+14,88),(cx-14,88),(cx-22,74+u),(cx-29,56+u),(cx-27,42+u),(cx-17,30+u)],CL,R=26,cuts=C3); m=c.last
    band(c,m,cx-28,cx+28,39+u,3,11); hoop(c,m,cx-30,cx+30,32+u); hoop(c,m,cx-30,cx+30,66+u)
    core(c,cx-3,57+u,7,7,m)
    crack(c,m,[(cx-8,72+u),(cx-12,78+u),(cx-7,82+u),(cx-10,88)],((cx-10,75+u,20),(cx-9,83+u,-10)))
    # neck of the jar, dark inside, and the eyes in it
    c.ball(cx-1,24+u,17,6,CL,cuts=C3); c.ball(cx-1,23+u,14.4,4.6,DK)
    lift=2+w*1.2; c.shape([(cx-14,23+u),(cx-13,13+u-lift),(cx+11,13+u-lift),(cx+12,23+u),(cx-1,27+u)],DK,raw=True,line=False)
    lamp(c,cx-9,19+u-lift*.4,3.6,on,-1); lamp(c,cx+4,19+u-lift*.4,3.6,on,1)
    c.shape([(cx-18,13+u-lift),(cx-15,7+u-lift),(cx-7,2+u-lift),(cx+5,2+u-lift),(cx+13,7+u-lift),(cx+16,13+u-lift),(cx-1,17+u-lift)],CL,R=11,cuts=C3); l=c.last; c.ball(cx-1,1+u-lift,3.4,2.6,BR,cuts=C3)
    sprig(c,cx+15,30+u,((9,-11),(15,-3),(2,-15)),3.6)
    rings(c,[(26,48+u),(14,60+u),(17,76+u)],(6.4,7.6),CL,3); mitt(c,17,83+u,6.6,-1)
    c.outline('140a10'); return c
# ---- 2: the Lookout. Four pots high, one wheel, and a lantern that goes round. It sees furthest
def lookout(ph=0,W=84,H=134,on=1,turn=0):
    PH[0]=ph
    c=Clay(W,H); w=math.sin(ph*math.tau); cx=44; u=w*.6; by=126
    c.ball(cx+2,by-9,12,12,BR,cuts=C3); c.ball(cx+2,by-9,8,8,CD,cuts=C3); c.ball(cx+2,by-9,2.4,2.4,BR); [c.ink([(cx+2+3*math.cos(a+ph*6.28),by-9+3*math.sin(a+ph*6.28)),(cx+2+7*math.cos(a+ph*6.28),by-9+7*math.sin(a+ph*6.28))],CL[0]) for a in(0,1.05,2.1,3.14,4.19,5.24)]
    c.shape([(cx-7,by-22),(cx+10,by-22),(cx+8,by-7),(cx+4,by-7),(cx+4,by-14),(cx-2,by-14),(cx-2,by-7),(cx-5,by-7)],BR,raw=True,R=4,cuts=C3)
    def pot(y,h,r0,r1,r2,p,dx=0): c.shape([(cx+dx-r0,y+u),(cx+dx+r0,y+u),(cx+dx+r1,y+h*.38+u),(cx+dx+r2,y+h+u),(cx+dx-r2,y+h+u),(cx+dx-r1,y+h*.38+u)],p,R=r1*.95,cuts=C3); return c.last
    m=pot(78,28,11,21,10,CL,0); band(c,m,cx-22,cx+22,86+u,3,9); hoop(c,m,cx-20,cx+20,97+u,3,2,4); crack(c,m,[(cx+10,78+u),(cx+14,86+u),(cx+9,92+u),(cx+13,100+u)],((cx+13,84+u,5),(cx+11,91+u,-10)))
    m=pot(56,24,8,15,9,GL,1); core(c,cx-1,68+u,5.4,5.4,m)
    m=pot(38,20,6,11,6,CL,0); hoop(c,m,cx-12,cx+12,44+u,3,1.6,3)
    # short arms, folded behind it like a sentry's
    rings(c,[(cx+17,84+u),(cx+27,92+u),(cx+21,102+u)],(4.2,5),CD,3); rings(c,[(cx-17,84+u),(cx-28,92+u),(cx-20,103+u)],(4.6,5.2),CL,3); mitt(c,cx-18,107+u,4.4,1)
    # the lantern
    c.shape([(cx-15,37+u),(cx+15,37+u),(cx+13,41+u),(cx-13,41+u)],BR,raw=True,R=3,cuts=C3)
    c.shape([(cx-12,17+u),(cx+12,17+u),(cx+14,37+u),(cx-14,37+u)],pal('08060c','14080c','2c0a10','5c0c14') if on else DK,raw=True,R=12,cuts=(-.2,.6)); m=c.last
    lamp(c,cx-6.4,27+u,4.4,on,-1); lamp(c,cx+6.4,27+u,4.4,on,1)
    for x in(-13,13): c.ink([(cx+x*.88,17+u),(cx+x,37+u)],BR[2],2,None); c.ink([(cx+x*.88-1,18+u),(cx+x-1,36+u)],BR[3],1)
    c.shape([(cx-19,17+u),(cx-12,10+u),(cx-4,4+u),(cx+4,4+u),(cx+12,10+u),(cx+19,17+u),(cx,20+u)],CL,R=9,cuts=C3); l=c.last; c.ball(cx,2.6+u,3,2.6,BR,cuts=C3)
    # shutters over three of the panes: the open one is the way it looks
    c.shape([(cx-13,16+u),(cx-25,13+u),(cx-26,31+u),(cx-15,37+u)],BR,raw=True,R=4,cuts=(-.3,.2,.7)); [c.ink([(cx-24,y+u),(cx-15,y+2.4+u)],BR[1],1,c.last) for y in(17,21,25,29)]
    c.outline('140a10'); return c
# ---- 3: the Bell. A pot upside down on two feet. Hit it and everybody knows
def bell(ph=0,W=60,H=58,on=1):
    PH[0]=ph
    c=Clay(W,H); w=math.sin(ph*math.tau); cx=30; by=52; u=w*.8
    foot(c,cx-8,by,6); foot(c,cx+9,by,6,CD)
    c.pose(rot=w*2.4,cx=cx,cy=12)
    c.limb([(cx,36),(cx,47)],1.4,BR); c.ball(cx,46,3.4,3.4,BR,cuts=C3)
    c.shape([(cx-6,8),(cx+6,8),(cx+14,16),(cx+18,30),(cx+24,42),(cx,46),(cx-24,42),(cx-18,30),(cx-14,16)],CL,R=20,cuts=C3); m=c.last
    band(c,m,cx-24,cx+24,31,3,10); hoop(c,m,cx-26,cx+26,40,3.4,2.4,6)
    c.shape([(cx-14,19),(cx+6,19),(cx+7,28),(cx-15,28)],DK,R=3,clip=m); lamp(c,cx-9.4,24,2.9,on,-1); lamp(c,cx+2,24,2.9,on,1)
    crack(c,m,[(cx+13,14),(cx+10,20),(cx+15,25),(cx+12,31)],((cx+12.4,19,0),(cx+13,26,10)))
    c.ball(cx,6,4.4,3.6,BR,cuts=C3); c.ball(cx,5.6,1.8,1.4,DK);
    c.pose()
    c.outline('140a10'); return c
# ---- 4: the Door. An oven with its doors shut. What it guards is inside it, and so is the fire
def door(ph=0,W=124,H=136,on=1):
    PH[0]=ph
    c=Clay(W,H,0,24); w=math.sin(ph*math.tau); cx=62; by=106; u=w*.6
    key(c,111,44+u,ph*math.tau,1.1)
    rings(c,[(98,36+u),(110,54+u),(106,78+u)],(8.4,10),CD,3); mitt(c,106,88+u,8,1)
    foot(c,cx-20,by,12); foot(c,cx+20,by,12,CD)
    c.shape([(cx-38,98),(cx-40,52+u),(cx-36,30+u),(cx-20,17+u),(cx,13+u),(cx+20,17+u),(cx+36,30+u),(cx+40,52+u),(cx+38,98)],CL,R=22,cuts=C3); m=c.last
    # bricks, as many as it needs and no more
    for y,o in((40,0),(56,5),(72,0),(88,5)):
        for s in(-1,1): c.ink([(cx+s*41,y+u),(cx+s*25,y+u)],CL[1],1,m); c.ink([(cx+s*(33-o),y+u),(cx+s*(33-o),y+16+u)],CL[1],1,m)
    for a in(-60,-36,-12,12,36,60): t=math.radians(a-90); c.ink([(cx+26*math.cos(t),48+30*math.sin(t)+u),(cx+44*math.cos(t),50+40*math.sin(t)+u)],CL[1],1,m)
    # the arch and its two brass doors
    A=lambda r,g:[(cx-r,98-g),(cx-r,48+u)]+[(cx-r*math.cos(i*math.pi/10),48-r*1.02*math.sin(i*math.pi/10)+u) for i in range(1,10)]+[(cx+r,48+u),(cx+r,98-g)]
    c.shape(A(27,0),CD,raw=True,R=4,cuts=C3); c.shape(A(23,2),BR,raw=True,R=6,cuts=(-.4,.52,.95)); d=c.last
    c.ink([(cx,24+u),(cx,97)],BR[1],1.6,d)
    for y in(() if WEE else (60,84)): c.shape([(cx-23,y),(cx+23,y),(cx+23,y+4),(cx-23,y+4)],BR,raw=True,R=2,clip=d,cuts=C3)
    for x in(-15,-6,6,15):
        for y in(62,86): c.dot(int(cx+x),y+c.o[1],BR[4],d)
    pass
    for sd in(-1,1): c.shape([(cx+sd*11-8,50+u),(cx+sd*11-8,38+u),(cx+sd*11+8,38+u),(cx+sd*11+8,50+u)],DK,raw=True,R=3); lamp(c,cx+sd*11,45+u,5.4,on,sd)
    core(c,cx,72,8,8)
    if on: [c.dot(int(cx+q),96+c.o[1],blue(abs(q)/60)[3],d) or c.dot(int(cx+q),95+c.o[1],blue(abs(q)/60)[2],d) for q in range(-20,21) if (q*7)%5<3]
    crack(c,m,[(cx+28,22+u),(cx+31,30+u),(cx+27,36+u),(cx+33,44+u)],((cx+30,28+u,10),(cx+30,38+u,-10)))
    # a chimney, and the tree that's had it since
    c.shape([(cx+6,18+u),(cx+8,6+u),(cx+22,6+u),(cx+25,20+u)],CD,raw=True,R=8,cuts=C3); c.ball(cx+15,6+u,8.4,3,CD,cuts=C3); c.ball(cx+15,5.4+u,6,1.8,DK,line=False)
    rings(c,[(26,36+u),(12,54+u),(16,80+u)],(9,10.6),CL,3); mitt(c,16,90+u,8.6,-1)
    c.outline('140a10'); return c
# ---- the First Warden: the kiln all the others were fired in. Somebody's sitting in it
def first(ph=0,W=212,H=208,who=True,on=1):
    PH[0]=ph
    c=Clay(W,H,0,26); w=math.sin(ph*math.tau); cx=106; by=176; u=w*.8
    ST=pal('1c1a20','403c44','6c6468','9c9088','c8b8a4')
    key(c,190,62+u,ph*math.tau,2)
    # the arm somebody made it afterwards: brass, struts and bolts
    P=[(158,54+u),(186,78+u),(180,118+u)]; c.limb(P,5,BR,cuts=C3)
    for a,b in(((164,52),(190,72)),((158,62),(178,84)),((190,84),(186,114)),((176,88),(174,114))): c.limb([(a[0],a[1]+u),(b[0],b[1]+u)],2.2,BR,cuts=C3)
    for x,y,r in((160,54,9),(186,78,8),(180,118,8)): c.ball(x,y+u,r,r,BR,cuts=C3); c.ball(x,y+u,r*.4,r*.4,DK,line=False)
    for a in(-12,-2,8): c.limb([(180+a*.7,122+u),(180+a*1.2,136+u),(178+a*.8,148+u)],[3.6,3,2],BR,cuts=C3)
    foot(c,cx-32,by,22); foot(c,cx+34,by,22,CD)
    # body: a bottle kiln, wide as a room
    c.shape([(cx-54,166),(cx-62,124+u),(cx-60,88+u),(cx-48,58+u),(cx-30,42+u),(cx+30,42+u),(cx+48,58+u),(cx+60,88+u),(cx+62,124+u),(cx+54,166)],CL,R=38,cuts=C3); m=c.last
    for i,y in enumerate((64,78,92,106,120,134,148)):
        o=(i%2)*9
        for s in(-1,1):
            c.ink([(cx+s*64,y+u),(cx+s*37,y+2+u)],CL[1],1,m)
            for x in(38+o,56+o): c.ink([(cx+s*x,y+u+1),(cx+s*x,y+14+u)],CL[1],1,m)
    hoop(c,m,cx-64,cx+64,140+u,8,7,14); band(c,m,cx-62,cx+62,50+u,7,17,h=6)
    core(c,cx-49,104+u,7,8,m)
    crack(c,m,[(cx+40,56+u),(cx+46,68+u),(cx+40,80+u),(cx+50,94+u),(cx+45,108+u),(cx+54,124+u)],((cx+44,64+u,10),(cx+42,77+u,-15),(cx+48,92+u,5),(cx+47,108+u,10)))
    MO=pal('101c1c','1c3430','2c4c40','447058','6c9474'); c.shape([(cx-52,168),(cx-62,150),(cx-54,146),(cx-46,154),(cx-36,150),(cx-28,158),(cx-16,157),(cx-10,168)],MO,R=6,clip=m,cuts=(.05,.4,.85),tex=lambda x,y:((x+y)%2)*.35-.17,line=False); [c.shape([(cx+x,y-3),(cx+x+3,y),(cx+x,y+5,1),(cx+x-3,y)],MO,R=3,clip=m,line=False,cuts=(.05,.4,.85)) for x,y in((-57,143),(-40,149),(-22,154),(47,60+u),(38,53+u))]
    # the oven window, and the seat inside
    A=lambda r,g:[(cx-r,132-g+u),(cx-r,92+u)]+[(cx-r*math.cos(i*math.pi/12),92-r*1.04*math.sin(i*math.pi/12)+u) for i in range(1,12)]+[(cx+r,92+u),(cx+r,132-g+u)]
    c.shape(A(35,0),BR,raw=True,R=5,cuts=C3); c.shape(A(29,4),pal('0c0810','1c1018','34182a','5c2c30'),raw=True,R=26,cuts=(.55,.8)); g=c.last
    if who:
        I=gloam(ph,seat=True); a=I.a; h,wd=a.shape[:2]; ox,oy=cx-wd//2-1,int(128+26-h+34+round(u)); k=a[...,3]>0; yy,xx=np.nonzero(k); v=(yy+oy<c.h)&(xx+ox<c.w); yy,xx=yy[v],xx[v]; q=g[yy+oy,xx+ox]; c.a[yy[q]+oy,xx[q]+ox]=a[yy[q],xx[q]]
        for s in(-1,1): c.limb([(cx+s*18,128+u),(cx+s*(16+w*2*s),110+u)],1.6,BR,cuts=C3); c.ball(cx+s*(16+w*2*s),108+u,3,3,pal('123c84','1c64c0','74ccff','e8fcff'),cuts=C3)
    for x in(-20,20): c.ink([(cx+x,62+u+abs(x)*.3),(cx+x,128+u)],BR[0],2.6,g); c.ink([(cx+x-.6,62+u+abs(x)*.3),(cx+x-.6,128+u)],BR[3],1.2,g)
    c.shape([(cx-40,126+u),(cx+40,126+u),(cx+42,134+u),(cx-42,134+u)],BR,raw=True,R=5,cuts=C3)
    # shoulders: a chimney each, one with the tree
    for s in(-1,1): x=cx+s*50; c.shape([(x-14,58+u),(x-11,32+u),(x+11,32+u),(x+14,58+u)],CD if s>0 else CL,raw=True,R=11,cuts=C3); hoop(c,c.last,x-14,x+14,46+u,4,2,4); c.ball(x,32+u,12.6,4.6,CD if s>0 else CL,cuts=C3); c.ball(x,31+u,9,2.8,DK,line=False)
    # head: a lid over a ring of windows, and nine candles, out
    c.shape([(cx-24,46+u),(cx-26,30+u),(cx+26,30+u),(cx+24,46+u),(cx,52+u)],CD,R=14,cuts=C3); c.shape([(cx-21,42+u),(cx-22,31+u),(cx+22,31+u),(cx+21,42+u),(cx,46+u)],DK,raw=True,line=False); 
    lamp(c,cx-11,40+u,6,on,-1); lamp(c,cx+11,40+u,6,on,1)
    c.shape([(cx-33,31+u),(cx-29,20+u),(cx-14,12+u),(cx+14,12+u),(cx+29,20+u),(cx+33,31+u),(cx,37+u)],CL,R=16,cuts=C3); l=c.last; hoop(c,l,cx-33,cx+33,24+u,5,5,9)
    for i,(x,h) in enumerate(((-24,8),(-16,12),(-8,9),(0,15),(8,7),(16,11),(24,8))):
        y=20-(1-(x/30)**2)*8+u; c.shape([(cx+x-2.6,y),(cx+x-2.6,y-h),(cx+x+2.6,y-h-1),(cx+x+2.6,y)],pal('3c2c34','a89480','d8c8a8','f8f0d8'),raw=True,R=3,cuts=(-.1,.5)); c.ink([(cx+x,y-h),(cx+x+.6,y-h-2.6)],'1c1218',1)
    # its own arm: five cups and a fist like a millstone
    rings(c,[(56,60+u),(26,84+u),(24,122+u)],(14,17),CL,4); c.ball(25,140+u,17,15,BR,cuts=C3)
    for i in range(4): c.limb([(14+i*7.4,144+u),(13+i*7.6,155+u)],4,BR,cuts=C3)
    c.limb([(38,136+u),(43,146+u)],4.2,BR,cuts=C3)
    c.outline('140a10'); return c
from wizard import gloam
def wee(fn,k=.42,**a): # the map's copy
    global Clay,WEE; was=Clay
    class K(was):
        def __init__(s,w,h,*q,**o): super().__init__(int(w*k)+2,int(h*k)+2,*q,**o); s.k=k
        def dot(s,*q,**o):
            if getattr(s,'in_',0): super().dot(*q,**o)
        def ink(s,*q,**o): s.in_=1; super().ink(*q,**o); s.in_=0
    import wizard; Clay,WEE=K,True; wizard.Clay=K
    try: return fn(**a).im()
    finally: Clay,WEE=was,False; wizard.Clay=was
if __name__=='__main__':
    ims=[f().im() for f in(keeper,lookout,bell,door)]; W=sum(i.width+6 for i in ims); S=Image.new('RGBA',(W,360),(96,104,132,255)); x=0
    for i in ims: S.alpha_composite(i,(x,138-i.height)); x+=i.width+6
    S.alpha_composite(first().im(),(0,150)); S.alpha_composite(gloam().im(),(220,254)); S.alpha_composite(gloam(cast=1).im(),(290,254))
    S.resize((W*4,1440),0).convert('RGB').save('/tmp/wd.png'); print(W)
