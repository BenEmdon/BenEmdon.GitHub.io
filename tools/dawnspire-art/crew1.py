# The first three redrawn as solids: a shy toadstool, a sleepy stump, a grumpy dune ogre.
from sdf import *
INK='1a1226'
CAPR=ramp('2c0f22','5c1a30','8e2a36','bd4138','dc6440','f0905c'); CREAM=ramp('3a2638','7c5a5c','b48e7c','dcc09c','f4e2bc','fffbe6'); GILL=ramp('2a1830','4c3044','74505a','9c7470','c4a088')
MOSS=ramp('10231e','1e4030','356238','5c8a3c','8cb448','c4dc6c'); BARK=ramp('150d1e','2a1a2e','44303c','644a48','8a6a54','b0906c'); BARKL=ramp('2a1a2c','5c4040','94705a','c49c74','e4c898','f8ecc8')
SHELF=ramp('3a1c28','7c3c34','b86c3c','e4a454','fcdc90'); LEAF=ramp('10281e','246038','48943c','8cc850','d4f084')
SKIN=ramp('20182e','3c3350','5e5476','857a9c','ada4bc','d2ccd6'); BELLY=ramp('3a2a40','6c5a6c','a08c90','ccb8a8','ead8bc'); CLOTH=ramp('24142c','6c2438','a83c40','d8644c','f49c6c'); STRIPE=ramp('3c2c38','8c7460','ccb088','f0dcac','fff6d8'); WOOD=ramp('20121e','43282c','6c4436','966844','bc9058'); BONE=ramp('3a2c3c','8c7c74','ccbca0','f0e8cc','fffcf0'); ROPE=ramp('2c1c24','6c4c34','a47c48','d8b46c','f4e0a0'); IRON=ramp('14121e','2c2c40','4c5068','7c849c','b8c4d4')
def lerp(a,b,t): return a+(b-a)*t
BIG=["..kkkk..",".kkkkkk.","kkwwkkkk","kkwwkkkk","kkkkkkkk","kkkkkwkk",".kkbbkk.","..kbbk.."]
SHUT=["........","........","k......k",".k....k.","..kkkk.."]
DEEP=ramp('0c1c20','173833','265439','44773f','74a249','b0cc66')
KO=.8; KT=.52; KS=.70
def smallface(b,act,X,y,z):
    P=dict(k=INK,w='ffffff',b='6c5c9c',p='e88c84',r='b84c5c',l='7c5a5c')
    E=[".kk.","kwkk","kkkk","kkkk",".kb."]
    if act=='hurt': E=["k..",".kk","k.."]
    if act=='trick': E=["....",".kk.","k..k"]
    for s in(-1,1):
        b.eye(E,(X(s*10-2),y+1,z),P,s>0 and act=='hurt')
        if act in('attack','wind'): b.eye(["ll..",".lll"],(X(s*10-2),y+9,z),P,s>0)
        b.eye(["pp"],(X(s*18-2),y-6,z),P)
    b.eye(dict(attack=["kkk","krk",".k."],hurt=[".k."],trick=["k.k",".k."],wind=["kk"]).get(act,["k.k",".k."]),(X(-2),y-6,z),P); return b
