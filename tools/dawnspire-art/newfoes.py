# The new ones, one from each part of the country, by the same hand as small.py: x runs the way they look, y up, z towards you.
import sys,math
from PIL import Image
from small import *
import small
IRON2=ramp('14162a','2c3048','4c526e','747c9a','a8b2c8','e0e8f0'); CLAW=ramp('3c1424','842c34','cc4c3c','f07c50','ffb87c'); RUSTY=ramp('2c1420','6c2c28','a85034','d8844c'); WEED=ramp('10302c','20584c','389068','78c888'); BARN=ramp('54506c','a8a4b8','e8e4e0','ffffff')
EELS=ramp('1c1838','34306c','5454a4','8480d0','bcb4ec'); EELB=ramp('8c5864','d8a498','f8dcc0','fff8e4'); FIN=ramp('5c1440','b02c5c','f05c70','ffa48c'); SANDH=ramp('8c5430','c88848','ecb468','f8d898','fff0c4')
GHOST=ramp('14444c','2c7c78','58b8a0','98e4c0','d0fcdc','ffffff'); MOSSG=ramp('123424','246040','40904c','84c45c','ccec84'); HORN=ramp('3c3428','74644c','b0a07c','e4dcb4','fffbe4')
STRAW=ramp('54300c','9c6018','dc9c2c','f8cc54','ffec98'); TWINE=ramp('6c1c28','b03434','e8604c'); SNOUT=ramp('6c3034','b86450','e8947c','ffc8ac'); TUSK=ramp('6c5c54','c8bca4','fff8e4'); HOOF=ramp('1c1418','3c2c30','685054')
BLACK=ramp('08080f','0c0c16','12121e'); STEEL=ramp('141828','2c3450','50608c','8094bc','b8cce4','f0f8ff'); TRIM=ramp('5c3010','a86c1c','e8b03c','ffe48c'); PLUM2=ramp('0c1c54','1c3c94','3c6cd4','88b0f8'); SURC=ramp('4c0c24','8c1c34','c83c44','f07060')
OAK=ramp('2c1410','5c3020','905030','c07c48','e4ac70'); HOOP=ramp('1c2030','444c64','78849c','b8c4d4'); GUM=ramp('4c0c28','9c2848','dc5c6c','ff9c94'); TOOTH=ramp('a49484','ece0c8','fffcf0')
def band(body,axis,at,half,out=.7): return lambda P: np.maximum(body(P)-out,np.abs(P[:,axis]-at)-half)
def hermit(ph,act='idle',d=-1):
    """a hermit crab who found something better than a shell"""
    f=Fig(100,78,ph,act,d); L=f.limb; u=f.arm; q=f.w; t=0
    if act=='wind': t=.55
    if act=='attack': t=[.2,-.1,-.05,0][int(ph*4)]
    if act=='trick': t=.3+.12*q
    for s in(1,-1):
        for i,(x,z) in enumerate(((6,8),(9,2),(8,-4))): f.add(L([(s*x*.8+2,8,z),(s*(x+5)+2,10+q*.5*(i-1),z+1),(s*(x+7.6)+2,1,z+1)],[1.8,1.6,.8]),CLAW,1)
    # the cannon, on its back, muzzle over its head
    a=.30+t; cx,cy=-7,27; ca,sa=math.cos(a),math.sin(a); P=lambda s_,h=0:(cx+s_*ca-h*sa,cy+s_*sa+h*ca,-2)
    f.add(join(1.4,L([P(-15),P(-8)],[8.6,9.4]),L([P(-8),P(17)],[9.2,6.6])),IRON2,3)
    f.add(f.ell(*P(-22)[:2],-2,(3.4,3.4,3.4)),IRON2,3); f.add(L([P(-24),P(-14)],[2.2,3]),IRON2,3)
    for s_,r in((-9,10),(3,8.8),(11,8.0)): f.add(L([P(s_-.8),P(s_+.8)],[r,r]),TRIM if s_==3 else IRON2,4)
    f.add(join(.6,L([P(17),P(20)],[7.4,8.2])),IRON2,5); f.add(f.ell(*P(24.6)[:2],-1,(4.4,4.4,4.6)),BLACK,6)
    f.add(L([P(-11,9),P(-12,14),P(-15,17+q)],[.8,.7,.5]),LATH,7)
    if act in('wind','trick'): f.add(f.ell(*P(-15,18+q)[:2],-1,2.4),ramp('d84c1c','ffa030','fff0a0'),7)
    for s_,h,r in((-3,7,2.),(-6,3,1.6),(6,-3,1.8)): x,y,z=P(s_,h); f.add(f.ell(x,y,6,(r,r,1.6)),BARN,8); f.eye(["k"],x,y,8)
    f.add(L([P(-12,-3),(P(-14,-9)[0],12,5),(P(-14)[0]-1+q,6,6)],[2,1.8,.8]),WEED,9)
    # the crab: soft body, a big claw in front and a small one behind
    f.add(join(2,f.ell(5,9.6,3,(10.4,6.4,8.4)),f.ell(0,12,0,(8,6,7))),CLAW,10)
    for x,z,b in((8.4,7,0),(13,4,1)): f.add(L([(x-2,13,z),(x+2,19+q*.4,z+2)],[1.2,1]),CLAW,11+b); f.add(f.ell(x+2.4,20.6+q*.4,z+2,3),PAPR if 'PAPR' in globals() else BARN,11+b)
    for x,y,z,k_,v in((19,9,8,1.18,u*7),(-2,6,11,.8,u*3)):
        f.add(L([(x-8,9,z-2),(x-2,8+v*.4,z)],[2.6,2.4]),CLAW,14+x); f.add(f.ell(x+2,y+v,z+1,(6*k_,5*k_,4*k_),rz=16),CLAW,14+x); f.add(L([(x+4*k_,y+v+3*k_,z+1),(x+11*k_,y+v+(7+f.open*3)*k_,z+1)],[2.7*k_,.8]),CLAW,14+x); f.add(L([(x+4*k_,y+v-1*k_,z+1),(x+11.6*k_,y+v+1*k_,z+1)],[2.3*k_,.8]),CLAW,14+x)
    f.eyes([(11.4,20.6+q*.4,12),(16,20.6+q*.4,9)],EY3); f.eye([".kk.","k..k"] if f.open<.3 else ["kkkk",".kk."],11,9,11)
    if act=='attack' and int(ph*4) in(1,2):
        i=int(ph*4); x,y,z=P(27)
        for dx,dy,r in((3,1,6),(9,4,5),(8,-4,4.4),(14,1,3.4)): f.add(f.ell(x+dx*(1+.3*(i-1)),y+dy,2,r*(1 if i==1 else .8)),ramp('b8a89c','e4dcd0','fffaf0') if i==2 else ramp('e85c1c','ffa838','fff4b0'),40+dx)
    return f
