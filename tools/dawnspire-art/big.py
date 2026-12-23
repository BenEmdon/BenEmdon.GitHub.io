# The big ones, at the fights' size: 85 to 150 dots, simple shapes, same edge as everybody.
from wee import *
import crew1
def B(W,H,ph,act,d=-1,foot=6,least=5):
    f=Fig(W,H,ph,act,d,foot=foot); f.b.least=least; f.sq*=.55; f.lean*=.8; f.sy=1-f.sq; f.sx=1+f.sq; return f
SHELL=ramp('4c1820','942c2c','d8583c','f48c54','ffc07c','ffe4ac'); HULL=ramp('30201c','60402c','94683c','c89850','ecc878'); SAILC=ramp('6c6478','b0a8b0','e0d8cc','fffaec'); ROOF=ramp('1c3048','345c80','5c94b8','98ccdc'); TEETH='f0e8d8'
HOUSE=ramp('2c1410','5c2c20','8c4c30','b46c40'); COATN=ramp('06040e','120c20','221834','382850','584078')
def planks(P): return .5*np.sin(P[:,1]*1.5)
def landlord(ph,act='idle',d=-1):
    """a crab the size of a house, with a house on it"""
    inn=act=='indoors'; f=B(192,138,ph,'hurt' if act=='hurt' else ('attack' if act=='ult' else 'idle' if inn else act),d); L=f.limb; u=max(0,f.arm); q=f.w; dn=-9 if inn else 0
    for x,z in((-34,-6),(-25,4),(20,-6),(28,4)): s=1 if x>0 else -1; f.add(L([(x*.7,20+dn,z),(x+s*5,20+dn*.6,z+2),(x+s*6,2,z+4)],[4,3.4,1.2]),SHELL,1+abs(x))
    # hull and house
    f.add(skin(join(3,f.ell(-6,40+dn,-6,(43,17,17)),f.ell(-10,34+dn,-6,(34,14,17))),planks),HULL,40)
    f.add(L([(34,50+dn,-6),(45,58+dn,-6)],[4,1.4]),HULL,40); f.add(L([(-46,48+dn,-6),(-54,59+dn,-6)],[4,1.6]),HULL,40)
    f.add(L([(-46,53+dn,8),(-6,49.6+dn,12),(36,54+dn,8)],[1.5]*3),TAN if 'TAN' in globals() else HULL,41)
    f.add(box(f.p(-12,62+dn,-4),(13,9,9),1.2),HOUSE,42); f.add(join(1.5,L([(-31,71+dn,-4),(7,71+dn,-4)],[2.4,2.4]),box(f.p(-12,75+dn,-4),(14.6,3.4,9),1.),box(f.p(-12,79+dn,-4),(10,2.6,7),1.)),ROOF,43); f.add(L([(-4,76+dn,-4),(-4,86+dn,-4)],[2.6,2.8]),ROOF,44)
    f.add(L([(20,50+dn,-4),(23,90+dn,-4)],[1.8,1.3]),HULL,45); f.add(skin(join(1.5,*[L([(24,88+dn-j*3.4,-3),(33+q*(1+j*.2),87.4+dn-j*3.4+q*.5,-3),(43+q*1.6-abs(j-2.4)*2.4+(j%2)*3,85+dn-j*3.2,-3)],[2.4,2.4,1.2]) for j in range(7)]),lambda P:.7*np.sin(P[:,0]*.45+ph*6.28)),SAILC,46); f.add(L([(23,90+dn,-4),(31+q,92.4+dn,-3)],[1.6,.5]),TAB if False else ROSE,47)
    for i in range(2): f.add(f.ell(-4-i*2.6-q,92+dn+i*5+(ph*4)%1*2,-3,2.6-i*.6),SAILC,48+i)
    [f.eye(["ooooooo","oyyoyyo","oyyoyyo","ooooooo","oyyoyyo","ooooooo"],wx,62+dn,8,o='3c1c14',y='ffd860') for wx in(-18,-6)]
    # the crab under it
    f.add(join(4,f.ell(4,24+dn,6,(30,14,18)),f.ell(12,20+dn,12,(20,10,14))),SHELL,60)
    if not inn:
        f.b.eye([("m"*22),("mtmmtmmtmmtmmtmmtmmtmm"),("mttmttmttmttmttmttmttm" if f.open<.3 else "m"*22),("."+"m"*20+".")]+(["..mmtmmtmmtmmtmmtmmt.."] if f.open>.3 else []),f.p(13,17,27),dict(m='3c0c1c',t=TEETH),False)
        for x,z in((7,24),(21,22)): f.add(L([(x,30,z-4),(x+1,41+q*.6,z)],[2.2,1.9]),SHELL,61+x); f.add(f.ell(x+1.4,45+q*.6,z+1,(4.6,4.4,4)),SAILC,63+x); f.eye(["kk","kk"] if not f.shut else ["kkkk"],x+2.6,44.4+q*.6,z+6); f.add(L([(x-3.4,49.4+q*.6+(x<10)*0,z+3),(x+6.4,47.6+q*.6,z+3)],[1.7,1.6]),SHELL,65+x)
    up=4+u*16
    for x0,s,z,g in((30,1,16,1),(-26,-1,14,.8)):
        if inn: f.add(join(2,f.ell(x0*.7+4,18,26,(10,8,6)),f.ell(x0*.7+10,24,26,(6,5,4))),SHELL,80+x0); continue
        ex,ey=x0+s*(10+u*6*(s>0)),26+up*.6*(g if s>0 else .4); f.add(L([(x0*.9,22,10),(ex,ey-4,z)],[5,4.4]),SHELL,80+x0); hy=ey+13; hx_=ex+s*4
        f.add(join(3,f.ell(hx_,hy-4,z+2,(8.4*g,9*g,6)),L([(hx_-3*s,hy+2,z+2),(hx_-6*s,hy+13*g,z+2),(hx_-2*s,hy+23*g,z+2)],[5.4*g,4.6*g,.6])),SHELL,82+x0); f.add(L([(hx_+5*s,hy,z+3),(hx_+(9+f.open*3)*s,hy+9*g,z+3),(hx_+(4+f.open*5)*s,hy+18*g,z+3)],[3.8*g,3.2*g,.5]),SHELL,83+x0)
    return f
