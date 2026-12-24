# opening, picture 3: Becalyn from behind, walking away from us into the blue, a lantern in her hand
from kit import *
K=1.92; FX,FY=222,394; O=(FX-50*K,FY-131*K); N=8
CLK=pal('0c1c38','163454','20506c','34748c','6cacb0'); CLD=pal('0a1430','10264a','183c5c','24566c','3c7c84'); SKN=pal('6c3c50','c08478','e8b098','fcd8bc','fff0dc'); BAG=pal('24182c','4c3038','7c5040','ac7850','dcac74'); BT=pal('140c20','2c1c2c','4c3038','74503c')
P_=['101440','182054','243068','34447c','4c5c94','6c78a8']
LAN=(91,82)
def back():
    """the road going on, trees shutting over it, and the hills with nothing lit on them"""
    s=pane(); xx,yy=s.xx,s.yy; v=np.clip(yy/250,0,1); s.tone(yy<H,v**1.2,['080c2c','0e143c','161e50','222c66','34407c','4c5890','6c70a0'],1.1); s.stars(150,150,seed=9)
    m=yy>214-22*np.exp(-((xx-150)/90)**2)-26*np.exp(-((xx-330)/100)**2)+4*np.sin(xx*.05); s.tone(m,np.clip(.9-(yy-190)/60+(vnoise(xx/16,yy/5,3)-.5)*.3,0,1),['1c2860','28366c','384880'])
    # the tower, small, dark, on the skyline
    tx=250; c=(*hx('141c4c'),255)
    for a,b,h in((-3,3,34),(-9,-5,20),(5,9,24)): s.a[222-h:222,tx+a:tx+b]=c
    for a,w,h,y in((0,5,12,188),(-7,3.4,8,202),(7,3.4,8,198)):
        for j in range(h): r=w*(j+1)/h; s.a[y-h+j,int(tx+a-r):int(tx+a+r)+1]=c
    m=yy>228+7*np.sin(xx*.021+2)+3*np.sin(xx*.06); s.tone(m,np.clip(.8-(yy-228)/50+(vnoise(xx/10,yy/3.4,5)-.5)*.5,0,1),['101c48','182858','24386c','385080'])
    g=yy-(252+5*np.sin(xx*.018)); m=g>=0; tuft=vnoise(xx/2.2,yy/2.8,8)-.5; s.tone(m,np.clip(.62-g/260+(vnoise(xx/18,yy/7,7)-.5)*.5+tuft*.45+np.exp(-g/3)*.3,0,1),['08142c','0e203c','16304c','204460','34607c'],1.)
    # the road
    t=np.clip(g/190,0,2); xc=250+(228-250)*t+10*np.sin(t*2.6); w=4+92*t**1.12; w=w*(1+.06*(vnoise(yy/4.,xx*0,3)-.5)); u=(xx+.5-xc)/w; r=m&(np.abs(u)<1); rut=np.exp(-((np.abs(u)-.46)/.10)**2); s.tone(r,np.clip(.52-rut*.20+(vnoise(xx/(3+t*5),yy/(1.4+t*2),9)-.5)*.6-(np.abs(u)>.86)*.18,0,1),['182448','283860','3c4c78','586890','808cac'],1.)
    R=random.Random(4)
    for i in range(240):
        tt=R.uniform(.05,1.02)**1.; y=252+tt*190; sg=R.choice((-1,1)); x=250-22*tt+10*math.sin(tt*2.6)+sg*(4+92*tt**1.12)*R.uniform(.92,1.12); h=R.uniform(3,5)+tt*11
        for z in range(int(h)): X=int(x+sg*(z*z/h)*.35); Y=int(y-z); 0<=X<W and 0<=Y<H and s.dot(X,Y,'0e203c' if z<h*.45 else '204460' if z<h*.85 else '4c7c94')
    # stones along it
    for i in range(26): tt=R.uniform(.2,1.); y=252+tt*190; x=250-22*tt+R.uniform(-.7,.7)*(4+92*tt**1.12); s.ball(x,y,1.4+tt*3,1+tt*1.7,pal('182448','34446c','586890','8c98b4'))
    return s