def eel(ph,act='idle',d=-1):
    """up out of the sand as far as it wants to be, and grinning"""
    up=act=='up'; f=Fig(92,96,ph,'idle' if up else act,d); L=f.limb; u=f.arm; q=f.w; r=math.cos(ph*math.tau)
    if up: f.hop=0;f.arm=0;f.sq=0
    g=lambda a,k_=1.:skin(a,lambda P:k_*noise(P,.4,3))
    if up: # only the back fin and the sand it's pushing along
        f.add(up_only(g(join(5,f.ell(4+q*2,2,2,(17,7+q*.6,11)),f.ell(-14+q*2,1,0,(15,4.6,9)))),.2),SANDH,1); f.add(cut(f.ell(-2+q*2,9,2,(7.6,11,1.6),rz=-24),f.ell(-9+q*2,13,2,(6.4,9,4),rz=-10),.4),FIN,2); return f
    K=[(-6,12,0),(-11+q*1.4,16,0),(-9+q*2.6,32,0),(1+q*2+f.fwd,46,1),(7+q*1.4,58-u*10,2)]
    if act=='wind': K=[(-6,12,0),(-13,14,0),(-14,28,0),(-9,40,1),(-2,50,2)]
    if act=='attack': K=[(-6,12,0),(-10,16,0),(-4,32,0),(8+u*4,42-u*5,1),(17+u*7,44-u*13,2)]
    f.add(L([(x-3,y+1,z-3) for x,y,z in K],[9,8.4,7.6,7,6]),EELS,1); body=L(K,[10.4,9.6,8.8,8.2,8]); f.add(body,EELS,1)
    f.add(L([(x+4.4,y,z+5) for x,y,z in K[:4]]+[(K[4][0]+3,K[4][1]-5,7)],[6.4,6,5.6,5.2,4.4]),EELB,2)
    for i in range(6): # stripes round the back
        v=.12+i*.15; n=len(K)-1; j=min(n-1,int(v*n)); w=v*n-j; x,y=[K[j][a]+(K[j+1][a]-K[j][a])*w for a in(0,1)]; f.add(L([(x-9.4,y+2.6,2),(x-4,y,8.4)],[1.5,1.]),ramp('ffc060','ffd890','fff0c0'),3)
    hx,hy,_=K[4]
    f.add(L([(hx-7,hy+3,0),(hx-12,hy-8,-1),(K[3][0]-12,K[3][1]-2,-1),(K[2][0]-13,K[2][1]+2,-1)],[3.4,3,2.6,.8]),FIN,4) # crest
    f.add(join(3,f.ell(hx+1,hy+3,2,(10.6,8.4,8.8)),f.ell(hx+9,hy+1.4,3,(8.6,5.6,7))),EELS,5)
    o=2.4+f.open*6; f.add(f.ell(hx+8,hy-3-o*.5,3.4,(9,3.2+o*.3,6.6),rz=-6-f.open*8),EELB,6); f.add(f.ell(hx+9.4,hy-1.6-o*.25,5.4,(7.6,1.2+o*.5,5.6)),GUM if act=='attack' else BLACK,7)
    f.eye(["w.w.w.w.w","wwwwwwwww"] if act!='attack' else ["w.w.w.w.w"],hx+9.6,hy-1,12); 
    if act=='attack': f.eye(["w.w.w.w"],hx+9.6,hy-6.4-o*.3,12)
    f.add(L([(hx+3,hy+10,1),(hx-1,hy+17+q,0),(hx-8,hy+20+q,0)],[2,1.5,.4]),FIN,8); f.add(L([(hx-3,hy+2,8),(hx-9,hy-3+q,10)],[3,.6]),FIN,9)
    for x_,z_ in((hx+3,9),(hx+11,6.4)): f.add(f.ell(x_,hy+7,z_,3.4),ramp("c88820","ffd84c","fff4a8"),12)
    f.eyes([(hx+4,hy+6.8,14),(hx+12,hy+6.8,11)],["kk","kk","kk"],shut=["kkk"])
    f.add(up_only(g(join(4,f.ell(-6,1,3,(20,6.6,12)),f.ell(9,0,4,(10,4.4,8)))),.2),SANDH,10)
    for x,y in((-24,5+q),(14,6-q),(-19,10+r*2)): f.add(f.ell(x,y,6,1.5),SANDH,11)
    return f
def stag(ph,act='idle',d=-1):
    """an old stag the wood remembers. Moss on its horns, and nothing much below the knee"""
    f=Fig(118,122,ph,act,d); L=f.limb; u=max(0,f.arm); q=f.w; low=act in('wind','attack')
    for x,z,k_ in((12,-5,.3),(-17,-5,-.3)): f.add(L([(x,34,z),(x-1+q*k_,20,z),(x+1,2,z)],[4.6,2.6,1.3]),GHOST,1)
    f.add(join(5,f.ell(-13,41,0,(12.4,10.4,8.6)),f.ell(8,44,0,(13,11.6,9.6))),GHOST,2)
    for x,z,k_ in((15,6,1),(-15,6,-1)): f.add(L([(x,36,z),(x-1.6+u*4*max(0,k_)+q*.4,20+u*3*max(0,k_),z),(x+1.6+u*7*max(0,k_),2+u*5*max(0,k_),z)],[5,2.8,1.4]),GHOST,3+k_)
    f.add(L([(-24,46,0),(-30,43+q,0),(-31,37+q,0)],[2.8,3.2,.8]),GHOST,5)
    f.add(skin(join(3,f.ell(2,52,0,(12,6,9.4),rz=-8),f.ell(-12,50.6,0,(9,4,8))),lambda P:1.7*noise(P,.5,5)),MOSSG,6)
    hx,hy=(24,50) if low else (20,68); hx+=u*6
    f.add(L([(11,48,0),(17,(58 if not low else 52),1),(hx,hy,1)],[9,7,5.6]),GHOST,7); f.add(L([(12,42,5),(16,46,7),(hx-1,hy-6,5)],[5,4.4,2.6]),PAPR if 'PAPR' in globals() else BARN,8)
    a=-.9 if low else -.25; ca,sa=math.cos(a),math.sin(a); H=lambda x,y,z:(hx+x*ca-y*sa,hy+x*sa+y*ca,z)
    f.add(join(2,L([H(-1,1,2),H(5,0,2)],[6,5.2]),L([H(5,0,2),H(14,-2,3)],[4.6,3])),GHOST,9); f.add(f.ell(*H(16.6,-1.6,3),(1.9,1.7,1.9)),COAL,10)
    for z,s in((6,1),(-3,1)): f.add(L([H(-3,3,z),H(-9,5+q*.5,z+2)],[2.4,.5]),GHOST,11+z)
    for z,k_ in((-3,.8),(5,1.)): # horns, with moss hung on them
        B=[H(-1,5,z),H(-6*k_,13,z),H(-5*k_,24,z),H(2*k_,33,z)]; f.add(L(B,[1.9,1.7,1.4,.6]),HORN,14+z)
        for i,(x,y,x1,y1) in enumerate(((-4,10,5,16),(-6,17,4,24),(-6,22,-14,29),(-5,14,-13,17))): f.add(L([H(x*k_,y,z),H((x+x1)*k_*.5,(y+y1)*.5-.6,z),H(x1*k_,y1,z)],[1.3,1.1,.5]),HORN,14+z)
        for x,y,l in((-6,16,6),(-9,24,5),(0,20,5),(-9,16,4)): f.add(L([H(x*k_,y,z+1),H(x*k_+q*.6,y-l*.6,z+1),H(x*k_+q,y-l,z+1)],[1.9,1.4,.5]),MOSSG,16+z)
        for x,y in((5,17),(-13,29),(2,33)): f.add(f.ell(*H(x*k_,y,z+1),1.7),ramp('88f0b0','d4ffdc','ffffff'),18+z)
    f.eyes([H(4,2,9)],["www","wyy","yyy"] if not f.shut else ["kkk"]); s_=f.b.after
    for i in range(len(s_)): s_[i]=(s_[i][0],s_[i][1],{**s_[i][2],'y':'ffe890'},s_[i][3])
    return f
