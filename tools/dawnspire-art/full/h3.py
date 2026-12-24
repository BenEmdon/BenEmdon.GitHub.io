# home, picture 3: the kitchen table. Her mother isn't letting go
from folk import *
import h2
K=1.02; Y0=196; BX,QX,KX=240,178,312
def back():
    s=pane(); xx,yy=s.xx,s.yy; L=np.clip(1-np.abs(xx-(120+yy*.62))/170,0,1)
    s.tone(yy<H,np.clip(.42+(vnoise(xx/22,yy/16,3)-.5)*.16+L*.34-(yy/H)*.1,0,1),['7c5c50','a88468','ccaa84','e8cca0','f8e8c4'],1.); r=np.floor(yy/18); q=(xx+(r%2)*20)/40; e=vnoise(np.floor(q)*2.3,r*3.1,6)>.72; s.mixdots(e&(((yy%18)<1.3)|(q%1<.035)),'a07c60',.5) # bricks where the plaster's gone
    # window: small panes, morning, and a geranium
    x0,x1,y0,y1=44,132,44,142; m=(xx>=x0-8)&(xx<x1+8)&(yy>=y0-8)&(yy<y1+10); s.tone(m,np.clip(.7-(yy-y0)/200,0,1),['5c3c2c','8c6040','b88858','dcb47c'],.8); m=(xx>=x0)&(xx<x1)&(yy>=y0)&(yy<y1); s.tone(m,np.clip((yy-y0)/90,0,1),['8cc8ec','b8e0f4','e8f4ec','fff4cc'],1.); g=m&(yy>y1-24+4*np.sin(xx/9)); s.tone(g,np.clip(.4+(vnoise(xx/5,yy/3,3)-.5),0,1),['58a458','84c45c','b8e070']); s.a[m&(((xx-x0)%30<3)|((yy-y0)%34<3))]=(*hx('8c6040'),255)
    s.shape([(74,128),(102,128),(98,148),(78,148)],pal('7c3424','b85838','e08858'),R=5); R=random.Random(2); [s.ball(88+R.uniform(-15,15),118+R.uniform(-10,8),4.6,4,pal('2c6c3c','4c9848','84c460')) for _ in range(12)]; [s.ball(88+R.uniform(-14,14),111+R.uniform(-8,6),2.8,2.6,pal('a02838','e04c50','fc8c80')) for _ in range(8)]
    # a shelf, with things on it, and pans under it
    s.a[(xx>=176)&(yy>=78)&(yy<86)]=(*hx('8c5c3c'),255); s.a[(xx>=176)&(yy>=78)&(yy<80)]=(*hx('c89460'),255); s.a[(xx>=176)&(yy>=85)&(yy<87)]=(*hx('4c2c24'),255)
    for x,w,h,p in((198,11,20,'5474dc'),(226,8,14,'e4dcc8'),(250,13,17,'c8784c'),(282,9,23,'78a868'),(308,12,14,'ecdcb8'),(338,8,19,'d8b048'),(364,12,18,'7c8cc8'),(396,9,13,'d06c58'),(424,12,21,'e8dcc4'),(456,10,16,'78a0a8')): c=np.array(hx(p)); P=['%02x%02x%02x'%tuple(np.clip(c*v,0,255).astype(int)) for v in(.45,.75,1.,1.22)]; s.shape([(x-w,78),(x-w*1.04,78-h*.6),(x-w*.62,78-h),(x+w*.62,78-h),(x+w*1.04,78-h*.6),(x+w,78)],pal(*P),R=5); s.ball(x,78-h-1.6,w*.52,2.6,pal('5c3c2c','8c6040','c89460'))
    for x,r_ in((206,13),(262,10),(330,14),(384,11),(440,13)): s.ink([(x,86),(x,100)],'4c2c24',1.6); s.ball(x,102+r_,r_,r_,pal('5c2c1c','a0542c','d88444','fcc484')); s.ball(x,102+r_,r_*.72,r_*.72,pal('5c2c1c','8c4424','bc6c38','e09c5c'))
    k=(np.clip(1-np.abs(xx-(96+yy*.62))/62,0,1)*.42*(np.sin((xx-yy*.62)/11)>-.5)>s.B)&(yy>60); s.mixdots(k,'fff4cc',.5); return s
def table():
    s=pane(); xx,yy=s.xx,s.yy; y0=344; m=yy>=y0; g=vnoise(xx/40,yy/3.4,5)*.6+vnoise(xx/13,yy/2.,8)*.4; s.tone(m,np.clip(.52+(g-.5)*.6+np.clip(1-np.abs(xx-300)/160,0,1)*.24-(yy-y0)/300,0,1),['6c3c28','945838','bc7c4c','dca468','f4cc90'],1.); s.a[m&(yy<y0+2)]=(*hx('fcdca8'),255); s.a[m&(np.abs((yy-y0)%33-32)<1)]=(*hx('6c3c28'),255)
    def bowl(x,y,w,p,f): s.a[ellm(s,x+3,y+13,w*1.05,5)&(s.B<.7)]=(*hx('6c3c28'),255); s.shape([(x-w,y),(x+w,y),(x+w*.66,y+13),(x-w*.66,y+13)],pal(*p),R=6); s.ball(x,y,w,4.6,pal(*p)); s.ball(x,y+.4,w*.84,3.4,pal(*f))
    P1=('8c6c74','c8b0b0','ecdcd0','fbf4e8'); P2=('1c2c84','2c48b8','5474dc','a8c4f8'); bowl(186,372,15,P2,('8c4c24','c87c38','ecb060')); bowl(302,374,15,P1,('8c4c24','c87c38','ecb060'))
    # bread, and it is still warm
    s.a[ellm(s,243,396,46,9)&(s.B<.7)]=(*hx('6c3c28'),255); s.ball(243,391,42,9,pal('5c3c2c','8c6040','b88858','dcb47c')); s.shape([(208,386),(212,372),(226,364),(244,361),(262,364),(275,372),(279,386),(262,392),(226,392)],pal('7c3c1c','b86c30','e09c50','f8cc84'),R=11,cuts=(-.04,.38,.84)); m=s.last; [s.ink([(x,367),(x+6,374),(x+7,382)],'f8e0ac',2.6,m) for x in(222,238,254)]; [s.ink([(x-2,367),(x+4,374),(x+5,382)],'8c4c24',1,m) for x in(222,238,254)]
    s.shape([(340,378),(356,378),(358,394),(338,394)],pal('8c1c2c','c83c44','f07468','fcb4a0'),R=5); s.shape([(338,373),(358,373),(358,380),(338,380)],pal('8c7c94','ece4e8','ffffff'),R=2); return s
