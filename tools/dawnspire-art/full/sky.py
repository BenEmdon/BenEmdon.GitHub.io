# mornings: skies, hills, grass and people that the last two moments share
from kit import *
from faces import *
def dawn(s,hz,sun,low=0):
    xx,yy=s.xx,s.yy; d=np.hypot((xx-sun[0])/300,(yy-sun[1])/230); v=np.clip(yy/hz,0,1); P=['4c64b4','6c84cc','98a4dc','ccb8dc','f4c8c8','fcd8b0','fcecc0'] if not low else ['4c9cd8','6cb4e4','94ccec','bce0f0','e0eef0','fcf4dc']
    s.tone(yy<H,np.clip(v**1.25*.86+np.clip(1-d,0,1)*.34,0,1),P,1.1)
def rays(s,sun,n=11,al=.3,c='fff4d0',ymax=H):
    xx,yy=s.xx,s.yy; a=np.arctan2(yy-sun[1],xx-sun[0]); d=np.hypot(xx-sun[0],yy-sun[1]); k=(np.clip(np.sin(a*n+1.2)*1.4,0,1)*np.clip(1-d/330,0,1)*al>s.B)&(yy<ymax); s.mixdots(k,c,.6)
def sunball(s,sun,r=20):
    s.glow(*sun,r*4.6,'fce8b0',.5); s.glow(*sun,r*2.4,'fff4d0',.8); s.a[ellm(s,sun[0],sun[1],r,r)]=(*hx('fffdf0'),255)
def puff(s,cx,cy,w,h,sd,P):
    xx,yy=s.xx,s.yy; r=random.Random(sd); m=np.zeros((H,W),bool)
    for i in range(12): x=cx+r.uniform(-.5,.5)*w; q=h*r.uniform(.5,1)*(1-abs(x-cx)/w); m|=ellm(s,x,cy-q*.3,q*1.9,q)
    m&=yy<cy+3; s.tone(m,np.clip((cy+4-yy)/h*.6+.26*vnoise(xx/11,yy/5,sd),0,1),P,.9)
def hill(s,y0,am,sd,c,fq=.017,trees=0,tc=None):
    xx,yy=s.xx,s.yy; F=lambda x:y0+am*np.sin(x*fq+sd)+am*.4*np.sin(x*fq*2.6+sd*2.1); f=F(xx); m=yy>f; s.tone(m,np.clip(.96-(yy-f)/70+(vnoise(xx/9,yy/4,sd)-.5)*.34,0,1),c,1.); s.a[m&(yy<f+1.3)]=(*hx(c[-1]),255); R=random.Random(sd)
    for i in range(trees): x=R.uniform(0,W); y=float(F(x)); r=R.uniform(16,34); puff(s,x,y+1,r,r*.42,int(x)+i,list(tc or ('1c3c30','2c6040','4c8c50','8cbc6c')))
def blades(s,P,n,y0,y1,f=0,N=6,sd=5,x0=-6,x1=W+6,h=(6,14),flower=0,skip=None):
    R=random.Random(sd); L=sorted((R.uniform(y0,y1),R.uniform(x0,x1),R.uniform(*h),R.random()) for _ in range(n))
    for y,x,l,z in L:
        if skip and skip(x,y): continue
        g=(y-y0)/max(1,y1-y0); l*=.6+.8*g; w=math.sin(f/N*math.tau+x*.04)*(1.4+2*g); a=(z-.5)*7+w; c=P[min(len(P)-1,int(z*len(P)))]; s.ink([(x,y),(x+a*.35,y-l*.55),(x+a,y-l)],c,1.7 if g>.6 else 1,None,taper=.6)
        if flower and z*97%1<flower: X,Y=int(x+a),int(y-l); [s.dot(X+i,Y+j,('fcf4e0','f8d868','f0a0a8')[int(z*31)%3]) for i,j in((0,-1),(-1,0),(1,0),(0,1))]; s.dot(X,Y,'e09030')