PLATE=ramp('2c3048','5c6888','94a4c0','c8d4e4','f4f8fc'); CAPE=ramp('380c1c','741c30','b03440','dc5c50'); BEARD=ramp('8c88a0','c4c0cc','eceae8','ffffff')
def captain(ph,act='idle',d=-1):
    """thirty years on the same door. A goblin, and nobody's mentioned how tall"""
    f=B(160,132,ph,'attack' if act=='ult' else act,d); L=f.limb; u=max(0,f.arm); q=f.w; big=act in('ult','wind')
    f.add(skin(join(4,f.ell(-14,34,-10,(18,30,6)),f.ell(-20-q,14,-10,(16,14,6))),lambda P:1.1*np.sin(P[:,0]*.7+q)),CAPE,1)
    for x,z in((9,6),(-10,3)): f.add(L([(x,22,z),(x,8,z)],[7,6]),PLATE,2+z); f.add(f.ell(x+3,4,z+3,(8,4.4,6.4)),PLATE,3+z); f.add(f.ell(x,22,z+2,(8,7,7)),CAPE,4+z)
    f.add(join(4,f.ell(0,42,0,(20,20,16)),f.ell(1,34,2,(20,13,16))),PLATE,10); f.add(cut(f.ell(1,27,2,(20.6,4,17)),f.ell(0,60,0,1)),BRS,11); f.eye(["yyyy","yooy","yyyy"],7,27,20,y='ffd860',o='b07818')
    f.add(L([(-17,52,4),(-25,40,8),(-15+u*4,34+u*10,18)],[7.4,6.2,5]),PLATE,12)
    f.add(join(2,f.ell(5,67,4,(13,12,12)),f.ell(15,64,8,(5.4,4,4))),GOB,20); f.add(L([(-5,68,4),(-16,75+q*.4,0)],[4,.7]),GOB,21)
    f.add(skin(join(4,f.ell(8,56,10,(12,9,8)),f.ell(9+q*.6,44,14,(8,10,6)),f.ell(10+q,36,15,(4,6,4))),lambda P:.7*np.sin(P[:,0]*1.4+P[:,1]*.3)),BEARD,22); f.add(L([(6,61,16),(18,59.6,15)],[2.6,1.4]),BEARD,23)
    f.add(cut(f.ell(4,74,3,(15,13,14)),f.ell(14,63,14,(15,9.6,14)),.5),PLATE,24); f.add(L([(-10,71,8),(6,71.4,17.4),(18,72,8)],[1.7]*3),BRS,25)
    f.add(skin(L([(0,85,0),(-9,93+q*.4,0),(-22,90+q,0),(-28,80+q*1.6,0)],[4,6,5.4,1]),lambda P:.8*np.sin(P[:,0]*1.2)),CAPE,26)
    f.eyes([(9,67.4,16),(16,67.4,13)],["wwk","wkk"],shut=["kkk"]); 
    for x in(9,15): f.eye(["w","w"],x,58,20,w='fffaec')
    hx_,hy=(18+u*8,40+u*18)
    a=(-88+u*140) if act in('attack','ult') else (60 if act=='wind' else -88); ca,sa=math.cos(math.radians(a)),math.sin(math.radians(a)); T=22
    f.add(L([(hx_+ca*2,hy+sa*2,T),(hx_+ca*36,hy+sa*36,T),(hx_+ca*42,hy+sa*42,T)],[3.6,3.4,.5]),PLATE,30); f.add(L([(hx_-sa*8,hy+ca*8,T),(hx_+sa*8,hy-ca*8,T)],[2,2]),BRS,31); f.add(L([(hx_,hy,T),(hx_-ca*8,hy-sa*8,T)],[1.8,2.4]),BRS,31)
    f.add(L([(17,52,8),(24,44+u*8,14),(hx_,hy+1,T+1)],[7.4,6.2,5]),PLATE,32); f.add(f.ell(hx_-ca*2,hy-sa*2,T+3,5),GOB,33); return f
