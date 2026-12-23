# Fight figures at about the map's own size: a person is 32 dots, a mouse 12, a bear 40, a boss 90 and more. Same helpers as small.py.
from small import *
import small
def G(W,H,ph,act,d,**k):
    f=Fig(W,H,ph,act,d,foot=5,**k); f.b.least=3; f.lean*=.6; f.fwd*=.8; f.hop=(f.hop-f.fly)*.7+f.fly if f.fly else f.hop*.7; return f
SHIRT=ramp('6c5444','b8a488','ecdcbc','fff6e0'); VEST=ramp('341c14','6c4024','a06c3c','c89458'); PANT=ramp('2c2420','544a40','80735f','a89a80'); SBOOT=ramp('1c1210','3c2820','624434'); HAIR=ramp('7c3e1a','b0702a','d89838','f0be52','ffe08a'); KER=ramp('6c1c24','a83a42','d9594c','f88c70'); SAT=ramp('4c2c1c','8c5c34','c48c54')
PANB=ramp('5c3010','b07818','f0c030','ffe878','fffbd8')
W2=["wk","kk","kk"]
def hero(ph,act='idle',d=1,who='her'):
    f=G(48,44,ph,act,d); L=f.limb; u=f.arm; q=f.w*.4
    for x,z in((2.2,2),(-2.4,0)): f.add(L([(x*.8,9,z),(x,3,z)],[2.1,1.8]),PANT if who=='him' else ramp('5c4c3c','9c8a74','c8b898'),1+z); f.add(L([(x,3.6,z),(x+.2,1.4,z+.4),(x+1.6,1.2,z+.8)],[2.1,1.9,1.5]),SBOOT,1+z)
    if who=='her': f.add(join(1,f.ell(-.2,8,0,(5,2.6,4.4)),L([(0,12,0),(0,8,0)],[2.8,4.4])),PANT,5)
    f.add(f.ell(0,12.4,0,(4.2,4.6,3.8)),VEST,6)
    f.add(L([(-3.4,14.4,2),(-5.6,10.6+u*1.5,3.2),(-4.6+u*2,8.8+u*4,4)],[1.9,1.6,1.4]),SHIRT,7); f.add(f.ell(-4+u*2.4,8+u*4.6,4.6,1.4),SKN,7)
    hx_,hy=6+u*3,10.4+u*4; f.add(L([(3.4,14.4,1),(5,11.6+u*2,2),(hx_-.6,hy,3)],[1.9,1.6,1.4]),SHIRT,8); f.add(f.ell(hx_,hy,3.4,1.4),SKN,8)
    f.add(f.ell(-3.6,7.8,4.2,(2.6,2.4,1.4)),SAT,9); f.add(join(.8,f.ell(.4,16.4,.6,(4.2,1.7,3.8)),f.ell(2.4,14.6,3.4,(1.6,2,1))),KER,10)
    f.add(f.ell(1.2,22.4,1,(6.4,5.8,5.8)),SKN,11); f.add(L([(-3.4,22,3.4),(-9,24.6,2)],[1.8,.4]),SKN,12)
    if who=='her': hair=join(1.2,f.ell(-.4,24.8,-.8,(7.8,6.2,7)),f.ell(4.2,27,2.4,(4,2.8,4)),L([(-5.6,26,-2),(-9.6,23,-2),(-10.6+q,15.6,-2)],[2.2,3,1])); 
    else: hair=join(1.,f.ell(-.4,25,-.8,(7.8,5.8,7)),f.ell(4.4,27.2,2.4,(3.8,2.8,4)),L([(-2,29,0),(-5,32.6,0)],[2.4,.4]),L([(2,29.6,1),(1.4,33.4,1)],[2.4,.4]),L([(5,28.4,1),(6.6,31.4,1)],[2.2,.4]),L([(-5.6,26,-1),(-9.4,28,-1)],[2.4,.4]))
    f.add(cut(hair,f.ell(3.4,20.4,7,(6.2,5.4,5.4)),.5),HAIR,13)
    f.eyes([(1.4,21.6,6),(6,21.6,5)],W2); f.eye(["pp"],-.6,19.2,6,p='f49c84'); return f
