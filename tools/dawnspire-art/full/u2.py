# the cure, picture 2: asleep, and somebody keeping watch
from sky import *
SUN=(196,178); K=1.12; OX,OY=250,318
def back():
    s=pane(); dawn(s,250,SUN); rays(s,SUN,13,.42); [puff(s,x,y,w,h,sd,['b8a4d4','e4bccc','fcd8bc','fff4d8']) for x,y,w,h,sd in((340,80,150,20,3),(90,62,130,17,8),(420,128,100,11,5))]; sunball(s,SUN,18)
    hill(s,206,8,3,['8c90c8','aca8d0','d4b8c8','f8d4b8']); hill(s,228,9,8,['6484a8','84a4b0','b0c0a8','f0dca8'],trees=12,tc=('54749c','6c8ca4','94acac','ccc8a8')); hill(s,250,7,4,['24584c','34784c','58a050','98c45c','e4e480'],.012); s.glow(SUN[0],SUN[1],130,'fff0c8',.24)
    blades(s,('24584c','34784c','58a050','98c45c','b8d868'),620,262,446,flower=.07,h=(6,12)); return s
def sleeper(f=0,n=6):
    """on her side in the grass, in her own dress. The grass has gone flat under her"""
    s=pane(); b=.5+.5*math.sin(f/n*math.tau); k=ellm(s,330,378,170,34)&(s.B<.7); s.a[k]=(*hx('1c4840'),255)
    p=pane(k=K,o=(OX/K,OY/K)); GW=BC.GOW
    # all her hair, spread out where she put her head down
    for i,(P,w) in enumerate((([(-4,20),(-34,30),(-62,28),(-84,40)],9),([(4,34),(-24,48),(-54,52),(-78,66)],10),([(10,44),(-10,62),(-38,70),(-58,86)],9),([(-6,8),(-38,10),(-64,2),(-88,8)],8),([(20,50),(8,70),(-14,84),(-28,100)],8))):
        p.limb(P,[w,w*1.05,w*.8,.6],HB,cuts=(-.05,.34,.9)); m=p.last; [p.ink([(x+dx,y+dy) for x,y in P],HB[c],1.3,m) for dx,dy,c in((-2,-3,1),(3,3,1),(0,-6,3))]
    # body going away to the right, from under her chin
    X=-46; q0=p.o; p.o=(q0[0]+X,q0[1]+6)
    p.limb([(40,34),(64,42)],[8.8,11],SKB,cuts=CS)
    p.shape([(54,26-b*1.4),(76,17-b*2),(104,20-b*1.6),(130,29),(156,25),(186,30),(224,44),(256,58),(250,72),(214,76),(168,78),(120,76),(84,74),(60,66),(50,48)],GW,R=22,cuts=(-.04,.42,.86)); m=p.last
    for P,c,z in(([(112,24),(108,44),(116,72)],0,2.2),([(150,28),(168,48),(172,76)],1,2.),([(178,32),(206,52),(214,74)],1,2.),([(134,30),(140,52),(138,76)],1,1.7),([(204,40),(232,58),(244,70)],0,1.8),([(160,30),(188,46),(200,60)],3,1.5)): p.ink(P,GW[c],z,m)
    p.ink([(56,30-b),(62,44),(62,62)],BC.GLD[2],2.6,m); p.shape([(106,22-b),(114,24-b),(118,48),(120,75),(110,75),(106,48)],BC.GLD,R=3,clip=m)
    # her near arm, bent, with her hand by her face
    p.limb([(74,46-b),(84,68),(60,80)],[10,10,8],GW); m=p.last; p.ink([(78,56),(82,66)],GW[1],1.6,m); p.shape([(76,62),(90,72),(82,90),(62,100),(46,92),(48,78),(58,70)],GW,R=9); m=p.last; p.ink([(48,80),(47,91),(60,97.6)],BC.GLD[2],2.4,m); p.limb([(50,82),(38,76),(30,69)],[5.4,5,4.4],SKB,cuts=CS); [p.limb([(32-j*1.4,66+j*3.6),(23-j*1.2,62+j*3.6)],[2.5,2],SKB,cuts=CS) for j in range(4)]
    p.o=q0
    head(p,'sleep','sleep',(0,0),-62,0,wild=1,ear=1); p.outline('241828'); over(s,p); return s
def front(f,n=6):
    s=pane(); blades(s,('1c4c40','2c6c48','4c9450','84bc58'),210,398,452,f,n,sd=9,h=(9,20),flower=.08); blades(s,('2c6c48','4c9450','84bc58','c0dc6c'),34,372,392,f,n,sd=12,x0=150,x1=460,h=(7,13)); return s
def watcher(who,f=0,n=6): s=seated(who,1.12,290,160,f,n,-4); return s.outline('2c1c28')
def torch():
    """out, and lying in the grass where it was put down"""
    s=pane(); s.limb([(352,282),(382,270)],[2.6,3],pal('2c1820','6c4030','a87040','e0a860')); s.limb([(378,271.6),(388,267.6)],[4.4,4.8],pal('141018','2c2430','4c4050','706078')); return s.outline('2c1c28')
def scrap(f,n=10):
    """the last of it"""
    s=pane(); t=f/n; R=random.Random(4)
    for i in range(int(26*(1-t*.6))): x=236+t*96+R.uniform(-1,1)*(10+34*t); y=292-t*120+R.uniform(-1,1)*(8+22*t); r=max(1,int(4*(1-t)*R.random()+.6)); s.a[max(0,int(y)):int(y)+r,int(x):int(x)+r+(i%2)]=(*hx('0c0a18'),255)
    return s
if __name__=='__main__': look([back(),torch(),watcher('her' if len(sys.argv)<2 else sys.argv[1]),sleeper(),front(0),scrap(4)],to='/tmp/fx.png')