WATER=ramp('060c20','0c1638','162858','204884','3c78b4','78b4d8'); FOAM=ramp('5c84b4','a8d0e8','e4f6fc','ffffff')
def undertow(ph,act='idle',d=-1):
    """a wave that never finished falling, with somebody in it"""
    f=B(172,136,ph,'attack' if act=='ult' else act,d); L=f.limb; u=max(0,f.arm); q=f.w; a=ph*math.tau; o=f.open
    # its arms are waves too: they roll up out of the same water and break at the top
    AR=[]; TIP=[]
    for x0,s_,z,r in((22,1,10,1),(-34,-1,8,.86)):
        k_=u*(1 if s_>0 else .4); P=[(x0,26,z),(x0+s_*16,26+k_*8,z+3),(x0+s_*(27+k_*6),40+k_*18+q*1.5*s_,z+4),(x0+s_*(24+k_*12),56*r+k_*26+q*2*s_,z+5),(x0+s_*(14+k_*20),63*r+k_*28+q*2*s_,z+6)]
        AR.append(L(P,[12*r,9.6*r,7.4*r,5.4*r,2.2])); TIP.append(L([P[2],(P[3][0]+s_*2,P[3][1]+2,z+6),(P[4][0],P[4][1]+2,z+7),(P[4][0]-s_*7,P[4][1]-4,z+8)],[2.4,4.4*r,4*r,1.2]))
    f.add(skin(join(12,*AR,f.ell(-6,8,0,(52,10,18)),f.ell(-14,34,0,(32,34,20)),f.ell(-4+u*4,70,0,(25,24,17)),L([(4,82,2),(22+u*8,90+q,4),(37+u*12,82+q,6)],[14,10,2])),lambda P:1.8*np.sin(P[:,1]*.34+P[:,0]*.16+a)),WATER,1)
    f.add(skin(join(4,L([(-28,78,2),(-16,93,4),(4,99,5),(24+u*8,98+q,6),(39+u*12,87+q,7)],[4,6,6.4,6,2.6])),lambda P:2.*noise(P,.3,4)+1.2*np.sin(P[:,0]*.5+a)),FOAM,2)
    for n_,t in enumerate(TIP): f.add(skin(t,lambda P:1.6*noise(P,.34,4)+.8*np.sin(P[:,0]*.6+a)),FOAM,4+n_)
    for x,h,z in((-46,10,8),(-24,14,14),(6,12,17),(34,9,12)): f.add(skin(f.ell(x+q*1.4,3,z,(13,5,6)),lambda P:1.4*noise(P,.35,int(h))),FOAM,3)
    n=17+int(o*8); M=[]
    for y in range(n):
        c=(y-(n-1)/2)/((n-1)/2); hw=int(17*math.sqrt(max(0,1-abs(c)**2.6)))+1; row=''
        for x in range(-18,19):
            if abs(x)>hw: row+='.'; continue
            t=(x+20)%5; tip=y if y<n/2 else n-1-y; edge=int((1-math.sqrt(max(0,1-(abs(x)/18.5)**2)))*n*.45); k_=tip-edge; row+='t' if 1<=k_<=(4 if t in(1,2) else 1 if t in(0,3) else 0) and abs(x)<16 else 'm'
        M.append(row)
    f.b.eye(M,f.p(6,47-o*3,24),dict(m='040818',t='dceef4'),False)
    if f.shut: f.eyes([(-2,74,16),(17,74,16)],["kkkkk"],shut=["kkkkkk"])
    else:
        for x in(-3,16): f.b.eye([".kkkkkk.","kkcccckk","kccwwcck","kkcccckk",".kkkkkk."],f.p(x,75,18),dict(k='040818',c='8cf0f0',w='ffffff'),False)
    for i in range(3): f.eye(["w"],-34+i*30+q*2,62+i*14-(ph*3%1)*6,22)
    return f