def trees():
    """the two rows of them, tall, leaning in over the road: the nearest go off the top"""
    s=pane(); xx,yy=s.xx,s.yy; R=random.Random(11); D=['050a20','0a1430','101f42','1a3056','2c4c74']
    for x,b,w,k in((196,262,3,.34),(304,262,3,.34),(170,272,5,.5),(334,274,5,.5),(128,292,9,.74),(376,296,9,.76),(70,326,15,1.1),(432,334,16,1.15)):
        sg=1 if x<240 else -1; h=b+20 if k>.6 else b-120*k*1.3; top=b-h
        for y in range(max(0,int(top)),int(b)):
            t=(b-y)/max(1,h); X=x+sg*(t**2)*26*k+3*k*math.sin(t*9+x); r=w*(1-.55*t)*(1+1.2*math.exp(-(b-y)/(9*k+2)))
            a,c=int(max(0,X-r)),int(min(W,X+r+1))
            if c>a: q=(xx[y,a:c]+.5-X)/r; m=np.zeros((H,W),bool); m[y,a:c]=True; s.tone(m,np.clip(.42-q[0]*0+.0+(vnoise(xx/(1.5+k),yy/(7*k+2),int(x))-.5)*.7-np.abs((xx+.5-X)/r)*.2-(xx+.5-X)/r*sg*.0,0,1),D[:4],.8)
        for i in range(int(4+k*5)): # boughs
            t=R.uniform(.35,1.); y=b-h*t; X=x+sg*(t**2)*26*k; L=R.uniform(26,58)*k; q=R.choice((-1,1,sg)); s.ink([(X,y),(X+q*L*.5,y-L*.22),(X+q*L,y-L*.10)],D[1],2.6*k+.6)
    # leaves: a roof of them, thick at the sides and thin over the road
    n=vnoise(xx/26,yy/15,21)*.55+vnoise(xx/9,yy/6,22)*.3+vnoise(xx/3,yy/2.4,23)*.25; side=np.clip(np.abs(xx-244)/170,0,1.3); v=n+side**1.5*.62-np.clip((yy-30)/230,0,1)*.78-.62; m=v>.0; s.tone(m,np.clip(.16+v*.5+(vnoise(xx/2,yy/1.7,25)-.5)*.75,0,1),D,.9)
    for b,sg in((1,-1),(1,1)): pass
    # bushes at the foot of them
    for x,y,r in((22,372,40),(84,338,26),(118,306,15),(150,288,9),(458,380,42),(402,344,26),(366,310,15),(338,286,8),(-4,430,60),(486,436,60)):
        for dx,dy,q in((0,0,1),(-.6,.25,.7),(.6,.25,.7),(.1,-.4,.7)): e=ellm(s,x+dx*r,y+dy*r,r*q,r*q*.72); s.tone(e,np.clip(.46-((yy-y-dy*r)/(r*q))*.40+(vnoise(xx/3,yy/2.4,int(x+50))-.5)*.7,0,1),D,.9)
    return s