def hayboar(ph,act='idle',d=-1):
    """a bale that got loose"""
    f=Fig(104,72,ph,act,d); L=f.limb; u=max(0,f.arm); q=f.w; hay=lambda a,k_=1.3,s=4:skin(a,lambda P:k_*noise(P*np.array([.35,1.,.6]),.8,s))
    for x,z in((11,-6),(-14,-6)): f.add(L([(x,11,z),(x+.4,2.4,z)],[3.6,2.6]),SNOUT,1); f.add(f.ell(x+.8,1.6,z,(3.2,1.9,3)),HOOF,1)
    bale=join(2.4,box(f.p(-4,21,0),(16*f.sx,10.6*f.sy,9.6),4.4),f.ell(8,23,0,(12.4,12.6,12))); f.add(hay(bale),STRAW,3)
    for x,z,k_ in((13,7,1),(-12,7,0)): f.add(L([(x,12,z),(x+.4+u*5*k_,2.6+u*2.4*k_,z)],[4,2.8]),SNOUT,4+k_); f.add(f.ell(x+1+u*6*k_,1.7+u*2.4*k_,z+.4,(3.4,2,3.2)),HOOF,4+k_)
    for x in(-15,-3): f.add(band(bale,0,f.p(x,21,0)[0],1.2,1.9),TWINE,6)
    # a ridge of loose straw down its back
    for i in range(8): x=-18+i*4.4; f.add(L([(x,33,(-1)**i*2),(x-3-q*.6-(i%3),40+(i*7)%5,(-1)**i*3)],[2.4,.4]),STRAW,7)
    f.add(L([(-22,24,0),(-28,28+q*2,0),(-26,33+q*2,0)],[1.6,1.4,.4]),STRAW,8)
    hx,hy=20+u*3,(20 if act!='wind' else 14)
    f.add(hay(f.ell(hx-2,hy+2,1,(10.4,10,10)),1.,6),STRAW,9); f.add(join(2,f.ell(hx+4,hy-2,3,(7.4,6.4,7)),L([(hx+5,hy-3,3),(hx+12,hy-4,4)],[5.6,4.6])),SNOUT,10); f.add(f.ell(hx+14.6,hy-4,4.4,(2.4,4.4,4.6)),ramp('8c4040','dc7c6c','ffb09c'),11); f.eye(["k.k"],hx+15.4,hy-3.6,9.6)
    for z in(9,-1): f.add(L(bend((hx+7,hy-7,z),(hx+15,hy-6,z+2),(hx+14,hy+3,z+2),6),[1.9,1.9,1.7,1.5,1.2,.5]),TUSK,12+z)
    for z,x in((7,-4),(-4,1)): f.add(L([(hx+x,hy+9,z),(hx+x-3,hy+17-abs(q),z+1)],[3,.7]),SNOUT,14+z)
    for i,z in enumerate((0,4,-3)): f.add(L([(hx-1+i,hy+10,z),(hx+4-i*3,hy+17+i,z)],[1.8,.4]),STRAW,16)
    f.eyes([(hx+2.6,hy+3.4,10.6),(hx+9,hy+3.2,8)],EY3); f.add(f.ell(-10,34,6,(2.6,2.4,1.2)),PAPR if 'PAPR' in globals() else BARN,20); f.eye(["yy","yy"],-10,34,8,y='ffb020'); return f
def armour(ph,act='idle',d=-1):
    """a good suit of armour, standing up straight. Nobody's in it"""
    f=Fig(108,136,ph,act,d); L=f.limb; u=max(0,f.arm); q=f.w
    for x,z in((6.4,4),(-6.4,0)): f.add(L([(x*.8,37,z*.7),(x+.4,22,z+1)],[4.6,3.6]),STEEL,1+z); f.add(L([(x+.4,19,z),(x,6,z)],[3.9,3]),STEEL,1+z); f.add(f.ell(x+.6,21,z+2.4,(3.6,3.4,3)),STEEL,1+z); f.add(L([(x-1,2.6,z),(x+6,2,z+2)],[2.9,1.7]),STEEL,1+z)
    # a long cloth down the front, his colours, whoever he was
    f.add(cut(f.ell(1,34,2,(9.4,16,7)),box(f.p(1,54,0),(20,10,20),.4),.4),SURC,6); f.add(L([(3,42,8.6),(3.4+q*.3,24,9)],[1.6,1.4]),TRIM,6)
    f.add(join(3,f.ell(0,58,0,(12.4,11,8.6)),f.ell(0,48,0,(8,8,6.6))),STEEL,7); f.add(f.ell(0,43.6,0,(9.4,2,7.6)),TRIM,8); f.add(L([(3,68,7),(3.6,50,8.4)],[1.1,1.1]),STEEL,7)
    f.add(f.ell(0,68.6,0,(7.4,2.4,6.2)),TRIM,9); f.add(f.ell(1,71,0,(5.6,2,4.8)),BLACK,9)
    lift=1.4+q*.9+(2.4 if act=='trick' else 0)
    # the sword, in both hands
    hx,hy=15+u*6,46+u*13; a={'wind':1.9,'attack':[1.9,.2,-.35,-.2][int(ph*4)] if act=='attack' else 0}.get(act,1.32+q*.02); dx,dy=math.cos(a),math.sin(a)
    if act=='wind': hx,hy=6,62
    f.add(L([(hx+dx*4,hy+dy*4,8),(hx+dx*46,hy+dy*46,8),(hx+dx*50,hy+dy*50,8)],[2.3,1.9,.3]),STEEL,10); f.add(L([(hx-dy*8+dx*4,hy+dx*8+dy*4,8),(hx+dy*8+dx*4,hy-dx*8+dy*4,8)],[1.4,1.4]),TRIM,11); f.add(L([(hx-dx*7,hy-dy*7,8),(hx+dx*3,hy+dy*3,8)],[1.2,1.2]),RUSTY,11); f.add(f.ell(hx-dx*8,hy-dy*8,8,2.1),TRIM,11)
    for s,(ax,ay),z in((-1,(hx-dx*5,hy-dy*5),7),(1,(hx,hy),7)):
        f.add(f.ell(s*12.4,65,1,(6.4,5.4,6)),STEEL,13+s); f.add(f.ell(s*12.6,62,1.6,(6.6,2,6.2)),TRIM,13+s); f.add(L([(s*12.6,60,2),(s*13+u*3,50+u*5,5)],[3.6,3]),STEEL,13+s); f.add(f.ell(s*13+u*3,49+u*5,5,3.6),STEEL,13+s); f.add(L([(s*13+u*3,48+u*5,5),(ax,ay,z)],[3.2,2.7]),STEEL,13+s); f.add(f.ell(ax,ay,z+.8,3.2),STEEL,13+s)
    # the helmet doesn't quite touch the rest
    y=80+lift; f.add(join(2,f.ell(1,y,0,(8,9,7.8)),f.ell(3.6,y-4,1.6,(6.6,6,6.6))),STEEL,20); f.add(L([(2,y+8.6,6),(8,y+1,8),(9,y-7,7)],[1.2,1.3,1.1]),STEEL,20); f.b.eye(["kkkkkkkkk","kkkkkkkkk","kkkkkkkkk"],f.p(5.6,y+1.4,9.6),dict(k='08080f'),f.d>0); f.add(f.ell(1,y+3.8,0,(8.5,1.1,8.2)),TRIM,21)
    f.add(join(1.4,L([(0,y+9,0),(-4,y+15,0),(-12,y+15+q*.6,0),(-17,y+7+q*1.4,0),(-16,y-1+q*2,0)],[1.8,3.4,3.8,3,.7])),PLUM2,22)
    if not f.shut: f.eye(["bb","bb"],3.2,y+1.4,10.4,b='9cf0ff'); f.eye(["bb","bb"],8.6,y+1.4,9.4,b='9cf0ff')
    f.eye(["k.k.k"],7.4,y-5,10); return f
