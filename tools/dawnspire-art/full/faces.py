# Becalyn close up, at any size: half turned to the right. Units: her face is about 60 across, chin at (6,39), and it tilts about (0,44)
from kit import *
HB=pal('3c2024','744830','a47048','cc9a68','f0d0a0'); SKB=pal('8c4c50','dc9484','f8c8ac','ffe4d0','fff6ea'); CS=(-.62,-.22,.42,.97); LASH='2c1822'; SHINE=None
def loc(s,tilt=0):
    """where every dot is, in her own units"""
    x=(s.xx+.5)/s.k-s.o[0]; y=(s.yy+.5)/s.k-s.o[1]; a=math.radians(-tilt); x0,y0=x,y-44; return x0*math.cos(a)-y0*math.sin(a),x0*math.sin(a)+y0*math.cos(a)+44
def eye(s,X,Y,cx,cy,w,h,mood,look,f,sg,lash=1):
    """sg: 1 the near one, its outer corner to the left; -1 the far one"""
    u=(X-cx)/w; v=(Y-cy)/h; o=-u*sg # o: 1 at the outer corner
    if mood in('shut','happy','sleep'):
        g=.62 if mood=='happy' else -.42; P=[(cx-sg*w*1.06,cy+h*(.30 if mood=='happy' else .16)),(cx-sg*w*.5,cy-h*g*.6+(h*.1)),(cx,cy-h*g+(h*.06)),(cx+sg*w*.55,cy-h*g*.7+h*.1),(cx+sg*w*.95,cy+h*(.26 if mood=='happy' else .10))]
        s.ink(P,LASH,2.8 if s.k>1.2 else 1.9,None,taper=.4)
        for q in((1.06,.16),(.8,-.02)) if mood!='happy' else((1.06,.3),): s.ink([(cx-sg*w*q[0],cy+h*(q[1]+(0 if mood=='happy' else .02))),(cx-sg*w*(q[0]+.34),cy+h*(q[1]+(.22 if mood!='happy' else .16)))],LASH,1.4,None,taper=1)
        return
    top=-.98*np.sqrt(np.clip(1-((u*sg*-1-.05)/1.06)**2,0,1))**.8-.06*o; bot=.86*np.sqrt(np.clip(1-(u/1.0)**2,0,1))**.9; 
    if mood=='squint': top=top*.40+.10; bot=bot*.62
    if mood=='soft': top=top*.72+.06
    e=(v>top)&(v<bot)&(np.abs(u)<1.03); s.tone(e,np.clip(1.1-(v-top<.42)*.55,0,1),['a890b8','e8dcec','ffffff'],.7)
    ix,iy=cx+look[0]*w*.34,cy+look[1]*h*.3-(.02*h); a=(X-ix)/(w*.60); b=(Y-iy)/(h*.86); d=np.hypot(a,b); ir=e&(d<1)
    s.tone(ir,np.clip(.30+b*.52-(d>.86)*.3,0,1),['0c2c3c','146068','1c988c','58ccac','b8f4d4'],.9); s.a[e&(np.hypot((X-ix)/(w*.26),(Y-iy)/(h*.42))<1)]=(*hx('081824'),255); s.a[ir&(v<top+.34)&(s.B<.75)]=(*hx('0c2030'),255)
    r=max(.9,w*.20); s.a[e&(np.hypot(X-ix+w*.24,Y-iy+h*.36)<r)]=(*hx('ffffff'),255); s.a[e&(np.hypot(X-ix-w*.24,Y-iy-h*.40)<r*.55)]=(*hx('e8fff4'),255)
    # the lid, thick, with a flick at the outer corner
    L=np.abs(u)<1.08; th=(1.5+1.5*np.clip(o+.5,0,1.4))/h/1.25; k=L&(v<top+.05)&(v>top-th); s.a[k]=(*hx(LASH),255)
    q=lambda o_,v_:(cx-sg*w*o_,cy+h*v_); t0=.40 if mood=='squint' else .72 if mood=='soft' else 1.
    if lash: s.ink([q(.86,-.52*t0+(.06)),q(1.16,-.42*t0),q(1.42,-.62*t0)],LASH,2.2 if s.k>1.2 else 1.5,None,taper=1); s.ink([q(.98,-.2*t0),q(1.22,-.1*t0),q(1.42,-.18*t0)],LASH,1.5,None,taper=1)
    s.ink([q(.7,.80*(.62 if mood=='squint' else 1)),q(.1,.98*(.62 if mood=='squint' else 1)),q(-.5,.82*(.62 if mood=='squint' else 1))],'a45c60',1,None)
    if mood!='squint': s.ink([q(.9,-1.18*t0),q(.2,-1.5*t0),q(-.6,-1.26*t0)],'c07c74',1,None)