def him(ph,act='idle',d=1): return hero(ph,act,d,'him')
def ice(ph,act='idle',d=1):
    f=G(48,42,ph,act,d,fly=4); L=f.limb; u=f.arm; q=f.w*.5
    f.add(shard(f,(0,9,0),(-1.6+q,-1.4,0),4.4,.3,.3),ICE,1); f.add(f.ell(.4,12.4,0,(5.6,5,5)),FROST,2)
    for x,y,x1,y1,r,z in((-3.6,14,-8.6,19,2.5,-1),(-.8,15,-2.4,24+q,2.9,0),(3.2,15,5.4,23,2.6,-.4),(5,13,10.4,17,2.2,-1)): f.add(shard(f,(x,y,z),(x1,y1,z),r,.3,x),ICE,3+int(x+5))
    f.add(L([(4,9,3),(8.4+u*4,9+u*4,4)],[1.5,1.5]),FROST,20); f.add(L([(-4.6,9,3),(-8,7.4+u*5,3)],[1.5,1.4]),FROST,21)
    f.eyes([(1,12.6,5),(5,12.6,4)],["wk","kk","kk"]); f.eye(["pp"],-1.6,10.4,5,p='f4b0cc'); a=ph*math.tau; f.add(shard(f,(-10,6+math.sin(a)*2,2),(-10,10+math.sin(a)*2,2),1.4,.3),ICE,30); return f
def flame(ph,act='idle',d=1):
    f=G(46,40,ph,act,d); L=f.limb; u=f.arm; q=f.w; r=math.cos(ph*math.tau)
    f.add(join(1.6,f.ell(0,7,0,(7,6.2,6.2)),L([(0,10,0),(-1.4+r*.6,16,0),(-3.4+q,20,0),(-1.4+q*1.4,24+r,0)],[5.6,3.4,1.8,.4]),L([(4.4,9,-.6),(6.6+r*.6,13.6,-.6),(5.8+q*.6,17,-.6)],[2.8,1.6,.4]),L([(-5,8.4,-.6),(-7.6-q*.6,12.4,-.6),(-7+r*.6,15,-.6)],[2.6,1.5,.4])),FLAME,1)
    f.add(join(1,f.ell(1.2,5.8,3.4,(4.6,4.2,3.6)),L([(.4,8,4),(q*.6,12.4,3.4)],[2.8,.4])),CORE,1)
    for x,z in((3,2.4),(-2.6,2)): f.add(f.ell(x+.6,1,z+.6,(2.1,1.3,2)),COAL,3)
    f.add(L([(5.6,6.4,3),(9.4+u*3,7.6+u*4,4)],[1.4,.9]),FLAME,4); f.eyes([(.8,7,6.4),(5.2,7,5.6)],W2,brow='a82c1c'); f.eye(["k"] if f.open<.3 else ["kk","rr"],3.2,3.8,7,r='d4442c'); return f
def candle(ph,act='idle',d=1):
    f=G(44,42,ph,act,d); L=f.limb; u=f.arm; q=f.w; r=math.cos(ph*math.tau)
    f.add(up_only(join(.6,f.ell(0,1.2,0,(7.6,1.4,6.8)),f.ell(0,2.4,0,(9.2,.9,8))),-1),PANB,1); f.add(L(bend((-8,2.4,1),(-12.6,3.4,1),(-8.4,5.4,1),5),.9),PANB,2)
    f.add(join(1,L([(0,5,0),(0,14.6,0)],[5.4,5]),f.ell(0,3.4,0,(6.6,1.6,6))),CANW,3)
    for x,y0,y1,z in((-3.4,14,9.4+u*2,3.4),(5,13,7.6+u*5,2),(1.4,15,12.6,4.4)): f.add(L([(x*.86,y0,z),(x*1.12,(y0+y1)/2,z+.7),(x*1.2+u*(x>4)*4,y1,z+.9)],[1.2,1.2,1.7]),CANW,3 if x<2 and x>0 else 4)
    f.add(L([(0,18,0),(.3,21.4,0)],[.7,.6]),COAL,6); f.add(join(.8,f.ell(.3,23.6,0,(3.2,3.4,3)),L([(.3,25,0),(.8-q,29,0),(-.4+r,32,0)],[2.4,1.2,.3])),FLAME,7); f.add(f.ell(.5,23,2.2,(1.6,1.8,1.4)),CORE,7)
    f.eyes([(-.2,8.6,5.4),(3.8,8.6,4.4)],W2); f.eye(["kk"] if f.open<.3 else ["kk","rr"],1.8,5.6,5.6,r='b84c5c'); f.eye(["p"],-2.4,6.4,5,p='f49c84'); return f