def barrel(ph,act='idle',d=-1):
    """it's a barrel. Look at it. Barrel."""
    f=Fig(78,76,ph,act,d); q=f.w; op={'idle':1.4 if int(ph*4)!=2 else .6,'hurt':3,'wind':.4,'trick':6}.get(act,1.4)
    if act=='attack': op=[5,15,12,5][int(ph*4)]
    L=f.limb; r=lambda y:13+4.2*(1-((y-17)/17)**2)
    P=[(0,y,0) for y in range(2,31,4)]; body=cut(cut(L([(0,-2,0),(0,9,0),(0,17,0),(0,25,0),(0,36,0)],[12.4,16,17.2,16,12.4]),box(f.p(0,-10,0),(40,10,40),.4),.6),box(f.p(0,31+30,0),(40,30*f.sy,40),.4),.6); f.add(body,OAK,1)
    for x in(-12,-6.4,0,6.4,12): f.b.mark([f.p(x*.9,3,17-abs(x)*.5),f.p(x*1.06,17,19-abs(x)*.5),f.p(x*.9,30,17-abs(x)*.5)],1,by=-2)
    for y in(6,24.6): f.add(band(body,1,f.p(0,y,0)[1],1.7*f.sy),HOOP,3); [f.eye(['w'],x,y,19,w='e0ecf4') for x in(-8,3,11)]
    # what's in it
    f.add(f.ell(0,31.4,0,(12.4,1.6+op*.3,12)),BLACK,5)
    ty=33+op; tilt=-op*1.5 if act!='idle' else -2
    up_=lambda x:ty+x*math.tan(math.radians(-tilt))
    if op>3:
        f.add(f.ell(4,31.6,5,(8.6,2.4,8)),GUM,6)
        if act in('attack','trick'): f.add(L([(3,31.6,7),(12,34,11),(19,28,13),(20.4,21-f.open*2,13)],[4,4,3.4,2.2]),GUM,6); f.add(L([(6,33.4,12),(12,36,15),(19,29.6,16.4)],[.7,.7,.5]),ramp('9c2848','9c2848'),6)
        for x in(-10,-5,0,5,10): f.add(L([(x,30.4,12-abs(x)*.5),(x+.4,30.6+min(5,op*.5),12.8-abs(x)*.5)],[2,.4]),TOOTH,7)
        for x in(-8,-3,2,7,11): f.add(L([(x,up_(x)+1.6,12-abs(x)*.4),(x+.4,up_(x)+1-min(5,op*.45),12.8-abs(x)*.4)],[2,.4]),TOOTH,8)
    f.add(f.ell(-op*.1,ty+2.4,0,(13.8,2.8,12.8),rz=-tilt),OAK,9); lid=f.ell(-op*.1,ty+2.4,0,(13.8,2.8,12.8),rz=-tilt); f.add(cut(lambda P:lid(P)-.8,f.ell(-op*.1,ty+5,0,(12.4,2.8,11.6),rz=-tilt),.3),HOOP,10); f.add(L([(-op*.1,ty+4,0),(-op*.2,ty+7.6,0)],[1.6,2.4]),HOOP,11)
    if not f.shut:
        if op<=3:
            for x in(2,8.4): f.eye(["yyy","ykk"] if op>1 else ["yyy"],x,32+op*.45,14,y='ffe27a')
        else:
            for x in(-5,3): f.add(f.ell(x,33+op*.32,7,(2.6,2.4+op*.05,2)),ramp('c88820','ffe27a','fff8c0'),12)
            f.eye(["kk","kk"],-4,33+op*.32,12); f.eye(["kk","kk"],4,33+op*.32,12)
    f.eye(["www","w.w","www",".w."],-6,15.4,18.6,w='2c1410'); return f
BONE=ramp('54485c','a89c94','e0d4b8','fbf4dc'); OILS=ramp('4c3410','8c6418','cc9c28','f0cc4c','fff0a0'); DEEPS=ramp('0c2430','18485c','2c7c88','58b0a4','a0dcc0'); KELP=ramp('0c241c','1c4c34','347c44','68ac50'); ANCH=ramp('181420','3c3038','6c5450','a07c68','d0ac8c'); ROPE=ramp('4c3420','8c6c40','c8a468')
SCAR=ramp('081c30','0c4454','14807c','34c094','a0f0c0'); SCAB=ramp('100c1c','242038','443c5c','6c648c'); GOLDS=ramp('5c3010','a86c1c','e8b03c','ffe48c'); CLOD=ramp('4c2c1c','84542c','b88444','dcb06c','f4d898')
CAPS=ramp('3c2010','6c4020','a06c34','cc9c58'); NUTS=ramp('5c3010','a4641c','dc9c38','f8cc6c','fff0b0'); LEAFS=ramp('14381c','28682c','54a038','a0d450'); SPEAR=ramp('3c2414','74502c','b08850')
SKEP=ramp('54341c','946428','c89848','e8c878','fcecb4'); HONEY=ramp('8c3408','d86410','ff9c24','ffe08c'); FUZZ=ramp('8c5008','e8a014','ffd440','fff098'); WINGS=ramp('7ca4cc','bcdcf0','f0fcff')

GILT=ramp('4c240c','985c14','dca02c','fcd860','fff8b8'); GLASS=ramp('141c4c','20387c','3058a8','4c80c8','a8dcf4'); RAT=ramp('181428','342c44','584c68','847890','b4a8b4'); RATS=ramp('241c30','4c3c50','7c6474','a88c94','d4bcb8'); RATP=ramp('7c4058','c07888','f0b4b4'); CAPE=ramp('4c0c28','8c1c34','c83c3c','f0705c'); ERM=ramp('8c8498','dcd8d8','ffffff')
def sailor(ph,act='idle',d=-1):
    """went down with his ship and came back up for the anchor"""
    f=Fig(124,112,ph,act,d); L=f.limb; u=max(0,f.arm); q=f.w; wet=lambda a,k_=.8:skin(a,lambda P:k_*noise(P,.35,8))
    for x,z in((6,4),(-7,0)): f.add(L([(x*.8,22,z),(x,8,z)],[5.2,5]),SCAB,1+z); f.add(join(1.5,f.ell(x+1.6,3,z+1,(6,3.2,4.6)),L([(x,3,z),(x,10,z)],[4.8,5.2])),BOOT if 'BOOT' in globals() else HOOF,1+z)
    f.add(wet(join(5,f.ell(-1,30,0,(15,13,11)),f.ell(1,46,1,(13.4,11,10)))),OILS,6); f.add(L([(3,54,10),(5,38,12),(4,20,11)],[.9,.9,.9]),ramp('5c3c10','8c6418'),6)
    for y in(47,39,31): f.add(f.ell(7.4,y,11.4,1.4),ANCH,7)
    f.add(L([(-14+q,18,5),(-13,24,8)],[2.2,3]),KELP,7); f.add(L([(11,19,8),(12+q,12,9)],[2.6,.8]),KELP,7)
    hy=60+q*.4
    f.add(join(2,f.ell(5,hy,3,(9.6,8.6,8.4)),f.ell(13,hy-1.6,6,(3.4,2.6,3))),DEEPS,9)
    for i,(x,l) in enumerate(((0,10),(4,15),(8,17),(12,13),(-3,7))): f.add(L([(x+1,hy-4,7+(i%2)*2),(x+2+q*.5,hy-4-l*.55,10),(x+q*(1+i%2),hy-4-l,9.4)],[2.9,2.4,.6]),KELP,10+i%2)
    f.add(join(2,f.ell(3,hy+8,1,(11,6.6,9.6)),L([(-8,hy+5,1),(-15,hy+1,1)],[4,2])),OILS,13); f.add(f.ell(4,hy+7.4,2,(14.6,2,12),rz=6),OILS,14)
    f.eyes([(6.4,hy+1.6,14),(12.6,hy+1.6,12)],["www","wky"],shut=["kkk"])
    f.add(f.ell(-5,hy+13,5,(2,2,1.4)),BARN,15)
    # the anchor and its rope
    A={'wind':(-13,64,2.4),'trick':(20,44,-1.2)}.get(act,(21+q*.4,33,-1.5)); 
    if act=='attack': A=[(6,80,1.5),(29,52,.1),(31,30,-.75),(27,31,-1.3)][int(ph*4)]
    ax,ay,a=A; ca,sa=math.cos(a),math.sin(a); H=lambda s,h=0:(ax+s*ca-h*sa,ay+s*sa+h*ca,13)
    f.add(L([H(-4),H(12),H(26)],[1.7,2,2.2]),ANCH,20); f.add(L([H(0,-7),H(0,7)],[1.5,1.5]),ANCH,20); f.add(L(bend(H(16,-12),H(33),H(16,12),9),[1.2,1.9,2.4,2.8,3,2.8,2.4,1.9,1.2][:9]),ANCH,20)
    for h in(-1,1): f.add(L([H(19,h*9),H(13,h*12.6),H(17,h*15)],[.6,2.4,.6]),ANCH,20)
    f.add(f.ell(*H(-6)[:2],13,(3,3,1.6)),ANCH,21); f.add(L([H(-6),(ax*.5-4,ay*.6+14,14),(-8,36,11),(-12,30,9)],[1,1,1,1]),ROPE,22) if act!='wind' else 0
    for s,(sx,sz),(gx,gy) in((1,(12,6),H(-1)[:2]),(-1,(-12,4),H(5)[:2] if act in('wind','attack') else (-15+q*.5,28))):
        ex,ey=(sx+gx)*.5+s*2.6,(50+gy)*.5-3; f.add(L([(sx,50,sz),(ex,ey,sz+4),(gx,gy,12 if s>0 else sz+6)],[5.4,4.8,4]),OILS,24+s); f.add(f.ell(gx,gy,14 if s>0 else sz+7,3.9),DEEPS,26+s)
    return f