COAT=ramp('0c0818','1c1430','30244c','4c3c70','7060 98'.replace(' ','')); LINER=ramp('380c1c','741c30','b03440','dc5c50'); PALE=ramp('5c5470','948ca4','c8c0c8','ece6e0'); PALEC=ramp('6c6484','b0a8c0','e4dee4','ffffff'); JET=ramp('04030a','0c0814','181024','281c3c'); GLOW=ramp('a83c18','ec8428','ffd050','fff4a8','ffffff'); SILV=ramp('4c5070','8c94b0','c8d0dc','f8fafc')
def umber(ph,act='idle',d=-1,coat=None):
    """he swallowed the last of the light to keep it safe, and can't do his top button up"""
    if act=='open': coat=coat or 'lit'
    f=B(140,136,ph,'attack' if act=='ult' else 'idle' if act=='open' else act,d); L=f.limb; u=max(0,f.arm); q=f.w; H=5
    f.add(skin(join(6,f.ell(0,H,0,(21,5,13)),L([(-1,62,0),(-1+q*.4,8,0)],[9.4,17])),lambda P:.9*np.sin(P[:,0]*.75+q*.6)*np.clip((60-P[:,1])/40,0,1)),COATN,1)
    if coat:
        f.add(skin(L([(-17,60,2),(-27-q,30,2),(-31-q,6,3)],[5,8,9]),lambda P:.8*np.sin(P[:,0]*.9)),PALEC if coat=='lit' else JET,2); f.add(skin(L([(15,60,2),(26+q,30,2),(30+q,6,3)],[5,8,9]),lambda P:.8*np.sin(P[:,0]*.9)),JET if coat=='lit' else PALEC,3)
        f.add(L([(3,58,3),(3,9,5)],[4,9]),PALEC if coat=='lit' else JET,4)
    f.add(join(5,f.ell(0,64,0,(15,8,9)),f.ell(0,54,0,(11,14,9))),COATN,5)
    f.add(cut(f.ell(4,46,8,(8.6,11,5.4)),f.ell(4,46,60,1),.1) if coat else f.ell(4,45,7.6,(6.4,8,4.6)),GLOW,6)
    if not coat:
        f.add(L([(3,62,9),(4,54,11)],[.9,1.6]),GLOW,6); f.add(L([(4,36,12),(4,24,13)],[1.5,.5]),GLOW,6)
        for y in(56,34,26): f.eye(["yy","yo"],8.6,y,16,y='ffe27a',o='b07818')
    f.add(L([(-11,70,-2),(-15,82+q*.3,-3)],[5,.8]),LINER,8); f.add(L([(11,70,2),(15,80+q*.3,2)],[4.6,.8]),LINER,9)
    f.add(L([(0,70,1),(1,76,1)],[3.4,3.4]),PALE,10); f.add(join(2,f.ell(2,85,1,(8.4,10,8.4)),f.ell(4,78,3,(5.4,5,5.4))),PALE,11)
    for s,z in((-1,2),(1,-2)): f.add(L([(2+s*7,85,z),(2+s*21,91+q*.6,z-1)],[2.8,.4]),PALE,12)
    f.add(cut(join(3,f.ell(0,89,-1,(9.6,10,9.4)),L([(-7,88,-3),(-13,72,-5),(-14-q,58,-5)],[6,6,1.4])),f.ell(6,82,8,(8.6,9.6,8.6)),.6),JET if False else SILV,13)
    f.add(join(2,L([(6,95,4),(0,101,1),(-9,102+q*.4,-2),(-15,98+q*.6,-3)],[4,4.6,3,.5]),L([(2,97,3),(-6,97,-1)],[4,4])),SILV,13)
    f.eyes([(3.4,84,11),(8.6,84,9)],["yyyk","kyyk","kkkk"] if not f.shut else ["kkkk"],shut=["kkk"]); f.eye(["kkkk"] if o_(f) else ["kkkk"],6.4,76.6,10,k='4c3c5c')
    for x0,s,z in((14,1,6),(-15,-1,4)):
        ex,ey=x0+s*7,46+u*10*(s>0); hx_,hy=x0+s*5+u*15*(s>0),30+u*34*(s>0)+(6 if s<0 and u else 0); f.add(L([(x0,63,1),(ex,ey,z),(hx_,hy+4,z+2)],[5.6,4.6,4.4]),COATN,30+x0); f.add(f.ell(hx_,hy+3,z+2,(4.6,2,4.4)),BRS,31+x0)
        for e in(-1,0,1): f.add(L([(hx_+e*1.6,hy+1,z+3),(hx_+e*3+s*1.5,hy-6+u*8*(s>0),z+4),(hx_+e*3.4+s*3,hy-11+u*17*(s>0),z+5)],[1.8,1.4,.4]),PALE,32+x0)
    return f
