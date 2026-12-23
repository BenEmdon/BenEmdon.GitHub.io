# Two new designs each for the Undertow, Lord Umber and the Pond Man. Still pictures first; animation only for the ones that get picked.
from big import *
def sheet(f,pts,z=0,t=1.,wave=None,rd=.6):
    """cloth or a fin: a flat shape with a wave in it. z can be a number or a function of x,y"""
    V=np.array([f.p(x,y)[:2] for x,y in pts],F); n=len(V)
    lo,hi=V.min(0)-t,V.max(0)+t
    def g(P): # only looked at closely when it's near
        b=np.linalg.norm(np.maximum(np.maximum(lo-P[:,:2],P[:,:2]-hi),0),axis=1); m=b<5; r=(b+1).astype(F)
        if m.any(): r[m]=g_(P[m])
        return r
    def g_(P):
        q=P[:,:2]; D=np.full(len(P),1e9,F); inside=np.zeros(len(P),bool)
        for i in range(n):
            a,b=V[i],V[(i+1)%n]; e=b-a; w=q-a; h=np.clip((w@e)/max(1e-6,e@e),0,1); D=np.minimum(D,((w-h[:,None]*e)**2).sum(1)); c=((a[1]>q[:,1])!=(b[1]>q[:,1])); inside^=c&(q[:,0]<(b[0]-a[0])*(q[:,1]-a[1])/((b[1]-a[1]) or 1e-6)+a[0])
        d2=np.sqrt(D)*np.where(inside,-1,1); zz=(z(P[:,0]*f.d,P[:,1]) if callable(z) else z); dz=np.abs(P[:,2]-zz)-t
        return (np.linalg.norm(np.maximum(np.stack([d2,dz],1),0),axis=1)+np.minimum(np.maximum(d2,dz),0)-rd)*(.7 if callable(z) else 1)
    return g
EEL=ramp('060a1c','10203c','1c3a5c','2f6484','58a0ac','a4dcd0'); PALEB=ramp('38485c','6c8c98','a8c8c0','e0f0dc'); MAW=ramp('1c0818','4c1430','8c2844','cc5464'); TOOTH=ramp('8c8478','d8d0bc','fffbe8'); LAMP=ramp('e08830','ffc850','fff0a0','ffffff'); FIN=ramp('0c1430','1c3458','30688c','64b0bc')
SEA=ramp('0c1c40','163468','2458a0','4c8cd0','94c8ec'); WHITE=ramp('6c9cc8','b4dcf0','ecfaff','ffffff')
TILT=26
def swirl(f,x=0,rx=66,rz=24,holes=()):
    """the water it stands in, seen a little from above, going round. Call it last: it also hides whatever's under the surface"""
    c,s_=math.cos(math.radians(TILT)),math.sin(math.radians(TILT)); top=lambda P:-(P[:,1]*c+P[:,2]*s_)
    f.b.parts=[((lambda P,g=g:np.maximum(g(P),top(P))),i,k) for g,i,k in f.b.parts]
    dk=lambda r,h,y:f.ell(x,y,0,(rx*r,h,rz*r),rx=TILT)
    f.add(dk(1,2.6,0),SEA,900)
    at=lambda r,a,h=2.2:(x+rx*r*math.cos(a),h*c-rz*r*math.sin(a)*s_,h*s_+rz*r*math.sin(a)*c)
    for i,(r0,r1,a0,a1) in enumerate(((1.,.96,15,75),(.98,.9,95,165),(.78,.62,20,95),(.8,.66,110,170),(1.,.94,-60,0),(1.,.95,180,235))):
        A=[math.radians(v) for v in np.linspace(a0,a1,9)]; f.add(f.limb([at(r0+(r1-r0)*j/8,v) for j,v in enumerate(A)],[.3,1.2,1.7,2,2.1,2,1.7,1.2,.3]),WHITE,901+i)
    for i,(cx,cy,w) in enumerate(holes): # where something comes up through it
        for j in range(5): v=math.radians(18+j*36); f.add(f.ell(cx+w*math.cos(v),-math.sin(v)*w*.34*s_*1.6+2+cy,math.sin(v)*w*.6+5,(w*.3,3.4+(j%2),4)),WHITE,910+i)
