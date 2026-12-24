# Becalyn's mother and father, close up, on the same head as hers
import faces as F
from sky import *
SIL=pal('4c4c6c','8c8cac','bcbcd4','e4e4f0','ffffff'); BLUE=pal('141c4c','243c8c','3c60bc','6890e0','a8c4f8'); FUR=pal('8c7c94','c8bccc','ece4e8','ffffff'); CR=pal('7c4c1c','c88428','f4c458','fff0a4'); GEM=pal('4c1430','a82844','f06070','ffd0c8'); SKO=pal('8c4c50','cc8478','ecb498','fcd8c0','fff0e0')
def dressed(p): # everything drawn with her colours, in somebody else's
    def w(fn):
        def g(*a,**k):
            keep=F.HB,F.SKB,F.SHINE; F.HB,F.SKB=p; F.SHINE=pal('e4e4f0','f8f8ff','ffffff')
            try: return fn(*a,**k)
            finally: F.HB,F.SKB,F.SHINE=keep
        return g
    return w
def crown(s,x,y,w,h,n=5):
    P=[(x-w,y+h*.5)]
    for i in range(n): u=-1+2*(i+.5)/n; q=-1+2*(i+1)/n; P+=[(x+u*w*1.06,y-h*(1-.16*u*u),1),(x+q*w*.98,y-h*.16)]
    P[-1]=(x+w,y+h*.5); s.shape(P+[(x,y+h*.72)],CR,R=5,cuts=(-.1,.36,.84)); m=s.last; s.ink([(x-w,y+h*.24),(x,y+h*.46),(x+w,y+h*.24)],CR[0],1.3,m)
    for i in range(n): u=-1+2*(i+.5)/n; s.ball(x+u*w*1.06,y-h*(1.06-.16*u*u),1.9,1.9,CR); abs(u)<.9 and s.ball(x+u*w*.9,y+h*.08+h*.2*(1-u*u),2,2.3,GEM)
@dressed((SIL,SKO))
def queen_hair(s,sw=0): s.shape([(-20,-44),(-36,-26),(-39,4),(-35,24),(-24,36),(20,34),(33,20),(36,-4),(30,-32),(8,-48)],SIL,R=16,cuts=(.1,.5,.95)); return s
@dressed((SIL,SKO))
def queen(s,e='happy',mo='smile',tilt=0,sw=0):
    F.head(s,e,mo,(.3,.1),tilt,1,sw=sw,blush=.5); s.pose(0,0,tilt,0,44)
    for P in([(-20,14),(-23,18)],[(-19,17),(-21,22)],[(-3,20),(-5,25)],[(18,20),(20,24)]): s.ink(P,SKO[1],1.2,None,taper=.5)
    crown(s,1,-43,19,13); s.pose(); return s
