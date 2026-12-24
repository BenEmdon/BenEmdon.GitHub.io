# the cure, picture 3: sitting up, squinting, grass in her hair. She laughs
from sky import *
K=1.62; OX,OY=228,190; SUN=(392,60)
def back():
    s=pane(); dawn(s,300,SUN,1); rays(s,SUN,15,.36,'fffbe4'); [puff(s,x,y,w,h,sd,['a8d0ec','ccе4f4'.replace('е','e'),'f0f8fc','ffffff']) for x,y,w,h,sd in((90,110,150,28,3),(300,150,110,17,8),(200,46,120,18,5),(450,170,120,22,9))]; sunball(s,SUN,20)
    hill(s,262,10,3,['7cb0cc','94c4cc','b4d8c8','d8ecc4'],trees=6,tc=('6ca0b8','88b8b8','a8d0b4','cce4b4')); hill(s,292,9,9,['3c8858','58a458','84c45c','b8e070','ecf494'],trees=10,tc=('2c6c4c','44905 0'.replace(' ',''),'6cb454','b0dc68')); hill(s,326,8,2,['2c7848','44984c','6cb850','a4d85c','dcf07c'],.012); blades(s,('2c7848','44984c','6cb850','a4d85c','c8ec6c'),420,338,446,flower=.16); return s
def body(f=0,n=6):
    s=pane(k=K,o=(OX/K,OY/K)); w=math.sin(f/n*math.tau)
    s.limb([(4,30),(2,54)],[8.6,10.4],SKB,cuts=(-.2,.3,.97)); s.shape([(-36,68),(-27,55),(-10,50),(14,50),(28,55),(37,68),(22,80),(-20,80)],SKB,R=10,cuts=(-.4,-.05,.97)); m=s.last; [s.ink(P,SKB[1],1.5,m) for P in([(-20,61),(-6,64)],[(10,64),(23,60)])]
    # sat with her legs folded to one side, and her dress all round her
    s.shape([(-80,150),(-60,130),(-34,118),(34,116),(62,128),(92,148),(100,170),(-86,170)],BC.GOW,R=20,cuts=(-.04,.42,.86)); m=s.last; [s.ink(P,BC.GOW[c],1.8,m) for P,c in(([(-30,122),(-48,140),(-60,168)],0),([(-10,122),(-16,142),(-20,168)],1),([(12,122),(18,144),(20,168)],1),([(34,122),(52,142),(62,168)],0),([(-22,124),(-34,144),(-42,168)],3))]
    s.shape([(-43,76),(-35,62),(-21,67),(2,72),(23,67),(35,62),(44,76),(39,100),(36,126),(-34,128),(-38,102)],BC.GOW,R=15); m=s.last; s.ink([(-35,63.6),(-20,68.6),(2,73.6),(22,68.6),(35,63.6)],BC.GLD[2],2.4,m); s.shape([(-37,112),(0,117),(38,111),(37,120),(0,126),(-36,121)],BC.GLD,R=3,clip=m)
    # one hand down in the grass
    s.limb([(-37,74),(-50,98),(-56,122+w*.3)],[10.6,10.2,8.4],BC.GOW); s.limb([(-57,130),(-60,142)],[5.2,5],SKB,cuts=CS); s.shape([(-66,116),(-46,114),(-40,130),(-50,146),(-66,152+w,1),(-78,144+w),(-72,128)],BC.GOW,R=9); m=s.last; s.ink([(-76,142.6+w),(-65,149.4+w),(-51,144)],BC.GLD[2],2.4,m); s.ink([(-58,120),(-62,144)],BC.GOW[1],1.6,m); return s
def hair(sw=0): s=pane(k=K,o=(OX/K,OY/K)); back_hair(s,sw,100); return s
def front(sw=0):
    s=pane(k=K,o=(OX/K,OY/K)); s.shape([(-35,20),(-28,34),(-24,56),(-27,80),(-35+sw,104,1),(-37+sw*.7,88),(-45+sw,98,1),(-44,70),(-40,42)],HB,R=7,cuts=(-.05,.34,.9)); m=s.last; [s.ink(P,HB[1],1.6,m) for P in([(-33,34),(-32,62),(-37+sw*.8,92)],[(-38,42),(-39,66),(-42+sw*.8,90)])]; return s