def under_a(ph=.05,act='idle',d=-1):
    """it holds up a light, and waits for somebody to come and see"""
    f=B(196,154,ph,act,d,foot=22); L=f.limb; q=f.w
    N=[(-16,-4,2),(-30,18,2),(-38,42,0),(-30,68,0),(-12,86,0),(8,92,2)]; R=[19,18,15.5,13.5,13,13]
    # a coil further off, and the end of its tail
    f.add(L([(-46,-4,-10),(-58,16,-12),(-72,18,-12),(-82,-4,-12)],[10,10,8.6,7]),EEL,10); f.add(sheet(f,[(-50,20),(-56,32),(-60,27),(-66,35),(-70,27),(-77,29),(-78,16),(-64,20)],-12,.6),FIN,11)
    f.add(L([(52,-4,-14),(56,10,-14),(52,24,-14)],[5,4,2.4]),EEL,12); f.add(sheet(f,[(52,20),(44,32),(37,44),(48,40),(52,46),(56,39),(67,42),(60,30),(55,20)],-14,.6),FIN,13)
    # the ragged fin all down its back
    f.add(sheet(f,[(-40,14),(-62,22),(-54,30),(-68,42),(-57,47),(-66,64),(-52,65),(-54,83),(-40,80),(-38,97),(-26,91),(-18,104),(-10,96),(2,103),(2,90),(-20,78),(-34,60),(-40,36)],0,.7),FIN,14)
    f.add(join(5,L(N,R),f.ell(16,95,2,(20,13,14)),f.ell(30,92,3,(16,8,11.5))),EEL,20)
    f.add(L([(-2,-4,9),(-15,18,10),(-24,42,8),(-18,63,8),(-3,77,7)],[12,11.4,9.6,8.4,7]),PALEB,21)
    for i,(x0,y0,x1,y1) in enumerate(((-26,14,-3,10),(-29,24,-9,20),(-32,34,-14,31),(-33,44,-15,42),(-31,54,-13,54),(-26,63,-9,65),(-19,71,-5,74))): f.b.mark([f.p(x0,y0),f.p((x0+x1)/2,(y0+y1)/2-2.4),f.p(x1,y1)],21,-1)
    # jaws: long, thin and far too full
    f.add(join(3,f.ell(10,80,2,(13,8,11)),L([(10,76,3),(26,64,4),(42,63,5)],[8,5.6,2.6])),EEL,22); f.add(L([(12,82,8),(26,71.4,9),(40,67,8)],[5,4,1.6]),MAW,23); f.add(L([(8,84,7),(24,83,8),(40,87,7)],[4,4,2]),MAW,24)
    for i,(x,l) in enumerate(((44,9),(39,12),(33,8),(28,12),(22,8),(17,7))): f.add(L([(x,88-(i>1)*1.6-(i>3),11-i*.0),(x+1.6,88-l-(i>1)*1.6,12.4)],[1.6,.2]),TOOTH,30+i)
    for i,(x,y,l) in enumerate(((42,65,9),(36,66,11),(30,68,7),(25,71,9))): f.add(L([(x,y,10),(x+2,y+l,11.6)],[1.5,.2]),TOOTH,40+i)
    f.add(sheet(f,[(5,97),(-10,108),(-7,100),(-19,98),(-9,92),(-15,84),(2,85)],16,.6),FIN,50)
    f.add(f.ell(21,99,12,(5.6,5.4,4)),PALEB,51); f.eye([".yyy.","yywyy","yykky","yykky",".yyy."],22,99,17,y='f4e070',k='1a1226'); f.add(L([(13,105.4,11),(21,104.6,15.4),(28,101,14)],[1.8,2.2,1]),EEL,52)
    # the light it fishes with
    f.add(L([(16,106,4),(22,122+q,4),(40,128+q*2,5),(56,118+q*2,6),(58,107+q*2,6)],[2.4,1.7,1.3,1.1,1]),EEL,60); f.add(f.ell(58,101+q*2,6,(5.4,6,5.4)),LAMP,61); f.add(L([(55,107+q*2,6),(61,107+q*2,6)],[1.4,1.4]),FIN,62)
    for x,y in((-34,28),(-40,45),(-35,60),(-24,76),(-8,90)): f.eye([".cc.","cwwc","cwwc",".cc."],x-1,y,26,c='2f8494',w='c8fff0')
    swirl(f,-4,82,30,((-20,0,20),(-50,6,11),(-82,6,9),(52,6,8))); return f