def toad(ph,act='idle'):
    w=math.sin(ph*math.tau); sq=w*.02; hop=0; tilt=0; lean=0; look=0
    if act=='wind': sq=.10; tilt=5
    if act=='attack': k=[.4,1,.7,.2][int(ph*4)]; sq=-.10*k; tilt=-15*k; hop=9*k; lean=-5*k
    if act=='hurt': tilt=13; sq=.07
    if act=='trick': sq=[.1,-.12,-.02][int(ph*3)%3]; hop=[0,5,1][int(ph*3)%3]
    sy=1-sq; sx=1+sq*.7; b=Body(150,150,72,140,KT); Y=lambda y:y*sy+hop; X=lambda x:x*sx+lean
    # feet and stubby arms
    for s,z in((-1,4),(1,-1)): b.add(ell((X(s*13),6+hop*.4*(s>0),z+6),(9.5,6.4,11)),CREAM)
    body=join(5,ell((X(0),Y(24),0),(25*sx,22*sy,21)),ell((X(-1),Y(13),3),(23*sx,13*sy,20)))
    b.add(skin(body,lambda P:.9*noise(P*v3(1,.28,1),.5,4)+.5*noise(P,.35,9)),CREAM)
    up=dict(idle=0,wind=-3,attack=10,hurt=6,trick=[2,13,8][int(ph*3)%3])[act]
    for s in(-1,1): b.add(limb([(X(s*21),Y(23),8),(X(s*28),Y(17+up*.6),13),(X(s*26),Y(13+up),19)],[5,4.4,5]),CREAM)
    # cap: a heavy hat, its brim sagging, gills under it
    C=(X(2),Y(50),-1); T=dict(rz=-tilt+w*1.2,rx=-9)
    dome=ell(C,(50*sx,34*sy,46),**T); under=ell((C[0],C[1]-17*sy,C[2]),(62*sx,18*sy,58),**T)
    cap=cut(dome,under,5.)
    def brim(P): a=np.arctan2(P[:,2]-C[2],P[:,0]-C[0]); return 1.5*np.sin(a*5+1)+.8*np.sin(a*9)
    b.add(skin(cap,lambda P:brim(P)*np.clip((C[1]+8-P[:,1])/14,0,1)+.9*noise(P,.16,3)+.45*noise(P,.6,5)),CAPR)
    def gill(P): a=np.arctan2(P[:,2]-C[2],P[:,0]-C[0]); return 0*a
    b.add(skin(ell((C[0],C[1]-5*sy,C[2]),(43*sx,9*sy,39),**T),gill),GILL,key=70)
    # warts sit on the skin of the cap
    def on(az,el,r,o=0): 
        a,e=math.radians(az),math.radians(el); p=np.array([math.sin(a)*math.cos(e)*50*sx,math.sin(e)*34*sy,math.cos(a)*math.cos(e)*46]); q=math.radians(T['rz']); t=math.radians(-T['rx'])
        x,y,z=p; y,z=y*math.cos(t)+z*math.sin(t)*-1*-0+0,z; x,y=x*math.cos(q)-y*math.sin(q),x*math.sin(q)+y*math.cos(q); return (C[0]+x,C[1]+y,C[2]+z)
    for az,el,r in((-38,34,10),(8,22,7),(33,40,8.5),(-8,58,7.5),(-68,22,6.5),(62,18,6.5),(-20,12,4.2),(38,14,3.8),(18,70,5),(-52,58,4.6)): 
        c=on(az,el,r); b.add(skin(ell(c,(r,r*.8,r*.8)),lambda P,r=r:.9*noise(P,.55,int(r*7))+.4*noise(P,1.1,2)),CREAM)
    # moss, a sprout and a little brother
    m=on(66,56,0); b.add(skin(ell(m,(15,7,14)),lambda P:3.4*noise(P,.42,8)+1.2*noise(P,.95,3)),MOSS)
    s0=(m[0]-1,m[1]+4,m[2]+4); top=(m[0]-6+w,m[1]+19,m[2]+5); b.add(limb([s0,(s0[0]-1,s0[1]+8,s0[2]),top],[1.5,1.2,1]),LEAF); b.add(ell((top[0]-5,top[1]+1,top[2]),(6,2.6,3.6),rz=-24),LEAF); b.add(ell((top[0]+5,top[1]+3,top[2]),(6.4,2.6,3.6),rz=30),LEAF)
    t0=on(48,42,0); b.add(limb([(m[0]+10,m[1]+1,m[2]+9),(m[0]+12,m[1]+9,m[2]+10)],[2.6,2.2]),CREAM); b.add(cut(ell((m[0]+12.5,m[1]+11,m[2]+10),(7.4,6,7)),ell((m[0]+12,m[1]+4,m[2]+10),(10,5,10)),1.),SHELF)
    # face
    fy=Y(24)+(1 if act=='wind' else 0); fz=30
    if KT<.75: return smallface(b,act,X,fy,fz)
    P=dict(k=INK,w='ffffff',b='5c4c8c'); 
    if act in('hurt',): 
        for s in(-1,1): b.eye(["kk...","..kk.","....k","..kk.","kk..."],(X(s*10-2),fy,fz),P,s>0)
    else:
        for s in(-1,1): b.eye(BIG,(X(s*10-2),fy,fz),P); b.eye(["kkkk...","...kkkk"] if act in('attack','wind') else ["..kkkk.","kk....."],(X(s*10.5-2),fy+8,fz),dict(k='7c5a5c'),s>0)
    for s in(-1,1): b.eye([".ppp.","ppppp",".ppp."],(X(s*17-2),fy-6,fz),dict(p='e88c84'))
    b.eye(dict(attack=[".kkkk.","krrrrk","krrrrk",".kkkk."],hurt=[".kk.","k..k"],trick=[".kkk.","krrrk",".kkk."]).get(act,["k...k",".kkk."] if act!='wind' else [".kkk.","k...k"]),(X(-2),fy-7,fz),dict(k=INK,r='b84c5c'))
    return b