def fig(f=0,n=N,glow=1):
    s=pane(k=K,o=(O[0]/K,O[1]/K)); t=f/n*math.tau; sw=math.sin(t); sw2=math.sin(t-.9); step=.62; Y=-.3-.3*math.cos(t) # one heel up: caught between two steps
    # boots, one after the other: the back one shows its sole
    for sg in(1,-1):
        q=step*sg; lift=max(0,q)*3.6; x=50+sg*4; s.limb([(x,108),(x+sg*.2,123-lift)],[3.2,2.4],BT); s.shape([(x-2.6,120-lift),(x+2.6,120-lift),(x+3,128-lift),(x+2.3,131-lift*1.2),(x-2.3,131-lift*1.2),(x-3,128-lift)],BT,R=3); m=s.last; q>.35 and s.ink([(x-1.8,129-lift),(x+1.8,129-lift)],BT[3],1,m)
    # her gown under it
    s.shape([(38,96),(62,96),(66+sw*1.4,114),(66+sw*1.6,121),(58+sw,123.6),(50+sw*1.6,122),(42+sw,124),(34+sw*1.6,121),(34.6+sw*1.2,113)],BC.GOW,R=9,bias=-.2); m=s.last; [s.ink([(x,98),((x*2-50)*.5+25+sw*.6,110),(x*1.3-15+sw*1.2,122)],BC.GOW[0],1,m) for x in(41,46,54,59)]
    # the arm with the lantern goes out to the side
    s.pose(0,Y); s.limb([(60,37),(70,49),(81,56)],[4.8,4.,3.],BC.GOW); s.shape([(75,50.6),(82,52.4),(85,57),(84,68+sw*.6),(79.6,78+sw,1),(74,68),(71.6,58)],BC.GOW,R=6); m=s.last; s.ink([(81.4,52.6),(84,57),(82,63)],BC.GLD[2],1.4,m); s.ink([(77,56),(78.6,74+sw)],BC.GOW[1],1,m); s.ink([(80,58),(80.6,70+sw)],BC.GOW[3],1,m)
    s.ball(86,57,2.7,2.3,SKN,rot=20); [s.limb([(86.4,56+j*1.3),(90,57+j*1.2)],[1.,.9],SKN) for j in range(3)]
    # the cloak: off both shoulders, long, wide at the hem, and the wind in it
    a,b=sw*3.4,sw2*4.4
    s.shape([(43,28),(50,26),(57,28),(63,33.6),(65.4,46),(66.6,64),(69+a*.4,86),(74+a*.8,106),(77+a,114.6,1),(71+b*.6,117.6),(64+b*.9,114),(57+a*.8,118),(49+b*.7,115),(41+a*.8,118.4),(33+b*.8,114.4),(26+a*.9,117),(20+a,112,1),(25+a*.7,100),(30+a*.3,82),(33.4,62),(35,46),(37,33.6)],CLK,R=20,cuts=(.05,.42,.80)); m=s.last
    for x0,x1,c,w in((42,28,0,1.8),(46,39,1,1.5),(50,49,0,1.6),(54,58,1,1.4),(57,65,0,1.8),(60.4,72,1,1.5),(39,23.6,1,1.4)): s.ink([(x0,38),((x0*.62+x1*.38)+sw*.5,74),(x1+a*.8,114.6)],CLK[c],w,m,taper=0)
    for x0,x1 in((44,34),(52,53.4),(58.8,68.6),(40.4,26)): s.ink([(x0,44),((x0*.62+x1*.38)+sw*.5,76),(x1+a*.8,113)],CLK[3],1,m)
    s.ink([(20.6+a,110.6),(26+a*.9,115.2),(33+b*.8,112.8),(41+a*.8,116.6),(49+b*.7,113.2),(57+a*.8,116.2),(64+b*.9,112.2),(71+b*.6,115.8),(76.4+a,113)],BC.GLD[1],1.2,m)
    # its hood, down
    s.shape([(40,30),(45,26),(50,25),(55,26),(60,30),(59.6,37),(55,43),(50,45.6),(45,43),(40.4,37)],CLK,R=6,cuts=(-.05,.34,.8)); m=s.last; s.ink([(42.6,32),(46.4,39),(50,41),(53.6,39),(57.4,32)],CLK[0],1.3,m)
    # one small bag, on a strap across her
    s.limb([(58.6,31),(48,50),(37,70)],[1.5,1.5,1.5],BAG); s.shape([(27.6,68),(38,67),(41.4,72),(40.6,83),(34,85.4),(27,83),(25.4,74)],BAG,R=6); m=s.last; s.shape([(26.8,68.6),(38.4,67.6),(41,73.4),(34,78.4),(26.2,75.4)],BAG,R=5,bias=.2); s.ball(34,77,1.4,1.4,BC.GLD)
    # her neck and head, and all that hair
    s.limb([(50,21),(50,28)],[3.,3.4],SKN,bias=-.3)
    for sg in(-1,1): s.shape([(50+sg*6.8,13.6),(50+sg*13.2,9.6,1),(50+sg*11,14.6),(50+sg*7,17.6)],SKN,R=2.4)
    HA=pal('382030','6c4434','946440','bc8c5c','e4c08c'); s.ball(50,12.4,8.8,10,HA); h=sw2*2.6; h2=math.sin(t-1.7)*4.6
    LK=[([(56,14),(59.4,28),(57.6+h*.4,42),(61+h,56),(58.6+h2,70)],[3.6,4.6,4.4,3.6,.4]),([(44,14),(40.6,28),(42.6+h*.4,42),(39+h,56),(42+h2,71)],[3.6,4.6,4.4,3.6,.4]),([(53,12),(55.6,28),(53+h*.4,44),(56+h,58),(53+h2,75)],[4,5,4.8,3.8,.4]),([(47,12),(44.6,28),(47.4+h*.4,44),(44+h,59),(47.4+h2,74)],[4,5,4.8,3.8,.4]),([(50,10),(50.4,28),(49+h*.4,44),(51+h,60),(49.4+h2,79)],[4,5,4.6,3.6,.4])]
    for P,w in LK:
        s.limb(P,w,HA,cuts=(-.1,.28,.84),inner=HA[1]); m=s.last
        for o,c in((-.45,1),(.15,3),(.6,1)): s.ink([(x+o*w[min(j,3)],y) for j,(x,y) in enumerate(P)],HA[c],1,m)
    s.shape([(41.4,11),(43.4,5),(50,2.2),(56.6,5),(58.6,11),(58.4,19),(55,24),(50,25.6),(45,24),(41.6,19)],HA,R=8,cuts=(-.1,.26,.84)); m=s.last
    for x0,x1,c in((47,43.4,1),(53,56.6,1),(50,50,1),(48.6,46.6,3),(51.6,53.6,3)): s.ink([(50+(x0-50)*.4,3),(x0,11),(x1,22)],HA[c],1,m)
    for sg in(-1,1): s.limb([(50+sg*8,11),(50+sg*6.4,18),(50,22.4)],[1.5,1.7,1.5],HA) # two plaits, meeting in a clasp
    s.ball(50,22.4,2.3,1.9,BC.GLD)
    for q in([(41,17),(37.4,26+h),(38.6+h,35)],[(59,16),(62.4,25-h),(61+h,33)]): s.ink(q,HA[2],1)
    s.pose()
    # the lantern hangs from her hand and swings
    an=sw*7; s.pose(0,Y,an,90,58); lamp(s,LAN[0]-1,LAN[1]-4); c=s.xf((LAN[0]-1,LAN[1])); s.pose(); tip=((c[0]+O[0]/K)*K,(c[1]+O[1]/K)*K)
    light(s,tip); return s,tip