WHALE=ramp('0a0e22','18244a','28406c','3c6490','649cb8','a0d0d4'); WBEL=ramp('3c4864','74889c','acc0c4','e4ece0')
def under_b(ph=.05,act='idle',d=-1):
    """the pool opens its mouth"""
    f=B(210,156,ph,act,d,foot=22); L=f.limb; q=f.w; f.add(f.ell(-46,16,-4,(34,44,24)),WHALE,10)
    # inside
    f.add(f.ell(-8,46,-2,(30,27,16)),MAW,5); f.add(L([(-14,30,6),(12,31,8),(32,39+q,8)],[8,7,3.6]),MAW,6)
    up=join(8,f.ell(-34,40,0,(34,38,26)),L([(-24,68,0),(12,92,0),(38,104,0),(54,104,0)],[22,18,12,6])); lo=join(8,f.ell(-30,16,0,(36,22,26)),L([(-20,12,0),(18,10,0),(48,24,0),(62,36,0)],[20,17,11,5]))
    gap=join(6,L([(-10,44,14),(18,54,14),(60,70,14)],[13,22,30]),L([(-6,44,30),(30,54,30),(60,66,30)],[13,22,30]))
    f.add(cut(up,gap,1.),WHALE,10); f.add(cut(lo,gap,1.),WBEL,11)
    for i in range(6): y=2+i*5; f.b.mark([f.p(-30+i*3,y+1),f.p(4,y-1+i*.2),f.p(34+i*1.4,y+4+i*1.4),f.p(52+i*1.6,y+12+i*1.8)],11,-1,1)
    f.add(f.ell(-34,29,8,(30,10,20)),WHALE,12)
    # teeth, each as long as you are
    for i,(x,y,l,z) in enumerate(((52,99,13,7),(43,95,20,12),(33,88,16,15),(23,80,19,17),(13,71,13,18),(4,62,9,18))): f.add(L([(x,y,z),(x+2.4,y-l*.55,z+1),(x+1,y-l,z)],[3.1,2.1,.3]),TOOTH,20+i)
    for i,(x,y,l,z) in enumerate(((60,38,13,5),(51,33,19,10),(41,28,15,14),(31,25,18,16),(20,24,12,18),(10,27,9,18))): f.add(L([(x,y,z),(x+2.6,y+l*.55,z+1),(x+1.4,y+l,z)],[3.1,2.1,.3]),TOOTH,30+i)
    # eye, brow, and years of barnacles
    f.add(f.ell(-16,72,19,(7,6,5)),WHALE,40); f.eye([".ccccc.","cwwccck","cwwkkck","cccckck",".ccccc."],-14,71,27,c='8cf4e4',w='ffffff',k='0c1838'); f.add(L([(-26,81,17),(-14,79.6,24),(-4,74,22)],[2.6,3,1.4]),WHALE,41)
    for x,y,r in((-38,72,3.4),(-44,66,2.6),(-34,65,2.4),(12,104,3),(18,109,2.4),(-50,48,2.8)): z=14 if x<0 else 9; f.add(cut(f.ell(x,y,z+8,r),f.ell(x+.4,y+.6,z+8+r,r*.55),.3),WBEL,50+int(x))
    f.add(sheet(f,[(-40,74),(-66,86),(-62,72),(-78,68),(-66,56),(-74,42),(-56,44)],-4,1.),FIN,60)
    # what it had for lunch: a rowing boat
    f.add(cut(f.ell(36,66,14,(18,8,7)),box(f.p(36,74,14),(18,7,9),.4),.4),ramp('3c2018','784428','b87440','e4a860'),70); f.add(L([(20,69,18),(36,66.6,21),(53,69,18)],[1.3]*3),ramp('5c3420','c08848','f0c878'),71); f.add(L([(27,60,22),(48,86,20)],[1.1,1.1]),ramp('5c3420','c08848','f0c878'),72); f.add(f.ell(49,88,20,(2.4,4.4,1.4),rz=-36),ramp('5c3420','c08848','f0c878'),72)
    for x,y,r in((64,112,2),(72,103,1.6),(59,120,1.4),(-66,96,1.7),(-74,88,1.4),(76,50,2),(82,38,1.5),(-86,40,1.8),(66,88,1.5),(68,76,1.9)): f.add(f.ell(x,y,4,(r,r*1.3,r)),WHITE,90)
    swirl(f,0,96,34,((-52,-1,32),(26,0,34))); return f
ASH=ramp('3c2c48','806880','c09ca4','ecd0c4','fff0e0'); GREYH=ramp('343854','646c90','a4acc8','dce0ec','ffffff'); NIGHTC=ramp('06050e','12101e','201c34','342e50','544a78'); RED=ramp('2c0814','641428','a82c3c','e0584c'); GOLDT=ramp('6c4010','c08828','ffd860')
def fingers(f,x,y,z,way,ln=1.,pal=None,key=300,spread=1.):
    for i,(a,l) in enumerate(((34,9),(14,12),(-4,12.6),(-22,10.4))):
        a=math.radians(way+a*spread); b=a-math.radians(24); f.add(f.limb([(x,y,z),(x+math.cos(a)*l*.55*ln,y+math.sin(a)*l*.55*ln,z+1),(x+math.cos(a)*l*.55*ln+math.cos(b)*l*.6*ln,y+math.sin(a)*l*.55*ln+math.sin(b)*l*.6*ln,z)],[1.7,1.3,.3]),pal or ASH,key+i)