def grain(P,a,f=.5,k=.12,s=1):
    """bark: long furrows running along a"""
    a=v3(*a); a/=np.linalg.norm(a); u=P@a; Q=P-u[:,None]*a*(1-k); n=noise(Q,f,s); return np.abs(n-.5)*2
def wood(f,a,amt=2.2,s=1,fr=.42): return skin(f,lambda P:amt*grain(P,a,fr,.1,s)+.6*noise(P,.8,s+3))
LID=dict(k=INK,w='fff8dc',y='f8c850',o='d88430',l='825844',d='5a3a38')
def stump(ph,act='idle'):
    """a squat old stump with a mop of moss, somebody's nest in it, and very round eyes"""
    w=math.sin(ph*math.tau); sq=w*.016; lean=w*1.0; b=Body(156,146,78,134,KS); arm=0; up=0
    if act=='wind': sq=.07; lean=7; up=20
    if act=='attack': k=[.5,1,.7,.2][int(ph*4)]; sq=-.05*k; lean=-10*k; arm=k
    if act=='hurt': lean=9; sq=.07; up=7
    if act=='trick': k=[0,1,.4][int(ph*3)%3]; up=22*k; sq=.06-.12*k
    sy=1-sq; sx=1+sq*.6; Y=lambda y:y*sy; X=lambda x,y=0:x*sx+lean*y/70
    # roots spread out like a skirt, their toes on the ground
    for x,z,ex,ez,r in((-15,8,-36,14,8.5),(-6,17,-15,29,8),(9,17,14,30,8.4),(18,8,38,12,8.5),(20,-6,33,-10,7),(-20,-6,-32,-10,7)):
        b.add(wood(limb(bend((X(x),Y(22),z*.6),((x+ex)/2,8,(z+ez)/2),(ex,3,ez)),[r,r*.95,r*.8,r*.66,r*.5,r*.3]),(ex-x,-10,0),1.5,abs(int(ex))),BARK,key=1)
    trunk=join(7,limb([(X(0),Y(12),0),(X(0,34),Y(34),0),(X(0,58),Y(58),-1)],[29,27,24.5]),ell((X(0),Y(16),2),(31,14,26)))
    b.add(cut(wood(trunk,(.03,1,0),3.0,3,.27),lambda P:P[:,1]-1.6,1.),BARK,key=1)
    # jagged rim, a couple of splinters higher than the rest
    for a_,h,r in((-88,13,8),(-52,6,8),(62,9,8),(92,19,8),(150,15,9),(205,17,9)):
        q=math.radians(a_); x,z=math.sin(q)*18,math.cos(q)*17; b.add(wood(limb([(X(x,60),Y(56),z),(X(x*1.14,70),Y(62+h*.6),z*1.1),(X(x*1.2,76),Y(64+h),z*1.12)],[r,r*.66,1.2]),(0,1,0),1.5,int(abs(a_))%9+1),BARK,key=1)
    # arms: thin and twiggy, with mittens of twigs
    for s in(-1,1):
        if arm and s<0: P0=[(X(-23,44),Y(44),10),(X(-42,44),Y(42+12*(1-arm)),26),(X(-60,36),Y(36),34)]
        elif up: P0=[(X(s*23,44),Y(44),4),(X(s*39,46),Y(42+up*.4),9),(X(s*45,60),Y(50+up),14)]
        else: P0=[(X(s*24,42),Y(42),5),(X(s*39,34),Y(33+w),12),(X(s*39,20),Y(21+w*1.4),21)]
        b.add(wood(limb(bend(*P0),[6.6,5.6,4.8,4.4,4.2,4]),np.array(P0[2])-np.array(P0[0]),1.4,5+s),BARK,key=20+s)
        e=np.array(P0[2],float); d=e-np.array(P0[1]); d/=np.linalg.norm(d)
        for q,l in((-42,10),(0,12),(40,10)): r=math.radians(q); dx,dy=d[0]*math.cos(r)-d[1]*math.sin(r),d[0]*math.sin(r)+d[1]*math.cos(r); m=e+np.array([dx,dy,.15])*l*.55; b.add(limb([tuple(e),tuple(m),tuple(e+np.array([dx*.9,dy-.12,.4])*l)],[3.6,3,1.9]),BARK,key=20+s)
        if s>0: t=np.array(P0[1],float); b.add(limb([tuple(t),(t[0]+4,t[1]+9,t[2]),(t[0]+3,t[1]+14,t[2]+1)],[2.4,1.6,1]),BARK,key=20+s); [b.add(ell((t[0]+3+lx,t[1]+ly+w*.6,t[2]+2),(5.6,2.6,3.4),rz=r),LEAF) for lx,ly,r in((-4,14,-30),(5,17,24))]
    # moss like a mop of hair, coming down over the brow and one side
    mo=lambda q,amt=3.2:(lambda P:amt*noise(P,.40,q)+1.3*noise(P,.95,3)-.6)
    top=join(6,ell((X(-6,64),Y(63),10),(23,11,17)),ell((X(-22,56),Y(55),9),(12,13,13)),ell((X(13,61),Y(61),13),(12,8,11)),ell((X(-27,44),Y(43),9),(7,9,8)))
    b.add(skin(top,mo(4,3.8)),DEEP,key=50)
    b.add(skin(ell((X(10),Y(12),24),(9,4.4,6)),mo(9)),DEEP)
    for x,y,r in((26,33,9.5),(29,24,7),(25,16.5,5.2)): b.add(cut(ell((X(x,y),Y(y),14),(r,r*.62,r)),ell((X(x,y),Y(y)-r*.62,14),(r*1.6,r*.56,r*1.6)),.8),SHELF)
    # the nest, and who's in it
    nx,ny=X(4,74),Y(74); BLUE=ramp('1c3450','2f5f8c','4f97c0','8cd0e4','d8f6fc')
    b.add(skin(cut(ell((nx,ny,9),(15,7.5,13)),ell((nx,ny+9,9),(11,7,10)),1.),lambda P:1.7*grain(P,(1,.25,.3),.75,.1,4)),ROPE)
    hop=max(0,w)*1.2+(4 if act in('attack','hurt') else 0); by=ny+8+hop
    b.add(ell((nx-1,by,10),(7,6.6,6.4)),BLUE,key=60); b.add(ell((nx-1,by-2,14.5),(4.6,4,3.4)),ramp('6c4c40','c8906c','f4d4a8','fff0d4'),key=61); b.add(limb([(nx-1,by+.4,16),(nx-1.6,by-.2,20)],[1.6,.7]),ramp('6c3c14','c87c28','f8b848'),key=62)
    b.add(limb([(nx-1,by+6,10),(nx+1,by+10,9)],[1.6,.7]),BLUE,key=60)
    for s in(-1,1): b.eye(["kw","kk"],(nx-.5+s*3.6,by+1.6,17),dict(k=INK,w='ffffff'))
    for q in([(-20,18),(-19,26),(-21,32)],[(-9,8),(-8,17),(-10,24),(-9,29)],[(14,52),(15,46),(13,41)],[(4,6),(5,12),(4,17)],[(17,26),(18,32),(17,37)],[(-6,50),(-5,55)],[(24,10),(22,18),(23,24)],[(3,45),(2,51)]): b.mark([(X(x,y),Y(y)) for x,y in q],1,-2,1)
    for x,y in((-20,66),(-8,69),(5,66),(-26,57),(-14,58),(-2,60),(12,60),(-23,47),(20,63)): b.mark([(X(x-3.4,y),Y(y)+1.6),(X(x-1.6,y),Y(y)-.6),(X(x+1.6,y),Y(y)-.6),(X(x+3.4,y),Y(y)+1.6)],50,-1); b.mark([(X(x-1.6,y),Y(y)+1.4),(X(x+1.6,y),Y(y)+1.4)],50,1)
    # face: two hollows with a light burning in each, a stub of a nose, a crooked grin
    fy=Y(36); fx=X(-2,36)
    for s in(-1,1): b.add(cut(ell((fx+s*13,fy,18.5),(11.6,12,7)),ell((fx+s*13,fy-.4,26),(8.6,9.2,9)),1.2),BARK,key=40+s)
    D=dict(k='140c1c',o='c8641c',y='f8b838',w='fff4b0',p='2a1826')
    O=["..kkkk..",".kkkkkk.","kkoyyokk","kkywwykk","kkywwykk","kkoyyokk",".kkkkkk.","..kkkk.."]
    if act in('attack','wind'): O=["kk......","kkkk....","kkkkkkk.","kkyyyokk","kkywwykk","kkoyyokk",".kkkkkk.","..kkkk.."]
    if act=='hurt': O=["........",".kkkkkk.","kkkkkkkk","kokkkkok","kkooookk","kkkkkkkk",".kkkkkk.","........"]
    if act=='trick': O=["..kkkk..",".kkkkkk.","kkkkkkkk","kkoyyokk","koykkyok","kkkkkkkk",".kkkkkk.","..kkkk.."]
    for s in(-1,1): b.eye(O,(fx+s*13,fy,27),D,s>0)
    b.add(ell((fx,fy-8,26),(4,3.4,4.6)),BARK,key=45)
    M=dict(attack=["kkkkkkkk","kokkokko","kkkkkkkk",".kkkkkk."],wind=["kkkkkkk"],hurt=[".kk.kk.","k..k..k"]).get(act,["k......k","kk.kk.kk",".kkkkkk."]); b.eye(M,(fx,fy-17,28),D)
    return b