def mouth(s,kind):
    if kind=='smile': s.ink([(0,24.4),(4,27),(9,27.2),(14.4,23.4)],'8c3c44',1.7); s.ink([(5,30),(9.4,30)],'dc9484',1.2)
    elif kind=='smirk': s.ink([(1,26),(6,27),(11,25.6),(15.4,21.8)],'8c3c44',1.7); s.ink([(6,30),(9.4,29.8)],'dc9484',1.2); s.ink([(16,20.4),(17.2,22.6)],'dc9484',1.1)
    elif kind=='calm': s.ink([(4,26),(8,26.6),(11.6,25.8)],'8c3c44',1.6)
    elif kind=='sleep': s.ink([(3.6,26),(7.6,27),(11.6,25.6)],'8c3c44',1.5)
    elif kind=='talk': s.shape([(2.6,24),(8,23),(13,23.4),(11.6,29),(7,30.4),(3.8,28)],pal('702834','8c3440','a84450'),R=3); m=s.last; s.shape([(3,23.4),(13,22.8),(12,25),(4,25.4)],pal('f4ece4','ffffff'),line=False,clip=m); s.shape([(5,28),(10,28),(9,31),(6,31)],pal('dc6c74','f08c8c'),line=False,clip=m)
    elif kind=='laugh': s.shape([(-1,21.6),(7,21.6),(16.6,20.4),(15,27),(9.6,32.6),(4,31.6),(.4,27)],pal('702834','8c3440','a84450'),R=3); m=s.last; s.shape([(-1,20.6),(16.6,19.4),(15.6,24),(7,25.4),(.4,24.4)],pal('f4ece4','ffffff'),line=False,clip=m); s.shape([(3,29),(8,27.4),(13,28.4),(10,34),(5,34)],pal('dc6c74','f49890'),line=False,clip=m)
def back_hair(s,sw=0,long=70,pal_=None):
    """what hangs behind her"""
    p=pal_ or HB; s.shape([(-20,-44),(-38,-26),(-43,4),(-45+sw*.3,30),(-49+sw,long*.8),(-43+sw,long+4,1),(-34+sw,long-6),(-26+sw,long+3,1),(-10,long*.7),(20,34),(33+sw*.2,24),(37,-4),(30,-32),(8,-48)],p,R=16,cuts=(.1,.5,.95)); m=s.last
    for a,b,c in((-36,-40,-42),(-30,-34,-34),(-24,-27,-24)): s.ink([(a,-6),(b,30),(c+sw,long*.86)],p[0],1.4,m)
