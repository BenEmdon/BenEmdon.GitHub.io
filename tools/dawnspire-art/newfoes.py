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
SZ=dict(hermit=.94,eel=.84,stag=.88,hayboar=.98,armour=.85,barrel=.92)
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
    N=[n for n in(sys.argv[1:] or SZ)]; S=Image.new('RGBA',(1500,330*len(N)),(96,120,92,255))
    for j,n in enumerate(N):
        x=0
        for act,ph in(('idle',0),('wind',0),('attack',.25),('attack',.5),('hurt',0),('trick',.4),('up',0)):
            if act=='up' and n!='eel': continue
            I=im(n,ph,act); print(n,act,I.size,I.getbbox()) if act=='idle' else 0; b=I.getbbox(); I=I.crop(b); k=3 if I.height<108 else 2.6; I=I.resize((int(I.width*k),int(I.height*k)),0); 
            if x+I.width<1500: S.alpha_composite(I,(x,330*j+max(0,325-I.height)))
            x+=I.width+6
    S.convert('RGB').save('/tmp/fx.png')