def beetle(ph,act='idle',d=-1):
    """very proud of the ball"""
    f=Fig(74,56,ph,act,d); L=f.limb; u=max(0,f.arm); q=f.w
    for i,(x,z) in enumerate(((-9,-6),(1,-7),(9,-5))): f.add(L([(x,10,z),(x-2+i,13,z-3),(x-3+i*3,1,z-4)],[1.6,1.5,.8]),SCAB,1)
    f.add(f.ell(-4,14,0,(15,11,11.6),rz=10),SCAR,3); f.add(L([(-17,13,7),(-6,21,10),(5,20,9)],[.6,.6,.6]),GOLDS,3)
    f.b.mark([f.p(-18,14,8),f.p(-9,18,11),f.p(4,15,10)],3,by=-2)
    if act in('trick',): f.add(f.ell(-6,28+q*2,3,(12,2.4,5),rz=24),WINGS,2)
    f.add(f.ell(9.6,14.6,1,(6.6,8,9)),SCAR,4); f.add(L([(7,22,3),(7.6,14,9.8),(7,7,7)],[.9,.9,.9]),GOLDS,4)
    f.add(join(2,f.ell(16,14+u*2,2,(6.4,5.8,6.6)),f.ell(20.4,12+u*2,2.6,(3.4,3.4,4.6))),SCAB,5); f.add(L(bend((19,18+u*2,2),(26,24+u*3,2),(22,31+u*3,2),6),[2.4,2,1.7,1.4,1,.5]),SCAB,6)
    for x,z in((17,8),(21,5)): f.add(f.ell(x,16.6+u*2,z,2.7),ERM,7)
    f.eyes([(18.4,16.4+u*2,11),(22.4,16.4+u*2,8)],["kk","kk"])
    for i,(x,z) in enumerate(((-9,7),(0,9),(8,8))): 
        k_=u*8 if i==2 else 0; f.add(L([(x,9,z),(x-2+i+k_*.4,13+k_,z+3),(x-3+i*3+k_,1.4+k_*1.4,z+3.4)],[1.8,1.7,.9]),SCAB,9+i)
    return f
def ballof(n):
    def ball(ph,act='idle',d=-1):
        """n things it's rolled over so far"""
        R_=(13,20.5,29)[n]; f=Fig(int(R_*2+44),int(R_*2+36),ph,act,d); L=f.limb; q=f.w; roll=(ph*6 if act=='attack' else q*.05)
        f.add(skin(f.ell(0,R_,0,(R_,R_,R_*.94)),lambda P:1.5*noise(P,.28,4)+.6*noise(P,.8,2)),CLOD,1)
        T=[(.5,.62,'bone'),(-.55,.5,'spoon'),(.9,-.06,'boot'),(-.2,.86,'cup'),(-.1,-.45,'stone'),(-.8,-.36,'bone'),(.25,.1,'coin')][:(2,4,7)[n]]
        for i,(x,y,w_) in enumerate(T):
            c,s=math.cos(roll),math.sin(roll); x,y=(x*c+y*s)*R_,(y*c-x*s)*R_+R_; z=math.sqrt(max(4,R_*R_*.92-(x*x+(y-R_)**2))); ox,oy=x/R_,(y-R_)/R_; m_=math.hypot(ox,oy) or 1; k_=(1.25,1.5,1.7)[n]; ux,uy=(ox/m_,oy/m_) if m_>.5 else (.6,.8); at=lambda t,h=0:(x+(ux*t-uy*h)*k_,y+(uy*t+ux*h)*k_,z+2+(0 if m_>.5 else 2))
            if w_=='bone': f.add(L([at(-4),at(6)],[1.4*k_,1.2*k_]),BONE,3+i); f.add(f.ell(*at(6.6,1.4)[:2],z+2,1.8*k_),BONE,3+i); f.add(f.ell(*at(6.6,-1.4)[:2],z+2,1.8*k_),BONE,3+i)
            if w_=='spoon': f.add(L([at(-4),at(6)],[.8*k_,.8*k_]),STEEL,3+i); f.add(f.ell(*at(8)[:2],z+2,(2.6*k_,2.6*k_,1.6*k_)),STEEL,3+i)
            if w_=='boot': f.add(join(1,L([at(-1),at(6)],[3*k_,3.2*k_]),L([at(5),at(5,6)],[2.8*k_,2.2*k_])),ANCH,3+i)
            if w_=='cup': f.add(L([at(0),at(5)],[2.6*k_,3.2*k_]),BLUE,3+i)
            if w_=='stone': f.add(f.ell(x,y,z,3.4*k_),IRON2,3+i)
            if w_=='coin': f.add(f.ell(x,y,z,(2.8*k_,2.8*k_,2*k_)),GOLDS,3+i)
        return f
    return ball
ball1,ball2,ball3=ballof(0),ballof(1),ballof(2)
def acorns(ph,act='idle',d=-1):
    """small, but he means it"""
    f=Fig(88,58,ph,act,d); L=f.limb; u=max(0,f.arm); q=f.w
    for x,z in((3.4,2),(-3.4,0)): f.add(L([(x,6,z),(x+.4,1.6,z)],[1.7,1.5]),SPEAR,1); f.add(f.ell(x+1.6,1.4,z+1,(2.8,1.5,2)),SPEAR,1)
    f.add(join(2,f.ell(0,12.6,0,(9,8.6,8)),f.ell(0,6,0,(5,3,4.6))),NUTS,2)
    f.add(skin(up_only(f.ell(0,18,0,(11.4,8.4,10.4)),17*f.sy+f.hop),lambda P:.7*np.sin(P[:,0]*1.3+P[:,1]*1.3)*np.sin(P[:,0]*1.3-P[:,1]*1.3)),CAPS,3); f.add(L([(-1,25.6,0),(-2.6,30+q*.4,0)],[1.7,1.2]),CAPS,3); f.add(f.ell(-6.4,31+q*.5,1,(4,1.6,2.4),rz=-24),LEAFS,4)
    f.eyes([(2.4,13,9),(7,13,6.8)],["kk","kk","kk"],shut=["kk"]); 
    if f.open>.3: f.eye(["kk"],5.4,8.8,9)
    a={'wind':1.2,'attack':.05}.get(act,1.36); hx,hy=11+u*5,10+u*2; dx,dy=math.cos(a),math.sin(a); f.add(L([(hx-dx*8,hy-dy*8,7),(hx+dx*15,hy+dy*15,7)],[.8,.8]),SPEAR,6); f.add(L([(hx+dx*14,hy+dy*14,7),(hx+dx*17,hy+dy*17,7),(hx+dx*21,hy+dy*21,7)],[1.2,2.2,.3]),IRON2,7); f.add(f.ell(hx,hy,8,2),NUTS,8)
    f.add(skin(f.ell(-6+u*1.4,9.6+q*.3,8.6,(5.4,6.6,1.8),rz=-12),lambda P:.0*P[:,0]),LEAFS,9); f.b.mark([f.p(-7.4,4.6,11),f.p(-5.4,14.6,11)],9,by=2); return f