def umber_a(ph=.05,act='idle',d=-1):
    """much too tall for the room, and he's holding his coat shut"""
    f=B(170,142,ph,act,d); L=f.limb; q=f.w
    # hair streaming off behind
    for i,(P,r) in enumerate((([(4,112,-4),(-12,112,-6),(-28,102+q,-6),(-48,99+q*1.6,-6)],[6,7,5.4,.4]),([(2,106,-5),(-12,102,-7),(-26,88+q,-7),(-44,80+q*1.6,-7)],[6,7,5,.4]),([(0,102,-5),(-10,92,-7),(-18,76+q,-7),(-31,64+q*1.4,-7)],[5,6,4,.4]))): f.add(L(P,r),GREYH,1+i)
    # legs, one long step
    f.add(L([(-2,50,-3),(-13,26,-5),(-21,4,-5)],[6,4.4,3.6]),NIGHTC,8); f.add(L([(-23,3,-5),(-15,2,-4),(-9,1.4,-4)],[3.4,3,.8]),NIGHTC,8)
    f.add(L([(2,50,3),(11,27,5),(10,5,5)],[6,4.6,3.6]),NIGHTC,9); f.add(L([(8,3.4,5),(16,2.4,6),(23,1.4,6)],[3.6,3,.8]),NIGHTC,9)
    # the coat: nipped waist, tails that fly out behind, red inside
    f.add(sheet(f,[(-9,58),(-26,34),(-54,20+q),(-46,14+q),(-52,4+q),(-36,8),(-30,2),(-20,12),(-4,40),(4,56)],lambda x,y:-4+2.2*np.sin(x*.24+y*.1),1.),RED,10)
    f.add(sheet(f,[(-8,62),(-28,42),(-60,30+q),(-50,24+q),(-60,13+q),(-42,17),(-38,8),(-24,16),(-14,8),(-4,30),(3,54)],lambda x,y:3+2.2*np.sin(x*.28+y*.12),1.2),NIGHTC,11)
    f.add(sheet(f,[(-6,56),(7,56),(17,36),(24,8),(15,13),(10,5),(3,14),(-4,8),(-6,30)],lambda x,y:9+1.4*np.sin(x*.5),1.),NIGHTC,12)
    f.add(join(5,L([(0,52,1),(-5,66,1),(-3,84,1)],[8,8,11.6]),f.ell(-2,90,0,(14,8,11))),NIGHTC,14)
    f.add(L([(-8,54,6),(2,53,9.4),(9,54,5)],[1.7]*3),GOLDT,15)
    f.add(f.ell(6,68,8,(6.4,8.4,5)),GLOW,16); f.add(L([(6,78,9.6),(8,88,10)],[1.2,.4]),GLOW,16)
    for x,y in((3,60),(1.6,81)): f.eye(["y","o"],x+8,y,18,y='ffe27a',o='b07818')
    # collar like two blades
    f.add(sheet(f,[(-14,90),(-19,106),(-8,103),(2,94)],-7,1.),RED,18); f.add(sheet(f,[(-12,88),(-15,110),(-2,101),(9,90),(4,86)],9.6,1.),NIGHTC,19); f.b.mark([f.p(-15,109),f.p(-3,101),f.p(8,90.6)],19,2)
    # head, low and forward
    f.add(L([(0,92,0),(9,101,1)],[4.4,4]),ASH,20)
    f.add(join(3,f.ell(12,112,1,(9.6,10,8.4)),L([(14,107,3),(18,98.6,4)],[6,2])),ASH,21); f.add(L([(21,109.6,4),(23,107.4,4)],[1.2,.7]),ASH,21)
    f.add(L([(4,111,10),(-7,116,11),(-21,122,9)],[2.7,2.3,.3]),ASH,22)
    f.add(cut(join(3,f.ell(6,114,0,(13,11,10.6)),L([(13,121,3),(2,123.6,1),(-14,120,-2)],[4,4.6,2])),f.ell(20.6,106.6,6,(10.6,12.4,12)),.5),GREYH,23)
    f.add(L([(11,123.6,6),(18.6,120.6,9),(21.6,113,9),(22.4,104+q*.5,8)],[2.2,1.7,1.2,.3]),GREYH,23); f.add(L([(10,122,9),(14,117.6,11),(12.4,108,11),(13,97+q*.5,10)],[2,1.7,1.3,.3]),GREYH,23)
    for a_,m_,z_ in(((13,124),(2,121),(-9,114)),((8,126),(-4,123),(-14,118)),((8,118),(0,113),(-6,106))): f.b.mark([f.p(*a_),f.p(*m_),f.p(*z_)],23,-1)
    f.eye(["..kkkkk","kkkyyk.","..kowk.","...oo.."],15.2,110.6,14,k='1a1226',y='ffd850',o='f08c28',w='fff8d0'); f.eye(["kkk.","..kk"],16.4,102.4,12,k='8c4450')
    # one hand keeps the light in, the other's for you
    f.add(L([(-8,88,9),(-16,70,13),(0,66,17)],[6.4,5,3.6]),NIGHTC,30); f.add(L([(-1.4,66,17),(1.6,66.4,17.4)],[4.2,4.2]),RED,31); f.add(f.ell(5,67,17,(3.4,3,2.4)),ASH,32); fingers(f,6,67.4,18,-6,.8,key=33,spread=.7)
    f.add(L([(6,88,-4),(26,76,-2),(42,86+q,0)],[6,4.8,3.4]),NIGHTC,40); f.add(L([(40,85+q,0),(43,86.6+q,0)],[4.4,4.6]),RED,41); f.add(f.ell(47,89+q,0,(3.6,3.2,2.2)),ASH,42); fingers(f,49,90+q,0,24,1.15,key=43); f.add(L([(46,91+q,2),(48,97+q,2),(52,100+q,2)],[1.5,1.2,.3]),ASH,48)
    return f