def lamp(s,x,y):
    IR=pal('0c1024','28304c','4c5878','8c98b0'); s.ink([(x,59),(x,y-9)],IR[2],1.4); s.ink([(x-3.6,y-7),(x-2.6,y-11.4),(x,y-12.6),(x+2.6,y-11.4),(x+3.6,y-7)],IR[2],1.4)
    s.shape([(x-4.6,y-6),(x+4.6,y-6),(x+5.6,y+7),(x-5.6,y+7)],pal('f08c3c','fcc45c','fff0a8','ffffff'),R=6,line=False); s.shape([(x-6.4,y-4.6),(x-4,y-8.6),(x+4,y-8.6),(x+6.4,y-4.6)],IR,R=3); s.shape([(x-6.6,y+6),(x+6.6,y+6),(x+6,y+9.4),(x-6,y+9.4)],IR,R=3)
    for q in(-5.4,0,5.4): s.ink([(x+q*.86,y-5),(x+q,y+6.4)],IR[0],1.2)
def light(s,tip):
    """everything turned to the lantern is warm, and the rest is as blue as the road"""
    a=s.a[...,3]>0; X,Y_=tip; dx,dy=s.xx-X,s.yy-Y_; d=np.hypot(dx,dy); far=np.clip(1-d/190,0,1); lum=s.a[...,:3].astype(float).max(2); near=d<17
    k=a&~near; s.a[k,:3]=np.clip(s.a[k,:3]*np.array((.66,.72,.95)),0,255).astype(np.uint8)
    side=(s.xx-(FX-4))/60 # what faces it, and only that: whole patches, with dots where they turn
    for at,mul,add in((.34,(1.42,1.06,.74),(16,2,0)),(.58,(1.20,1.02,.80),(18,6,0))): m=k&(np.clip((far*.8+np.clip(side,-.6,.5)*.42-at)/.16+.5,0,1)>s.B)&(lum>40); s.a[m,:3]=np.clip(s.a[m,:3]*np.array(mul)+add,0,255).astype(np.uint8)
    e=a&~near; r=e&~np.roll(e,-2,1); r&=np.roll(e,1,1); m=r&(s.xx<X)&(d<150)&(s.xx>FX-10); s.a[m,:3]=hx('fcc070'); l=e&~np.roll(e,2,1)&np.roll(e,-1,1)&(s.xx<FX-6); s.a[l&(s.B<.7),:3]=hx('5c7cb4')
def lit(tip,b):
    """its light on the road and the grass by it"""
    s=pane(); xx,yy=s.xx,s.yy; X,Y_=tip; d=np.hypot((xx-X+18)/150,(yy-(FY-2))/54); g=np.clip(1-d,0,1); m=(g**1.1*1.0>s.B)&(yy>268); B=b.a.astype(float); C=np.clip(B[...,:3]*np.array((2.5,1.62,.82))+(38,16,0),0,255).astype(np.uint8); s.a[m]=np.concatenate([C[m],np.full((int(m.sum()),1),255,np.uint8)],1)
    # her own shadow, going away from it
    sh=ellm(s,FX-30,FY+1,46,5.6)&(s.B<.72); s.a[sh]=(*hx('0c1836'),255); return s
if __name__=='__main__':
    b=back(); g,t=fig(int(sys.argv[1]) if len(sys.argv)>1 else 0); p=pane(); p.glow(*t,90,'8c5c50',.42); p.glow(*t,46,'e89c50',.6); look([b,trees(),lit(t,b),g,p] if 0 else [b,trees(),lit(t,b),p,g],to='/tmp/fx.png')