def hive(ph,act='idle',d=-1):
    """somebody's hive got up and left, with everybody in"""
    f=Fig(84,82,ph,act,d); L=f.limb; u=max(0,f.arm); q=f.w
    for x,z in((8,3),(-8,1)): f.add(L([(x,10,z),(x+.6+u*2,3,z)],[3.4,3]),SPEAR,1); f.add(f.ell(x+2+u*2,2,z+1.4,(4.6,2.2,3.6)),SPEAR,1)
    body=[(0,11,18.4),(0,18,19.8),(0,25,19.2),(0,32,17.2),(0,38.6,14),(0,44.4,9.8),(0,49,5)]
    for i,(x,y,r) in enumerate(body): f.add(skin(f.ell(x+(q*.5 if i>3 else 0),y,0,(r,4.6,r*.86)),lambda P:.45*np.sin(P[:,0]*1.1+P[:,1]*.9)),SKEP,3+i)
    f.add(L([(q*.5,52,0),(1+q,57,0)],[2.2,1.6]),SPEAR,11)
    f.add(f.ell(6,17,14,(6.4+f.open*1.6,5.6+f.open*2.4,5)),BLACK,12)
    for x,y,l in((-9,41,12),(-3.4,45,5),(3,46,6),(12,41,3),(-15,31,7)): f.add(L([(x,y,12.4),(x-.2,y-l*.6,15),(x,y-l,15.4)],[2.4,1.9,2.3]),HONEY,13)
    f.eyes([(2.6,31,20),(12,31,17)],["kkk","kwk","kkk","kkk"],shut=["kkkk"])
    f.eye(["yy","yy"],4,17,18.4,y='ffcc40') if not f.shut else 0
    for i in range(3 if act!='attack' else 5): # the ones on the outside
        t_=(ph+i/3.)*math.tau; x,y=math.cos(t_)*(24+u*8)-u*(-10),34+math.sin(t_*2)*9+i*4; f.eye([".ww.","yyky",".yk."],x,y,16,y='ffd440',w='e4f4ff')
    return f
def bee(ph,act='idle',d=-1):
    f=Fig(44,40,ph,act,d,fly=9); L=f.limb; up=[1,-.4,.6,-1][int(ph*4)%4]
    f.add(f.ell(-3,13,-2,(2.6,5.4,1.6),rz=20-up*30),WINGS,1); f.add(L([(-7,6.4,0),(-11,5.6,0)],[1.4,.2]),SCAB,1)
    b=f.ell(-1,7.4,0,(7.6,6.2,6)); f.add(b,FUZZ,2)
    for x in(-5,.4): f.add(band(b,0,f.p(x,0,0)[0],1.2*f.k*1.0+.1,.3),SCAB,3)
    f.add(f.ell(-1,14,3,(2.8,6,1.6),rz=8+up*30),WINGS,5); f.eyes([(4,8.4,6.8)],["kw","kk"],shut=["kk"]); f.eye(["p"],2,6,7,p='f08080'); f.add(L([(4,12,1),(7,15,1)],[.5,.5]),SCAB,6); return f
def mirror(ph,act='idle',d=-1):
    """the frame. Whoever's in the glass is put there by the game"""
    f=Fig(86,112,ph,'idle' if act=='attack' else act,d); L=f.limb; q=0; f.sq*=.3; f.sy=1-f.sq; f.sx=1+f.sq*.8
    if act=='attack': f.lean=[2,6,4,1][int(ph*4)]
    for x,s in((-13,-1),(13,1)): f.add(L([(x*.8,13,0),(x*1.1,8,3),(x*1.5,4,5),(x*1.75,5.6,6)],[3,2.8,2.4,1.4]),GILT,1)
    f.add(f.ell(0,49,0,(23,37.6,4.4)),GILT,3); g=f.ell(0,49,3.6,(18,32.4,2.2)); f.add(g,GLASS,5)
    for i in range(22): t_=i/22*math.tau; f.add(f.ell(math.cos(t_)*22.4,49+math.sin(t_)*36.8,3,(2.6,2.6,2.4)),GILT,4)
    f.add(join(1,f.ell(0,88,2,(6,4.4,3)),f.ell(-7,86.6,2,(5,2.6,2.4),rz=20),f.ell(7,86.6,2,(5,2.6,2.4),rz=-20)),GILT,6); f.add(f.ell(0,88.4,4.6,(2.4,2.4,1.6)),GLASS,7)
    for x,s in((-23,-1),(23,1)): f.add(L([(x,50,2),(x+s*4,55,2),(x+s*2.4,60,2)],[2,2,1]),GILT,6)
    f.eye(["..w","..w",".w.",".w.","w..","w.."],-9,66,8); f.eye(["..w",".w.",".w.","w.."],-5,62,8); return f
def ratking(ph,act='idle',d=-1):
    """one coat, one crown, and a great many rats"""
    f=Fig(112,104,ph,act,d); L=f.limb; u=max(0,f.arm); q=f.w
    def rat(x,y,z,k_,key,i,face=1):
        b=q*(1 if i%2 else -1)*.5; f.add(join(1.4*k_,f.ell(x,y+b,z,(7*k_,5.4*k_,5.4*k_)),L([(x+3*k_*face,y+b,z+2),(x+9.4*k_*face,y-1.4*k_+b,z+3)],[4*k_,1.7*k_])),RATS if k_<2 else RAT,key)
        for e in(-1,2.6): f.add(f.ell(x-e*k_*face,y+5.4*k_+b,z+2-e*.4,(2.5*k_,2.6*k_,1.4)),RATP,key+.3)
        f.add(f.ell(x+10.4*k_*face,y-1.2*k_+b,z+4,1.3*k_),RATP,key+.4); f.eye(["yk","kk"] if k_>.8 else ["y"],x+4*k_*face,y+1.8*k_+b,z+8*k_,y='ffd050')
    for a_,(x,y) in enumerate(((-34,3),(-30,10),(30,2))): f.add(L(bend((x*.5,8,-4),(x*.8,y+4+q*2,-4),(x*1.25,y+q*3,-3),7),[1.6,1.5,1.3,1.1,.9,.7,.4]),RATP,1)
    f.add(skin(join(6,f.ell(-3,18,-2,(24,19,13)),f.ell(0,38,-1,(15,13,10))),lambda P:1.1*noise(P,.24,3)),CAPE,3)
    for i,(x,y,z,k_,fc) in enumerate(((-17,6,9,.9,-1),(14,6,11,.95,1),(-3,6,15,1.,1),(-13,17,11,.8,-1),(10,18,12,.84,1))): rat(x,y,z,k_,6+i,i,fc)
    f.add(skin(L([(-12,45,4),(-5,41.6,10),(3,41,11),(12,45,5)],[3.6,4,4,3.4]),lambda P:.7*noise(P,.8,2)),ERM,14); [f.eye(["k","k"],x,y,15) for x,y in((-8,43),(-1,41),(6,42.4))]
    # him
    hy=54+q*.5; hx=2+u*3; f.add(join(3,f.ell(hx,hy,3,(10,8.6,8.4)),L([(hx+5,hy-1.4,5),(hx+16,hy-4,7)],[6,2.7])),RAT,16)
    if f.open>.2: f.add(L([(hx+6,hy-6,5),(hx+13,hy-9.4,6)],[3,1.6]),RAT,15); f.eye(["ww"],hx+13,hy-7.6,10)
    for x,z in((-6.4,4),(3.4,0)): f.add(f.ell(hx+x,hy+8,z,(4.8,5,2)),RAT,17); f.add(f.ell(hx+x+.4,hy+8,z+1.8,(3,3.2,1)),RATP,17)
    f.add(f.ell(hx+17.4,hy-3.8,8,2.1),RATP,18); f.eye(["ww"],hx+14.6,hy-7,11); 
    for y in(1,-1): f.b.mark([f.p(hx+13,hy-4,11),f.p(hx+19,hy-6+y*2.4,12)],16,by=2)
    f.eyes([(hx+4.6,hy+2.4,12),(hx+11,hy+1.6,9.4)],["yyy","ykk","ykk"])
    cy=hy+10+abs(q)*.6+(2 if act=='trick' else 0)
    f.add(f.ell(hx-1,cy,2,(6.6,2,6)),GOLDS,20); [f.add(L([(hx-1+x,cy,z),(hx-1+x*1.24,cy+7.4,z)],[1.8,.7]),GOLDS,20) for x,z in((-5.4,4),(0,8),(5.4,4),(-2.6,-2),(2.6,-2))]; f.add(f.ell(hx-1,cy+.4,8.4,1.6),FIN,21)
    # paws, with a spoon for a sceptre
    sx,sy=18+u*7,34+u*8; f.add(L([(10,40,8),(14+u*4,34+u*4,12),(sx,sy,13)],[3.4,3,2.4]),RAT,22); a=1.2-u*.9; dx,dy=math.cos(a),math.sin(a); f.add(L([(sx-dx*6,sy-dy*6,13),(sx+dx*13,sy+dy*13,13)],[1,1]),STEEL,21); f.add(f.ell(sx+dx*16,sy+dy*16,13,(3.6,3.6,1.8)),STEEL,21); f.add(f.ell(sx,sy,14.4,2.6),RATP,23)
    return f