def beast(ph,act='idle',d=1,age=2):
    """0: a sapling cub, all head. 1: grown. 2: ancient, with a tree on its back"""
    K=[.62,.82,1.][age]; f=G([42,60,80][age],[36,48,62][age],ph,act,d); L=f.limb; u=max(0,f.arm); q=f.w
    if age==0:
        for x,z in((3.6,3),(-3.6,2),(3,-2),(-4,-2)): f.add(L([(x,5,z),(x,1.6,z)],[2,1.9]),PELT,1+z)
        f.add(f.ell(-2,6.4,0,(6,4.2,4.8)),PELT,6); f.add(f.ell(-2.8,8.8,0,(5.2,2.5,4.2)),MOS,7); f.add(f.ell(4.4,9.6,1.4,(5,4.5,4.6)),PELT,8); f.add(f.ell(7,8,4,(2.7,2,2.2)),FACEB,8); f.add(f.ell(8.4,9.2,5.4,(1.3,.9,1)),COAL,9)
        for x in(.4,8): f.add(f.ell(x,13.4,0,(1.7,1.6,1.3)),PELT,10)
        f.add(L([(4.2,14,0),(4+q*.4,17.4,0)],[.7,.6]),LEAF,11); f.add(f.ell(1.8+q*.4,18.2,0,(2.7,1.4,1.6),rz=-20),LEAF,11); f.add(f.ell(6.4+q*.4,18.8,0,(2.7,1.4,1.6),rz=25),LEAF,11)
        f.eyes([(3.4,10.4,6),(7.8,10.4,5)],W2); return f
    s=[0,.72,1.][age]; X=lambda v:v*s
    for x,z in((8,-4),(-8,-4)): f.add(L([(X(x),X(11),z),(X(x)+.4,2.4,z)],[X(4.2),X(3.6)]),PELT,1)
    f.add(join(X(3),f.ell(X(-5),X(15),0,(X(11),X(8.8),X(8.4))),f.ell(X(6),X(17),0,(X(9.4),X(9.4),X(8.4)))),PELT,2)
    f.add(skin(join(X(2),f.ell(X(-5),X(21.6),0,(X(10.6),X(4),X(7.4))),f.ell(X(5),X(25),-.4,(X(7),X(3.6),X(6.4))),f.ell(X(-13),X(17),1,(X(3.6),X(4),X(5)))),lambda P:X(1.3)*noise(P,.6,8)),MOS,3)
    for x,z,k_ in((9.6,5,1),(-8.4,5,0)): f.add(L([(X(x),X(12),z),(X(x)+u*3*k_,X(7)+u*2*k_,z),(X(x)+.6+u*5*k_,X(3)+u*3*k_,z)],[X(4.8),X(4),X(3.7)]),PELT,5+k_); f.eye(["n.n"],X(x)+2+u*5*k_,.8+u*3*k_,z+4,n='f0dcac')
    f.add(f.ell(X(15.4),X(19.6),2.4,(X(7),X(6.6),X(6.2))),PELT,10); f.add(f.ell(X(19),X(16.8),X(6.4),(X(4.6),X(3.5),X(4))),FACEB,10); f.add(f.ell(X(21),X(18.6),X(9),(X(2),X(1.4),1.4)),COAL,11)
    for x in(10,20): f.add(f.ell(X(x),X(25),0,(X(2.3),X(2),X(1.6))),PELT,12)
    for x0,sg,z in((11.6,1,1),(18.4,-1,-1)):
        h=X(9) if age==2 else X(7); f.add(L([(X(x0),X(25.4),z),(X(x0-sg*2.6),X(25)+h*.6,z),(X(x0-sg*4.4),X(25)+h*1.35+q*.2,z)],[X(1.5),X(1.3),.4]),ANT,13+z); f.add(L([(X(x0-sg*2.4),X(25)+h*.55,z),(X(x0+sg*1.8),X(25)+h*1.05,z)],[X(1.1),.4]),ANT,13+z)
        if age==2: f.add(f.ell(x0-sg*5,38.4+q*.2,z,(2.2,1.6,1.8)),MOS,13+z); f.add(f.ell(x0-sg*7,31.6,z,(1.9,1.4,1.6)),MOS,13+z); f.add(L([(x0-sg*3,30,z),(x0-sg*7,31.4,z)],[1,.4]),ANT,13+z)
    if age==2: f.add(L([(-8,24,1),(-8.6+q*.3,33,1)],[1.1,.8]),BOOT,15); f.add(skin(join(1,f.ell(-8+q*.3,36,1,(4.6,4,4)),f.ell(-11+q*.3,33.6,2,(3,2.4,2.8))),lambda P:.8*noise(P,.6,7)),LEAF,16); f.add(join(.6,f.ell(-14.6,25.6,4,(2.8,2.2,2.2)),f.ell(-12.6,27.4,4.4,1.8)),TAB,17); f.eye(["o"],-11,27.4,6,o='ffb050')
    f.eyes([(X(13.6),X(21),X(8.6)),(X(19.6),X(21),X(7.4))],W2 if age==1 else EY3); f.eye(["kk"],X(19.4),X(14.6),X(9)); return f