def o_(f): return f.open>.3
GRASS=ramp('183c34','2c6440','4c8c4c','80b858','b8dc78'); MUD=ramp('2c2430','50404c','7c6860','a89480','d0bc9c')
def pondman(ph,act='idle',d=-1,k=1.,foot=15):
    """a hill with legs"""
    walk=act=='walk'; nap=act=='sleep'; f=Fig(250,196,0 if walk or nap else ph,'idle' if walk or nap else act,d,foot=foot,k=k); f.b.least=7 if k>.8 else 5 if k>.5 else 3; f.sq*=.55; f.lean*=.8; f.sy=1-f.sq; f.sx=1+f.sq
    L=f.limb; u=max(0,f.arm); q=f.w; R=np.random.RandomState(4); a=ph*math.tau; st=math.sin(a) if walk else 0; dn=-38+math.sin(a)*1.2 if nap else abs(st)*3 if walk else 0
    for n,(x,z) in enumerate(((52,-14),(-58,-14),(28,12),(-40,14))):
        if nap: continue
        s_=st*(1 if n in(0,3) else -1); lift=max(0,s_)*9; x2=x+s_*9
        f.add(join(4,L([(x*.9,54+dn,z),(x2,10+lift,z)],[17,16]),f.ell(x2+2,6+lift,z+2,(20,7,16))),MUD,1+x); [f.eye(["nnn","nn."] if k>.8 else ["nn"] if k>.5 else ["n"],x2-9+i*8,4+lift,z+20,n='ecdcb8') for i in range(3)]
    f.add(skin(join(14,f.ell(-14,80+dn,0,(76,42,34)),f.ell(-26,98+dn,0,(46,32,28))) if not nap else up_only(join(14,f.ell(-14,42,0,(80,40,34)),f.ell(-26,60+dn*0,0,(46,32,28))),1),lambda P:1.6*noise(P,.12,3)+.8*noise(P,.4,4)),MUD,10)
    f.add(skin(join(12,f.ell(-16,104+dn,0,(74,27,35)),f.ell(-28,118+dn,0,(44,20,28)),*( [f.ell(-16,86+dn,2,(78,30,35))] if nap else [])),lambda P:3.4*noise(P,.16,6)+1.6*noise(P,.5,7)),GRASS,11)
    f.add(L([(-40,132+dn,2),(-34,146+dn,2),(-44+q,158+dn,2)],[4,3,1.6]),BOOT,12); f.add(L([(-35,144+dn,2),(-22+q,152+dn,2)],[2.2,1]),BOOT,12)
    for x,y,r in((-46,160,12),(-32,164,10),(-20,156,8)): f.add(skin(f.ell(x+q,y+dn,3,(r,r*.74,r*.8)),lambda P:1.6*noise(P,.35,9)),LEAF,13+x)
    hy=66-u*8+q+(dn if walk else 0) if not nap else 27; f.add(skin(join(8,f.ell(66,hy,14,(27,24,22)),f.ell(74,hy-(12 if not nap else 7),18,(21,14,19))) if not nap else up_only(join(8,f.ell(66,hy,14,(28,22,22)),f.ell(76,hy-8,18,(23,15,19))),1),lambda P:.8*noise(P,.3,8)),MUD,40); f.add(skin(f.ell(58,hy+18,8,(26,11,22)),lambda P:2.6*noise(P,.2,5)),GRASS,41)
    f.add(L([(40,hy+8,20),(32,hy-3,26)],[6,3]),MUD,42); shut=f.shut or nap; big_=k>.8
    for x in(62,82): f.b.eye((["kkkk","kwkk","kkkk","kkkk"] if big_ else ["kk","kk"] if k>.5 else ["k"]) if not shut else (["kkkkkk"] if not nap else (["k......k",".kkkkkk."] if big_ else ["k...k",".kkk."])),f.p(x,hy+2,37),dict(k='1c1018',w='ffffff'),False)
    if k>.5: f.b.eye([".kkkkkkkkkkkkkkkk.","k................k"] if big_ and f.open<.3 else [".kkkkkkkkkkkkkk.","kmmmmmmmmmmmmmmk","kmmmmmmmmmmmmmmk",".kkkkkkkkkkkkkk."] if big_ else [".kkkkkkkk."] if not nap else ["k......k",".kkkkkk."],f.p(76,hy-14,38),dict(k='3c2c34',m='5c2030'),False)
    if not nap: f.add(L([(52,hy-20,26),(58,hy-26,30)],[2,2]),BOOT,43); f.add(join(1,f.ell(58+q+st*3,hy-32,32,(6,6,6)),f.ell(58+q+st*3,hy-36,32,(7.4,2,7.4))),BRS,44)
    for i in range(16 if k>.5 else 7): x,y=R.uniform(-80,40),R.uniform(98,124); f.eye(([".p.","pyp",".p."] if i%2 else [".w.","wyw",".w."]) if k>.6 else ["p"] if i%2 else ["w"],x,y+dn,40,p='f49ac0',y='ffd860')
    return f