SLATE=ramp('1c1e30','383c54','5c6480','8c96ac','c0c8d0','ecece4'); SLATW=ramp('2c2430','544a50','84787a','b4a8a0','dcd4c4','f8f4e4'); TURF=ramp('16301c','2c5a28','50882c','8cb83c','ccdc74'); OCHRE=ramp('3c2430','6c4438','a06c4c','cc9c6c','ecc898','fff0cc'); EMB=ramp('d8401c','ff9430','ffe070','fffbd8'); CAPR=ramp('6c1828','b8343c','e86450','ffb08c')
def crag(f,x,y,z,r,sd,pal,key,rz=0,a=1.,n=7):
    """a lump with flat faces, as if it had been knocked off something"""
    R=np.random.RandomState(sd); c=np.array(f.p(x,y,z)); r=np.array(r)*np.array([f.sx,f.sy,1]); N=R.normal(size=(n+6,3)); N/=np.linalg.norm(N,axis=1)[:,None]; D=R.uniform(.72,1.,n+6); t=math.radians(rz*f.d); ct,st=math.cos(t),math.sin(t)
    def g(P):
        q=(P-c); q=np.stack([q[:,0]*ct+q[:,1]*st,-q[:,0]*st+q[:,1]*ct,q[:,2]],1)/r; e=(np.linalg.norm(q,axis=1)-1.02); 
        return np.maximum(e,((q@N.T)-D).max(1))*r.min()*.8
    f.add(g,pal,key)
SCR=ramp('2c2434','54465a','86747c','b8a498','e0d0b4','fcf0d8')
def shard(f,x,y,z,h,w,rz,sd,key,pal=None):
    """a splinter of cliff standing on end: x, y is its foot"""
    a=math.radians(90+rz); c,s_=math.cos(a),math.sin(a); crag(f,x+c*h*.5,y+s_*h*.5,z,(w,h*.62,w*.9),sd,pal or SCR,key,rz,1.,9)
def scree(ph,act='idle',d=-1):
    """the bottom of a cliff, in a bad mood"""
    f=Fig(84,58,ph,act,d); u=max(0,f.arm); q=f.w
    shard(f,-9,2,-3,20+q,5.4,28,3,1); shard(f,-3,4,-3,27+q*.6,6,10,5,2); shard(f,6,4,-3,24-q*.6,5,-14,8,3)
    crag(f,0,6,1,(15,7.4,10),21,SCR,4); crag(f,-11,4,5,(6,4.6,5),6,SCR,5); crag(f,10,3.6,6,(5.4,4,5),12,SCR,6)
    crag(f,3+u*3,13+q*.4+u*2,5,(9.4,6.4,7),17,SCR,7,-6)
    shard(f,15+u*6,5+u*5,6,13+u*4,3.4,-52+u*40,14,8); shard(f,-15,5,4,11,3.2,58-u*30,18,9)
    f.add(f.ell(-5,30+q*.6,-1,(2.6,1.3,2.2)),TURF,10)
    if act=='attack':
        for x,y,h in((22,22,6),(28,13,5),(31,24,4)): shard(f,x+u*4,y+u*2,6,h,2,int(x*9)%60-70,int(x),12)
    f.eyes([(2+u*3,13.6+q*.4+u*2,12),(9.6+u*3,13+q*.4+u*2,10.4)],["kkk","oyk","oyk"],shut=["kkk"])
    for e in f.b.after: e[2].update(o='ff9430') if isinstance(e[2],dict) else 0
    return f
def mossback(ph,act='idle',d=-1):
    """the hill you were about to sit on"""
    f=Fig(112,86,ph,act,d); L=f.limb; u=max(0,f.arm); q=f.w; inn=act in('wind','hurt'); st=lambda g,k_=.8,s=3:skin(g,lambda P:k_*noise(P,.3,s))
    if not inn:
        for x,z in((14,-7),(-15,-7)): f.add(st(L([(x,12,z),(x+1,3,z)],[5.4,5])),SLATW,1)
    f.add(L([(-24,10,0),(-31,6+q,0)],[3.4,.8]),SLATW,1)
    if not inn:
        hx,hy=29+u*6,22+q*.8+u*3; f.add(st(join(3,L([(16,14,2),(23,17,3),(hx-2,hy,3)],[6.4,5.4,5.6]),f.ell(hx,hy+.6,3,(8.4,7,7)),f.ell(hx+6,hy-1.6,4,(5,4.2,5.4)))),SLATW,3)
        f.eyes([(hx+3.4,hy+3.6,10.4)],["kkkk","wwkk","wwkk"],shut=["kkkk"]); f.b.mark([f.p(hx+1,hy-4,9),f.p(hx+6,hy-4.6,9.6),f.p(hx+11,hy-3+f.open*-2,7)],3,by=-2); f.add(f.ell(hx+1,hy+7,2,(5,1.6,4.4)),TURF,4)
    else: f.add(f.ell(19,14.6,9,(5,4.4,6)),BLACK,9.5); f.eye(["ww.ww"],20.6,15.4,17)
    crag(f,-1,21,0,(26,19,17),21,SLATE,5,0,1.,16); f.add(skin(up_only(f.ell(-1,21,0,(26.6,20,17.4)),25*f.sy+f.hop),lambda P:2.6*noise(P,.24,6)),TURF,6)
    f.add(st(f.ell(-1,9,2,(24,3.6,16))),SLATW,7)
    for x,z in((14,9),(-13,9)): f.add(st(L([(x,11,z),(x+1+u*3*(x>0),3.4+u*3*(x>0),z+1)],[5.6,5.2])),SLATW,8); f.eye(["w.w.w"],x+3+u*3*(x>0),2+u*3*(x>0),z+7)
    # what's growing on it
    for x,y,h,r in((-12,38,8,4.4),(-18,34,5,3)): f.add(L([(x,y,5),(x-.4,y+h,5)],[1.4,1.2]),PAPR if 'PAPR' in globals() else TOOTH,10); f.add(cut(f.ell(x-.4,y+h,5,(r,r*.8,r)),box(f.p(x,y+h-r,5),(12,r*f.sy,12),.1),.2),CAPR,11); f.eye(["w"],x-1.2,y+h+1.6,9.5)
    for t in(-9,-3,3,9): f.add(L([(7,38,1),(7+t*.5,46+q*.3,1),(7+t*1.1+q*.6,47-abs(t)*.3,1)],[1.1,1.1,.4]),TURF,12)
    return f