def beast0(ph,act='idle',d=1): return beast(ph,act,d,0)
def beast1(ph,act='idle',d=1): return beast(ph,act,d,1)
def beast2(ph,act='idle',d=1): return beast(ph,act,d,2)
BONE=ramp('2a2230','7c7470','b8ae9c','e4dcc0','faf6e4'); RUST=ramp('2c1c20','6c4840','a0725c','c8b8ac','f0ece4')
def skel(ph,act='idle',d=-1,arm='sword'):
    """bones, and nothing but: a skull, a spine you can see past, ribs with the night between them, and whatever it was holding"""
    f=G(88,64,ph,act,d); L=f.limb; u=f.arm; q=f.w; b=f.b; b.least=2; hp=.5*q
    for x,z,s in((3.4,2,1),(-3.2,-1,0)): # hip to knee to ankle, with knobs at the ends
        kx=x+(1.4 if s else -.2)+u*(1.6 if s else -1); f.add(L([(x*.7,17.4+hp,z*.6),(kx,10,z)],[1.05,.95]),BONE,1+z); f.add(f.ell(kx,9.6,z+.2,1.5),BONE,1+z); f.add(L([(kx,9.4,z),(x+u*(2 if s else -1.6),2.2,z)],[.9,.85]),BONE,1+z); f.add(L([(x-.8+u*(2 if s else -1.6),1.,z),(x+3+u*(2 if s else -1.6),.9,z+.6)],[1.1,.85]),BONE,1+z)
    f.add(f.ell(-2.2,18.2+hp,0,(2.3,2.2,2.2),rz=24),BONE,5); f.add(f.ell(2.2,18.2+hp,0,(2.3,2.2,2.2),rz=-24),BONE,5) # hips
    f.add(L([(0,18.4+hp,-1),(-.6,25,-1),(0,33+hp,-1)],[1.05,1.,1.05]),BONE,6)
    for y,w_ in((24.2,3.8),(27.6,4.8),(31,5.)): f.add(L(bend((-.4,y+.8+hp,-1),(w_*1.7,y+1.2+hp,3),(1.4,y-1.4+hp,4),7),.72),BONE,7); f.add(L(bend((-.4,y+.8+hp,-1),(-w_*1.8,y+1.1+hp,2),(.2,y-1.4+hp,4),7),.72),BONE,7)
    for y,r in((22.4,['kk.kk']),(25.9,['kkkk.kkk']),(29.2,['kkkk.kkkk'])): f.eye(r,1.4,y+hp,6,k='241c30') # the night between them
    f.add(L([(-5.6,33.2+hp,1),(5.6,33.2+hp,1)],.8),BONE,8) # collar
    # the arm that's got something in it
    ex,ey=8.6+u*2.4,27+u*5+hp; hx_,hy=11.6+u*5,22.4+u*8+hp; f.add(L([(5.6,33+hp,1.6),(ex,ey,2.6)],[1.0,.9]),BONE,12); f.add(f.ell(ex,ey,2.7,1.35),BONE,12); f.add(L([(ex,ey,2.8),(hx_,hy,4.4)],[.9,.85]),BONE,12)
    a=math.radians(78-u*86+q*2); at=lambda t,s=0:(hx_+math.cos(a)*t-math.sin(a)*s,hy+math.sin(a)*t+math.cos(a)*s,4.6)
    if arm=='sword':
        f.add(L([at(3),at(17.4),at(20.4)],[1.25,1.15,.35]),RUST,10); f.add(L([at(2,-3),at(2,3)],.85),ramp('4c2c14','9c6424','dca03c','fce088'),11); f.add(L([at(-3),at(2)],.8),ramp('2c1810','6c4424','a06c3c'),11)
        for t in(8,13): f.eye(['r'],*at(t)[:2],6,r='a0522c')
    else: # a club: somebody else's thigh bone would have been worse
        W_=ramp('2c1810','5c3820','8c5c34','b88450','dcb078'); f.add(L([at(-3),at(8),at(17)],[.9,1.6,3.1]),W_,10); f.add(f.ell(*at(17)[:2],4.6,(3.4,3.4,3.)),W_,10)
        for t,s in((13,2.8),(16,-3.2),(19.4,.6)): f.add(L([at(t,s*.7),at(t+.6,s*1.7)],[.8,.3]),RUST,11)
    f.add(f.ell(hx_,hy,5.2,(1.9,1.8,1.6)),BONE,13)
    # the other arm hangs
    kx,ky=-8.4-u*1.6,26.6+u*3+hp; f.add(L([(-5.6,33+hp,.6),(kx,ky,1)],[1.0,.9]),BONE,9); f.add(f.ell(kx,ky,1.1,1.35),BONE,9); f.add(L([(kx,ky,1),(-7.4-u*4,20.4+u*7+hp,2.6)],[.9,.8]),BONE,9); hx2,hy2=-7.4-u*4,19.4+u*7+hp; f.add(f.ell(hx2,hy2,2.8,1.5),BONE,9); [f.add(L([(hx2,hy2,3),(hx2+o,hy2-2.8,3.4)],[.55,.4]),BONE,9) for o in(-1.2,.2,1.4)]
    # skull and jaw
    y=40.4+hp*1.2; f.add(join(1.,f.ell(.2,y+1,0,(6.6,5.9,5.9)),f.ell(3,y-2.2,1.6,(4.1,2.9,3.6))),BONE,15); f.add(f.ell(3,y-6-f.open*1.8,1.4,(3.3,1.5,3)),BONE,14)
    if f.shut: f.eyes([(1,y+.4,7),(6,y+.4,6)],["kkk"],shut=["kkk"])
    else:
        for x in(.6,6): f.eye([".kk.","kkkk","kkkk",".kk."] if x<3 else ["kk","kk","kk","kk"],x,y+.4,8,k='1a1226')
        for x in(1.2,6): f.eye(["r"],x,y+.4,9,r='ff8c3c' if act in('wind','attack') else 'f0d070')
        if f.cross: f.eye(["kk...","..kk."],.4,y+3.4,9,k='7c7470')
    f.eye(["k","k"],4.2,y-2.2,8,k='1a1226'); f.eye(["wkwkw"] if f.open<.3 else ["wkwkw","kkkkk"],3.4,y-4.4,8,k='1a1226',w='faf6e4')
    return f
