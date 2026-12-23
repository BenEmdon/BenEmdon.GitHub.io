# The three designs that were picked, able to move: the Undertow, Lord Umber, the Pond Man. Same dots, same shapes as newboss.py's A drawings.
from newboss import *
import newboss
def turn(cx,cy,ox,oy,deg):
    """moves a point with whatever it's fixed to: turned round (cx,cy), then carried by (ox,oy)"""
    c,s=math.cos(math.radians(deg)),math.sin(math.radians(deg))
    return lambda x,y,z=0:(cx+(x-cx)*c-(y-cy)*s+ox,cy+(x-cx)*s+(y-cy)*c+oy,z)
def still(f): f.lean=f.hop=f.fwd=0; f.sq=0; f.sx=f.sy=1; return f
def undertow(ph=0,act='idle',d=-1,k=1.):
    """it holds up a light, and waits for somebody to come and see"""
    f=still(B(262,166,ph,act,d,foot=22) if k==1. else Fig(196,156,ph,act,d,foot=22,k=k)); L=f.limb; wee_=k<.5; f.b.least=3 if wee_ else f.b.least; w,c=math.sin(ph*math.tau),math.cos(ph*math.tau); i=int(ph*4+.01)%4
    ox,oy,rt,j,lure,glow,wave=2.4*w,1.4*c,1.6*w,.92+.08*c,3*c,1.,0
    if act=='wind': ox,oy,rt,j,lure,glow=-19,8+2*w,13,.34,-7,1.25
    if act=='attack': ox,oy,rt,j,lure,glow=[(-10,6,6,.8,-8,1.1),(27,-25,-18,1.25,-22,1.),(31,-31,-22,.25,16,1.),(12,-10,-8,.6,6,1.)][i]
    if act=='hurt': ox,oy,rt,j,lure,glow=-17+2*w,3,21,.8,20,.7
    if act=='trick': k=int(ph*3+.01)%3; ox,oy,rt,j,lure,glow=[(-3,-5,5,.3,-6,1.2),(3,-9,1,.2,6,1.7),(2,-4,0,.4,0,1.35)][k]
    if act=='ult': ox,oy,rt,j,lure,glow,wave=[(-6,-14,8,.4,-4,1.2,34),(-4,8,12,1.25,-8,1.4,82),(4,9,5,1.3,6,1.5,108),(6,2,0,.9,8,1.2,66)][i]
    hd=turn(8,92,ox,oy,rt); jw=lambda x,y,z=0:hd(*turn(8,84,0,0,(1-j)*27)(x,y,z)); he=lambda x,y,z,r,rz=0:f.ell(*hd(x,y,z),r,rz=rz+rt)
    at=lambda x,y,z,k:(x+ox*k,y+oy*k,z)
    if wave: # the whole pool stands up behind it
        for n_,(x,m_,z) in enumerate(((58,.62,-40),(-22,1.,-46),(-84,.78,-36))): # three breakers, each curling over
            H=wave*m_; q=3*math.sin(ph*6.28+n_); P=[(x-14,-8,z),(x-12,H*.45,z),(x-3+q,H*.8,z),(x+12+q,H,z+3),(x+29+q,H*.98,z+6),(x+41+q,H*.8,z+8),(x+38+q,H*.66,z+8)]; r=min(1,.45+H/110)
            f.add(skin(join(6,L(P,[27*r,20*r,15*r,11*r,8*r,5*r,2]),L([(x-34,-8,z),(x-20,H*.4,z)],[18*r,8*r])),lambda P,x=x:1.1*np.sin((P[:,0]*f.d-x)*.42-P[:,1]*.16)),SEA,800+n_*2)
            f.add(skin(L([(x-16+q,H*.86,z+6),(x-2+q,H+7*r,z+8),(x+14+q,H+11*r,z+10),(x+31+q,H+7*r,z+12),(x+45+q,H*.82,z+13),(x+41+q,H*.6,z+13)],[1.6,4.4*r,6*r,6*r,5*r,2]),lambda P:2.*noise(P,.27,4)),WHITE,801+n_*2)
    f.add(L([(-46,-4,-10),(-58,16+c,-12),(-72,18+c,-12),(-82,-4,-12)],[10,10,8.6,7]),EEL,10); f.add(sheet(f,[(-50,20+c),(-56,32+c),(-60,27+c),(-66,35+c),(-70,27+c),(-77,29+c),(-78,16),(-64,20)],-12,.6),FIN,11)
    t_=turn(52,4,0,0,-6*w+(16 if act in('wind','trick') else 0)); f.add(L([(52,-4,-14),t_(56,10,-14),t_(52,24,-14)],[5,4,2.4]),EEL,12); f.add(sheet(f,[t_(*p)[:2] for p in((52,20),(44,32),(37,44),(48,40),(52,46),(56,39),(67,42),(60,30),(55,20))],-14,.6),FIN,13)
    fin=[(-40,14,0),(-62,22,0),(-54,30,.05),(-68,42,.12),(-57,47,.18),(-66,64,.35),(-52,65,.38),(-54,83,.6),(-40,80,.6),(-38,97,.8),(-26,91,.8),(-18,104,.95),(-10,96,.95),(2,103,1),(2,90,1),(-20,78,.62),(-34,60,.35),(-40,36,.1)]; f.add(sheet(f,[at(x,y,0,k)[:2] for x,y,k in fin],0,.7),FIN,14)
    N=[(-16,-4,2,0),(-30,18,2,0),(-38,42,0,.13),(-30,68,0,.42),(-12,86,0,.78),(8,92,2,1)]
    f.add(join(5,L([at(*p) for p in N],[19,18,15.5,13.5,13,13]),he(16,95,2,(20,13,14)),he(30,92,3,(16,8,11.5))),EEL,20)
    f.add(L([at(*p) for p in((-2,-4,9,0),(-15,18,10,0),(-24,42,8,.13),(-18,63,8,.42),(-3,77,7,.8))],[12,11.4,9.6,8.4,7]),PALEB,21)
    for x0,y0,x1,y1,k in((-26,14,-3,10,0),(-29,24,-9,20,.03),(-32,34,-14,31,.08),(-33,44,-15,42,.15),(-31,54,-13,54,.28),(-26,63,-9,65,.42),(-19,71,-5,74,.6)): f.b.mark([f.p(*at(x0,y0,0,k)),f.p(*at((x0+x1)/2,(y0+y1)/2-2.4,0,k)),f.p(*at(x1,y1,0,k))],21,-1)
    f.add(join(3,he(10,80,2,(13,8,11)),L([jw(10,76,3),jw(26,64,4),jw(42,63,5)],[8,5.6,2.6])),EEL,22); f.add(L([jw(12,82,8),jw(26,71.4,9),jw(40,67,8)],[5,4,1.6]),MAW,23); f.add(L([hd(8,84,7),hd(24,83,8),hd(40,87,7)],[4,4,2]),MAW,24)
    for n_,(x,l) in enumerate(((44,9),(39,12),(33,8),(28,12),(22,8),(17,7))): y=88-(n_>1)*1.6-(n_>3); f.add(L([hd(x,y,11),hd(x+1.6,y-l+(n_>3),12.4)],[1.6,.2]),TOOTH,30+n_)
    for n_,(x,y,l) in enumerate(((42,65,9),(36,66,11),(30,68,7),(25,71,9))): f.add(L([jw(x,y,10),jw(x+2,y+l,11.6)],[1.5,.2]),TOOTH,40+n_)
    f.add(sheet(f,[hd(*p)[:2] for p in((5,97),(-10,108+c),(-7,100),(-19,98+c),(-9,92),(-15,84-c),(2,85))],16,.6),FIN,50)
    f.add(he(21,99,12,(5.6,5.4,4)),PALEB,51); E_=hd(22,99,17)
    f.eye((["yy","yk"] if not f.shut else ["kk"]) if wee_ else [".yyy.","yywyy","yykky","yykky",".yyy."] if not f.shut else ["k....","kkkkk","....k"],*E_,y='f4e070',k='1a1226'); f.add(L([hd(13,105.4,11),hd(21,104.6,15.4),hd(28,101,14)],[1.8,2.2,1]),EEL,52)
    lu=turn(16,106,0,0,lure*.5); g=lambda x,y,z:hd(*lu(x,y,z)); B_=g(58,107,6); R=glow
    f.add(L([hd(16,106,4),g(22,122,4),g(32,128,4),g(44,128,5),g(54,120,6),B_],[2.4,1.7,1.4,1.2,1.1,1]),EEL,60); f.add(f.ell(B_[0],B_[1]-6*R,6,(5.4*R,6*R,5.4*R)),LAMP,61); f.add(L([(B_[0]-3,B_[1],6),(B_[0]+3,B_[1],6)],[1.4,1.4]),FIN,62)
    for x,y,k_ in(() if wee_ else ((-34,28,0),(-40,45,.15),(-35,60,.35),(-24,76,.6),(-8,90,.9))): f.eye([".cc.","cwwc","cwwc",".cc."] if (i+int(y))%4 or act!='idle' else [".cc.","cccc","cccc",".cc."],*at(x-1,y,26,k_),c='2f8494',w='c8fff0')
    swirl(f,-4,82,30,((-20,w*.8,20),(-50,6+c*.6,11),(-82,6-c*.6,9),(52,6+w*.6,8))); return f