def scaled(fn,key,k):
    def g(ph,act='idle'):
        v=getattr(crew1,key); setattr(crew1,key,k)
        try: return fn(ph,act)
        finally: setattr(crew1,key,v)
    return g
ogre=scaled(crew1.ogre,'KO',.40); deadwood=scaled(crew1.stump,'KS',.46)
def im(n,ph=0,act='idle'): f=globals()[n](ph,act); return f.im() if hasattr(f,'im') and isinstance(f,Fig) else f.draw(ambient=.38).im()
if __name__=='__main__':
    import sys; from multiprocessing import Pool
    N=sys.argv[1].split(','); acts=sys.argv[2].split(',') if len(sys.argv)>2 else ['idle']; J=[(n,.05 if a=='idle' else .25,a) for a in acts for n in N]
    def go(j): return im(*j)
    with Pool(4) as p: I=p.map(go,J)
    n=len(N); H=max(i.height for i in I); o=Image.new('RGBA',(sum(i.width for i in I[:n]),H*len(acts)),(122,170,120,255))
    for r in range(len(acts)):
        x=0
        for i in range(n): m=I[r*n+i]; o.alpha_composite(m,(x,H*(r+1)-m.height)); x+=m.width
    s=max(1,1950//o.width); o.resize((o.width*s,o.height*s),0).convert('RGB').save('/tmp/z.png'); print(o.size,s,[i.getbbox()[3]-i.getbbox()[1] for i in I[:n]])