def idol(ph,act='idle',d=-1):
    """nobody's prayed to it for ages and it has noticed"""
    f=Fig(84,88,ph,'idle' if act=='wind' else act,d); L=f.limb; u=max(0,f.arm); q=f.w; f.sq*=.3; f.sy=1-f.sq; f.sx=1+f.sq*.8; st=lambda g,k_=.7,s=5:skin(g,lambda P:k_*noise(P,.35,s)); lit=act in('wind','attack')
    f.add(st(box(f.p(0,4,0),(17*f.sx,3.6,12),1.6)),OCHRE,1); f.add(band(box(f.p(0,4,0),(17*f.sx,3.6,12),1.6),1,f.p(0,4,0)[1],.7,.6),SCAB,2)
    f.add(st(join(3,box(f.p(0,22,0),(14.6*f.sx,14*f.sy,10.4),5),f.ell(0,19,4,(12.6,10.6,9.6)))),OCHRE,3)
    f.add(st(join(2,box(f.p(0,46,1),(16*f.sx,12.4*f.sy,11),4.6))),OCHRE,4)
    for s_ in(1,-1):
        f.add(st(L([(s_*15,31,2),(s_*18,22,6),(s_*7.6,17,14)],[4.6,4.4,3.6])),OCHRE,5+s_); f.add(L([(s_*4.4,8.6,9),(s_*11,8.6,10)],[3.2,3.2]),OCHRE,5+s_)
        f.add(st(f.ell(s_*18,45,0,(3.6,6.4,4))),OCHRE,7+s_); f.add(L([(s_*18,39,2),(s_*18,34+q*.4,2)],[1.8,2.4]),TRIM,9)
        f.add(L([(s_*8,57,0),(s_*12,64,0),(s_*9,69,0)],[4,3,.8]),OCHRE,10+s_)
    f.add(st(L([(-13,53,10),(0,51,13),(13,53,10)],[3,3.2,3])),OCHRE,13)   # one long brow
    f.add(L([(0,51,13),(1,43,15)],[2.6,3]),OCHRE,13)
    for x in(-7.4,8.4):
        f.add(f.ell(x,46.4,10.4,(4.8,4,2.6)),BLACK,14)
        if lit: f.add(f.ell(x,46.4,12.2,(4.4,3.6,1.8)),EMB,15)
        elif not f.shut: f.eye(["oo"],x,46,14,o='c8542c')
    f.add(f.ell(1,36.6-f.open,12,(8.6,3.2+f.open*2.4,2.6)),BLACK if not lit else EMB,16); f.eye(["tt.tt.tt.tt"],1,38.4,15.4,t='fff0cc'); f.eye(["tt.tt.tt"],1,34.4-f.open*3,15,t='ecc898') 
    f.add(f.ell(0,24,14.4,(3.4,3.4,1.4)),EMB if lit else TRIM,17)
    f.add(skin(join(3,f.ell(-9,58,2,(8,2.6,9)),f.ell(-16,52,4,(3,5,5))),lambda P:1.4*noise(P,.4,2)),TURF,18); f.add(L([(-15,48,8),(-15.6+q*.4,40,9)],[1.2,.5]),TURF,18)
    if act=='attack' and int(ph*4) in(1,2):
        for x in(-7.4,8.4): f.add(L([(x,46.4,13),(x+13,41,17),(x+27,34,18)],[2,2.4,3]),EMB,30)
    return f
def menhir(ph,act='idle',d=-1):
    """it was further away when you last looked"""
    f=Fig(108,112,ph,'idle' if act in('wind',) else act,d); L=f.limb; u=max(0,f.arm); q=f.w; f.sq*=.15; f.sy=1-f.sq; f.sx=1+f.sq*.8
    if act=='attack': f.lean=[-4,13,20,7][int(ph*4)]; f.hop=[2,4,0,0][int(ph*4)]; f.fwd=[0,6,9,3][int(ph*4)]
    if act=='wind': f.lean=-7
    if act=='hurt': f.lean=-6
    ln=f.lean/f.H
    def pt(P): x=f.d*P[:,0]-f.fwd; y=(P[:,1]-f.hop)/f.sy; return x-ln*y,y,P[:,2]
    def slab(P): # wide, flat, broken off at a slant, one corner gone
        x,y,z=pt(P); n=1.1*noise(P,.16,9)+.5*noise(P,.6,4)
        e=[np.abs(x+.5)-(18.6-y*.045)+n, np.abs(z)-9.5+n*.5, -y, (y-80)*.86+(x-2)*.5+n, (y-74)*.6-(x+8)*.8+n, (y-62)*.45+(x-19)*.9+n, (np.abs(x+.5)+np.abs(z)-24)*.7]
        return np.maximum.reduce(e)*.8
    f.add(slab,SLATW,1)
    for x,y in((-9,34),(-3,31),(4,34),(10,31),(-6,25),(1,23),(8,25)): f.b.eye(["kk","kk"],f.p(x,y,11),dict(k='84787a'),False)
    for i in range(5): f.b.mark([f.p(16.4,10+i*7,9),f.p(11,11.4+i*7,10.4)],1,by=-2)
    f.b.mark([f.p(-10,72,8),f.p(-12,62,10),f.p(-7,54,10),f.p(-11,44,10)],1,by=-2)
    open_=act in('attack','wind','trick') or ph>.7
    f.add(L([(-10,63,9.6),(-2,60.6,11),(4,60.6,11.4),(13,64,9.6)],[1.9,2.6,2.6,1.9]),SLATW,3)
    for x in(-4.6,8.4): f.b.eye(["kkkkk","kbbbk","kkkkk"] if open_ and not f.shut else ["kkkkk"],f.p(x,57,12),dict(k=INK,b='bff0ff'),False)
    f.add(L([(2,59,11),(2.6,49,13)],[2,3.2]),SLATW,3); f.b.eye(["kkkkkkk"] if act!='attack' else [".kkkkkkk.","kkkkkkkkk",".kkkkkkk."],f.p(2,43,12),dict(k=INK),False)
    f.add(skin(join(3,f.ell(-3,77,0,(9,3.6,9)),f.ell(-12,68,4,(5,6,6)),f.ell(8,73,0,(7,3,8),rz=-26)),lambda P:1.4*noise(P,.4,2)),TURF,5); f.add(f.ell(-14,44,8,(3.6,5,2.4)),LICH2,6); f.add(f.ell(13,40,8.6,(3,3.4,1.8)),LICH2,6)
    f.lean=0; f.fwd=0; f.hop=0; f.add(skin(f.ell(0,1.2,4,(21,2.8,11)),lambda P:.8*noise(P,.5,3)),TURF,7)
    for x,h,t in((-19,9,-3),(-14,13,-2),(-8,7,1),(7,8,-1),(13,13,2),(18,8,4)): f.add(L([(x,1.4,9),(x+t+q*.5,h,9)],[1.9,.4]),TURF,8)
    return f
LICH2=ramp('8c7c2c','c8b43c','f0dc74')
SZ=dict(hermit=.94,eel=.84,stag=.88,hayboar=.98,armour=.85,barrel=.92,sailor=.86,beetle=.86,ball1=.9,ball2=.9,ball3=.94,acorns=.78,hive=.86,bee=.86,mirror=.88,ratking=.82,scree=.88,mossback=.88,idol=.86,menhir=.92)
def im(n,ph,act,k=1.):
    small.SC=SZ[n]*k
    try: I=globals()[n](ph,act).im()
    finally: small.SC=1.
    if n=='stag': # it stops being there a dot at a time, from the knees down
        a=np.asarray(I).copy(); s=a[...,3]==255; ys=np.nonzero(s.any(1))[0]; h,w=s.shape; yy,xx=np.mgrid[0:h,0:w]; b=np.tile(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32,(h//4+1,w//4+1))[:h,:w]; v=(ys[-1]-yy)/max(1,(ys[-1]-ys[0])*.30); a[s&(v+.10<b)]=0; I=Image.fromarray(a)
    return I
class Done:
    def __init__(s,*a): s.a=a
    def im(s): return im(*s.a)
for n_ in SZ: globals()['n_'+n_]=(lambda n: lambda ph,act='idle': Done(n,ph,act))(n_)
if __name__=='__main__':
    N=[n for n in(sys.argv[1:] or SZ)]; RH=250; S=Image.new('RGBA',(1500,RH*len(N)),(96,120,92,255))
    for j,n in enumerate(N):
        x=0
        for act,ph in(('idle',0),('wind',0),('attack',.25),('attack',.5),('hurt',0),('trick',.4),('up',0)):
            if act=='up' and n!='eel': continue
            I=im(n,ph,act); print(n,act,I.size,I.getbbox()) if act=='idle' else 0; b=I.getbbox(); I=I.crop(b); k=min(3,245//I.height*1.); I=I.resize((int(I.width*k),int(I.height*k)),0); 
            if x+I.width<1500: S.alpha_composite(I,(x,RH*j+max(0,RH-5-I.height)))
            x+=I.width+6
    S.convert('RGB').save('/tmp/nf_'+N[0]+'.png')