def skelclub(ph,act='idle',d=-1): return skel(ph,act,d,'club')
def crow(ph,act='idle',d=-1):
    f=G(40,32,ph,act,d); L=f.limb; flap=max(0,f.arm); q=f.w
    for z,x in((1.6,1),(-1.6,-1)): f.add(L([(x,4,z),(x+.2,.8,z)],[.7,.7]),SHANK,1); f.add(L([(x,.7,z),(x+2,.7,z)],[.7,.6]),SHANK,1)
    f.add(L([(-3.6,6,0),(-9.6,5-q*.4,0)],[2.2,1]),NIGHT,2); f.add(join(1.6,f.ell(0,6.4,0,(5.8,4.8,4.8)),f.ell(2.6,10.6,0,(4,3.7,3.8))),NIGHT,3); f.add(f.ell(-1.4,6.8+flap*2,3.8,(4.6,2.8,1.6),rz=14-flap*70),NIGHT,4)
    for x,t in((.6,-2.6),(2.6,-1)): f.add(L([(x+.6,13,0),(x+t*.6,16.6+q*.3,0)],[1.2,.3]),NIGHT,3)
    f.add(L([(5.4,10.4+f.open*.6,.6),(8.4,10+f.open,1),(9.8,8.8+f.open,1)],[1.7,1.1,.4]),BEAK,6); f.eyes([(3.6,11.4,4)],["ww","kw"],shut=["kk"]); f.eye(["y.",".y"],1.4,5.6,5.4,y='ffe27a'); return f