def umber_b(ph=.05,act='idle',d=-1):
    """a hood, two eyes, and the last light in the kingdom behind his ribs"""
    f=B(222,146,ph,act,d); L=f.limb; q=f.w; PL=ramp('44405c','8480a0','c0bcd0','f0ecf0'); DK=ramp('0a0814','1a1628','2c2644','443c68')
    wav=lambda x,y:-5+2.6*np.sin(x*.34+y*.05)
    # a coat of feathers, held open: one side pale, one side black
    A=[(9,98),(26,105),(45,119),(62,113),(73,97),(79,80)]; at=lambda t:(lambda i,u:(A[i][0]*(1-u)+A[i+1][0]*u,A[i][1]*(1-u)+A[i+1][1]*u))(min(4,int(t*5)),t*5-min(4,int(t*5)))
    for s,pal in((1,PL),(-1,DK)):
        k0=1 if s>0 else 2
        for row,(n,ln,z,w) in enumerate(((10,1.,-9,5.2),(9,.66,-6,4.9),(8,.36,-3,4.4))):
            for i in range(n):
                t=(i+.5)/n; x,y=at(t); g=math.radians(-91+t*44+(q*1.2)); l=ln*(88-26*t+(i%2)*4)*(1 if row<2 else 1.05); ex,ey=x+math.cos(g)*l,y+math.sin(g)*l; mx,my=x+math.cos(g-.1)*l*.55,y+math.sin(g-.1)*l*.55
                f.add(L([(s*x,y,z),(s*mx,my,z+1),(s*(mx+(ex-mx)*.7),my+(ey-my)*.72,z+1),(s*ex,ey,z)],[2.6,w,w*.86,1.]),pal,100*k0+row*20+i%2)
        f.add(L([(s*a_,b_+(q if a_>40 else 0),1) for a_,b_ in A],[4.8,4.2,3.8,3.2,2.6,1.4]),pal,100*k0+70)
    # the narrow man in the middle: robe to a point, ribs like a lantern
    f.add(skin(join(4,L([(0,90,2),(0,66,3),(-1,40,3),(-4,14,2),(-12+q,2,0)],[12,9.6,8,8.6,1.4]),L([(1,40,3),(6,14,3),(12+q,3,2)],[7,6,1])),lambda P:.9*np.sin(P[:,0]*.9)*np.clip((50-P[:,1])/40,0,1)),NIGHTC,10)
    f.add(f.ell(0,72,9.6,(10,12.6,5.4)),GLOW,11)
    for i in range(3): y=79-i*7; w=10-i*.5; f.add(L([(-w,y+2.4,10),(-w*.74,y+.6,14.4),(0,y-1,16),(w*.74,y+.6,14.4),(w,y+2.4,10)],[.95]*5),NIGHTC,12+i)
    f.add(L([(0,86,13),(0,58,13)],[1.1,1]),NIGHTC,17); f.add(L([(-9,56,8),(0,53,12),(9,56,8)],[2.4]*3),RED,18); f.add(L([(5,53,12.4),(8+q*.4,40,13),(7+q,27,12)],[2,2.4,.6]),RED,18); f.add(L([(3,53,12.4),(3+q*.4,43,13),(1+q,34,12)],[1.8,2.,.5]),RED,18)
    # hood
    f.add(join(4,f.ell(-1,95,1,(16,8,12)),L([(2,109,1),(-2,120,-2),(-14,126,-4),(-24+q,122,-5)],[13,9,5,.6])),NIGHTC,20)
    f.add(f.ell(5,107,7,(9.6,10.6,8)),ramp('04030a','0a0812','120e1e','1c162c'),21); f.add(cut(f.ell(4,108,6,(12.6,13.6,10)),f.ell(6,106.6,14,(9,10.4,12)),.6),NIGHTC,22); f.b.mark([f.p(-5,101),f.p(-3,113),f.p(5,118),f.p(13,113)],22,2)
    f.eye(['y.......y','.y.y.y.y.','..y.y.y..'],5.6,99.6,20,y='c86420')
    for s,z in((1,5),(-1,5)): f.add(L([(4+s*11,106,z),(4+s*19,111,z-1),(4+s*29,115+q*.6,z-2)],[2.6,2,.3]),ASH,24+s)
    f.eye(["yy..",".yyy","..oy"],1,107.6,18,y='ffe27a',o='ec8428'); f.eye(["..yy","yyy.","yo.."],10,107.6,17,y='ffe27a',o='ec8428')
    # hands at the top of each wing
    for s,k in((1,40),(-1,60)):
        x,y=s*46,118+q; f.add(L([(s*9,92,3),(s*27,92,4),(s*42,111+q,4)],[5.4,4,3]),NIGHTC,k); f.add(L([(s*41,109+q,4),(s*43,112.6+q,4)],[4,4]),RED,k+1); f.add(f.ell(s*46,116+q,4,(3.4,3.6,2.4)),ASH,k+2)
        for i,(a,l) in enumerate(((20,11),(46,13),(72,13),(100,10))): a=math.radians(a); f.add(L([(x,y,4),(x+s*math.cos(a)*l*.6,y+math.sin(a)*l*.6,5),(x+s*math.cos(a-.6)*l,y+math.sin(a-.6)*l,4)],[1.6,1.3,.3]),ASH,k+3+i)
    return f
