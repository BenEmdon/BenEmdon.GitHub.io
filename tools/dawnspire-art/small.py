# Everybody who fights, at true size to each other: drawn in dots from the start, never shrunk.
# x runs FORWARD (the way they look), y up, z towards you. d=-1 looks left (creatures), d=1 looks right (your side).
from sdf import *
INK='1a1226'
EYE=[".kk.","kwkk","kkkk","kkkk"]; EYS=["kk","wk","kk"]; EY3=["wkk","kkk","kkk"]
SC=1. # every figure in this file, one size
SOFT={}
def tiny(rows,k):
    """a face drawn for a bigger head, for a smaller one"""
    n=len(rows); m=max(len(r_) for r_ in rows); t=tuple(rows)
    if m<=2 and n<=2: return rows
    if n==4 and m==4 and 'w' in rows[1][:2]: return ['wk','kk','kk']
    if n==3 and m==3 and rows[0]=='wkk': return ['wk','kk','kk'] if k>.7 else ['wk','kk']
    if n==3 and m==2 : return ['wk','kk'] if 'w' in ''.join(rows) else rows[:2]
    if t==('k.k','.k.') or t==('k..k','.kk.'): return ['kk']
    H,W=max(1,round(n*k)),max(1,round(m*k)); return [''.join((rows[min(n-1,int((y+.5)/H*n))]+'.'*m)[min(m-1,int((x+.5)/W*m))] for x in range(W)) for y in range(H)]