def face(e='squint',mo='calm',tilt=2,sw=0,brow=-2):
    s=pane(k=K,o=(OX/K,OY/K)); head(s,e,mo,(.2,0),tilt,brow,wild=1,sw=sw,blush=.62)
    s.pose(0,0,tilt,0,44) # grass in it, and one small flower
    for P,c in(([(-33,-20),(-24,-30),(-13,-33)],'58a458'),([(-17,-38),(-8,-34),(1,-36)],'84c45c'),([(14,-37),(23,-32),(29,-23)],'6cb454'),([(-36,2),(-33,14),(-35,24)],'84c45c'),([(24,-39),(28,-33),(35,-30)],'84c45c')): s.ink(P,'2c5c38',3.,None,taper=.5); s.ink(P,c,1.7,None,taper=.5)
    for i,j in((0,-3),(3,0),(0,3),(-3,0)): s.ball(-28+i,-24+j,2.3,2.3,pal('b890a0','fcf4f0','ffffff'))
    s.ball(-28,-24,1.7,1.7,BC.GLD); s.pose(); return s
def hand(f=0,n=6):
    """up against the sun, so its shadow's over her eyes"""
    w=math.sin(f/n*math.tau)*.8; s=pane(k=K,o=(OX/K,OY/K)); s.limb([(37,74),(62,72),(68,40+w)],[10.6,10.6,8.6],BC.GOW); m=s.last; s.ink([(48,76),(62,68),(66,52)],BC.GOW[1],1.6,m); s.shape([(58,46+w),(76,46+w),(80,66),(84,92+w*1.4,1),(70,88+w),(58,70)],BC.GOW,R=9); m=s.last; s.ink([(58.6,48+w),(76,48+w)],BC.GLD[2],2.4,m); s.ink([(80,92+w),(83,90+w)],BC.GLD[2],2,m); s.ink([(66,56),(72,82)],BC.GOW[1],1.6,m)
    s.limb([(67,44+w),(61,12+w),(56,-6+w)],[6,5.2,5.4],SKB,cuts=CS); s.shape([(62,-4+w),(50,-1+w),(42,-9+w),(44,-20+w),(56,-21+w),(63,-14+w)],SKB,R=6,cuts=CS)
    for j,(x,y,X,Y) in enumerate(((46,-18,17,-27),(44,-13.6,11,-20),(44,-9,12,-13.4),(46,-4.6,18,-7.4))): s.limb([(x,y+w),((x+X)/2,(y+Y)/2-1+w),(X,Y+w)],[3.6,3.3,2.5],SKB,cuts=CS)
    s.limb([(54,-1+w),(46,5+w),(39,6+w)],[3.6,3.2,2.4],SKB,cuts=CS); return s
def brim(s):
    """the shade of her hand, across her eyes"""
    a=s.a[...,3]>0; m=s.mask([[(12,-24),(52,-14),(44,4),(26,10),(-14,8),(-20,-6)]])&a; k=m&(s.B<.94); s.a[k,:3]=np.clip(s.a[k,:3]*np.array((.84,.78,.88)),0,255).astype(np.uint8); return s
def hero(who,f=0,n=6):
    """their shoulder, close, with the sun on it"""
    s=seated(who,1.9,376,262,f,n,-6); return s.outline('2c1c28')
def front_grass(f,n=6): s=pane(); blades(s,('2c7848','44984c','6cb850','a4d85c'),260,418,454,f,n,sd=9,h=(12,26),flower=.12); return s
def parts(e,mo,tilt=2,sw=0,brow=-2,f=0): O='241828'; return [hair(sw).outline(O),body(f).outline(O),front(sw).outline(O),brim(face(e,mo,tilt,sw,brow)).outline(O),hand(f).outline(O)]
if __name__=='__main__': look([back()]+(parts('happy','laugh',-4,0,1) if len(sys.argv)>1 else parts('squint','calm'))+[hero('her'),front_grass(0)],to='/tmp/fx.png')