def ogre(ph,act='idle'):
    w=math.sin(ph*math.tau); by=w*1.1; lean=0; b=Body(196,152,104,140,KO); up=0; hit=0; sq=0
    if act=='wind': lean=8; up=1; by=2
    if act=='attack': k=[.3,1,.9,.3][int(ph*4)]; lean=-11*k; hit=k; by=-3*k
    if act=='hurt': lean=10; by=-2
    if act=='trick': k=[0,1,.3][int(ph*3)%3]; by=3*k; up=.5*k; sq=k
    X=lambda x,y=0:x+lean*y/80; Y=lambda y:y+by
    wr=lambda P:.7*noise(P,.22,3)+.35*noise(P,.7,5)
    # legs and big flat feet
    for s,z in((-1,6),(1,-2)):
        b.add(skin(limb([(X(s*17,24),30,z),(s*20,17,z+2),(s*20,9,z+2)],[14,11.5,10]),wr),SKIN,key=2)
        b.add(skin(join(4,ell((s*21-3,6.4,z+9),(14.5,7,15))),wr),SKIN)
        for i,q in enumerate((-9,-3,3,9)): b.add(ell((s*21-3+q,5,z+22-abs(q)*.32),(3.7,4,4)),SKIN); b.add(ell((s*21-3+q,6.6,z+25.4-abs(q)*.32),(2.1,1.7,1.4)),BONE)
    # one heavy pear with a paler belly
    body=join(10,ell((X(2,44),Y(44),0),(35,28,29)),ell((X(5,72),Y(72),-5),(36,24,26)),ell((X(10,86),Y(86),-9),(25,15,19)))
    b.add(skin(body,wr),SKIN,key=9001)
    b.add(skin(ell((X(-4,46),Y(46),12),(25,23,20.5)),wr),BELLY,key=9002); b.eye([".kk.","k..k"],(X(-6,42),Y(42),33),dict(k='6c5a6c')); 
    for x,y in((-20,78),(-7,79)): b.eye(["kkk","kkk"],(X(x+4,y),Y(y),30),dict(k='5e5476')) if 0 else None
    # cloth: striped wrap, a rope with pots on it
    def fold(P): a=np.arctan2(P[:,2],P[:,0]-X(2,28)); return 1.7*np.sin(a*9)+.7*noise(P,.3,5)
    skirt=cut(cut(ell((X(2,26),Y(29),0),(38.5,25,33)),lambda P:(Y(31)+.05*P[:,0])-P[:,1],1.),lambda P:P[:,1]-(Y(12)+3.*np.sin(P[:,0]*.42)+1.6*np.sin(P[:,0]*.9)),1.); b.add(skin(skirt,fold),CLOTH)
    band=lambda y,h,f0:cut(cut(f0,lambda P:y+h-P[:,1],.5),lambda P:P[:,1]-(y-h),.5)
    b.add(band(Y(17.5),1.7,skin(ell((X(2,26),Y(29),0),(39.3,25.6,33.8)),fold)),STRIPE)
    for i in range(26): a=i/26*math.tau; b.add(ell((X(2,30)+math.cos(a)*39.5,Y(31.5+math.sin(i*1.3)*.4)+math.sin(a)*-1.5,math.sin(a)*34.5),(5,3.2,3.6),rz=24),ROPE,key=60)
    for x,y,z,r in((-22,23,27,6),(-9,20,32,5)): b.add(ell((X(x,y),Y(y)+w*.4,z),(r,r*1.05,r)),ramp('2c141c','6c3028','a85438','d88850','f4c088')); b.add(ell((X(x,y),Y(y)+r+w*.4,z),(r*.62,1.8,r*.62)),ramp('2c141c','8c4430','c87848','f0b478'))
    for q in([(26,60),(30,56),(33,50)],[(24,68),(29,66),(33,61)],[(-30,64),(-27,58)],[(20,40),(25,37),(30,37)]): b.mark([(X(x,y),Y(y)) for x,y in q],9001,-1,1)
    for q in([(-10,34),(-4,32),(3,33),(8,36)],[(-6,62),(0,60),(6,61)]): b.mark([(X(x,y),Y(y)) for x,y in q],9002,-1)
    # far arm hangs
    A=[(X(40,80),Y(80),-8),(X(55,56),Y(57),-2),(X(50,30),Y(31),6)] if not up else [(X(40,80),Y(80),-8),(X(58,68),Y(66),0),(X(56,46),Y(46),9)]
    b.add(skin(limb(bend(*A),[15,14,12.5,11.5,11,10]),wr),SKIN); H=A[2]; b.add(skin(ell(H,(10.5,10.5,10)),wr),SKIN,key=71)
    for i in range(4): b.add(limb([(H[0]-7+i*4.4,H[1]-6,H[2]+5),(H[0]-7+i*4.2,H[1]-13,H[2]+5)],[3.4,2.9]),SKIN)
    for i,q in enumerate((0,.33,.66)): c=[A[1][j]*(1-q)+A[2][j]*q for j in range(3)]; b.add(ell((c[0]+1.4*(1-q)*3,c[1]+1,c[2]),(14.6,3.0,14.2),rz=12+q*5),STRIPE,key=72+i)
    # head, low between the shoulders, too big for him
    hx,hy,hz=X(-13,92),Y(90)+(2 if up else 0),20
    b.add(skin(join(6,ell((hx,hy+4,hz),(23,21,20)),ell((hx-2,hy-9,hz+4),(24,14,19))),wr),SKIN)
    for s in(-1,1): b.add(skin(cut(ell((hx+s*27,hy+4,hz-3),(12,6.4,4),rz=s*24),ell((hx+s*27,hy+4,hz+2.5),(8.4,3.8,3.6),rz=s*24),.8),wr),SKIN,key=80+s)
    b.add(ell((hx+31,hy-3.5,hz+1),(2.7,3.3,1.5)),ramp('5c3414','a86c24','e8ac3c','ffe48c'))
    # lower jaw and tusks
    b.add(skin(ell((hx-3,hy-15,hz+10),(18.5,8.4,12)),wr),SKIN,key=84); b.eye(["kkkkkkkkkkkkkkkkkkkkk"] if not hit and act!='trick' else [".kkkkkkkkkkkkkkkkk.","krrrrrrrrrrrrrrrrrk",".kkkrrrrrrrrrrrkkk.","....kkkkkkkkkkk...."],(hx-3,hy-10,hz+20),dict(k=INK,r='6c2438'))
    for s in(-1,1): b.add(limb([(hx-3+s*12.5,hy-13,hz+20),(hx-3+s*14,hy-5.5,hz+21.5),(hx-3+s*12.6,hy+.5,hz+21)],[3.1,2.4,.9]),BONE)
    b.add(skin(join(3,ell((hx-3,hy-1.5,hz+21),(7.6,5.6,7)),ell((hx-9,hy-3,hz+18.5),(4,3.6,4)),ell((hx+3,hy-3,hz+18.5),(4,3.6,4))),wr),SKIN,key=86)
    # brow and eyes
    b.add(skin(join(4,ell((hx-13.5,hy+13,hz+15.5),(10.6,3.2,6),rz=-13 if act!='hurt' else 14),ell((hx+7.5,hy+13,hz+15.5),(10.6,3.2,6),rz=13 if act!='hurt' else -14)),wr),SKIN,key=87)
    E_=["ddddddd","kkkkkkk","kwakkwk"[:7],".waakw."[:7],"..www.."] ; E_=["kkkkkkk","kwakkaw"[:7]+"","kwakwaw"[:7]," aaaaa ".replace(' ','.')]
    E_=["kkkkkkkkk","kwwakkaww","kwwkwkaww","kwwkkkaww",".wwakaaw.","..wwwww.."]
    if act=='hurt': E_=["k.....","..kkk.","k....."]
    for s in(-1,1): b.eye(E_,(hx-3+s*10.5,hy+5.4,hz+20),dict(k=INK,w='fff4d8',a='e8a03c',d='3c3350'),s>0)
    # a striped cloth wound round his head against the sun, with a topknot
    turb=lambda P:1.8*np.abs(np.sin((P[:,1]-hy)*.55+P[:,0]*.10))+.5*noise(P,.4,6)
    b.add(skin(cut(ell((hx+1,hy+17,hz-1),(26.5,15.5,23.5),rz=-4),lambda P:P[:,1]-(hy+15+.05*(P[:,0]-hx)),1.),turb),CLOTH)
    b.add(band(hy+18.5,1.9,skin(ell((hx+1,hy+17,hz-1),(27.4,16.4,24.4)),turb)),STRIPE)
    b.add(skin(limb(bend((hx+20,hy+17,hz-10),(hx+31,hy+6+w,hz-10),(hx+31+w,hy-12,hz-8)),[5,6,6.4,6,5,2.6]),lambda P:1.3*grain(P,(.2,-1,0),.5,.1,2)),CLOTH)
    b.add(skin(limb([(hx+2,hy+29,hz-4),(hx+6,hy+38,hz-5),(hx+14+w,hy+41,hz-5),(hx+19+w,hy+35,hz-5)],[4.6,5.4,4.2,1.2]),lambda P:1.4*grain(P,(.4,1,0),.5,.1,7)),ramp('140e1c','2c2030','4c3c4c','7c6470','ac94a0'))
    # tufts of sand-coloured hair on the shoulders
    for sx_,sy_,sz_ in((40,92,-4),(34,97,0),(46,86,-2),(-27,93,14),(-20,97,10)): b.add(limb([(X(sx_,sy_),Y(sy_-5),sz_),(X(sx_*1.08,sy_),Y(sy_+2),sz_),(X(sx_*1.2,sy_),Y(sy_+5),sz_+1)],[4,3,.8]),ramp('140e1c','2c2030','4c3c4c','7c6470','ac94a0'),key=99)
    # near arm and the club: a palm trunk with stones tied on
    if up==1: S=[(X(-22,82),Y(80),16),(X(-46,96),Y(90),20),(X(-34,118),Y(112),20)]; tip=(X(4,130),Y(128),10)
    elif hit: S=[(X(-22,82),Y(80),16),(X(-46,60),Y(64),30),(X(-56,40),Y(46),36)]; tip=(X(-86,20),Y(20)-by,40)
    else: S=[(X(-22,82),Y(79),16),(X(-49,60),Y(60),18),(X(-42,36),Y(38),30)]; tip=(X(-62,8),7,36)
    h=np.array(S[2],float); t=np.array(tip,float); d=(t-h)/np.linalg.norm(t-h); tl=h-d*13
    b.add(wood(limb([tuple(tl),tuple(h),tuple(h+(t-h)*.55),tuple(t)],[4,4.6,7.6,10]),d,2.,6,.55),WOOD)
    for q,o in((.62,1),(.8,-1),(.93,1)): c=h+(t-h)*q; n=np.array([-d[1],d[0],0]); n/=np.linalg.norm(n); c=c+n*o*7+np.array([0,0,5]); b.add(skin(ell(tuple(c),(4.6,4.6,4.4)),lambda P:.9*noise(P,.6,3)),ramp('1c1c2c','44485c','74788c','a8acb8','dcdcdc'))
    for q in(.5,.71): c=h+(t-h)*q; r=7.5+q*2.2; b.add(lambda P,c=c,r=r:np.maximum(np.abs((P-v3(*c))@v3(*d))-1.5,np.linalg.norm((P-v3(*c))-((P-v3(*c))@v3(*d))[:,None]*v3(*d),axis=1)-r),ROPE)
    b.add(skin(join(3,ell(S[0],(17,15,15)),limb(bend(*S),[15,14.5,13,12,11.5,10.4])),wr),SKIN); b.add(skin(ell(tuple(h),(10.8,10,10.4)),wr),SKIN,key=91)
    for i in range(4): c=h+d*(-6+i*4)+np.array([0,0,8.6]); n=np.array([-d[1],d[0],0]); b.add(limb([tuple(c+n*5),tuple(c-n*5)],[3.2,2.9]),SKIN)
    for q in(.2,.5,.8): c=[S[1][j]*(1-q)+S[2][j]*q for j in range(3)]; b.add(ell((c[0],c[1],c[2]),(16-q*1.5,3.0,15.6-q),rz=-8),STRIPE,key=94+int(q*10))
    return b
if __name__=='__main__':
    import sys,time; t=time.time(); n=sys.argv[1]; acts=sys.argv[2:] or ['idle']; f=globals()[n]; I=[f(.3,a).draw().im() for a in acts]; print(time.time()-t)
    S=Image.new('RGBA',(sum(i.width for i in I),I[0].height),(112,150,96,255)); x=0
    for i in I: S.alpha_composite(i,(x,0)); x+=i.width
    S.resize((S.width*6//len(I)**0,S.height*6),0).save(f'cr_{n}.png')