BL=dict(her=pal('6c3c1c','b87828','e8b040','fcdc78','fff4c0'),him=pal('6c3c1c','b07028','e0a43c','f8d470','fff0b8')); VE=pal('2c1810','5c3420','885030','b47c4c','dcac78'); SH_=pal('8c7058','ccb48c','ecdcb8','fcf4dc','ffffff'); TR=pal('382c2c','5c4c44','80705f','a89680'); RD=pal('6c1820','a82c30','d8483c','f47c58')
def seated(who,K,ox,oy,f=0,n=6,tilt=0):
    """the hero from behind, sat on the ground with their arms round their knees. (ox,oy): the middle of the head"""
    s=pane(k=K,o=(ox/K,oy/K)); w=math.sin(f/n*math.tau)*.7
    # what they're sitting on
    if who=='her': s.shape([(-15,64),(15,64),(27,74),(38,84),(49,95,1),(36,99),(22,97),(8,101),(-8,98),(-22,101),(-36,97),(-49,96,1),(-37,84),(-26,74)],TR,R=14,cuts=(-.02,.42,.88)); m=s.last; [s.ink(P,TR[c],1.5,m) for P,c in(([(-9,72),(-19,86),(-26,98)],0),([(9,72),(18,86),(25,97)],0),([(-1,76),(0,98)],1),([(-15,72),(-28,84),(-40,95)],3),([(15,74),(28,86),(38,95)],1))]; s.ink([(-46,94),(-36,94.6),(-22,98.4),(-8,95.4),(8,98.4),(22,94.4),(36,96.4),(46,93.6)],RD[1],2,m)
    else:
        for sg in(-1,1): c=lambda x:sg*x; s.limb([(c(10),84),(c(28),80),(c(35),66+w*.3)],[11,9.6,7.6],TR,bias=-.04*sg); s.limb([(c(35),66),(c(30),84),(c(33),95)],[6.4,6,5.4],TR,bias=-.1); s.shape([(c(27),92),(c(39),92),(c(42),99),(c(26),99)],pal('2c1810','5c3420','8c5430','c08048'),R=4)
        s.shape([(-18,66),(18,66),(23,84),(19,97),(-19,97),(-23,84)],TR,R=9); m=s.last; s.ink([(0,78),(0,96)],TR[0],1.4,m)
    # shirt sleeves going round the front
    for sg in(-1,1): c=lambda x:sg*x; s.limb([(c(17),33+w),(c(27),48+w),(c(28),60)],[7.4,7.2,6],SH_,bias=.06 if sg>0 else -.1); m=s.last; s.ink([(c(21),42),(c(26),54)],SH_[1],1.4,m)
    # the waistcoat
    s.shape([(-20,33+w),(-11,26+w),(0,24+w),(11,26+w),(20,33+w),(19,50),(16,70),(-16,70),(-19,50)],VE,R=12); m=s.last; s.ink([(0,28+w),(0,69)],VE[1],1.5,m); s.ink([(-15,58),(-6,61),(6,61),(15,58)],VE[0],1.7,m); s.ball(0,60.4,2.2,2.,BC.GLD); [s.ink([(sg*17,36),(sg*15,52),(sg*13,68)],VE[3],1.2,m) for sg in(-1,1)]
    # red at the neck, knotted
    s.shape([(-13,27+w),(-6,21+w),(6,21+w),(13,27+w),(6,31+w),(0,36+w),(-6,31+w)],RD,R=4); s.ink([(-9,27+w),(0,30+w),(9,27+w)],RD[0],1.3)
    s.pose(0,w*.7,tilt,0,18); HA=BL[who]
    for sg in(-1,1): s.shape([(sg*15,-2),(sg*30,-10,1),(sg*26,0),(sg*15,8)],SKB,R=4,cuts=CS); s.ink([(sg*18,1),(sg*25,-5)],SKB[1],1.3)
    s.limb([(0,12),(0,24)],[6.4,7],SKB,cuts=(-.1,.4,.97))
    if who=='her':
        s.shape([(-19,2),(-17,-12),(-8,-21),(4,-22),(15,-15),(20,-2),(18,10),(10,18),(0,20),(-10,18),(-18,11)],HA,R=14,cuts=(-.02,.34,.88)); m=s.last; [s.ink(P,HA[1],1.4,m) for P in([(0,-21),(-10,-8),(-4,14)],[(4,-21),(12,-7),(5,14)],[(1,-21),(0,-4),(0,14)],[(-6,-19),(-16,-4),(-11,13)],[(9,-18),(17,-3),(11,13)])]
        for j in range(5): r=5.4-j*.55; x=math.sin(j*.7)*1.2+w*j*.5; s.ball(x,21+j*7.4,r+1,4.8,HA,cuts=(-.02,.34,.88)); s.ink([(x-r*.6,19.4+j*7.4),(x,22.4+j*7.4),(x+r*.6,19.4+j*7.4)],HA[0],1.2)
        s.ball(w*2.4,56,3.6,2.6,RD); s.shape([(w*2.4-3.4,58),(w*2.4+3.4,58),(w*2.7+4.4,66),(w*2.7,69.6),(w*2.7-4.4,66)],HA,R=3)
    else:
        s.shape([(-18,6),(-19,-6),(-23,-10,1),(-15,-14),(-16,-22,1),(-7,-19),(-4,-27,1),(2,-21),(10,-25,1),(12,-17),(21,-15,1),(18,-6),(19,6),(15,13),(16,19,1),(8,16),(4,22,1),(-1,17),(-7,21,1),(-9,15),(-16,16,1)],HA,R=11,cuts=(-.02,.34,.88)); m=s.last; [s.ink(P,HA[1],1.4,m) for P in([(-4,-18),(-10,-6),(-8,8)],[(4,-18),(9,-5),(7,9)],[(0,-19),(1,-4),(-1,10)])]
    s.pose(); return s