def umber(ph=0,act='idle',d=-1,coat=None):
    """much too tall for the room, and he's holding his coat shut"""
    op=act=='open'; dark=coat=='dark'; f=B(196,146,ph,'attack' if act=='ult' else 'idle' if op else act,d); L=f.limb; w,c=math.sin(ph*math.tau),math.cos(ph*math.tau); q=f.w*1.3; i=int(ph*4+.01)%4; f.hop=0; f.fwd*=.6; f.sq*=.6; f.sy=1-f.sq; f.sx=1+f.sq
    hx_,hy,way,sp,ex,ey=47,89+q,24,1.,26,76 # the far hand, which way it points, how wide the fingers are, and the elbow
    near=[(-8,88),(-16,70),(0,66)]; glow=1.; fly=0
    if act=='wind': hx_,hy,way,sp,ex,ey=22,121+w,96,1.15,26,98; f.lean=-5; glow=1.12
    if act=='attack': hx_,hy,way,sp,ex,ey=[(40,104,50,1.1,28,88),(63,87,2,1.5,36,83),(65,83,-6,1.5,37,80),(54,85,12,1.1,31,77)][i]; f.lean=[2,8,9,4][i]; fly=[0,6,8,3][i]; glow=[1,1.2,1.15,1][i]
    if act=='hurt': hx_,hy,way,sp,ex,ey=16,72+w,-40,.6,25,76; f.lean=-7; glow=.8
    if act=='trick': k=int(ph*3+.01)%3; hx_,hy,way,sp,ex,ey=[(40,98,60,1.,28,82),(27,83,215,.5,29,76),(19,75,200,.5,27,72)][k]; glow=[.9,1.1,1.3][k]
    if act=='ult': hx_,hy,way,sp,ex,ey=[(30,116,80,1.2,27,96),(36,127,74,1.6,29,103),(37,128,70,1.7,30,104),(44,108,46,1.2,30,90)][i]; f.lean=[-3,0,2,0][i]; fly=[4,12,14,6][i]; glow=[.7,.4,.3,.8][i]
    if op: hx_,hy,way,sp,ex,ey=44,82+q,40,1.,26,75; glow=1.35 if not dark else .7
    for n_,(P,r) in enumerate((([(4,112,-4),(-12,112+fly*.3,-6),(-28,102+q+fly,-6),(-48-fly*.4,99+q*1.6+fly*1.5,-6)],[6,7,5.4,.4]),([(2,106,-5),(-12,102,-7),(-26,88-q+fly,-7),(-44-fly*.4,80-q*1.6+fly*1.5,-7)],[6,7,5,.4]),([(0,102,-5),(-10,92,-7),(-18,76+q+fly,-7),(-31,64+q*1.4+fly*1.5,-7)],[5,6,4,.4]))): f.add(L(P,r),GREYH,1+n_)
    f.add(L([(-2,50,-3),(-13,26,-5),(-21,4,-5)],[6,4.4,3.6]),NIGHTC,8); f.add(L([(-23,3,-5),(-15,2,-4),(-9,1.4,-4)],[3.4,3,.8]),NIGHTC,8)
    f.add(L([(2,50,3),(11,27,5),(10,5,5)],[6,4.6,3.6]),NIGHTC,9); f.add(L([(8,3.4,5),(16,2.4,6),(23,1.4,6)],[3.6,3,.8]),NIGHTC,9)
    T=lambda pts,k=1:[(x-(fly*.8 if y<40 else 0),y+(q*.9+fly*k if x<-20 and y<45 else 0)) for x,y in pts]
    f.add(sheet(f,T([(-9,58),(-26,34),(-54,20),(-46,14),(-52,4),(-36,8),(-30,2),(-20,12),(-4,40),(4,56)],.7),lambda x,y:-4+2.2*np.sin(x*.24+y*.1+c*.8),1.),RED,10)
    f.add(sheet(f,T([(-8,62),(-28,42),(-60,30),(-50,24),(-60,13),(-42,17),(-38,8),(-24,16),(-14,8),(-4,30),(3,54)]),lambda x,y:3+2.2*np.sin(x*.28+y*.12+c*.8),1.2),NIGHTC,11)
    f.add(sheet(f,[(-6,56),(7,56),(17,36),(24+q*.6,8),(15,13),(10,5),(3,14),(-4,8),(-6,30)],lambda x,y:9+1.4*np.sin(x*.5+w*.6),1.),NIGHTC,12)
    f.add(join(5,L([(0,52,1),(-5,66,1),(-3,84,1)],[8,8,11.6]),f.ell(-2,90,0,(14,8,11))),NIGHTC,14)
    f.add(L([(-8,54,6),(2,53,9.4),(9,54,5)],[1.7]*3),GOLDT,15)
    EMB=ramp('2c1030','5c2050','a03c5c','ec7c50','ffc070')
    if op: # the coat's open: what's inside, and which side of it you get
        IN=JET if dark else PALEC; n_=(-41,93+q*.6)
        f.add(sheet(f,[(-2,90),(-20,92),(n_[0],n_[1]),(-50,70+q),(-53,44+q*1.4),(-49,17+q*1.6),(-39,27+q),(-31,9+q),(-21,24),(-11,12),(-3,32),(2,60)],lambda x,y:7+2.2*np.sin(x*.34+y*.05+c*.6),1.),IN,16)
        for (x,y),(x1,y1) in(((-30,88),(-38,28)),((-20,88),(-24,24)),((-10,84),(-12,24))): f.b.mark([f.p(x,y),f.p((x+x1)/2-1,(y+y1)/2),f.p(x1,y1)],16,-1 if not dark else 2)
        f.add(L([(-2,91,8),(-20,93,9),(n_[0]-1,n_[1]+.6,8),(-51,70+q,7),(-54,44+q*1.4,7),(-50,16+q*1.6,7)],[3.6,2.6,2.2,2,1.8,.8]),NIGHTC,17)
        f.add(f.ell(3,68,9.4,(8.6*glow**.5,11.6*glow**.5,5)),EMB if dark else GLOW,18)
        for m_ in range(3): y=75-m_*6.4; f.add(L([(-6,y+2,10.6),(-2,y+.4,14.6),(4,y-.6,15.8),(9,y+.4,14.4),(12.4,y+2,10.6)],[.95]*5),NIGHTC,19+m_)
        near=[(-8,88),(-26,86),(-39,91+q*.6)]
    else:
        f.add(f.ell(6,68,8,(6.4*glow,8.4*glow,5)),GLOW,16); f.add(L([(6,78,9.6),(8,88,10)],[1.2*glow,.4]),GLOW,16)
        if act=='attack' and i in(1,2): f.add(L([(6,78,10),(9,90,10)],[1.6,.8]),GLOW,16)
    for x,y in((3,60),(1.6,81)): f.eye(["y","o"],x+8,y,18,y='ffe27a',o='b07818')
    f.add(sheet(f,[(-14,90),(-19,106),(-8,103),(2,94)],-7,1.),RED,22); f.add(sheet(f,[(-12,88),(-15,110),(-2,101),(9,90),(4,86)],9.6,1.),NIGHTC,23); f.b.mark([f.p(-15,109),f.p(-3,101),f.p(8,90.6)],23,2)
    hd=turn(6,98,0,q*.25,{'hurt':14,'wind':5,'ult':9}.get(act,0) if act!='attack' else -3); he=lambda x,y,z,r:f.ell(*hd(x,y,z),r)
    f.add(L([(0,92,0),hd(9,101,1)],[4.4,4]),ASH,24)
    f.add(join(3,he(12,112,1,(9.6,10,8.4)),L([hd(14,107,3),hd(18,98.6,4)],[6,2])),ASH,25); f.add(L([hd(21,109.6,4),hd(23,107.4,4)],[1.2,.7]),ASH,25)
    f.add(L([hd(4,111,10),hd(-7,116,11),hd(-21,122+q*.3,9)],[2.7,2.3,.3]),ASH,26)
    f.add(cut(join(3,he(6,114,0,(13,11,10.6)),L([hd(13,121,3),hd(2,123.6,1),hd(-14,120,-2)],[4,4.6,2])),he(20.6,106.6,6,(10.6,12.4,12)),.5),GREYH,27)
    f.add(L([hd(11,123.6,6),hd(18.6,120.6,9),hd(21.6,113,9),hd(22.4+q*.5,104,8)],[2.2,1.7,1.2,.3]),GREYH,27); f.add(L([hd(10,122,9),hd(14,117.6,11),hd(12.4,108,11),hd(13+q*.5,97,10)],[2,1.7,1.3,.3]),GREYH,27)
    for a_,m_,z_ in(((13,124),(2,121),(-9,114)),((8,126),(-4,123),(-14,118)),((8,118),(0,113),(-6,106))): f.b.mark([f.p(*hd(*a_)),f.p(*hd(*m_)),f.p(*hd(*z_))],27,-1)
    f.eye(["..kkkkk","kkkyyk.","..kowk.","...oo.."] if not f.shut else ["..k....","...kkkk"],*hd(15.2,110.6,14),k='1a1226',y='ffd850',o='f08c28',w='fff8d0'); f.eye(["kkk.","..kk"] if act not in('attack','ult','hurt') else ["kkkk","krrk","..kk"],*hd(16.4,102.4,12),k='8c4450',r='4c1424')
    (x0,y0),(x1,y1),(x2,y2)=near; back=op; f.add(L([(x0,y0,9),(x1,y1,13),(x2,y2,17 if not back else 11)],[6.4,5,3.6]),NIGHTC,30)
    if back: f.add(L([(x2-1,y2,11),(x2-3.4,y2+.6,11)],[4,4]),RED,31); f.add(f.ell(x2-6,y2+1,11.6,(3.4,3,2.4)),ASH,32); [f.add(L([(x2-6.6,y2+2.6-m_*2,13),(x2-10,y2+.6-m_*2.2,12.4),(x2-9,y2-3-m_*1.8,12)],[1.5,1.2,.4]),ASH,33+m_) for m_ in range(3)]
    else: f.add(L([(x2-1.4,y2,17),(x2+1.6,y2+.4,17.4)],[4.2,4.2]),RED,31); f.add(f.ell(x2+5,y2+1,17,(3.4,3,2.4)),ASH,32); fingers(f,x2+6,y2+1.4,18,-6,.8,key=33,spread=.7)
    dx,dy=hx_-ex,hy-ey; n_=math.hypot(dx,dy) or 1; ux,uy=dx/n_,dy/n_; zf=16 if act in('hurt','trick') else 0
    f.add(L([(6,88,-4+zf*.5),(ex,ey,-2+zf),(hx_-ux*5,hy-uy*5,zf)],[6,4.8,3.4]),NIGHTC,40); f.add(L([(hx_-ux*7,hy-uy*7,zf),(hx_-ux*4,hy-uy*4,zf)],[4.4,4.6]),RED,41); f.add(f.ell(hx_,hy,zf,(3.6,3.3,2.2)),ASH,42); fingers(f,hx_+ux*2,hy+uy*2,zf,way,1.15,key=43,spread=sp); a_=math.radians(way+70); f.add(L([(hx_,hy,zf+2),(hx_+math.cos(a_)*5,hy+math.sin(a_)*5,zf+2),(hx_+math.cos(a_-.7)*9,hy+math.sin(a_-.7)*9,zf+2)],[1.5,1.2,.3]),ASH,48)
    return f