def pond_fig(ph,act,d,k,W=256,H=206): f=Fig(W,H,ph,act,d,foot=15,k=k); f.b.least=7; f.sq*=.55; f.sy=1-f.sq; f.sx=1+f.sq; return f
MOSS=ramp('1c3a30','2c5c3c','4a8444','78ac50','aed070'); ROCK=ramp('34303c','5c5864','8c8888','bcb8a8','e4dec4'); WOOL=ramp('8c88a0','d8d4d4','fffaf0'); HORN=ramp('4c3428','8c6c4c','c8a878','f0dcb0'); FACE=ramp('342820','64503c','947a58','c4aa7c','ecd8a8')
def tree(f,x,y,z=2,q=0,s=1.):
    f.add(f.limb([(x,y-4,z),(x+5*s,y+9*s,z),(x-3*s,y+19*s,z),(x-7*s+q,y+30*s,z)],[5*s,3.8*s,3*s,1.6*s]),BOOT,700); f.add(f.limb([(x-1*s,y+17*s,z),(x+11*s,y+25*s,z),(x+19*s+q,y+27*s,z)],[2.4*s,1.8*s,1]),BOOT,700)
    for i,(a,b,r) in enumerate(((-20,33,9),(-8,40,12),(8,43,9),(22,32,9),(12,33,7),(-14,30,7))): f.add(skin(f.ell(x+a*s+q,y+b*s,z+3+(i%2)*3,(r*s*1.2,r*s*.72,r*s)),lambda P:1.9*noise(P,.32,9)),LEAF,701+i//2)
def sheep(f,x,y,z,s=1):
    for a in(-2,2): f.add(f.limb([(x+a,y+3,z),(x+a,y,z)],[.9,.8]),JET,720)
    f.add(f.ell(x,y+5,z,(4.6,3.4,3.4)),WOOL,721); f.add(f.ell(x+s*4.6,y+6,z+1,(2,1.9,1.8)),JET,722)
def bell(f,x,y,z,r=6): f.add(join(1,f.ell(x,y,z,r),f.ell(x,y-r*.66,z,(r*1.3,r*.34,r*1.3))),BRS,730); f.add(f.ell(x,y-r*1.15,z+1,r*.34),BOOT,731)
def pond_a(ph=.05,act='idle',d=-1,k=1.):
    """a shaggy old hill who hasn't had a haircut since the road was built"""
    f=pond_fig(ph,act,d,k); L=f.limb; q=f.w; R=np.random.RandomState(7)
    for n,(x,z) in enumerate(((40,-16),(-62,-16),(24,14),(-46,16))): f.add(join(5,L([(x-3,56,z),(x+2,32,z),(x-1,13,z)],[18,13,12.4]),f.ell(x+2,7,z+2,(19,8.4,17))),MUD,1+n); [f.add(L([(x-10+i*5,53,z+5+3*(2-abs(i-2))),(x-12+i*6,27,z+13+2*(2-abs(i-2))),(x-13+i*6.4,(14,9,13,8,15)[i],z+13)],[7,5.4,.4]),MOSS,26+n) for i in range(5) if z>0]; [f.add(f.ell(x-8+i*9,4,z+17,(4.4,3.6,3)),HORN,30+n) for i in range(3)]
    f.add(join(14,f.ell(-14,84,0,(74,38,34)),f.ell(-34,104,0,(46,32,30))),MUD,10)
    # his coat: hanging moss, long locks over short ones
    def lock(x,y,z,l,r,key,s): f.add(L([(x,y,z),(x-2+s,y-l*.5,z+5),(x-6+s*1.6+q*.6,y-l,z+7)],[r,r*.8,.4]),MOSS,key)
    for i in range(12): x=-88+i*12.6; lock(x,88+8*math.sin((i+.5)/12*3.14),26-abs(i-6)*1.2,(50,58,47,60,52,62,49,60,53,63,50,56)[i],9.4,40,R.randint(-2,3))
    for i in range(11): x=-80+i*12.4; lock(x,106+12*math.sin((i+.5)/11*3.14),30-abs(i-5)*1.6,(30,38,28,40,32,42,30,39,31,38,28)[i],9.6,50,R.randint(-2,3))
    f.add(skin(join(12,f.ell(-20,112,0,(68,20,32)),f.ell(-36,122,0,(42,18,28))),lambda P:2.2*noise(P,.18,6)),GRASS,60)
    # the path somebody wore over him, a fence, and two who live there
    f.add(L([(-70,120,27),(-52,130,24),(-30,132,25),(-8,128,27),(12,119,28)],[2.6]*5),ramp('8c6c44','c8a468','ecd098'),60)
    for i,(x,y) in enumerate(((-74,125),(-66,131),(-57,136))): f.add(L([(x,y-3,16),(x,y+5,16)],[1.1,1.1]),HORN,62)
    f.add(L([(-76,127,16),(-55,139,16)],[.9,.9]),HORN,62)
    tree(f,-30,138,2,q,1.); sheep(f,2,132,10,1); sheep(f,-12,137,4,-1)
    # the long face, hanging low
    f.add(L([(38,92,6),(60,84,10),(74,70,14)],[24,20,17]),MUD,70)
    f.add(join(6,f.ell(76,72,16,(16,17,15)),L([(80,66,18),(93,46,21),(98,34,22)],[13,11.4,11.6]),f.ell(98,33,23,(13.4,10.4,13))),FACE,71)
    f.add(L([(60,82,24),(47,72,30),(40,58+q,30)],[4,6,2]),FACE,72); f.add(L([(92,80,8),(103,76,6),(110,66+q,6)],[3,5,2]),FACE,72)
    for i,(x,l,z) in enumerate(((62,17,31),(69,22,33),(76,21,34),(84,18,32),(91,13,27))): f.add(L([(72+i*2,90,16),(x,86,z-5),(x-1+q*.5,86-l,z)],[8,6.4,.8]),MOSS,73)
    for i,(x,l) in enumerate(((88,17),(95,20),(102,16))): f.add(L([(x,27,24),(x-1,20,25),(x-2+q,27-l,24)],[4.6,4,.5]),MOSS,76)
    f.eye(["kkk","kwk","kkk","kkk"],75,63,40,k='1c1018',w='ffffff'); f.eye(["kkk","kwk","kkk","kkk"],91,63,38,k='1c1018',w='ffffff')
    for x in(93,103): f.eye(["kk","kk"],x,37,40,k='3c2820')
    f.eye(["k..........",".kk......kk","...kkkkkk.."],98,29,40,k='3c2820')
    f.add(L([(50,66,26),(58,52,30),(66,46,30)],[2,2,2]),BOOT,79); bell(f,62,38,32,7)
    for x,y in((-60,122),(-44,130),(18,114),(26,108),(-20,128),(30,104),(-78,112)): f.eye([".p.","pyp",".p."] if int(x)%4 else [".w.","wyw",".w."],x,y,36,p='f49ac0',w='ffffff',y='ffd860')
    return f
def pond_b(ph=.05,act='idle',d=-1,k=1.):
    """the hill stands up, and he's got a pond in his hand"""
    f=pond_fig(ph,act,d,k,236,246); L=f.limb; q=f.w; R=np.random.RandomState(3)
    stone=lambda s_=.09,a=2.6:(lambda P:(lambda c:a*np.clip((c[1]-c[0])*.34,0,1)-a*.5)(cells(P,s_,5)))
    for x,z,n in((-40,-10,1),(2,12,2)): f.add(join(6,L([(x,52,z),(x+3,30,z+2),(x+1,14,z)],[21,17,16]),f.ell(x+5,8,z+2,(23,10,19))),MUD,n); [f.add(f.ell(x-4+i*11,5,z+19,(5.4,4.6,4)),ROCK,3+n) for i in range(3)]
    f.add(L([(-52,124,-12),(-78,88,-10),(-76,46,-4)],[20,15,13]),MUD,8); f.add(skin(join(5,f.ell(-75,32,-3,(17,16,14)),f.ell(-68,19,2,(12,9,10))),stone()),ROCK,9)
    f.add(join(16,f.ell(-24,80,0,(48,42,36)),f.ell(-18,120,0,(56,40,38))),MUD,10)
    for i,(x,y,z,r) in enumerate(((-58,78,26,8),(-46,70,32,6),(-60,66,26,5),(-30,62,34,7))): f.add(f.ell(x,y,z,(r*1.2,r*.86,5)),ROCK,11+i)
    f.add(skin(join(14,f.ell(-22,142,-1,(62,30,40)),f.ell(-38,152,0,(40,24,32))),lambda P:2.*noise(P,.15,6)),GRASS,20)
    for i in range(11): x=-80+i*10.6; l=(26,36,28,42,31,40,27,38,30,36,26)[i]; e=abs(i-5); f.add(L([(x,136-e*1.8,33-e*2.8),(x-1,132-l*.5-e*1.6,38-e*2.8),(x-4+q*.5,130-l-e*1.4,39-e*2.8)],[8.6,7,.4]),MOSS,21)
    tree(f,-50,170,0,q,1.); f.add(L([(-50,170,6),(-60,157,24),(-59,142,34)],[3.4,2.6,1.2]),BOOT,700); f.add(L([(-48,170,6),(-40,156,29),(-34,144,38)],[3.2,2.4,1]),BOOT,700)
    # the long stone face, well out in front
    f.add(join(6,f.ell(42,144,28,(22,20,19)),f.ell(48,122,33,(19,24,17)),f.ell(50,104,34,(17,13,15))),FACE,40); f.add(L([(52,142,47),(55.6,128,50),(55.6,121,51)],[4,4,4.6]),FACE,40); f.add(L([(28,146,45),(38,149.6,50),(47,148,50)],[2.6,3.8,2.4]),FACE,42); f.add(L([(56,148,49),(64,149,45),(69,145,40)],[2.4,3.4,2]),FACE,42)
    f.add(skin(f.ell(38,163,26,(27,11,21)),lambda P:2.*noise(P,.2,5)),GRASS,43); [f.add(L([(x+2,162,42),(x-1,157,47),(x-2+q*.4,162-l,46)],[6,4.6,.4]),MOSS,43) for x,l in((22,20),(31,14),(42,16),(53,12),(61,17))]
    for i,(x,l) in enumerate(((34,30),(41,42),(49,50),(57,41),(64,27))): f.add(L([(x+1,104-abs(i-2)*-1.6,46-abs(i-2)*3),(x,94,49-abs(i-2)*3),(x-3+q,102-l,47)],[6.4,6.4,.4]),MOSS,44)
    f.eye([".kkk.","kwwkk","kkkkk","kkkkk",".kkk."],40,140,60,k='1c1018',w='ffffff'); f.eye([".kkk.","kwwkk","kkkkk","kkkkk",".kkk."],63,140,60,k='1c1018',w='ffffff'); f.eye(["k..........",".kk......kk","...kkkkkk.."],55,110,62,k='3c2820')
    # the near arm: moss sleeve, a stone forearm, five square fingers under a round pond
    f.add(join(5,f.ell(-6,116,40,(22,20,17)),L([(-6,110,44),(-2,84,50)],[17,13])),MUD,60); f.add(skin(join(5,f.ell(-8,126,42,(23,16,18))),lambda P:2.*noise(P,.18,4)),GRASS,61); [f.add(L([(x,124,54),(x-1,114,59),(x-3,124-l,57)],[7,6,.4]),MOSS,61) for x,l in((-24,28),(-14,36),(-4,31),(6,34))]
    f.add(skin(L([(-2,76,50),(14,62,54),(48,62,54)],[13.4,13,10.6]),stone(.075,2.2)),ROCK,62)
    f.add(f.ell(72,64,54,(23,9.6,17)),ROCK,63); f.add(f.ell(72,71.6,54,(18.4,3.2,14),rx=20),SEA,64); f.add(L([(89,66,52),(97,74,51),(97,82,51)],[5,4.4,3.6]),ROCK,65); f.add(L([(79,62,68),(82,70,71)],[5,4]),ROCK,63); f.add(L([(66,62,69),(68,70,72)],[5,4]),ROCK,63); f.add(L([(53,64,66),(50,73,68),(53,80,68)],[5,4.4,3.6]),ROCK,68)
    f.add(f.ell(80,76,50,(4,3.4,3)),MOSS,69); f.add(f.ell(83,79,52,1.9),MOSS,69); f.eye(["k"],84,79.4,56); f.eye(["www..","..www"],70,73,72,w='c4e8f8')
    f.add(L([(24,112,44),(20,98,52)],[1.7,1.7]),BOOT,70); bell(f,22,90,56,7)
    for x,y in((-66,150),(-30,164),(-12,160),(4,154),(-76,140),(-20,150),(28,164),(50,164)): f.eye([".p.","pyp",".p."] if int(x)%3 else [".w.","wyw",".w."],x,y,56,p='f49ac0',w='ffffff',y='ffd860')
    return f
if __name__=='__main__':
    import sys; from multiprocessing import Pool
    N=sys.argv[1].split(',')
    def go(n): i=globals()[n]().im(); i.save(f'/tmp/nb_{n}.png'); return i
    with Pool(4) as p: I=p.map(go,N)
    o=Image.new('RGBA',(sum(i.width for i in I),max(i.height for i in I)),(122,170,120,255)); x=0
    for i in I: o.alpha_composite(i,(x,o.height-i.height)); x+=i.width
    s=max(1,1950//o.width); o.resize((o.width*s,o.height*s),0).convert('RGB').save('/tmp/z.png'); print(o.size,s)