def head(s,eye_='open',mo='smile',look=(0,0),tilt=0,brow=0,f=0,blush=.5,wild=0,ear=1,sw=0):
    s.pose(0,0,tilt,0,44); X,Y=loc(s,tilt)
    # the face: a soft cheek, a small chin
    s.shape([(-25,-26),(-28,-4),(-26.6,10),(-20,24),(-8,34.4),(5,39.6),(12,37.6),(21,28),(27.4,14),(28.6,4),(27,-6),(29,-26),(4,-40)],SKB,R=15,cuts=CS); fm=s.last
    k=fm&(np.hypot((X+14)/11,(Y-21)/5.6)<1); bl=lambda x,y,rx,ry:fm&(np.clip(1-np.hypot((X-x)/rx,(Y-y)/ry),0,1)*2*blush>s.B)
    s.mixdots(bl(-14,20,10,6),'f07c70',.42); s.mixdots(bl(22,19,6.4,5.4),'f07c70',.42)
    if ear: # long, and pointed
        s.shape([(-25,2),(-31,-6),(-42,-14),(-58,-19,1),(-52,-5),(-42,6),(-32,13),(-26,13)],SKB,R=6,cuts=CS); m=s.last; s.ink([(-30,6),(-38,-1),(-50,-13)],SKB[1],1.8,m); s.ink([(-30,9),(-35,4),(-36,0)],SKB[0],1.2,m)
    eye(s,X,Y,-7.6,5,9.6,8.8,eye_,look,f,1); eye(s,X,Y,17.6,4.6,7.2,8.4,eye_,look,f,-1)
    b=brow; s.ink([(-19,-8.4-b*.4),(-12,-12.6-b),(-3,-10.8-b*.6)],HB[0],2 if s.k>1.2 else 1.4,None,taper=.5); s.ink([(11,-10.8-b*.6),(18,-12.6-b),(25,-9-b*.4)],HB[0],1.8 if s.k>1.2 else 1.3,None,taper=.5)
    s.ink([(10,12.6),(12.4,16.4),(9.6,17.6)],'c07468',1.3); s.shape([(8.6,8),(10.6,8),(11.4,14),(9.4,14)],pal('fffaf2'),raw=True,line=False,clip=fm) if s.k>1.3 else 0
    mouth(s,mo)
    # the shade her hair throws
    fr=[(-30,-40),(-30,6),(-24,-2),(-17,-5),(-9,-11),(-1,-19),(4,-26),(9,-18),(17,-11),(24,-7),(29,4),(34,-40)]; k=s.mask([s.T(fr)])&fm; s.mixdots(k,'d8847c',.42)
    # hair over it: parted a little right of the middle, in locks that taper
    S=lambda P,c=(-.08,.34,.90),R=9: s.shape(P,HB,R=R,cuts=c)
    S([(5,-30),(3,-44),(-14,-45),(-29,-35),(-37,-16),(-38.6,4),(-36,24),(-33+sw*.4,38),(-29+sw,48,1),(-28.6+sw*.4,34),(-28,18),(-25,4),(-20,-5),(-12,-8),(-4,-14),(1,-22)]); a=s.last
    for P in([(3,-41),(-13,-34),(-26,-16),(-31,8)],[(3,-36),(-10,-27),(-20,-10)],[(-2,-44),(-21,-37),(-33,-14),(-34,14)]): s.ink(P,HB[1],1.5 if s.k>1.3 else 1,a)
    S([(5,-30),(4,-44),(18,-43),(30,-34),(36,-16),(36.6,6),(34.4+sw*.3,22),(31+sw*.7,33,1),(31,18),(30,2),(26.6,-6),(20,-10),(12,-16),(7,-23)]); b_=s.last
    for P in([(6,-41),(18,-33),(28,-18),(33,4)],[(6,-34),(15,-24),(25,-12)]): s.ink(P,HB[1],1.5 if s.k>1.3 else 1,b_)
    # one lock that never stays where it's put
    s.limb([(4,-37),(-3,-25),(-3,-12),(1+sw*.2,-3)],[3.6,3.4,2.4,.4],HB,cuts=(-.1,.3,.9)); s.limb([(6,-37),(13,-26),(15,-15),(13+sw*.2,-8)],[3,2.8,2,.4],HB,cuts=(-.1,.3,.9))
    # the light on it, a band broken by the locks
    for q in([(-32.6,-12),(-29,-22),(-26,-20),(-29.6,-11)],[(-27,-24),(-20,-31),(-18,-28),(-24,-21)],[(-17,-32.6),(-10,-36.6),(-9,-33.6),(-15,-29.6)],[(13,-36),(20,-32.6),(18.6,-29.6),(12,-33)],[(22.6,-30),(28,-23),(25.6,-21.4),(21,-27)]): s.shape(q,SHINE or pal('e8c088','f4d8ac','fcecd0'),line=False,clip=a|b_,cuts=(-.2,.6))
    if wild: # nobody's brushed it for nine days
        for P in([(-3,-38),(-14,-22),(-15,-6),(-19,3)],[(8,-37),(22,-24),(26,-8),(24,2)],[(2,-39),(-6,-26),(-1,-14),(-6,-7)],[(1,-43),(5,-49),(12,-49.6)],[(-26,-37),(-34,-38),(-38,-32)],[(33,-24),(39,-20),(39,-12)],[(-37,16),(-41,24),(-38,33)]): s.ink([(x+sw*.1*(i>1),y) for i,(x,y) in enumerate(P)],HB[1],2.2 if s.k>1.2 else 1.5,None,taper=.7)
    s.pose(); return s
if __name__=='__main__':
    S=Image.new('RGBA',(1500,1100),hx('46466c')+(255,) if len(hx('46466c'))==3 else (70,70,108,255)); x=y=0
    for k,z,L in((2.0,2,[('open','smile',(0,0),0,0),('squint','laugh',(0,0),-6,1),('sleep','sleep',(0,0),8,0),('soft','smirk',(.7,.1),0,1)]),(1.2,2,[('open','talk',(-.6,0),0,1),('happy','laugh',(0,0),-4,2),('soft','calm',(.8,0),0,0),('shut','smile',(0,0),0,0),('open','calm',(.6,-.4),0,3)]),(.8,3,[('open','smile',(0,0),0,0),('happy','laugh',(0,0),-4,2),('sleep','sleep',(0,0),0,0),('squint','smile',(0,0),0,0)])):
        x=0
        for e,m,l,t,b in L: w=int(130*k); s=pane(w,int(150*k),k=k,o=(66,62)); back_hair(s); head(s,e,m,l,t,b,wild=e=='soft'); s.outline('24142c'); I=s.im(); I=I.resize((I.width*z*2//3,I.height*z*2//3),0) if z==3 else I.resize((int(I.width*1.4),int(I.height*1.4)),0) if k>1.5 else I.resize((I.width*2,I.height*2),0); S.alpha_composite(I,(x,y)); x+=I.width+4
        y+=I.height
    S.convert('RGB').save('/tmp/fx.png')