LOCK=[(50,58,47,60,52,62,49,60,53,63,50,56),(30,38,28,40,32,42,30,39,31,38,28)]
def pondman(ph=0,act='idle',d=-1,k=1.,foot=15):
    """a shaggy old hill who hasn't had a haircut since the road was built"""
    walk,nap=act=='walk',act=='sleep'; f=pond_fig(ph,act if act in('hurt',) else 'idle',d,k,256,214); f.b.least=7 if k>.8 else 5 if k>.5 else 3; still(f); L=f.limb; w,c=math.sin(ph*math.tau),math.cos(ph*math.tau); i=int(ph*4+.01)%4; q=w
    br=w*.8; dn=br; ox,oy,rt,ring,up,shut=.6*w,1.2*w,.8*w,2*w,None,False
    if act=='wind': ox,oy,rt,ring=-5,9+w,9,-10
    if act=='attack': ox,oy,rt,ring=[(-3,6,6,-8),(9,-6,-3,14),(11,-9,-5,8),(5,-3,-2,-6)][i]; up=[4,12,0,0][i]; dn=[2,0,-2,-1][i]
    if act=='hurt': ox,oy,rt,ring,shut=-9+w,5,10,-14,True; dn=-2
    if act=='trick': j=int(ph*3+.01)%3; ox,oy,rt,ring,shut=[(-2,3,6,-20),(2,1,-2,20),(-1,2,4,-14)][j]+(True,)
    st=w if walk else 0
    if walk: dn=abs(st)*2.4; ox,oy,rt,ring=1.5*c,1.4*c,2*c,14*w
    if nap: dn=-44+w*1.2; ox,oy,rt,ring,shut=7,-22+w*.7,6,0,True
    if not nap:
        for n_,(x,z) in enumerate(((40,-16),(-62,-16),(24,14),(-46,16))):
            s_=st*(1 if n_ in(0,3) else -1); lift=max(0,s_)*8; x2=x+s_*8
            if up is not None and n_==2: lift=up; x2=x+up*.6
            f.add(join(5,L([(x-3,56+dn,z),(x2+2,32+lift,z),(x2-1,13+lift,z)],[18,13,12.4]),f.ell(x2+2,7+lift,z+2,(19,8.4,17))),MUD,1+n_)
            if z>0:
                for m_ in range(5): a=abs(m_-2); f.add(L([(x2-10+m_*5,53+lift*.6,z+11-3*a),(x2-12+m_*6,27+lift,z+17-2*a),(x2-13+m_*6.4,(14,9,13,8,15)[m_]+lift,z+13)],[7,5.4,.4]),MOSS,26+n_)
                for m_ in range(3): f.add(f.ell(x2-8+m_*9,4+lift,z+17,(4.4,3.6,3)),HORN,30+n_)
    f.add(join(14,f.ell(-14,84+dn,0,(74,38,34)),f.ell(-34,104+dn,0,(46,32,30))),MUD,10)
    R=np.random.RandomState(7); sw=lambda n_:math.sin(ph*math.tau+n_*.8)*(1.6 if not walk else 3)
    def lock(x,y,z,l,r,key,n_): s=((n_*7)%5)-2; f.add(L([(x,y+dn,z),(x-2+s,y-l*.5+dn,z+5),(x-6+s*1.6+sw(n_),max(y-l+dn,1.6),z+7)],[r,r*.8,.4]),MOSS,key)
    for n_ in range(12): x=-88+n_*12.6; lock(x,88+8*math.sin((n_+.5)/12*3.14),26-abs(n_-6)*1.2,LOCK[0][n_],9.4,40,n_)
    for n_ in range(11): x=-80+n_*12.4; lock(x,106+12*math.sin((n_+.5)/11*3.14),30-abs(n_-5)*1.6,LOCK[1][n_],9.6,50,n_+3)
    f.add(skin(join(12,f.ell(-20,112+dn,0,(68,20,32)),f.ell(-36,122+dn,0,(42,18,28))),lambda P:2.2*noise(P-v3(0,dn,0),.18,6)),GRASS,60)
    f.add(L([(-70,120+dn,27),(-52,130+dn,24),(-30,132+dn,25),(-8,128+dn,27),(12,119+dn,28)],[2.6]*5),ramp('8c6c44','c8a468','ecd098'),60)
    if k>.5:
        for x,y in((-74,125),(-66,131),(-57,136)): f.add(L([(x,y-3+dn,16),(x,y+5+dn,16)],[1.1,1.1]),HORN,62)
        f.add(L([(-76,127+dn,16),(-55,139+dn,16)],[.9,.9]),HORN,62)
    tree(f,-30,138+dn,2,q,1.); hopp=lambda n_:(4 if act in('hurt','attack') and i==1 else 0) if n_ else (3 if act in('hurt',) else 0)
    sheep(f,2,132+dn+hopp(0),10,1); sheep(f,-12,137+dn+hopp(1),4,-1)
    hd=turn(60,84,ox,oy+(dn if not nap else -16),rt); he=lambda x,y,z,r,rz=0:f.ell(*hd(x,y,z),r,rz=rz+rt)
    f.add(L([(38,92+dn,6),hd(60,84,10),hd(74,70,14)],[24,20,17]),MUD,70)
    f.add(join(6,he(76,72,16,(16,17,15)),L([hd(80,66,18),hd(93,46,21),hd(98,34,22)],[13,11.4,11.6]),he(98,33,23,(13.4,10.4,13))),FACE,71)
    f.add(L([hd(60,82,24),hd(47,72,30),hd(40,58+q,30)],[4,6,2]),FACE,72); f.add(L([hd(92,80,8),hd(103,76,6),hd(110,66+q,6)],[3,5,2]),FACE,72)
    for n_,(x,l,z) in enumerate(((62,17,31),(69,22,33),(76,21,34),(84,18,32),(91,13,27))): f.add(L([hd(72+n_*2,90,16),hd(x,86,z-5),hd(x-1+sw(n_)*.5,86-l,z)],[8,6.4,.8]),MOSS,73)
    for n_,(x,l) in enumerate(((88,17),(95,20),(102,16))): f.add(L([hd(x,27,24),hd(x-1,20,25),hd(x-2+sw(n_)*.6,27-l,24)],[4.6,4,.5]),MOSS,76)
    big_=k>.8; op=["kkk","kwk","kkk","kkk"] if big_ else ["wk","kk"] if k>.5 else ["k"]; sh=["k...k",".kkk."] if big_ else ["kkk"] if k>.5 else ["kk"]
    if nap or act=='trick': pass
    elif shut: sh=["kkkkk"] if big_ else sh
    for x in(75,91): f.eye(sh if shut else op,*hd(x,63,40),k='1c1018',w='ffffff')
    if k>.5:
        for x in(93,103): f.eye(["kk","kk"] if big_ else ["k"],*hd(x,37,40),k='3c2820')
        f.eye((["k..........",".kk......kk","...kkkkkk.."] if act!='hurt' else ["..kkkkkk..",".k......k."]) if big_ else ["k....k",".kkkk."],*hd(98,29,40),k='3c2820')
    if not nap:
        f.add(L([hd(50,66,26),hd(58,52,30),hd(66,46,30)],[2,2,2]),BOOT,79); b_=turn(66,46,0,0,ring)(62,38); bell(f,*hd(b_[0],b_[1],32),7)
    else: bell(f,47,8,44,7)
    if k>.5:
        for x,y in((-60,122),(-44,130),(18,114),(26,108),(-20,128),(30,104),(-78,112)): f.eye(([".p.","pyp",".p."] if x%4 else [".w.","wyw",".w."]) if big_ else ["p"] if x%4 else ["w"],x,y+dn,36,p='f49ac0',w='ffffff',y='ffd860')
    f.b.parts=[((lambda P,g=g:np.maximum(g(P),.4-P[:,1])),a,b) for g,a,b in f.b.parts]
    return f
import big
for n in('undertow','umber','pondman'): setattr(big,n,globals()[n])
if __name__=='__main__':
    import sys; from multiprocessing import Pool
    n=sys.argv[1]; J=[(a.split(':')[0],int(a.split(':')[1])/4 if ':' in a else 0) for a in sys.argv[2].split(',')]; K=float(sys.argv[3]) if len(sys.argv)>3 else None
    def go(j):
        a,ph=j
        if a=='dark': return umber(ph,'open',coat='dark').im()
        return (globals()[n](ph,a,1,K) if K else globals()[n](ph,a)).im()
    with Pool(4) as p: I=p.map(go,J,chunksize=1)
    per=int(sys.argv[4]) if len(sys.argv)>4 else min(4,len(I)); w,h=I[0].size; o=Image.new('RGBA',(w*per,h*-(-len(I)//per)),(122,170,120,255))
    for m,i in enumerate(I): o.alpha_composite(i,(m%per*w,m//per*h))
    s=max(1,1950//o.width); o.resize((o.width*s,o.height*s),0).convert('RGB').save(f'/tmp/v_{n}.png'); print(o.size,s)