def goblin(ph,act='idle',d=-1):
    f=G(50,44,ph,act,d); L=f.limb; u=f.arm; q=f.w
    for x,z in((2.4,2),(-2.4,0)): f.add(L([(x,6,z),(x+.2,2.4,z)],[1.7,1.6]),PANT,1+z); f.add(f.ell(x+.9,1.2,z+.6,(2.3,1.4,1.8)),SBOOT,1+z)
    f.add(join(1,f.ell(0,9.4,0,(4.6,4.6,4)),f.ell(0,6.4,0,(5,2,4.2))),HOOD,5); f.add(f.ell(0,7.6,0,(5,.9,4.3)),BRS,5)
    hx_,hy=10+u*3,9.4+u*4; f.add(L([(hx_-.4,hy-3.4,4),(hx_+1+u*3.4,hy+6-u*2,4)],[.8,1]),LATH,6); tx,ty=hx_+1.1+u*3.4,hy+7.4-u*2
    f.add(L([(3.4,11.4,2),(6.4,9.4+u*2,3),(hx_,hy,4)],[1.7,1.5,1.4]),HOOD,7); f.add(f.ell(hx_,hy,4.6,1.4),GOB,7); f.add(join(.8,f.ell(tx,ty+1.4,4,(2.4,2.7,2.2)),L([(tx,ty+2.6,4),(tx-.8-q,ty+7.4+q*.6,4)],[1.8,.3])),FLAME,8)
    f.add(L([(-3.6,11.4,2),(-6.4,8+u*3,3)],[1.7,1.4]),HOOD,9); f.add(f.ell(-6.8,7.2+u*3,3.2,1.4),GOB,9)
    f.add(f.ell(1.4,17.4,.6,(5.4,4.6,4.8)),GOB,20); 
    for g_,z in((-1,1.4),(1,-1)): f.add(L([(1.4+g_*4,17.6,z),(1.4+g_*9.8,20+q*.3,z)],[1.9,.4]),GOB,21)
    f.add(L([(5,16.8,3.4),(8.4,16,4)],[1.4,.8]),GOB,22); f.add(cut(f.ell(0,18.8,-.6,(6.2,5.6,5.8)),f.ell(4,15.4,4.6,(5.8,4.8,5.4)),.5),HOOD,24); f.add(L([(-3,23,-1),(-6.4+q*.4,22,-1)],[2,.5]),HOOD,24)
    f.eyes([(2.2,18,5.4),(5.6,18,4.6)],["yk","kk"]); f.eye(["wkkw"] if f.open<.3 else ["wkkw","kkkk"],3.4,14.6,5.4); return f