class Fig:
    def __init__(s,W,H,ph,act,d,foot=6,fly=0,k=1.):
        k=k*SC; s.k=k; s.b=Body(W,H,W//2,H-foot,k); s.b.soft=1; s.b.least=4 if SC==1 else 3; s.d=d; s.act=act; s.ph=ph; s.H=H-foot-6; s.fly=fly; w=math.sin(ph*math.tau); s.w=w; s.sq=w*.03; s.lean=0; s.hop=0; s.fwd=0; s.arm=0; s.open=0; s.shut=False; s.cross=False
        if act=='sleep': s.sq=.11+w*.02; s.shut=True; s.act='idle'
        if act=='up': s.hop=13+w*2.; s.arm=[0,1,.7,.2][int(ph*4)%4]; s.sq=-.03; s.act='idle'
        if act=='split': s.sq=[.16,.30,.40][int(ph*3)%3]
        if act=='wind': s.sq=.12; s.lean=-3; s.arm=.5; s.cross=True
        if act=='attack': q=[.45,1,.7,.2][int(ph*4)]; s.sq=-.09*q; s.lean=6*q; s.hop=4*q; s.fwd=3*q; s.arm=q; s.open=q; s.cross=True
        if act=='hurt': s.sq=.10; s.lean=-5; s.shut=True; s.arm=-.4
        if act=='trick': i=int(ph*3)%3; s.sq=[.12,-.1,.0][i]; s.hop=[0,6,1][i]; s.arm=[0,1,.6][i]
        if fly: s.hop+=w*1.5+fly
        s.sy=1-s.sq; s.sx=1+s.sq*.8
    def p(s,x,y,z=0): return (s.d*(x*s.sx+s.fwd+s.lean*(y/max(20,s.H))),y*s.sy+s.hop,z)
    def ell(s,x,y,z,r,rz=0,**k): r=r if hasattr(r,'__len__') else (r,)*3; return ell(s.p(x,y,z),(r[0]*s.sx,r[1]*s.sy,r[2]),rz=rz*s.d,**k)
    def limb(s,pts,rs): return limb([s.p(*q) for q in pts],rs)
    def add(s,f,pal,key=None): s.b.add(f,pal,key); return s
    def eye(s,rows,x,y,z,flip=False,/,**pal): s.b.eye(tiny(rows,s.k) if SC<1 else rows,s.p(x,y,z),{'k':INK,'w':'ffffff','y':'ffe27a',**pal},flip!=(s.d>0)); return s
    def eyes(s,at,rows=EYE,shut=None,brow=None):
        """at: [(x,y,z),...]. Rows are drawn as if looking left."""
        for i,q in enumerate(at):
            if s.shut: s.eye(shut or ["k..",".kk","k.."],*q,flip=i==1)
            else:
                s.eye(rows,*q)
                if s.cross: s.eye(["kk..","..kk"] if len(rows[0])>2 else ["kk."],q[0],q[1]+len(rows)/2+.6,q[2],flip=i==0,k=brow or INK)
        return s
    def im(s,**k): return s.b.draw(ambient=.38,**k).im()
def up_only(f,y): return lambda P: np.maximum(f(P),y-P[:,1])
# ---------------------------------------------------------------- the small ones
NIGHT=ramp('100c20','1c1a38','2c2c54','42487c','6474a8','98aed8'); BEAK=ramp('2a2436','5c5868','9a98a4','cfcdd0','f2f0ea'); SHANK=ramp('2a2036','55485c','8c7c86')
def crow(ph,act='idle',d=-1):
    f=Fig(64,52,ph,act,d); b=f.b; L=f.limb; flap=max(0,f.arm)
    for z,x in((3,1),(-3,-1)): f.add(L([(x,6,z),(x+.5,1,z)],[.9,.8]),SHANK,1); f.add(L([(x-1.5,.8,z),(x+3,.8,z)],[.8,.6]),SHANK,1)
    f.add(L([(-6,9,0),(-12,8,0),(-17,8.5-f.w,0)],[3.4,2.8,1.2]),NIGHT,2)
    f.add(join(3.,f.ell(0,10,0,(9.6,8.6,8)),f.ell(3.2,17,0,(6.8,6.2,6.2))),NIGHT,3)
    f.add(f.ell(-2,10.5+flap*3,6.4,(8,4.8,2.6),rz=14-flap*70),NIGHT,4)
    for x,h,t in((-1.6,25,-5),(1.4,27.4,-3),(4,26,-.6)): f.add(L([(x+1.4,20.6,0),(x+t*.6,h+f.w*.5,0)],[2.,.5]),NIGHT,3)
    f.add(L([(8,16.4+f.open,1),(13,16.2+f.open*2,1.5),(16,14.2+f.open*2,1.5)],[2.9,2,.6]),BEAK,6)
    if f.open>.3: f.add(L([(8,14,1),(12.5,11.6,1.5)],[1.6,.6]),BEAK,6)
    f.eyes([(4.6,18.2,6.5)],["www","wkw","www"],shut=["kkk"])
    f.eye(["y..","yy.",".yy","..y"],2.6,9.5,8.4,y='ffe27a')
    return f
JEL=ramp('123848','1e6474','329a9c','5cc8b8','9ae8cc','dcfce8')
def jelly(ph,act='idle',d=-1):
    f=Fig(64,52,ph,act,d); f.sq*=1.6; f.sy=1-f.sq; f.sx=1+f.sq
    f.add(up_only(join(3,f.ell(0,8,0,(14.5,15,13)),f.ell(0,3.4,0,(16,5,14.5))),.2),JEL)
    f.eyes([(9.4,10,11),(1.8,10,13)]); f.eye(["pp"],11.6,6.6,11,p='f49ab0'); f.eye(["pp"],-2,6.6,13,p='f49ab0')
    f.eye(["k.k",".k."] if not f.open>.3 else ["kkk","krk"],5.8,6.6,13,r='c4506c')
    f.eye([".www","www.","ww.."],-5.6*-d*-1 if d<0 else -5.6,17.4,9); f.eye(["w"],-8.6,13,8)
    f.eye([".tt.","t..t","t..t",".tt."],-8,6,10,t='9ae8cc')
    return f
CAPR=ramp('3a1220','7c2434','b83c3c','e06444','f69a66'); CREAM=ramp('6c4c50','c09c80','ecd0a8','fbeccc','fffbea'); LEAF=ramp('153420','2c6a3c','58a048','a0d45c')
def toad(ph,act='idle',d=-1):
    f=Fig(64,56,ph,act,d); L=f.limb
    for x,z in((3,4),(-4,2)): f.add(f.ell(x,1.8,z,(3.4,2.2,3.6)),CREAM,1)
    f.add(join(2,f.ell(0,8,0,(7.4,7.6,6.8)),f.ell(.4,5,1,(8,4.6,7))),CREAM,2)
    for s,z in((1,5),(-1,4)): f.add(L([(s*7,8,z),(s*10,6.4+f.arm*6,z+2)],[1.7,1.9]),CREAM,3)
    C=f.ell(-.4,15.5,0,(14.6,11.5,13.4),rz=-4-f.lean*1.2,rx=-8); f.add(cut(C,f.ell(-.2,9.4,0,(17.5,6.4,16)),1.6),CAPR,4)
    for x,y,z,r in((4,22.4,8,2.6),(-6,20.6,10,3.),(9.6,17,8,2.1),(1,17,13,1.8),(-11.6,16,6,2.)): f.add(f.ell(x,y,z,(r,r*.8,r*.7)),CREAM,4)
    f.add(L([(-1,26,0),(-2+f.w*.6,30,0)],[.8,.7]),LEAF,5); f.add(f.ell(-4.6+f.w*.6,30.4,0,(2.8,1.5,1.8),rz=-20),LEAF,5); f.add(f.ell(.8+f.w*.6,31.4,0,(2.8,1.5,1.8),rz=30),LEAF,5)
    f.eyes([(5.6,8.4,6),(-.8,8.4,7.6)],["wkk","kkk","kkk"]); f.eye(["pp"],7.4,5.6,6,p='f0907c'); f.eye(["pp"],-3.4,5.6,7,p='f0907c'); f.eye(["kk"] if not f.open>.3 else ["kk","rr"],2.4,5.6,8,r='b84c5c')
    return f
CHINA=ramp('3c4868','7c90b4','b8c8dc','e6eef2','ffffff'); BLUE=ramp('1a2456','2c449c','4c74d0','8cb0f0'); SHELL=ramp('4a1428','8c2834','cc4c3c','f07c50','ffb67c')
def crab(ph,act='idle',d=-1):
    f=Fig(76,54,ph,act,d); L=f.limb
    for s in(1,-1):
        for i,(x,z) in enumerate(((5,6),(8,1),(9,-4))): f.add(L([(s*x,5,z),(s*(x+4),6+f.w*.4*(i-1),z+1),(s*(x+5.6),.8,z+1)],[1.3,1.2,.7]),SHELL,1)
    f.add(f.ell(.5,7.6,1,(11.4,6.4,9.8)),SHELL,2)
    f.add(f.ell(-1.6,20.4,-2,(10,8,9)),CHINA,4); f.add(f.ell(-1.6,27.6,-2,(5.2,1.9,5)),BLUE,5); f.add(f.ell(-1.6,30.2,-2,1.8),BLUE,5)
    f.add(L([(7,18,-1),(12.4,21,-1),(14.6,25.4,-1)],[2.6,1.9,1.5]),CHINA,6)
    f.add(L(bend((-9.8,24.6,-2),(-18,22,-2),(-9.8,16,-2),7),1.4),CHINA,7)
    f.eye(["..b..",".bbb.","bbybb",".bbb.","..b.."],-3.4,21,7,b='4c74d0',y='ffd070')
    for x,y,z,u in((14,6.6,4,f.arm*6),(-10,5.4,9,f.arm*3)):
        f.add(f.ell(x+2,y+u,z,(4.6,3.7,3.4),rz=20),SHELL,8+x); f.add(L([(x+4,y+u+2,z+1),(x+8,y+u+4.6+f.open*2,z+1)],[1.9,.8]),SHELL,8+x); f.add(L([(x+4,y+u-.6,z+1),(x+8.4,y+u+.8,z+1)],[1.7,.8]),SHELL,8+x)
    f.eyes([(8,9.4,10),(1.4,9.4,11.4)],EY3); f.eye(["k.k",".k."],4.8,5.6,11)
    return f
SPINE=ramp('2a1c26','54382e','8a6040','c0925c','ecc88c'); FACE=ramp('5c4040','a88068','e0bc94','fae4c0')
def hedgehog(ph,act='idle',d=1):
    f=Fig(64,48,ph,act,d); L=f.limb
    for x,z in((6,4),(-6,4)): f.add(f.ell(x,1.4,z,(2.4,1.6,2.8)),FACE,1)
    f.add(join(2,f.ell(3,8,1,(9.6,6.6,7.4)),L([(9,8,2),(15.4,7.4,3)],[4.4,1.7])),FACE,2)
    f.add(f.ell(-2,10.6,-1,(12,10,9.6)),SPINE,3)
    R=np.random.RandomState(4)
    for i,a in enumerate(np.linspace(-14,205,14)):
        for z,q in((0,1.),(5,.82),(8.4,.5)):
            if i%2 and z==5: continue
            a_=math.radians(a+R.randint(-5,6)+z*2); cx,cy=-2,10.6; r0=(11*q,9*q); 
            if math.cos(a_)>.55 and math.sin(a_)<.45: continue
            x,y=cx+math.cos(a_)*r0[0],cy+math.sin(a_)*r0[1]; e=4.4+f.arm*2.6
            if y<2: continue
            f.add(L([(x,y,z),(x+math.cos(a_+.5)*e,y+math.sin(a_+.5)*e,z+1)],[1.9,.4]),SPINE,3)
    f.add(f.ell(4.4,14.6,5,(2.2,2.3,1.4)),FACE,5)
    f.add(f.ell(16.4,8.2,3,1.7),ramp('1a1226','2c2036','54445c'),6)
    f.eyes([(9.2,9.6,6.4)],["kkw","kkk","kkk"][::1] if False else EY3); f.eye(["pp"],8,6.4,7,p='f09a88')
    return f
GING=ramp('4a2024','8c4428','c8743a','f0a854','ffd68c'); WHITE=ramp('6c5868','ac9ca4','dcd2cc','fbf6ec','ffffff')
def cat(ph,act='idle',d=1):
    f=Fig(64,52,ph,act,d); L=f.limb; hp=f.arm*4
    f.add(L(bend((-6,3,-2),(-15,5,-1),(-12.4,15+f.w*1.4,0),7),[2.2]*7),GING,1); f.add(f.ell(-12.2,16.4+f.w*1.4,0,2.2),WHITE,1)
    f.add(join(3,f.ell(-3,7,0,(8,7,6.8)),f.ell(2.4,11.4,0,(5.6,7,5.4))),GING,2)
    f.add(f.ell(-5,4.4,5,(5.4,4.4,3)),GING,3); f.add(f.ell(-1.6,1.2,6,(3.2,1.5,2.2)),WHITE,3)
    for x,z,u in((6,3,hp),(3.4,5,0)): f.add(L([(x-1,9,z),(x+u*.7,1.6+u*1.6,z+.6)],[2.3,2]),GING,4+z); f.add(f.ell(x+.8+u*.8,1.4+u*1.7,z+1,(2.6,1.7,2.2)),WHITE,4+z)
    f.add(f.ell(5.4,11.6,4,(3,4,2)),WHITE,2)
    f.add(f.ell(5,20,1,(8.2,6.8,7)),GING,10)
    for x,z in((-.4,2.4),(9.6,.4)): f.add(L([(x+(.6 if x<5 else -.6),24,z),(x-(1.2 if x<5 else -1.6),30.2,z)],[2.9,.5]),GING,10)
    f.add(f.ell(9.4,17.4,5.4,(3.4,2.4,2.8)),WHITE,10); f.eye(["r"],12,18.6,8,r='d8586c')
    f.eyes([(3,20.4,8),(9.4,20.4,7.4)],EY3); f.eye(["o.o.o","o.o.o"],5.6,26,6,o='c8743a')
    f.b.mark([f.p(-9,11,3),f.p(-6,13.4,4)],2,-1); f.b.mark([f.p(-10,8,4),f.p(-6,10,6)],2,-1)
    return f
DUSK=ramp('1e1a38','3c3866','625e98','9490c4','c8c8ea'); WEB=ramp('3a1e40','6c3a64','a45c80','d890a0')
def bat(ph,act='idle',d=1):
    f=Fig(76,52,ph,act,d,fly=8); L=f.limb; u=[4,-1,-4,0][int(ph*4)%4] if act in('idle','trick') else 6 if act=='wind' else [7,-3,-5,2][int(ph*4)%4] if act=='attack' else 5
    for q,z in((-1,-2),(1,-3)):
        c=(q*14+1,11+u*.45,z); web=ell(f.p(*c),(9.6,7.4,1.3),rz=q*f.d*u*3.2)
        for hx_ in(7,13,19): web=cut(web,ell(f.p(q*hx_+1,3+u*(hx_/19)*.9-(1.6 if hx_==13 else 0),z),(3.4,4.4,6)),.4)
        f.add(web,WEB,2); f.add(L([(q*5,11,z+.8),(q*13,18+u*.8,z+.8),(q*23+1,13+u,z+.8)],[1.5,1.3,.7]),DUSK,1)
    f.add(f.ell(1,8.6,0,(7.4,7.2,6.8)),DUSK,4); f.add(f.ell(3,6,4.4,(4.4,4,3)),ramp('5c4c74','9c8cac','d4c8d4','f4ecec'),4)
    for x,z in((-3,1),(6.4,0)): f.add(L([(x+.4,13,z),(x-(1.4 if x<0 else -2.),19.6,z)],[3.4,.4]),DUSK,5)
    f.eyes([(1.4,10,7),(7,10,6)],EY3); f.eye(["w.w"],4.8,6.4,7)
    return f
BEAR=ramp('1e1218','3a2222','5c3a2c','7e543a','a4754e','cc9f70'); MUZ=ramp('5c4238','a07c5c','dcb88c','f8e4bc'); SCARF=ramp('16305c','2858a0','4c88d0','98c4f0')
def bear(ph,act='idle',d=1):
    f=Fig(104,92,ph,act,d); L=f.limb; u=f.arm
    for x,z in((8,6),(-9,4)): f.add(join(2,f.ell(x,7,z,(8.6,8,8.4)),f.ell(x+3,2.6,z+3,(8,3,6))),BEAR,1+z)
    f.add(f.ell(-18,14,-6,4),BEAR,2)
    f.add(join(5,f.ell(-1,22,0,(19.4,19,16)),f.ell(1.4,34,0,(14.6,11,12.4))),BEAR,10)
    f.add(f.ell(6,21,10,(11.4,13,6.6)),MUZ,10)
    f.add(L([(-12,35,5),(-19,27,8),(-15+u*8,18+u*10,13)],[6,5.4,5.4]),BEAR,12)
    f.add(L([(14,35,2),(22+u*3,30+u*8,4),(25+u*6,22+u*20,7)],[5.6,5.2,5.4]),BEAR,13)
    f.add(f.ell(5,48,1,(13,11.4,11.6)),BEAR,14)
    for x,z in((-4.6,2),(12.4,-1)): f.add(f.ell(x,56.6,z,(4,4,3)),BEAR,14); f.add(f.ell(x+.4,56.4,z+2.2,(2.2,2.2,1.4)),MUZ,14)
    f.add(f.ell(11,44.4,8.4,(6.6,5,5.6)),MUZ,14); f.add(f.ell(13.4,47,13,(2.5,1.9,1.8)),ramp('1a1226','30243a','6c5c74'),15)
    f.add(f.ell(3,38.4,1,(13.4,3.4,12)),SCARF,16); f.add(L([(-4,37,11),(-7+f.w,28,14)],[3,2.6]),SCARF,16)
    f.eyes([(3.6,50.4,12),(13.4,50.6,10)],EYE); f.eye(["k..k",".kk."] if f.open<.3 else [".kk.","krrk","krrk",".kk."],11.4,42,14,r='b84c5c'); f.eye(["ppp"],0,46,12,p='d8846c')
    return f
# ---------------------------------------------------------------- your side
AMB=ramp('5c3010','b8701c','f0b030','ffe070','fff8c8'); WING=ramp('3c5470','7ca0b8','bcdce4','f0fcff'); BUG=ramp('2a1a24','5a3c3c','8c6450','bc9470','e4c8a0')
def firefly(ph,act='idle',d=1):
    f=Fig(56,52,ph,act,d,fly=8); L=f.limb; u=[5,0,-4,0][int(ph*4)%4]
    for z,o in((-3,0),(2,2)): f.add(f.ell(-6+o,17+u*.5,z,(8,3.4,1.4),rz=-38-u*5),WING,1)
    f.add(join(1.5,f.ell(-6.4,6,0,(7,5.6,5.6),rz=24),f.ell(-10.6,4.4,0,(3.4,3.2,3.2))),AMB,2)
    f.add(f.ell(.6,9,0,(5,4.6,4.8)),BUG,3); f.add(f.ell(5.6,12,1,(5.6,5.2,5.2)),BUG,4)
    for x,z in((3.4,2),(7.6,-1)): f.add(L([(x,16,z),(x+1,20.6,z),(x+3.6,22.6+f.w*.4,z)],[.55,.5,.5]),BUG,5)
    for x in(-1,2): f.add(L([(x,5,3),(x+1.4,2,3.4)],[.7,.6]),BUG,6)
    f.eyes([(4,12.6,6),(9,12.6,5)],EY3); f.eye(["pp"],2.4,9.8,6,p='e88c7c'); return f
HAT=ramp('14284c','24508c','3c80c0','70b4e4','b0e0f8'); BEARD=ramp('70647c','b0a8b4','dcd8d8','f8f6f0','ffffff'); SKN=ramp('6c3c38','b87058','eca880','ffd4ac','ffeccc'); COAT=ramp('2c3a20','4c6430','749048','a4bc68'); BOOT=ramp('241620','4a2e2a','744a38','a07452')
def gnome(ph,act='idle',d=1):
    f=Fig(64,58,ph,act,d); L=f.limb; u=f.arm
    for x,z in((4,3),(-4,2)): f.add(f.ell(x+.8,1.8,z+1,(3.6,2.2,3.4)),BOOT,1)
    f.add(join(2,f.ell(0,7.4,0,(7.6,6.6,6.6))),COAT,2); f.add(up_only(f.ell(0,5.6,0,(7.9,1.3,6.9)),-9),BOOT,2)
    sx,sy=9+u*3,8+u*6; f.add(L([(sx-1,sy-6,5),(sx+2.4+u*3,sy+9,5)],[.9,.9]),BOOT,3); f.add(f.ell(sx+3.4+u*3.6,sy+11,5,(2.6,3.6,1.2),rz=-14),BEAK,3)
    f.add(L([(5,10,4),(sx,sy,6)],[2.2,2]),COAT,4); f.add(f.ell(sx,sy,6.4,1.9),SKN,4)
    f.add(L([(-6,10,3),(-9.4,5.6-u*2,4.4)],[2.3,2]),COAT,5); f.add(f.ell(-9.6,4.6-u*2,4.8,1.9),SKN,5)
    f.add(f.ell(1,15.4,1,(6.4,5,5.8)),SKN,6)
    f.add(join(1.5,f.ell(2.6,11,5,(5.6,5,2.6)),f.ell(3.6,7.4,5.6,(3,3.4,2))),BEARD,7); f.add(f.ell(4.6,14.6,6.8,(2,1.7,1.7)),ramp('b05c4c','e8947c','ffc0a4'),8)
    f.add(join(1.5,L([(-.4,20.6,-1),(-1.4,26,-1),(-5.4+f.w*.6,32.4,-1)],[6.2,4.2,.8]),f.ell(.2,20,-1,(7.6,1.8,7))),HAT,9)
    f.eyes([(1.4,16.4,6.6),(6.6,16.4,5.6)],["wk","kk"]); return f
IMP=ramp('4c1024','8c1c34','cc3c40','f07050','ffae80'); HORN=ramp('5c4040','b09070','ecd8ac','fff8e0')
def imp(ph,act='idle',d=1):
    f=Fig(60,56,ph,act,d); L=f.limb; u=f.arm
    f.add(L(bend((-4,6,-3),(-13,3,-3),(-14,13+f.w,-3),7),[1.1]*7),IMP,1); f.add(f.ell(-14.4,15+f.w,-3,(2.6,2.8,1.2)),IMP,1)
    for q in(-1,1): 
        web=cut(ell(f.p(-3+q*8,15+u*2,-4),(6.4,5,1.2),rz=q*18*f.d),ell(f.p(-3+q*9,9.6+u*2,-4),(4.4,4,5)),.4); f.add(web,WEB,2)
    for x,z in((3,3),(-3,2)): f.add(L([(x,6,z),(x+.6,1.4,z)],[2,1.9]),IMP,3); f.add(f.ell(x+1.6,1.2,z+1,(2.6,1.5,2.2)),IMP,3)
    f.add(f.ell(0,9,0,(6,6.4,5.4)),IMP,4); f.add(f.ell(1.8,8.4,3.6,(3.4,4.2,2.4)),ramp('8c3c38','e08c68','ffc89c','ffe8c8'),4)
    f.add(L([(4.6,11,3),(9+u*2,10+u*5,5)],[1.6,1.5]),IMP,5); f.add(L([(-5,11,3),(-8.4,8+u*7,4)],[1.6,1.5]),IMP,6)
    f.add(f.ell(1.6,19,1,(8.4,7,7.2)),IMP,7)
    for q in(-1,1): f.add(L([(1.6+q*6.6,20,0),(1.6+q*12,22.6,-1)],[2.4,.4]),IMP,8); f.add(L([(1.6+q*4.4,24,1),(1.6+q*6.6,27.6,1),(1.6+q*5.8,30.4,1)],[1.7,1.2,.4]),HORN,9)
    f.eyes([(1.2,19.6,8),(6.8,19.6,7)],["ykk","kkk","kkk"]) if False else f.eyes([(1.2,19.8,8),(6.8,19.8,7)],EY3); f.eye(["k...k","kwwwk",".kkk."] if f.open<.3 else ["kkkkk","kwrwk",".kkk."],4.4,15.6,8,r='7c1c30'); return f
SNOW=ramp('4c6494','8cacd4','c4dcf0','eef8fc','ffffff'); COAL=ramp('14101c','2c2834','545060'); CARROT=ramp('8c3c14','e07820','ffb050')
def snowman(ph,act='idle',d=1):
    f=Fig(68,62,ph,act,d); L=f.limb; u=f.arm; W_=BOOT
    f.add(f.ell(0,9,0,(12,9.6,11)),SNOW,1); f.add(f.ell(.6,20,0,(8.6,7.4,8)),SNOW,2)
    f.add(L([(7,21,2),(13+u*2,22+u*6,4),(17+u*4,26+u*9,5)],[.9,.8,.7]),W_,3); f.add(L([(13+u*2,22+u*6,4),(17+u*2,21+u*8,5)],[.7,.6]),W_,3)
    f.add(L([(-7,21,2),(-13,18+u*4,3),(-17,20+u*6,3)],[.9,.8,.7]),W_,4)
    f.add(f.ell(1.4,30,0,(7.2,6.4,6.8)),SNOW,5); f.add(f.ell(1,25.2,0,(7.6,2.2,7)),ramp('5c1430','a42c3c','e0584c','ff9478'),6); f.add(L([(-4,24.6,6),(-5.4+f.w,17,8)],[2,1.8]),ramp('5c1430','a42c3c','e0584c','ff9478'),6)
    f.add(L([(5.4,29.6,5.6),(13,28.8,7)],[1.7,.4]),CARROT,7)
    f.add(join(.6,f.ell(.4,36.8,0,(8.4,1.2,7.8)),f.ell(0,40,0,(5.6,4.4,5.4))),COAL,8)
    f.eyes([(2,31.6,7),(7.6,31.6,5.6)],["wk","kk"]); 
    for y in(22,18.4): f.eye(["kk","kk"],2.6,y,9)
    f.eye(["k..k",".kk."],4.2,26.9,8); return f
CLD=ramp('5c74ac','94b0dc','c8dcf2','f0f8fc','ffffff')
def cloud(ph,act='idle',d=1):
    f=Fig(68,58,ph,act,d,fly=11); L=f.limb; q=f.w*.5
    f.add(join(2.2,f.ell(0,9,0,(11,7.6,9)),f.ell(-10,6.6,0,(7,5.6,6.6)),f.ell(10.4,6.4,1,(6.8,5.4,6)),f.ell(-5,14+q,-1,(7,6,6)),f.ell(4.4,15-q,0,(6.6,6,6))),CLD,1)
    f.eyes([(0,9.6,9),(7,9.6,8)],EYE); f.eye(["k.k",".k."] if f.open<.3 else [".kk.","krrk",".kk."],3.6,5.6,9,r='4c74c0'); f.eye(["pp"],-3.4,6.4,9,p='f4a4b8'); f.eye(["pp"],10,6.2,8,p='f4a4b8')
    for i,x in enumerate((-8,-2,4,9)):
        y=-2.6-((ph*6+i*2.3)%6); f.add(L([(x,y,1),(x-.6,y-1.8,1)],[.8,.5]),ramp('2c5ca8','5c9ce0','b4dcfc'),2+i)
    return f
TIN=ramp('2a3048','58688c','90a4bc','ccdae0','ffffff'); TAB=ramp('16305c','2858a0','4c88d0','98c4f0'); LATH=ramp('3c2420','744830','ac7844','dcac68')
def squire(ph,act='idle',d=1):
    f=Fig(76,66,ph,act,d); L=f.limb; u=f.arm
    for x,z in((4,3),(-3.4,1)): f.add(L([(x,10,z),(x+.4,3,z)],[2.8,2.6]),BOOT,1+z); f.add(f.ell(x+1.6,1.8,z+1,(3.8,2,3)),BOOT,1+z)
    f.add(join(2,f.ell(0,15.6,0,(6.8,7,5.8)),f.ell(0,10.6,0,(7.6,3.4,6.4))),TAB,5); f.eye([".y.","yyy",".y."],2.6,16,7,y='ffd070'); f.add(f.ell(0,12.6,0,(7.5,1.2,6.5)),BOOT,5)
    hx_,hy=11+u*4,16+u*5; f.add(L([(hx_,hy-3,5),(hx_+3+u*9,hy+15-u*8,5)],[1,1.3]),LATH,6); f.add(L([(hx_-2.4,hy+1.4,5),(hx_+3,hy-.4+0,5)],[1,1]),LATH,6)
    f.add(L([(5.6,19,3),(hx_,hy,6)],[2.4,2]),TIN,7); f.add(f.ell(hx_,hy,6.4,2.1),TIN,7)
    f.add(f.ell(-8,13,6.4,(6,7,1.8),rz=6),LATH,8); f.add(f.ell(-8,13,8,(1.8,2,1)),TIN,8)
    f.add(f.ell(2,26.4,1,(7,5.6,6.4)),SKN,9); f.add(join(1,cut(f.ell(1.4,29.6,0,(9.4,8.6,8.6)),f.ell(6.6,23.4,8,(8.4,6,8)),.6)),TIN,10); f.add(f.ell(1.4,30.4,0,(9.9,1.1,9)),TIN,10)
    f.add(L([(0,37.6,0),(-4,41,0),(-9+f.w,39,0)],[1.7,2.5,1]),IMP,11)
    f.eyes([(4,26.2,7.6),(9,26.2,6.4)],["wk","kk","kk"]); f.eye(["pp"],1.6,23.6,7.4,p='f09078'); f.eye(["kk"],6.4,22.8,7.6); return f
STN=ramp('141a28','2c3848','4a5a6a','6c7e88','94a6a4','c4d0c0'); MOS=ramp('1c3a28','3c6c38','74a048','b0d068')
def gargoyle(ph,act='idle',d=1):
    f=Fig(96,80,ph,act,d); L=f.limb; u=f.arm; fl=f.w*2+u*8
    for q,z in((-1,-5),(1,-7)):
        c=(-3+q*17,29+fl*.5,z); web=ell(f.p(*c),(13,11,1.8),rz=q*f.d*(16+fl))
        for h in(8,16,24): web=cut(web,ell(f.p(-3+q*h,17+fl*.4+(h-8)*.2,z),(4.6,6,6)),.5)
        f.add(web,STN,1); f.add(L([(-3+q*5,27,z+1),(-3+q*14,40+fl,z+1),(-3+q*28,33+fl,z+1)],[2.1,1.8,.8]),STN,1)
    f.add(L(bend((-8,6,-3),(-19,3,-2),(-21,14+f.w,-1),7),[2]*7),STN,2)
    for x,z in((8,6),(-8,4)): f.add(join(2,f.ell(x,8,z,(6.4,7,6)),f.ell(x+3,2.2,z+3,(5.4,2.4,4))),STN,3+z)
    f.add(join(3,f.ell(0,16,0,(10.6,11,9.4)),f.ell(1.6,23.6,0,(9.4,7,8))),STN,12); f.add(f.ell(4,15.6,6,(6,8,4.4)),STN,12)
    f.add(L([(8,23,3),(12+u*3,14+u*8,8),(10+u*7,6+u*18,10)],[3,2.7,2.9]),STN,13); f.add(L([(-8,23,3),(-11,13+u*3,8),(-4,5+u*4,11)],[3,2.7,2.9]),STN,14)
    f.add(join(2,f.ell(4,33.6,2,(10,8.2,8.6)),f.ell(9,30,6,(5.4,4,4.4))),STN,15)
    for q in(-1,1): f.add(L([(4+q*7.6,35,0),(4+q*14,39,-1)],[3,.5]),STN,16); f.add(L([(4+q*4,40.4,2),(4+q*6,45,1),(4+q*4,49,1)],[2,1.5,.5]),STN,17)
    f.add(skin(f.ell(-7.6,27,3,(5,2.4,4)),lambda P:1.6*noise(P,.5,3)),MOS,18)
    f.eyes([(3,35,10),(10.6,35,8.4)],["yyk","ykk","kkk"]) if False else f.eyes([(3,35,10),(10.4,35,8.6)],[".kk","ykk","kkk"]); 
    f.eye(["w..w","kkkk"],9,28,10.6); return f
# ---------------------------------------------------------------- creatures, small to large
MOTH=ramp('5c3c50','a47c70','dcb890','f8e4b8','fffbe0'); PAPR=ramp('5c5878','a09cb4','d4d0d8','f4f0e8','ffffff'); WAX=ramp('5c1424','a82c38','e05c50'); PINK=ramp('5c2c40','a45c60','dc9484','f8c8ac')
def moths(ph,act='idle',d=-1):
    f=Fig(72,56,ph,act,d,fly=9); L=f.limb
    for i,(x,y,z,g) in enumerate(((2,4,4,1.),(-11,13,-2,.8),(10,17,-2,.72))):
        u=math.sin((ph+i/3)*math.tau*2)*2.4; y+=math.sin((ph+i/3)*math.tau)*1.2
        for q in(-1,1): f.add(f.ell(x+q*5*g,y+2.6+u*.6,z-1,(5*g,4.4*g,1),rz=q*(24+u*6)),MOTH,i*3+1); f.eye(["o"],x+q*5.4*g,y+3+u*.6,z,o='d87c48')
        f.add(f.ell(x,y,z,(2.8*g,4*g,2.8*g)),AMB,i*3+2); 
        for q in(-1,1): f.add(L([(x+q*.8,y+3.4*g,z),(x+q*2.6+1,y+6.8*g,z)],[.5,.45]),BUG,i*3+3)
        f.eyes([(x+1.8*g,y+1.4,z+3),(x-.8*g,y+1.4,z+3)],["k","k"],shut=["k"])
    return f
def paper(ph,act='idle',d=-1):
    f=Fig(72,54,ph,act,d,fly=9); L=f.limb; u=[6,1,-4,0][int(ph*4)%4]
    for q,z in((-1,-1),(1,-3)):
        for k_ in(0,1): f.add(box(f.p(-1+q*(9+k_*1.4),9+u*.55-k_*2.2,z-k_*1.2),(8.6-k_*.6,4,.9),.6,rz=q*f.d*(16+u*4)),PAPR,1+k_+q)
    f.add(box(f.p(0,8,1),(5.4,6.4,3.2),1.,rz=-4*f.d),PAPR,6); f.add(box(f.p(.4,7.6,4.6),(4.8,5.8,.9),.6,rz=5*f.d),PAPR,7)
    f.add(L([(4,11,3),(12,9.6,4)],[2.8,.5]),PAPR,8); f.add(f.ell(-2.6,3.4,5.6,(2,2,1)),WAX,9); f.add(L([(-5.6,3,0),(-12,-1+f.w,0)],[1.6,.6]),WAX,10)
    f.eyes([(2.4,11.2,6)],EY3); f.eye(["ggggg"],-1,7.6,6,g='a09cb4'); return f
VUL=ramp('1c1420','382832','5a4040','846052','b08a6c','d8bc98'); RUFF=ramp('5c5060','a89c9c','dcd4c8','faf4e8')
def vulture(ph,act='idle',d=-1):
    f=Fig(84,64,ph,act,d); L=f.limb; u=max(0,f.arm)
    for x,z in((3,3),(-2,-3)): f.add(L([(x,8,z),(x+1,1.4,z)],[1.5,1.1]),PINK,1); f.add(L([(x-1,1,z),(x+4.4,.9,z)],[1.1,.8]),PINK,1)
    f.add(L([(-10,10,0),(-18,5,0)],[4,1.6]),VUL,2); f.add(join(3,f.ell(-2,14,0,(11,9.6,9)),f.ell(1,20,0,(8,6.6,7.6))),VUL,3)
    f.add(f.ell(-5,15+u*5,7,(9.6,6.4,2.8),rz=22-u*70),VUL,4)
    for i in range(3): f.add(L([(-9+i*2,12-i+u*6,8.6),(-15+i*2.6,7-i*1.6+u*12,8.4)],[1.6,.7]),VUL,4)
    f.add(skin(f.ell(4.6,23,0,(6.6,3.6,6.4),rz=-22),lambda P:1.*noise(P,.8,3)),RUFF,5)
    f.add(L([(5.4,24,0),(9.6,28,1),(11,32,1)],[2.6,2.2,2.4]),PINK,6); f.add(f.ell(11.6,33,1,(5,4.4,4.4)),PINK,6)
    f.add(L([(14.6,32.4,1),(18.4,31.6,2),(20,28.6,2)],[2.3,1.8,.6]),HORN,7); 
    f.eyes([(12.4,34.4,5)],["www","wkw"]); f.eye(["kkkk"],12.4,36.4,5); return f
WGR=ramp('10142a','242c4a','404c70','687898','9cacbe','d0dcdc'); WBR=ramp('181420','342c30','54483e','7c6c50','a89a6c','d4cc98')
def wolf(ph,act,d,pal,wood):
    f=Fig(92,62,ph,act,d); L=f.limb; u=max(0,f.arm); st=f.w*.6
    f.add(L(bend((-15,18,0),(-24,20+f.w,0),(-28,13+f.w*1.4,0),6),[3,3.8,4,3.6,2.6,1]),pal,1)
    for x,z,k_ in((9,-5,0),(-12,-5,0)): f.add(L([(x,14,z),(x-1.4,7,z),(x+.6,1.4,z)],[3.2,2,1.9]),pal,2)
    f.add(join(4,f.ell(-10,16,0,(8.6,7.4,6.6)),f.ell(5,18,0,(10,9,7.6))),pal,3)
    for x,z,k_ in((11,5,1),(-10,5,0)): f.add(L([(x,14,z),(x-1.4+u*3*k_,7+u*2*k_,z),(x+1+u*5*k_,1.4+u*2*k_,z)],[3.4,2.1,2]),pal,4+k_); f.add(f.ell(x+2+u*5*k_,1.3+u*2*k_,z+.6,(3,1.5,2.2)),pal,4+k_)
    m=skin(f.ell(6,23.4,0,(9.6,6,8),rz=-12),lambda P:1.6*noise(P,.5,5)); f.add(m,MOS if wood else pal,6)
    f.add(join(2,f.ell(14.6,25,1,(7.4,6.4,6.4)),L([(18,23.4,2),(25,21.6,3)],[3.6,2.3])),pal,7); f.add(L([(17,20.8-f.open*2,2),(23.4,18.4-f.open*3,3)],[2,1.2]),pal,8)
    f.add(f.ell(26.4,22.8,3,(1.8,1.5,1.5)),COAL,9)
    for x,z in((10.4,3),(16,-1)): f.add(L([(x,29,z),(x-1.8,36,z)],[2.8,.5]),pal,10)
    if wood: f.add(L([(8,28,-1),(5,35,-1),(7,40,-1)],[1,.8,.5]),BOOT,11); f.add(L([(5.6,34,-1),(1,37.6,-1)],[.8,.4]),BOOT,11); f.add(f.ell(8,40.4,-1,(2.4,1.3,1.4),rz=30),LEAF,11)
    g=dict(g='ffe27a',o='ff9c3c') if wood else dict(g='a8fff0',o='3cc8dc'); f.eyes([(13.6,26.4,7),(19.6,26.2,5.6)],["gg.","ogg"] if not f.shut else EYE); s_=f.b.after
    for i in range(len(s_)):
        if s_[i][0][0]=="gg.": s_[i]=(s_[i][0],s_[i][1],{**s_[i][2],**g},s_[i][3])
    f.eye(["w.w.w"],21.4,20.4,4.6); return f
def cavewolf(ph,act='idle',d=-1): return wolf(ph,act,d,WGR,False)
def woodwolf(ph,act='idle',d=-1): return wolf(ph,act,d,WBR,True)
GHO=ramp('2c3468','5464a8','8c9cd8','c0ccf4','eef2ff')
def echo(ph,act='idle',d=-1):
    f=Fig(64,60,ph,act,d,fly=5); L=f.limb; u=f.arm
    f.add(join(3,f.ell(1,15,0,(10,10,9)),L([(0,10,0),(-3,3,0),(-9+f.w,-1.6,0)],[7.6,4.6,1])),GHO,1)
    for q,z in((1,5),(-1,4)): f.add(L([(1+q*8,12,z),(1+q*12,9+u*7,z+1)],[2.4,1.7]),GHO,2+q)
    f.add(L(bend((-2,24,0),(-7,30+f.w,0),(-1,31+f.w,0),5),[2.2,1.6,1.3,1,.7]),GHO,1)
    f.eyes([(-.6,17.4,9),(7,17.4,8)],[".kk.","kkkk","kkkk",".kk."]); o=f.open>.3 or act=='trick'; f.eye([".kk.","kppk","kppk",".kk."] if o else [".kk.","kppk",".kk."],3.6,11,9.4,p='5464a8'); return f
SHD=ramp('0c0a1c','1c1838','302c58','4c4880','7470a8','a4a4d0'); BRS=ramp('3c2018','7c4c20','bc8430','ecc45c','fff0a8')
def snuffer(ph,act='idle',d=-1):
    f=Fig(76,68,ph,act,d); L=f.limb; u=f.arm
    f.add(up_only(join(4,f.ell(0,6,0,(12,8,10.4)),f.ell(0,15,0,(8.6,10,7.8)),f.ell(1,23,0,(7.6,7,7))),.2),SHD,1)
    f.add(L([(6,18,4),(12+u*3,17+u*5,7)],[3.2,2.6]),SHD,2); hx_,hy=13+u*4,17+u*5; f.add(f.ell(hx_,hy,7.4,1.8),GHO,2)
    f.add(L([(hx_-1.4,hy-9,7),(hx_+1.6+u*4,hy+13-u*4,7)],[.8,.8]),BOOT,3); f.add(L([(hx_+1.8+u*4,hy+13-u*4,7),(hx_+5+u*7,hy+9.4-u*7,7)],[.9,3]),BRS,4)
    f.add(L([(-5,17,5),(-9,12+u*3,6)],[3,2.4]),SHD,5)
    f.add(join(1.2,L([(0,28,0),(-.6,34,0),(-1.4+f.w*.4,40.6,0)],[7.8,4.6,1.1]),f.ell(.4,27.4,0,(9.6,1.7,8.8))),BRS,6); f.add(f.ell(-1.4+f.w*.4,42,0,1.7),BRS,6)
    f.eyes([(1.4,22.8,7),(7,22.8,6)],["oy","yy","yo"]); s_=f.b.after
    for q in s_: q[2].update(o='ff9c3c')
    f.eye(["..s","s..",".s."],-3+f.w,48,0,s='a4a4d0'); return f
GOB=ramp('1c2c20','345038','548048','88b45c','c0dc84'); HOOD=ramp('2c1828','5c3038','8c4c40','c07850','ecac74'); FLM=ramp('a82c1c','f07024','ffb83c','fff08c')
def goblinhead(f,x,y,pal=GOB):
    f.add(f.ell(x,y,1,(7.6,6.4,6.6)),pal,20)
    for q,z in((-1,2),(1,-2)): f.add(L_(f,[(x+q*6-1,y+.6,z),(x+q*13-1.6,y+3.4+f.w*.3,z-1)],[2.6,.5]),pal,21)
    f.add(L_(f,[(x+5.4,y-.6,5),(x+10,y-1.8,6)],[1.9,1.1]),pal,22)
def L_(f,p,r): return f.limb(p,r)
def torch(ph,act='idle',d=-1):
    f=Fig(76,72,ph,act,d); L=f.limb; u=f.arm
    for x,z in((4,3),(-4,1)): f.add(L([(x,9,z),(x+.4,3,z)],[2.8,2.4]),BOOT,1+z); f.add(f.ell(x+1.6,1.7,z+1,(3.8,1.9,2.8)),BOOT,1+z)
    f.add(join(2,f.ell(0,14.6,0,(7.4,7.4,6.2)),f.ell(0,9.6,0,(8,3.4,6.6))),HOOD,5); f.add(f.ell(0,11.6,0,(8,1.3,6.8)),BRS,5)
    hx_,hy=12+u*4,16+u*6; f.add(L([(hx_-1,hy-6,6),(hx_+1.6+u*5,hy+10-u*3,6)],[1.1,1.4]),LATH,6); tx,ty=hx_+1.8+u*5,hy+12-u*3
    f.add(L([(5.6,18,3),(hx_,hy,6)],[2.6,2.1]),HOOD,7); f.add(f.ell(hx_,hy,7,2),GOB,7)
    f.add(skin(join(1.5,f.ell(tx,ty+2,6,(3.8,4.2,3.4)),L([(tx,ty+4,6),(tx-1.4-f.w*1.4,ty+11+f.w,6)],[2.8,.5])),lambda P:.7*noise(P+v3(0,-ph*9,0),.5,2)),FLM,8)
    f.add(L([(-6,18,3),(-10,12+u*4,4)],[2.6,2.1]),HOOD,9); f.add(f.ell(-10.4,11+u*4,4.4,2),GOB,9)
    goblinhead(f,2.4,26.6); f.add(cut(f.ell(.4,28.6,-1,(9,8.6,8.4)),f.ell(6,24,7,(8.4,7,8)),.8),HOOD,24); f.add(L([(-4,35,-2),(-9+f.w*.5,33,-2)],[3,.8]),HOOD,24)
    f.eyes([(3.6,27.6,7.6),(8.6,27.6,6.6)],["ykk","kkk"][:2]); f.eye(["kkkk","w..w"] if f.open<.3 else ["kkkk","krrk","kwwk"],6,22.6,7.8,r='b84c5c'); return f
def halberd(ph,act='idle',d=-1):
    f=Fig(84,80,ph,act,d); L=f.limb; u=f.arm
    for x,z in((4.4,3),(-4.4,1)): f.add(L([(x,10,z),(x+.4,3.4,z)],[3.2,3]),TIN,1+z); f.add(f.ell(x+1.8,2,z+1,(4.2,2.2,3.2)),TIN,1+z)
    f.add(join(2,f.ell(0,18,0,(8.6,8,7.4)),f.ell(0,12,0,(8.6,3.4,7))),TIN,5); f.add(f.ell(3,16.6,5.4,(4.6,6.4,3.4)),TIN,5); f.add(f.ell(0,12.4,0,(9,1.4,7.6)),ramp('5c1430','a42c3c','e0584c'),6)
    hx_,hy=13+u*4,18+u*4; a=u*16; f.add(L([(hx_-2-a*.4,hy-16+a*.3,6),(hx_+2+a,hy+24-a*.7,6)],[1,1]),LATH,7); tx,ty=hx_+2+a,hy+24-a*.7
    f.add(L([(tx,ty,6),(tx+.8,ty+6,6)],[1.6,.4]),TIN,8); f.add(cut(f.ell(tx+3.4,ty-2.6,6,(4.6,5,1.2)),f.ell(tx+.4,ty+3.6,6,(3.4,3.6,4)),.4),TIN,8); f.add(L([(tx,ty-2,6),(tx-4,ty-2.6,6)],[1.3,.5]),TIN,8)
    for q,(ax,ay),z in((1,(hx_,hy),6),(-1,(-10.4,14+u*3),5)): f.add(f.ell(q*8,22.4,2,(4,3.6,4)),TIN,10+q); f.add(L([(q*8,20,3),(ax,ay,z)],[2.6,2.3]),TIN,10+q); f.add(f.ell(ax,ay,z+.6,2.5),TIN,10+q)
    f.add(f.ell(1.6,31,1,(8,8.2,7.6)),TIN,13); f.add(f.ell(6,29.4,3.4,(5.6,5.6,5.6)),TIN,14); f.b.eye(["kkkkkkkk","kkkkkkkk","kkkkkkkk"],f.p(5,31.6,9),dict(k=INK),f.d>0)
    f.add(join(1,L([(0,39,0),(-4,43,0),(-10,42+f.w*.5,0),(-13,37+f.w,0)],[1.8,3,2.8,.8])),IMP,15)
    f.eyes([(3.4,31.6,9.4),(8,31.6,8.4)],["yy","yy"],shut=["y."]); f.eye(["k.k.k"],6.4,26.4,9.4); return f
def shadow(ph,act='idle',d=-1):
    f=Fig(92,84,ph,act,d); L=f.limb; u=f.arm; q=f.w
    f.add(up_only(join(4,f.ell(-2,2,0,(17,3.4,10)),L([(0,4,0),(1,16,0),(-1,30,0)],[8,5,6.4]),f.ell(0,33,0,(8,6.4,6))),.1),SHD,1)
    f.add(L([(6,34,3),(15+u*3,27+u*9,6),(14+u*9,11+u*22+q,8)],[2.6,2,1.6]),SHD,2); f.add(L([(-7,34,3),(-14,25+u*6,5),(-11,9+u*8-q,8)],[2.6,2,1.6]),SHD,3)
    for hx_,hy,z in((14+u*9,11+u*22+q,8),(-11,9+u*8-q,8)):
        for e in(-2.6,0,2.6): f.add(L([(hx_,hy,z),(hx_+e+1,hy-4.4,z+.6)],[1.1,.4]),SHD,4)
    f.add(f.ell(2,45,1,(8,8.4,7)),SHD,5); f.add(join(1.4,f.ell(1,51,0,(12.6,1.6,9.6),rz=6),L([(.6,52,0),(-.6,60+q*.3,0)],[6.4,5])),SHD,6); f.add(f.ell(.6,53.6,0,(7,1.4,6.6),rz=6),ramp('2c3468','5464a8','a8b8f0'),6)
    f.eyes([(2.4,45,8),(8,45,7)],[".y.","yyy","yyy",".y."]); f.eye(["y.y.y.y",".y.y.y."] if f.open>.3 else ["y.....y",".yyyyy."],5,39.6,8,y='ffb84c'); return f
# ---------------------------------------------------------------- your side: spirits and old things. d=1 looks right
KI,KF,KC,KB=.8,.76,.72,.74
ICE=ramp('1c3a70','3470b0','60a8dc','a0dcf4','dcf8ff','ffffff'); FROST=ramp('4468a4','84b4e0','c4e8f8','f4ffff'); FLAME=ramp('8c1c20','d4442c','f47c2c','ffb43c','ffe070','fffbd0'); CORE=ramp('e07820','ffb43c','ffe488','fffff0')
def facet(f,n,amt,seed): # flat faces, like cut ice
    R=np.random.RandomState(seed); D=[(lambda v:v/np.linalg.norm(v))(R.randn(3)) for _ in range(n)]
    return f
def shard(f,a,b,r0,r1=.3,tw=0):
    """a six sided splinter from a to b"""
    a=np.array(f.p(*a)); b=np.array(f.p(*b)); ax=(b-a); h=np.linalg.norm(ax); ax=ax/h; u=np.cross(ax,(0.13,.2,1)); u/=np.linalg.norm(u); v=np.cross(ax,u); N=[(math.cos(q+tw)*u+math.sin(q+tw)*v).astype(F) for q in np.arange(5)*math.tau/5]
    def g(P):
        q=P-a.astype(F); t=q@ax.astype(F); k=np.clip(t/h,0,1); w=np.where(k<.35,r0*(.55+k/.35*.45),r0+(r1-r0)*(k-.35)/.65); D=np.max(np.stack([q@n for n in N]),0)-w; return np.maximum(D,np.maximum(-t-.4,t-h-.4))*.86
    return g
def icespirit(ph,act='idle',d=1):
    """a small cold somebody inside a crown of ice, with no feet, only a drift of snow"""
    f=Fig(96,72,ph,act,d,fly=7,k=KI); L=f.limb; u=f.arm; q=f.w
    f.add(shard(f,(0,14,0),(-3+q*.6,-3,0),6.6,.4,.3),ICE,1)
    f.add(join(2,f.ell(.6,20,1,(8.4,7.6,7.6)),f.ell(0,14.6,1,(6.6,4.4,6))),FROST,3)
    for x,y,x1,y1,r,z in((-6,23,-14.6,31,3.8,-2),(-2,26,-5.4,40,4.2,-1),(4,26,5.6,42.5+q*.4,4.4,-1.4),(9,22,16.4,32,3.8,-2)): f.add(shard(f,(x,y,z),(x1,y1,z),r,.3,x*.7),ICE,4+int(x+5))
    hx_=13+u*7; hy=14+u*6; f.add(shard(f,(6,15,4),(hx_,hy,6),2.4,1.2,.4),ICE,20); f.add(shard(f,(-7,15,4),(-13,11+u*8,5),2.4,1.,.4),ICE,21)
    f.add(f.ell(hx_+.6,hy,6,2.2),FROST,22)
    f.eyes([(1,20.6,8.4),(6.6,20.6,7.4)],["bk","kk","kk"]); s_=f.b.after
    for e in s_: e[2].update(b='5cd0ff')
    f.eye(["pp"],-2.6,17.4,8.4,p='f4b8d4'); f.eye(["kk"] if f.open<.3 else [".k.","kbk",".k."],4,16.6,8.6,b='3470b0')
    for i in range(3): a=(ph+i/3)*math.tau; f.add(shard(f,(math.cos(a)*23-1,14+math.sin(a*2)*3+i*3,math.sin(a)*9),(math.cos(a)*23-1,19+math.sin(a*2)*3+i*3,math.sin(a)*9),1.9,.3),ICE,30+i)
    return f
def flamelet(ph,act='idle',d=1):
    """a flame that got up and walked off"""
    f=Fig(72,72,ph,act,d,k=KF); L=f.limb; u=f.arm; q=f.w; r=math.cos(ph*math.tau)
    lick=lambda P:.9*noise(P+v3(0,-ph*8,0),.32,2)
    f.add(skin(join(3,f.ell(0,10,0,(11.4,10,10)),L([(0,16,0),(-2+r,25,0),(-6+q*2,33,0),(-2+q*2.4,41+r,0)],[9,6,3.4,.5]),L([(7,14,-1),(11+r,22,-1),(9+q,28,-1)],[4.6,2.6,.4]),L([(-8,12,-1),(-13-q,19,-1),(-12+r,24,-1)],[4.4,2.4,.4])),lick),FLAME,1)
    f.add(skin(join(2,f.ell(2,8.4,5.4,(7.4,6.6,6)),L([(1,13,6),(0+q,20,5.4)],[4.6,.6])),lambda P:.5*noise(P,.4,4)),CORE,1)
    for x,z in((5,4),(-4,3)): f.add(f.ell(x+1,1.4,z+1,(3.4,1.9,3)),FLAME,3)
    f.add(L([(9,10,5),(14+u*4,11+u*8,7),(15.6+u*7,15+u*9,7)],[2.3,2,.6]),FLAME,4); f.add(L([(-9,10,5),(-14,9+u*8,6),(-16,13+u*9,6)],[2.3,1.9,.6]),FLAME,5)
    f.eyes([(.6,10.8,11),(8,10.8,10)],EY3,brow='a82c1c'); f.eye(["k..k",".kk."] if f.open<.3 else [".kkk.","krrrk",".krk."],4.8,5.6,11.4,r='d4442c'); f.eye(["pp"],-1.4,7,11,p='f47c2c'); f.eye(["pp"],10,7,10,p='f47c2c')
    for i in range(3): t=(ph+i/3)%1; f.eye(["o"] if t>.5 else ["oo"],[-9,8,-1][i]+q,26+t*18,0,o='ffb43c')
    return f
CANW=ramp('8c6458','c8a088','ecd4b4','fbf0d4','fffdf0'); PAN=ramp('3c2018','7c4c20','bc8430','ecc45c','fff0a8')
def candle(ph,act='idle',d=1):
    """an old candle in a little brass dish, that has never once been put out"""
    f=Fig(68,68,ph,act,d,k=KC); L=f.limb; u=f.arm; q=f.w; r=math.cos(ph*math.tau)
    f.add(up_only(join(1,f.ell(0,2.4,0,(11,2.4,10)),f.ell(0,3.8,0,(13.4,1.2,11.6))),0),PAN,1); f.add(L(bend((-11,3.4,2),(-19,4+u*4,3),(-13,9+u*3,3),6),1.2),PAN,2)
    top=23; f.add(join(1.6,L([(0,11,0),(.4,14,0),(0,top,0)],[7.8,7.2,7.4]),f.ell(0,5.4,0,(9.4,2,8.6)),f.ell(6.4,16,4,(2.2,5,2.2)),f.ell(-6.8,18.6,3,(2,4.4,2.2)),f.ell(-1,top-1,5.6,(2.4,3.6,2.2))),CANW,3)
    f.add(L([(8,12,5),(13+u*4,12+u*7,7)],[1.9,1.7]),CANW,4); f.add(L([(-8,12,5),(-12,9+u*7,6)],[1.9,1.7]),CANW,5)
    f.add(L([(0,top+4,0),(.6,top+9.4,0)],[1.,.8]),COAL,6)
    f.add(skin(join(1.4,f.ell(.6,top+13,0,(5.2,5.6,4.8)),L([(.6,top+15,0),(1.4-q*1.6,top+21,0),(-.4+r*1.6,top+25+q,0)],[4,2,.4])),lambda P:.6*noise(P+v3(0,-ph*8,0),.4,3)),FLAME,7); f.add(f.ell(.8,top+11.6,3.4,(2.7,3.2,2.4)),CORE,7)
    f.eyes([(.4,13.4,8),(6.8,13.4,6.6)],["wk","kk","kk"]); f.eye(["k.k",".k."] if f.open<.3 else [".kk.","krrk",".kk."],4.4,8.8,8,r='b84c5c'); f.eye(["pp"],-1.4,9.8,8,p='f49c84'); f.eye(["pp"],8.8,9.8,6,p='f49c84'); pass
    return f
PELT=ramp('1a1a1c','343428','545038','7c7048','a8965c','d4c484'); ANT=ramp('3c2c24','7c6040','b8986c','e4cc98','fff0c8'); FACEB=ramp('4c3c30','8c7454','ccb080','f0dcac')
def forestbeast(ph,act='idle',d=1):
    """older than the wood. Moss on its back, a sapling on its shoulder, antlers with birds' worth of leaves"""
    f=Fig(116,92,ph,act,d,k=KB); f.sx*=.86; L=f.limb; u=max(0,f.arm); q=f.w
    for x,z in((13,-7),(-13,-7)): f.add(L([(x,18,z),(x+.6,4,z)],[7,5.8]),PELT,1); f.add(f.ell(x+2,2,z+1,(6.4,2.6,5)),PELT,1)
    fur=lambda P:1.5*noise(P*v3(1,.45,1),.42,5)
    f.add(skin(join(6,f.ell(-9,25,0,(18.6,15,14)),f.ell(9,29,0,(16,16,14))),fur),PELT,2)
    f.add(skin(join(3,f.ell(-8,36.4,0,(18,6.6,12)),f.ell(7,42,-1,(12,6,10.6)),f.ell(-20,29,2,(7,7,9))),lambda P:2.6*noise(P,.36,8)+.8*noise(P,.9,3)),MOS,3)
    for x,z,k_ in((15,8,1),(-13,8,0)): f.add(skin(L([(x,20,z),(x+u*5*k_,12+u*3*k_,z),(x+1+u*8*k_,4+u*5*k_,z)],[8,6.4,6]),fur),PELT,5+k_); f.add(f.ell(x+3+u*8*k_,2.2+u*5*k_,z+1.4,(6.6,2.8,5.4)),PELT,5+k_); f.eye(["n.n.n"],x+5+u*8*k_,1.8+u*5*k_,z+7,n='f0dcac')
    f.add(skin(f.ell(25,32,4,(11.4,11,10)),lambda P:.8*noise(P,.5,4)),PELT,10); f.add(join(2,f.ell(30,27.4,9,(7.6,6,6.4)),f.ell(26,34,10,(5.4,5.6,3))),FACEB,10); f.add(f.ell(33.6,30.4,13,(3,2.1,2)),COAL,11)
    for x,z in((16.4,5),(33,-2)): f.add(f.ell(x,40.6,z,(3.6,3.2,2.4),rz=20 if x<20 else -20),PELT,12)
    def ant(x0,z,s,key):
        P0=[(x0,41,z),(x0-s*5,49,z),(x0-s*4,58+q*.3,z-1),(x0-s*9,66+q*.3,z-1)]; f.add(L(P0,[2.3,2,1.6,.6]),ANT,key)
        f.add(L([(x0-s*5,50,z),(x0-s*12,54,z)],[1.6,.5]),ANT,key); f.add(L([(x0-s*4,57,z-1),(x0+s*3,62,z-1)],[1.5,.5]),ANT,key)
        for a,b in((x0-s*12,54.6),(x0+s*2,63),(x0-s*9,66.6)): f.add(skin(f.ell(a,b+q*.3,z,(3.4,2.4,2.6)),lambda P:.9*noise(P,.6,2)),MOS,key)
    f.add(join(1.2,f.ell(-24,43,6,(5,4,4)),f.ell(-20.4,46,7,(3.2,3,3))),TAB,17); f.add(L([(-28,42,6),(-33,44,6)],[2,.8]),TAB,17); f.add(L([(-17.6,45.6,8),(-15.4,45,8)],[1.2,.5]),CARROT,18)
    ant(19,3,1,13); ant(30,-3,-1,14)
    f.add(L([(-13,41,3),(-14,49,3),(-12+q*.5,54,3)],[1.4,1.1,.8]),BOOT,15); f.add(skin(join(1.5,f.ell(-12+q*.5,58,3,(6,5,5)),f.ell(-16+q*.5,55,4,(4,3.4,4))),lambda P:1.5*noise(P,.5,7)),LEAF,16)
    f.eyes([(22.4,35.6,13),(31.4,35.6,12)],EY3,shut=["k.k",".k."]); f.eye(["k.k",".k."] if f.open<.3 else ["kkk","krk"],31,25,15,r='b84c5c'); 
    f.eye(["l.l","l.l"],27,22,14,l='8cb448'); return f
OLDB=ramp('2c2438','6c6470','aca498','dcd4b8','f8f4e0'); 
def skeleton(ph,act='idle',d=-1):
    """somebody who got up again and isn't sure why. There's a daisy growing out of the top"""
    f=Fig(72,68,ph,act,d); L=f.limb; u=f.arm; q=f.w
    for x,z in((3.6,3),(-3.6,0)): f.add(L([(x*.8,13,z*.6),(x,7,z),(x,2,z)],[1.3,1.5,1.2]),OLDB,1+z); f.add(f.ell(x+1.6,1.4,z+1,(3.2,1.5,2.2)),OLDB,1+z)
    f.add(f.ell(0,13.4,0,(4.6,2.4,3.6)),OLDB,5); f.add(L([(0,14,-1),(0,22,-1)],[1.4,1.4]),OLDB,5)
    for y,w_ in((16.6,4.6),(19.4,5.4),(22.2,5.2)): f.add(L(bend((-w_,y+.6,0),(.8,y-.8,5),(w_,y+.6,0),7),1.05),OLDB,6)
    for y in(17.4,20): f.eye(["kkkkkk"],1,y,6,k='4c4258')
    f.eye(["kkkkkk"],1,18.8,6,k='ece4c8'); f.eye(["kkkkkk"],1,21.4,6,k='f8f4e0'); f.eye(["kkkk"],1,16,6,k='dcd4b8')
    hx_,hy=11+u*4,16+u*7; f.add(L([(5.6,22,2),(9+u*2,17+u*4,4),(hx_,hy,6)],[1.5,1.3,1.4]),OLDB,8); f.add(f.ell(hx_,hy,6.6,2),OLDB,8)
    f.add(L([(hx_-.6,hy-4,6),(hx_+3+u*7,hy+11-u*5,6)],[1.3,1.8]),LATH,9); f.add(f.ell(hx_+3.4+u*7,hy+12-u*5,6,(3,3.4,2.6)),LATH,9)
    f.add(L([(-5.6,22,2),(-9.6,17+u*3,3),(-8,11+u*7,5)],[1.5,1.3,1.4]),OLDB,10); f.add(f.ell(-8,10+u*7,5.4,2),OLDB,10)
    f.add(L([(-6,24.4,2),(0,23.4,6),(6,24.4,2)],[1.9,2.3,1.9]),ramp('16305c','2858a0','4c88d0','98c4f0'),11); f.add(L([(-5,24,5),(-9+q,17,5)],[1.9,1.5]),ramp('16305c','2858a0','4c88d0','98c4f0'),11)
    f.add(join(1.6,f.ell(1.4,32.6,0,(8.8,7.6,7.8)),f.ell(4.2,27.6-f.open*1.4,2.6,(5.2,2.9,4.6))),OLDB,12)
    f.add(L([(-1.4,39.6,1),(-2+q*.4,44.6,1)],[.6,.55]),LEAF,13); f.b.eye([".w.","wyw",".w."],f.p(-2+q*.4,45.6,2),dict(w='fffbea',y='ffc83c')) if False else f.add(f.ell(-2+q*.4,46,1,(2.6,2.4,1.2)),PAPR,14); f.eye(["yy","yy"],-2+q*.4,46,2.4,y='ffc83c')
    f.eyes([(1.4,32.4,8),(8,32.4,6.6)],[".kk.","kykk","kkkk",".kk."],shut=["k..k",".kk."]); f.eye(["k"],5.4,29.4,8); f.eye(["kkkkk","wkwkw"] if f.open<.3 else ["kkkkk","kkkkk","wkwkw"],4.6,26.8,8,w='f8f4e0'); return f
VINE=ramp('1a2a1c','2f4a2a','4c7038','76983e','a8c45c','d8e48c'); BERRY=ramp('5c1030','a81c40','e04858','ff9c94'); PET=ramp('8c7c94','d4ccd4','fffbf4','ffffff')
def bramblehog(ph,act='idle',d=1):
    f=Fig(60,46,ph,act,d); L=f.limb; q=f.w; roll=f.open*2
    for x,z in((5.6,4),(-5.4,4)): f.add(f.ell(x,1.4,z,(2.2,1.6,2.6)),FACE,1)
    f.add(join(2,f.ell(3,6.6,1,(8.6,5.6,6.6)),L([(8,6.6,2),(14,6,3)],[4,1.6])),FACE,2)
    f.add(skin(f.ell(-2,9,-1,(10.6,8.6,8.8)),lambda P:1.4*noise(P,.5,3)),VINE,3)
    for i,(x,y,z,a) in enumerate(((-12,6,2,190),(-11.6,11,1,160),(-8,15.6,2,125),(-2.4,17.4,1,95),(3.4,16,1,62),(-9,8.6,6,170),(-4.6,13.4,7,120),(1.4,13.8,7,75),(5.4,11.4,5,45),(-3,8.6,8.4,150))):
        a=math.radians(a); e=4.4+f.arm*1.6; f.add(L([(x,y,z),(x+math.cos(a)*e,y+math.sin(a)*e,z+1)],[1.7,.35]),BARKV,4)
    f.add(L(bend((-10,5,7),(-3,12,9.4),(4.6,14.4,5),7),1.),BARKV,5)
    f.add(f.ell(-6.4,6.4,8.6,1.9),BERRY,6); f.add(f.ell(-8.8,13,5,1.8),BERRY,6); 
    f.add(f.ell(-.6,18.6,4,(2.9,2.7,1.6)),PET,7); f.eye(["yy"],-.6,18.6,6,y='ffc83c')
    f.add(f.ell(15.2,6.8,3,1.6),COAL,8); f.eyes([(8,8.4,6.4)],EYS+["kk"][:0]); f.eye(["pp"],6.4,5.4,7,p='f09a88'); return f
BARKV=ramp('241418','4c2c28','7c4c38','ac7850','d8ac78'); SAND=ramp('3c2430','7c5444','b88c60','e0bc84','f8e4b4'); PLUM=ramp('3c4460','7884a4','b4c0d4','e8eef4')
def sphinx(ph,act='idle',d=1):
    """a cat first, and a sphinx when it feels like it"""
    f=Fig(74,60,ph,act,d,k=.8); L=f.limb; hp=max(0,f.arm); q=f.w; TBY=ramp('5c3420','a0602c','d89040','f4bc68','ffe4a4'); STR=BARKV; PNK=BERRY
    # the tail, up behind it like a question mark
    T=[(-10,4,-3),(-17,6,-3),(-20,13+q,-3),(-16,20+q*1.6,-3),(-17.6,26+q*2,-3),(-22,27+q*2.4,-3)]; f.add(L(T,[2.2,2.4,2.3,2.2,2.1,1.7]),TBY,1); f.add(L([T[4],T[5]],[2.2,1.8]),STR,2); f.add(f.ell(-20,12.6+q,-3,(2.5,1.1,2.4)),STR,2); f.add(f.ell(-17,18+q*1.4,-3,(2.4,1.1,2.4)),STR,2)
    # small wings, folded till it matters
    wu=hp*62
    for z,o in((-5,1.6),(3.6,0)): f.add(join(.8,*[f.ell(-9+o-e*1.2,15.4+e*3+wu*.05,z,(6.6-e*.6,2.2,1.6),rz=-(26+e*13+wu)) for e in range(3)]),PLUM,3 if z<0 else 12)
    f.add(join(4,f.ell(-5,7.4,0,(8.2,7.4,7)),f.ell(2.4,11,0,(5.6,7,5.6))),TBY,5); f.add(f.ell(4.6,10,3.6,(3.4,5.6,3.2)),PET,6)
    f.add(f.ell(-6.4,5,5,(5.4,4.8,3)),TBY,7); f.add(f.ell(-2,1.4,6.4,(3.8,1.7,2.4)),PET,7)
    for x,y in((-9.6,11.6),(-5.8,13.4),(-2.2,14.2)): f.add(L([(x,y,4.6),(x-1,y-4,7)],[.9,.4]),STR,8)
    for x,z,u in((3,4.6,0),(7,2.6,hp)): f.add(L([(x-1,9,z),(x+u*4,2+u*8,z+.6)],[2.3,1.9]),TBY,9+x); f.add(f.ell(x+.8+u*5,1.5+u*8.4,z+1.2,(2.7,1.7,2.3)),PET,9+x)
    f.add(L([(-1.6,15,4.6),(3.4,13.6,7),(8.6,15,3.6)],[1.4,1.6,1.3]),TAB,20); f.add(f.ell(5,12.2,8,1.6),BRS,21)
    # a wide flat cat's face, big ears, cheeks
    hy=22+q*.3; f.add(join(2,f.ell(5,hy,1,(10.6,7.6,8)),f.ell(-1,hy-2.6,4,(4.4,3.6,3.6)),f.ell(11,hy-2.6,3,(4.4,3.6,3.6))),TBY,22)
    for x,s_,z in((-1.6,-1,2),(11.4,1,.6)):
        f.add(join(.6,L([(x-1.6*s_,hy+4.4,z),(x+1.8*s_,hy+13.4,z)],[3.7,.5]),L([(x+2.2*s_,hy+3,z),(x+1.8*s_,hy+12,z)],[3,.5])),TBY,23+s_); f.add(L([(x-.4*s_,hy+5.4,z+2.9),(x+1.4*s_,hy+10,z+1.4)],[2,.5]),PNK,26+s_)
    for x,w_ in((2.4,0),(5,1),(7.6,0)): f.add(L([(x,hy+7.4,5),(x,hy+5.4-w_*1.4,7.4)],[.7,.4]),STR,30)
    for x,z in((3.6,8.4),(7.2,8)): f.add(f.ell(x,hy-3.6,z,(2.8,2.2,2)),PET,32)
    f.b.eye(["p","k"],f.p(5.8,hy-2.2,11.4),dict(p='e04858',k='7c4c38'),f.d>0)
    for x_,z_ in((.8,10),(10.4,9)): f.b.eye(["kkk"] if f.shut else [".kk","gkg","gkg"] if not f.cross else ["kkk","gkg"],f.p(x_,hy+.8,z_),dict(k=INK,g='b4f47c'),x_>5)
    for x,s_ in((-5,-1),(15,1)): f.eye(["www"],x,hy-2.4,9,w='fff8e4'); f.eye(["ww"],x+s_*.6,hy-4.8,9,w='fff8e4')
    return f
ROCK=ramp('20222e','3e4250','626876','8c9298','b8bcb8','e0e0d4'); LICH=ramp('4c5430','848c44','b8bc6c','e4e4a4')
def cairnling(ph,act='idle',d=1):
    f=Fig(60,54,ph,act,d); L=f.limb; u=max(0,f.arm); q=f.w; th=u*7
    st=lambda g,sd: skin(g,lambda P:.9*noise(P,.34,sd))
    f.add(st(f.ell(0,5,0,(11.4,5.6,9.6)),2),ROCK,1); f.add(st(f.ell(-.6+q*.3,13,0,(8.6,5.2,7.6),rz=4),5),ROCK,2); f.add(st(f.ell(.8+q*.6+u*2,20.6+th,0,(7,4.8,6.4),rz=-5-u*20),8),ROCK,3)
    for s_,y in((1,11),(-1,11)): f.add(f.ell(s_*11+u*2*s_,y+q*.6+(u*5 if s_>0 else 0),4,(2.7,2.4,2.4)),ROCK,4+s_)
    f.add(skin(join(1,f.ell(3.6,9.4,6,(5,3,2.4)),f.ell(4,6.4,7.4,(3,2.8,1.8))),lambda P:1.*noise(P,.8,4)),LICH,7)
    for x,h in((-2.6,27.4),(.4,29.4),(3.4,27.8)): f.add(L([(.6+u*2+x*.3,24.4+th,0),(x+q*.7+u*2,h+th,0)],[1.4,.4]),VINE,8)
    f.eyes([(1.6,14.4,8),(7.4,14.4,6.8)],["wk","kk"]); return f
SPK=ramp('e0a030','ffd858','fff4b0','ffffff'); LEAFD=ramp('2c4468','5074a4','8cb0d4','d0e4f0')
def sprite(ph,act='idle',d=1):
    f=Fig(60,56,ph,act,d,fly=8); L=f.limb; u=max(0,f.arm); q=[5,0,-4,0][int(ph*4)%4]
    for z,o in((-3,0),(3,-1.4)): f.add(cut(f.ell(-7+o,14+q*.3,z,(8,5.6,1.3),rz=-34-q*4),f.ell(-14+o,12,z,(2.6,2.6,4)),.3),MOTH,1+z); f.eye(["oo","oo"],-8+o,15+q*.3,z+1,o='d87c48')
    f.add(join(1.4,f.ell(-.6,6.6,0,(4,5,3.6)),L([(-.6,4,0),(-3,-2,0)],[2.8,.6])),LEAFD,10)
    f.add(f.ell(.4,14.4,0,(5.6,5,5)),SKN,11); f.add(join(1.2,f.ell(-.8,17,-.6,(6,3.8,5.6)),L([(-4,16,-1),(-9+f.w*.5,13,-1)],[2.6,.6]),L([(0,19,0),(1.6,22.6,0)],[1.4,.4])),AMB,12)
    sx,sy=11.4+u*4,11+f.w*.6+u*2; f.add(L([(2.4,8.4,3),(sx-4,sy-2,3)],[1.3,1.1]),SKN,13); f.add(f.ell(sx,sy,2,(5.8,5.8,5.6)),SPK,14)
    for a in range(4): a_=a*math.tau/4+ph*1.57; f.add(L([(sx+math.cos(a_)*5,sy+math.sin(a_)*5,2),(sx+math.cos(a_)*9.4,sy+math.sin(a_)*9.4,2)],[1.5,.3]),SPK,14)
    f.eyes([(1,14,5),(4.8,14,4)],["wk","kk"]); return f
CLOAK=ramp('100a1c','241a3c','40305e','624a88','8c70b4','b8a4d8')
def duskwing(ph,act='idle',d=1):
    f=Fig(76,56,ph,act,d,fly=9); L=f.limb; u=[4,-1,-4,0][int(ph*4)%4] if act in('idle','trick') else 6 if act=='wind' else [7,-3,-5,2][int(ph*4)%4] if act=='attack' else 5
    for q,z in((-1,-2),(1,-3)):
        web=f.ell(q*13,10+u*.45,z,(10.6,7.6,1.5),rz=q*u*3.2)
        for hx_,dy,rr in((7,-1,2.8),(12,-3.4,2.6),(17,0,3.4),(22,-1.4,2)): web=cut(web,f.ell(q*hx_,2.6+dy+u*(hx_/19)*.9,z,(rr,5.4,6)),.3)
        f.add(web,CLOAK,2); f.add(L([(q*4,12,z+.8),(q*13,18+u*.8,z+.8),(q*22,13+u,z+.8)],[1.6,1.4,.7]),CLOAK,1)
    f.add(join(1.6,f.ell(1,9,0,(7,7.6,6.4)),L([(0,4,0),(-1,-1.6,0)],[4,.6]),L([(4,4,0),(5,.4,0)],[2.6,.5])),CLOAK,4)
    for x,z in((-3,1),(5.6,0)): f.add(L([(x+.4,14,z),(x-(1.4 if x<0 else -2.),21,z)],[3,.4]),CLOAK,5)
    if f.shut: f.eye(["m....m",".mmmm."],2.6,10,7,m='f0e8c0')
    else: f.eye([".mmmm.","mmMMmm","mMkkMm","mmkkMm","mmMMmm",".mmmm."],2.8,10,7,m='f0e8c0',M='c8b890')
    return f
def whelp(ph,act='idle',d=1):
    f=Fig(72,56,ph,act,d,fly=8); L=f.limb; q=f.w*.5; u=max(0,f.arm)
    f.add(L(bend((-8,7,-1),(-17,3,-1),(-21,11+f.w,-1),7),[3.4,3,2.5,2,1.6,1.2,.6]),CLD,1); f.add(f.ell(-21,12.4+f.w,-1,(2.8,2.4,2)),CLD,1)
    f.add(join(2,f.ell(-4,8,0,(8,6.4,7)),f.ell(-10,7,0,(5,4.6,5)),f.ell(-6,13+q,-2,(5.4,4.4,5)),f.ell(3,8,1,(5.6,5.4,5.4))),CLD,2)
    for z,o in((-4,0),(4,-1)): f.add(join(1,f.ell(-7+o,16+u*3,z,(4,3.2,2)),f.ell(-11+o,18.6+u*4,z,(3.4,2.8,1.8)),f.ell(-14.6+o,17.4+u*4,z,(2.4,2,1.6))),CLD,3+z)
    f.add(join(2,f.ell(9,16,1,(6.6,5.8,6)),f.ell(14.6,13.8,2,(4.4,3.3,3.8)),f.ell(4.6,18.4,0,(4,3.8,4))),CLD,10)
    for x,z in((5.4,3),(9.6,-2)): f.add(L([(x,20.6,z),(x-1.4,24,z),(x-.4,26.4,z)],[1.6,1.1,.4]),BRS,11)
    for x,z in((2,4),(-7,4)): f.add(f.ell(x,1.8,z,(2.6,2.2,2.6)),CLD,12)
    f.eyes([(8,17,7),(13,17,5.6)],["wk","kk","kk"]); f.eye(["k"],17.4,14.6,5); f.eye(["pp"],6,14,7,p='f4a4b8'); f.eye(["kk"] if f.open<.3 else ["kk","yy"],14,12,6)
    for i,x in enumerate((-9,-4,1)):
        y=-.6-((ph*6+i*2.3)%6); f.add(L([(x,y,1),(x-.6,y-1.8,1)],[.8,.5]),ramp('2c5ca8','5c9ce0','b4dcfc'),20+i)
    return f
def hollowsquire(ph,act='idle',d=1):
    f=Fig(72,60,ph,act,d,k=.86); L=f.limb; u=f.arm; q=f.w
    for x,z in((4,3),(-3.6,1)): f.add(L([(x,9,z),(x+.4,3,z)],[2.8,2.6]),TIN,1+z); f.add(f.ell(x+1.6,1.8,z+1,(3.8,2,3)),TIN,1+z)
    f.add(join(2,f.ell(0,14.4,0,(7,6.6,6)),f.ell(0,9.8,0,(7.4,3,6.2))),TIN,5); f.add(f.ell(0,11,0,(7.7,1.2,6.7)),BRS,5)
    f.add(L([(-5,18,3),(-10,12+u*4,4)],[2.5,2.2]),TIN,7); f.add(L([(-11,8+u*4,5),(-14-u*2,22+u*9,5)],[.9,1.2]),TIN,8); f.add(L([(-13,11+u*4,5),(-8.6,12.4+u*4,5)],[.9,.9]),BRS,8)
    f.add(L([(5,18,3),(10+u*4,14+u*2,5)],[2.5,2.2]),TIN,9); sx,sy=11.4+u*5,11+u*2
    f.add(up_only(f.ell(sx,sy,8,(8.4,10,2.2),rz=-6),-9),TAB,10); f.add(f.ell(sx,sy,9.6,(2.4,2.8,1.4)),BRS,10)
    f.add(f.ell(1,26,0,(8.8,8,8.2)),TIN,12); f.add(L([(1,33,0),(-2,37.6,0),(-8+q*.5,36.4,0),(-11+q,31,0)],[1.5,2.6,2.4,.7]),IMP,13)
    f.b.eye(["kkkkkkkk","kFYkFYkk","kYYkYYkk","kkkkkkkk"] if not f.shut else ["kkkkkkkk","kkkkkkkk","kFFkFFkk"],f.p(4,26,9),dict(k=INK,F='ffb43c',Y='ffe89c'),False)
    f.eye(["k.k.k"],5,21.4,8.6); return f
# ---------------------------------------------------------------- the big ones, not very big
DUNE=ramp('3c2430','6c4838','a4784c','d4ac6c','f0d498','fff0c4'); CLAY=ramp('4c1c1c','8c3c2c','c8643c','f09c5c'); COPR=ramp('2c1420','64302c','a4543c','d88454','f8bc80','ffe8b8'); GRATE=ramp('c03418','ff7c20','ffc040','fff4a8'); LANT=ramp('7c4c10','e09c28','ffdc60','fffbd0')
def sandgolem(ph,act='idle',d=-1):
    f=Fig(100,84,ph,act,d,k=.9); L=f.limb; u=max(0,f.arm); q=f.w; g=lambda a,sd=3,k_=1.2:skin(a,lambda P:k_*noise(P,.35,sd)+.4*noise(P,.9,sd))
    f.add(up_only(g(join(6,f.ell(0,8,0,(19,9,16)),f.ell(0,24,0,(16,15,13.6)),f.ell(1,36,0,(14.6,9,12)))),.2),DUNE,1)
    f.add(g(L([(-12,38,4),(-21,28+u*4,7),(-19,14+u*10,10)],[7,6,7.4])),DUNE,2); f.add(g(L([(13,38,3),(22+u*4,30+u*8,7),(23+u*8,15+u*20,10)],[7,6,7.6])),DUNE,3)
    f.add(up_only(cut(L([(2,42,1),(1.4,56,0)],[11,8.6]),box(f.p(1.4,65,0),(20,5,20),.5),.6),40),DUNE,4)
    for x,z in((-6,4),(1.4,6),(8.8,3)): f.add(box(f.p(x,60.6,z),(2.4,2.6,2.4),.6),DUNE,4)
    f.add(L([(1,60,-2),(1,73,-2)],[.7,.6]),BOOT,5); f.add(box(f.p(-4.6,70,-2),(5,2.8,.7),.4,rz=q*5),IMP,6)
    f.add(f.ell(-7,25,13,(3.8,3.2,1.8)),PINK,7); f.eye(["pwpwp"],-7,25.6,15,p='dc9484',w='fff0dc')
    f.eyes([(2.6,51,10),(9.6,51,8)],[".kk.","kwkk","kkkk"],shut=["kkk"]); f.eye(["kkkk","k..k"] if f.open<.3 else [".kk.","kkkk","kkkk"],6.4,45,11); return f
def boiler(ph,act='idle',d=-1):
    f=Fig(100,90,ph,act,d,k=.86); L=f.limb; u=max(0,f.arm); q=f.w
    for x,z in((9,4),(-9,2)): f.add(L([(x,12,z),(x+.6,4,z)],[5,5]),COAL,1+z); f.add(f.ell(x+2,3,z+2,(7,3.4,5.6)),COPR,1+z)
    f.add(join(2,f.ell(0,28,0,(20,19,17)),f.ell(0,26,0,(20.6,14,17.4))),COPR,5)
    for y,rx in((40,16.4),(15,16.6)): f.add(f.ell(0,y,0,(rx,1.8,rx*.86)),BRS,6)
    f.add(L([(-8,42,-4),(-9,58,-4)],[3.6,3.4]),COAL,7); f.add(f.ell(-9,59,-4,(5,1.8,4.6)),BRS,7); f.add(up_only(f.ell(4,46,0,(8,6,7.4)),42),COPR,8); f.add(f.ell(4,53,0,2.2),BRS,8)
    for i in range(2): t=(ph+i/2)%1; f.add(f.ell(-10-t*7,62+t*11,-4,(2.6+t*2.2,2.2+t*1.8,2)),CLD,9+i)
    f.add(L([(15,32,5),(24+u*5,28+u*9,8),(23+u*9,16+u*20,10)],[4.4,3.8,3.8]),COAL,12); f.add(f.ell(23+u*9,13+u*21,10,(5.6,5.4,5)),COPR,12); f.add(L([(-16,32,5),(-23,24+u*4,8),(-20,14+u*8,10)],[4.4,3.8,3.8]),COAL,13); f.add(f.ell(-20,11+u*9,10,(5.6,5.4,5)),COPR,13)
    f.b.eye(["...kkkkkkk...","..kaabbbaak..",".kabbcccbbak.",".kakbckcbkak.",".kakbckcbkak.",".kakbckcbkak.","..kkkkkkkkk.."],f.p(6,22,16),dict(k=INK,a='d84420',b='ff9430',c='ffe070'),False)
    f.eyes([(2,33,16),(12,33,13)],["kkkk","kyyk","kyyk","kkkk"],shut=["kkkk","kkkk"]); f.eye(["w","w","."],-13,34,13,w='ffe8b8'); return f
def nightwatch(ph,act='idle',d=-1):
    f=Fig(96,84,ph,act,d,k=.8); L=f.limb; u=max(0,f.arm); q=f.w; g=lambda a,sd=3:skin(a,lambda P:.9*noise(P,.3,sd))
    for x,z in((7,4),(-7,2)): f.add(g(box(f.p(x,7,z),(5.4,7,5.4),1.6)),ROCK,1+z)
    f.add(g(join(2,box(f.p(0,27,0),(13,12,10),4),box(f.p(0,35,0),(16.4,6,11),4))),ROCK,5)
    f.b.eye([".kkkk.","kabbak","kbccbk","kbccbk","kabbak",".kkkk."],f.p(3,27,12),dict(k=INK,a='e09c28',b='ffd450',c='fff8c8'),False)
    f.add(g(L([(-17,36,2),(-21,26+u*3,5),(-18,14+u*8,8)],[5.4,4.6,5.6])),ROCK,7)
    hx_,hy=22+u*6,26+u*10; f.add(g(L([(17,36,2),(hx_,hy,8)],[5.4,4.8])),ROCK,8); f.add(L([(hx_-.6,hy-22,9),(hx_+1+u*3,hy+30-u*6,9)],[1.4,1.3]),BOOT,9); f.add(L([(hx_+1+u*3,hy+30-u*6,9),(hx_+1.6+u*4,hy+39-u*8,9)],[2.7,.4]),TIN,10)
    f.add(g(f.ell(2,48,1,(10,9,9))),ROCK,12); f.add(join(1,L([(1.6,52,0),(.4,62,0),(-3+q*.4,69,0)],[9.6,5.6,1.2]),f.ell(1.6,52.4,0,(12.4,2,11))),TAB,13)
    f.eyes([(4,47.6,10),(10.6,47.6,8)],["yy","yy"],shut=["yy"]); f.add(skin(f.ell(-13,41,3,(6,2.8,6)),lambda P:1.4*noise(P,.5,3)),MOS,14); return f
def leftover(ph,act='idle',d=-1):
    f=Fig(56,48,ph,act,d); L=f.limb; q=f.w; u=f.arm
    f.add(up_only(join(3,f.ell(0,3,0,(10,4,8)),f.ell(0,10,0,(7.6,8.4,6.8)),L([(0,17,0),(-3+q*.6,23,0)],[4,.7])),.2),SHD,1)
    for s_ in(1,-1): f.add(L([(s_*6,9,4),(s_*10,7+u*6,5)],[1.8,1.2]),SHD,2+s_)
    f.eyes([(1.4,11.6,7),(6.6,11.6,6)],["yy","yy","yy"]); f.eye(["k.k",".k."],4,7,7,k='a4a4d0'); return f
if __name__=='__main__':
    import sys; from multiprocessing import Pool
    names=sys.argv[1].split(','); acts=sys.argv[2].split(',') if len(sys.argv)>2 else ['idle']
    J=[(n,a) for n in names for a in acts]
    def go(j): n,a=j; return globals()[n](.25 if a!='idle' else 0,a).im()
    with Pool(4) as p: I=p.map(go,J)
    W=max(i.width for i in I); H=max(i.height for i in I); o=Image.new('RGBA',(sum(i.width for i in I[::len(acts)]),H*len(acts)),(122,170,120,255)); x=0
    for i in range(0,len(I),len(acts)):
        for j in range(len(acts)): m=I[i+j]; o.alpha_composite(m,(x,H*(j+1)-m.height))
        x+=I[i].width
    s=max(1,min(8,1900//o.width)); o.resize((o.width*s,o.height*s),0).save('small.png'); print(o.size,s)