def becalyn(f=0,mo='laugh',tilt=-4,sw=0):
    s=pane(k=K,o=(BX/K,Y0/K)); F.back_hair(s,sw,96); s.outline('241828'); t=pane(k=K,o=(BX/K,Y0/K)); t.limb([(4,30),(2,56)],[8.6,10.4],SKB,cuts=(-.2,.3,.97)); t.shape([(-32,66),(-24,55),(-8,50),(12,50),(26,55),(34,66),(20,78),(-20,78)],SKB,R=9,cuts=(-.4,-.05,.97)); t.shape([(-52,150),(-46,100),(-38,76),(-31,62),(-18,66),(2,70),(21,66),(32,62),(42,76),(50,100),(56,150)],BC.GOW,R=16); m=t.last; t.ink([(-32,63.6),(-18,67.6),(2,71.6),(21,67.6),(33,63.6)],BC.GLD[2],2.4,m); [t.ink(P,BC.GOW[1],1.7,m) for P in([(-32,84),(-34,112),(-32,146)],[(36,84),(38,112),(37,146)])]
    t.shape([(-34,20),(-28,34),(-24,56),(-27,76),(-34+sw,96,1),(-42+sw,90,1),(-43,68),(-39,42)],HB,R=6,cuts=(-.05,.34,.9)); m=t.last; [t.ink(P,HB[1],1.5,m) for P in([(-32,34),(-31,60),(-35+sw*.8,86)],[(-37,42),(-38,64),(-40+sw*.8,82)])]
    head(t,'happy',mo,(0,0),tilt,1,sw=sw,blush=.62); t.outline('241828'); over(s,t); return s
def mother(f=0,n=4,pat=0):
    """leaning in, one arm right round her"""
    w=.6*math.sin(f/n*math.tau); s=pane(k=K,o=((QX-6)/K,(Y0+6)/K)); s.shape([(-60,150),(-54,100),(-42,72),(-22,58),(18,58),(40,70),(54,98),(60,150)],BLUE,R=18,cuts=(-.04,.42,.86)); m=s.last; [s.ink(P,BLUE[1],1.7,m) for P in([(-38,84),(-40,120),(-36,148)],[(-12,80),(-12,146)])]; s.shape([(-30,72),(-22,55),(20,55),(30,72),(10,84),(-10,84)],FUR,R=7,cuts=(-.1,.4,.86)); m=s.last; [s.ink([(a,b),(a+1.2,b+4)],'2c2440',2,m) for a,b in((-20,66),(-8,74),(8,75),(20,67))]
    s.limb([(2,32),(1,56)],[8.4,9.6],SKO,cuts=(-.2,.3,.97)); q=pane(k=K,o=((QX-6)/K,(Y0+6)/K)); queen_hair(q); queen(q,'happy','smile',9+w,w); q.outline('241828'); s.outline('241828'); over(s,q); return s
def arm(pat=0):
    """and the hand on the far shoulder goes pat, pat"""
    s=pane(k=K,o=(BX/K,Y0/K)); d=(0,-2.4,-3.4,-1.)[pat%4]; s.limb([(-70,96),(-40,104),(-8,100),(14,92)],[13,12.4,11,9.6],BLUE,cuts=(-.04,.42,.86)); m=s.last; [s.ink(P,BLUE[z],1.6,m) for P,z in(([(-44,96),(-40,112)],1),([(-14,92),(-9,108)],1),([(-60,92),(-30,98),(0,94)],3))]; s.limb([(15,83),(20,99)],[4.6,4.6],FUR,cuts=(-.2,.3,.8)); s.ball(27,88+d*.5,8,7,SKO,rot=-20,cuts=CS)
    for j in range(4): s.limb([(30,83+j*3.6+d*.6),(37,80+j*3.8+d),(43-abs(j-1),81.6+j*4+d)],[3,2.8,2.2],SKO,cuts=CS)
    return s.outline('241828')
def father(f=0,n=4):
    w=.7*math.sin(f/n*math.tau); s=pane(k=K,o=(0,0)); s.o=((W-KX)/K,(Y0-2)/K); robe(s,.96); king(s,'happy',-3+w,(0,0),0,sw=w*2); s.outline('241828'); s.a[:]=s.a[:,::-1].copy(); return s
if __name__=='__main__': look([back(),father(),mother(),becalyn(),arm(),table(),h2.steam(2,x0=243,y0=358,w=.7,h=70),h2.steam(5,x0=186,y0=368,w=.36,h=50)],to='/tmp/fx.png')