@dressed((SIL,SKO))
def king(s,e='soft',tilt=0,look=(0,.2),worry=1,sw=0):
    """a big soft face, and most of it beard"""
    s.pose(0,0,tilt,0,44); X,Y=F.loc(s,tilt)
    s.shape([(-30,-10),(-38,2),(-40,20),(-34,30),(30,30),(37,18),(38,0),(32,-14)],SIL,R=12,cuts=(-.02,.4,.9))
    for sg,x0 in((-1,-29),(1,31)): s.shape([(x0,2),(x0+sg*8,-7),(x0+sg*24,-15,1),(x0+sg*20,0),(x0+sg*8,11),(x0,12)],SKO,R=5,cuts=CS); s.ink([(x0+sg*5,4),(x0+sg*16,-8)],SKO[1],1.5)
    s.shape([(-28,-28),(-31,-4),(-30,14),(-22,30),(4,38),(26,30),(31,12),(31,-6),(28,-28),(0,-40)],SKO,R=16,cuts=CS); fm=s.last
    bl=lambda x,y,rx,ry:fm&(np.clip(1-np.hypot((X-x)/rx,(Y-y)/ry),0,1)*1.2>s.B); s.mixdots(bl(-17,15,10,6),'f07c70',.42); s.mixdots(bl(22,15,9,6),'f07c70',.42)
    F.eye(s,X,Y,-10,1,7.8,7,e,look,0,1,0); F.eye(s,X,Y,15.6,1,7.4,7,e,look,0,-1,0)
    # bags under them. He hasn't slept much
    for a,b in((-17,-3),(9,22)): s.ink([(a,9.4),((a+b)/2,11.6),(b,9.2)],SKO[1],1.3)
    for a,b,c in(((-20,-7+worry*2),(-11,-14),(-2,-13-worry*2.6)),((8,-13-worry*2.6),(17,-14),(26,-7+worry*2))): s.limb([a,b,c],[1.6,3.2,2.2],SIL,cuts=(-.1,.4,.9))
    for y,w in((-22,14),(-18,11)): s.ink([(3-w,y+1),(3,y-1.4),(3+w,y+1)],SKO[1],1.2,fm)
    s.shape([(-2,4),(6,2),(10,8),(13,14),(9,19),(1,19.6),(-4,15)],SKO,R=6,cuts=(-.3,.1,.8)); s.mixdots(bl(4,15,9,6),'e06c60',.3)
    # the beard, and a moustache over it that goes up when he means well
    s.shape([(-31,8),(-33,24),(-29,42),(-20,56),(-8,64),(0,73+sw*.5,1),(10,63),(22,55),(31,41),(34,22),(32,8),(26,20),(16,23),(4,22),(-10,23),(-24,20)],SIL,R=15,cuts=(-.02,.36,.86)); m=s.last
    for P,c in(([(-22,26),(-17,42),(-8,58)],1),([(-9,30),(-5,46),(0,66)],1),([(24,26),(19,42),(10,58)],1),([(10,32),(7,46),(2,62)],1),([(-28,22),(-26,38),(-18,51)],1),([(29,22),(27,38),(20,51)],1),([(1,34),(1,50)],0)): s.ink(P,SIL[c],1.5,m)
    s.shape([(1,27),(7,26.4),(10,29),(6,33),(0,32.6),(-3,29)],pal('702834','8c3440','a84450'),R=2)
    for sg in(-1,1): c=lambda x:3.6+sg*x; s.shape([(c(0),20),(c(8),18.6),(c(17),21),(c(26),15,1),(c(23),25),(c(13),30),(c(3),27)],SIL,R=6,cuts=(-.04,.36,.86)); m=s.last; s.ink([(c(4),23),(c(13),25),(c(22),20)],SIL[1],1.3,m)
    s.shape([(-32,2),(-34,-20),(-30,-36),(0,-46),(30,-36),(34,-20),(33,2),(28,-12),(24,-26),(12,-31),(0,-32),(-12,-31),(-23,-26),(-27,-12)],SIL,R=6,cuts=(-.02,.36,.86)); crown(s,0,-39,27,17); s.pose(); return s
def robe(s,w=1.,x=0):
    """blue, with a fur collar"""
    s.shape([(x-62*w,140),(x-58*w,98),(x-44*w,74),(x-20,62),(x+20,62),(x+46*w,74),(x+60*w,98),(x+66*w,140)],BLUE,R=20,cuts=(-.04,.42,.86)); m=s.last; [s.ink(P,BLUE[c],1.8,m) for P,c in(([(x-42*w,84),(x-46*w,110),(x-44*w,138)],1),([(x+44*w,84),(x+48*w,110),(x+46*w,138)],0),([(x-26*w,92),(x-24*w,138)],3))]
    s.shape([(x-40*w,82),(x-32*w,64),(x-14,56),(x+14,56),(x+34*w,64),(x+42*w,82),(x+26*w,90),(x+8,98),(x+6,140),(x-6,140),(x-8,98),(x-26*w,90)],FUR,R=9,cuts=(-.1,.4,.86)); m=s.last
    for a,b in((-31,76),(-20,84),(-10,92),(12,92),(22,84),(33,76),(0,112),(1,130)): s.ink([(x+a*w,b),(x+a*w+1.4,b+5)],'2c2440',2.4,m)
    return s
if __name__=='__main__':
    s=pane(k=1.5,o=(120/1.5,150/1.5)); robe(s); king(s); s.outline('241828'); q=pane(k=1.5,o=(350/1.5,150/1.5)); queen_hair(q); queen(q); q.outline('241828'); I=pane(); I.a[:]=(90,90,130,255); over(I,s); over(I,q); I.im().resize((1440,1320),0).convert('RGB').save('/tmp/fx.png')