THORN=ramp('0e0a14','1e1624','362834','544048','78605a','a48a74'); ROSE=ramp('4c0c24','94183c','d83c50','ff8c80')
def tangle(ph,act='idle',d=-1):
    """the Tangle: a whole hedge that stood up. Nobody has seen what's inside, only that it looks back"""
    f=Fig(164,136,ph,'attack' if act=='ult' else act,d,foot=6); f.b.least=5; f.sq*=.6; f.sy=1-f.sq; f.sx=1+f.sq; L=f.limb; u=max(0,f.arm); q=f.w; R=np.random.RandomState(9)
    rope=lambda g,a=1.5:skin(g,lambda P:a*np.sin(P[:,1]*.55+P[:,0]*.32+noise(P,.12,3)*5)*.7+.8*noise(P,.3,4))
    for x,z,w_ in((14,8,9),(-15,5,10)): f.add(rope(L([(x*.7,30,z*.5),(x,14,z),(x+4,3,z+3)],[w_,w_*.82,w_*.7])),THORN,1+z)
    f.add(rope(join(8,f.ell(-3,42,0,(27,24,20)),f.ell(4,62,0,(22,17,17)))),THORN,20)
    f.add(rope(L([(20,60,6),(34+u*6,48+u*14,12),(36+u*14,24+u*40,16)],[9,7.6,7])),THORN,21); f.add(rope(L([(-24,58,6),(-37,42+u*8,12),(-34,20+u*16,17)],[9,7.6,7])),THORN,22)
    for hx_,hy in((36+u*14,22+u*40),(-34,18+u*16)):
        for e in(-1,0,1): f.add(L([(hx_+e*4,hy,18),(hx_+e*7+2,hy-9,20),(hx_+e*6+5,hy-14,21)],[2.6,1.8,.4]),THORN,23)
    f.add(rope(f.ell(8,79,4,(17,14.6,14.6))),THORN,24)
    for x,h,t,z in((-4,102,-13,0),(5,107,-3,-2),(15,105,9,0),(21,96,18,1)): f.add(L([(x+3,88,z),(x+t*.4+q*.4,(88+h)/2,z),(x+t*.7+q,h,z)],[3.2,2.2,.5]),THORN,25); f.add(L([(x+t*.4,(88+h)/2,z),(x+t*.4+(6 if t>0 else -6),(88+h)/2+5,z)],[1.6,.4]),THORN,25)
    f.b.eye(["....kkkkkkkkkkkk....","..kkkkkkkkkkkkkkkk..",".kkkkkkkkkkkkkkkkkk.",".kkOYYkkkkkkOYYkkkk.","kkOYYYYkkkkOYYYYkkkk","kkOYYWYkkkkOYYWYkkkk",".kkOYYkkkkkkOYYkkkk.",".kkkkkkkkkkkkkkkkkk.","..kkkkkkkkkkkkkkkk..","...kkkkkkkkkkkkkk..."] if not f.shut else ["..kkkkkkkkkkkkkkkk..",".kkkkkkkkkkkkkkkkkk.",".kkOYYYkkkkOYYYkkkk.","..kkkkkkkkkkkkkkkk.."],f.p(11,80,19),dict(k='0c0814',O='e06c1c',Y='ffc83c',W='fff8d8'),False)
    if f.open>.3: f.b.eye([".kkkkkkkkkk.","kkkwkkwkkwkk","kkkkkkkkkkkk","kwkkwkkwkkkk",".kkkkkkkkkk."],f.p(12,69,19),dict(k='0c0814',w='b8a080'),False)
    for x,y,z,r in((-20,60,13,3.6),(-8,72,12,2.8),(24,58,14,3.4),(-24,36,14,3),(12,40,19,3.6),(-2,30,18,2.6),(-34,46,17,2.6)): f.add(skin(f.ell(x,y,z,(r,r,r*.8)),lambda P:.6*np.sin(P[:,0]*1.6)*np.sin(P[:,1]*1.6)),ROSE,40)
    for i in range(20):
        a=R.uniform(0,math.tau); x,y=-3+math.cos(a)*27,46+math.sin(a)*28; 
        if y<16: continue
        f.add(L([(x,y,4),(x+math.cos(a)*6.4,y+math.sin(a)*6,5)],[1.8,.3]),THORN,20)
    f.add(skin(join(4,f.ell(-14,72,6,(12,4.4,10)),f.ell(-22,66,9,(6,5,6))),lambda P:2*noise(P,.4,6)),MOS,41); return f
# the others: one drawing, at the size they'll be
SIZE=dict(toad=.68,jelly=.72,crab=.66,moths=.74,paper=.78,echo=.76,vulture=.74,cavewolf=.78,woodwolf=.78,snuffer=.74,halberd=.8,shadow=.84,nightwatch=.98,sandgolem=.92,boiler=.96,leftover=.74,bramblehog=.72,sphinx=.82,cairnling=.74,sprite=.8,duskwing=.74,whelp=.8,hollowsquire=.84,gargoyle=.72)
def sized(n):
    g=getattr(small,n)
    def h(ph,act='idle',**k):
        small.SC=SIZE[n]
        try: return g(ph,act,**k)
        finally: small.SC=1.
    return h
for n_ in SIZE: globals()['s_'+n_]=sized(n_)
if __name__=='__main__':
    import sys; from multiprocessing import Pool
    names=sys.argv[1].split(','); acts=sys.argv[2].split(',') if len(sys.argv)>2 else ['idle']; J=[(n,a) for a in acts for n in names]
    def go(j): return globals()[j[0]](.25 if j[1]!='idle' else 0,j[1]).im()
    with Pool(4) as p: I=p.map(go,J)
    n=len(names); H=max(i.height for i in I); o=Image.new('RGBA',(sum(i.width for i in I[:n]),H*len(acts)),(122,170,120,255))
    for r in range(len(acts)):
        x=0
        for i in range(n): m=I[r*n+i]; o.alpha_composite(m,(x,H*(r+1)-m.height)); x+=I[i].width
    s=max(1,1900//o.width); o.resize((o.width*s,o.height*s),0).save('small.png'); print(o.size,s)
