# the demon princess, full size, first stage: her own gown, torn into wings, shut round her
import sys; sys.path.insert(0,'/home/claude/work/map/comic')
from base import *
BLK=pal('04030a','0f0b1c','1c1530','2e2349','463763','6c5c90'); LIN=pal('06141c','0c2c38','14505a','22807e','48b8a4'); PALE=pal('4c3048','8c6c84','c8b0b8','ece0dc','fffaf4'); HA=pal('24141c','5c3828','94643c','c4945c','ecc890'); GO=pal('5c3c18','a87428','e0b048','fce890'); HORN=pal('08060c','1c1420','382838','60485c','a08898')
CB=(-.10,.26,.62,.88)
def demon(ph=0,stage=1,jaw=0,W=236,H=242):
    c=Clay(W,H,0,16); cx=118; w=math.sin(ph*math.tau); u=lambda k=1:w*k
    # ---- the backs of the wings, up behind her shoulders
    def wing(s,back):
        X=lambda x:cx+s*(x-cx) if s>0 else cx-(x-cx)
        M=lambda P:[(X(p[0]),*p[1:]) for p in P]
        if back:
            c.shape(M([(132,96),(140,72),(160,44),(182,22),(206,6-u(1),1),(212,30),(222,48,1),(220,76),(230,100,1),(222,122),(228,150,1),(206,140),(176,128),(150,118)]),BLK,R=16,cuts=CB,bias=-.12)
            for a,b in(((206,8),(222,50)),((198,18),(226,102)),((186,32),(222,146))): c.ink([(X(a[0]),a[1]),(X((a[0]+b[0])/2-4),(a[1]+b[1])/2),(X(b[0]),b[1])],BLK[0],1.6); c.ink([(X(a[0]-2),a[1]+2),(X((a[0]+b[0])/2-7),(a[1]+b[1])/2),(X(b[0]-4),b[1]-2)],BLK[4])
        else: # and the fronts, shut round her like a cloak
            o=(0 if s>0 else 5)
            P=M([(204,8-u(1),1),(212,46),(216,92),(212,136),(214,176),(208,214,1),(198,196),(188,220,1),(178,198),(166,223,1),(156,200),(146,220,1),(136,198),(124-o,222,1),(114-o,196),(106-o,176,1),(110-o,160),(118-o,142),(130,122),(146,100),(162,74),(182,38)])
            c.shape(P,BLK,R=30,cuts=CB); m=c.last
            for a,b,k in(((200,20),(188,218),6),((196,28),(166,220),2),((190,38),(146,217),-4),((184,48),(126-o,216),-10),((205,24),(206,208),7)): # folds, all hanging from one point
                p=[(X(a[0]),a[1]),(X((a[0]+b[0])/2+k+u(1)),(a[1]+b[1])/2),(X(b[0]),b[1])]; c.ink(p,BLK[0],2,m); c.ink([(q[0]-2*s if s>0 else q[0]-2,q[1]) for q in p],BLK[4],1,m)
            # what's left of the gown's own colour, on the edge that's turned in
            E=M([(204,8-u(1),1),(182,38),(162,74),(146,100),(130,122),(118-o,142),(110-o,160),(106-o,176,1),(114-o,170),(122-o,154),(134,134),(150,112),(166,86),(184,54),(200,26)]); c.shape(E,LIN,R=5,cuts=(-.05,.3,.7)); c.ink([(X(200),14),(X(180),44),(X(160),78),(X(144),103),(X(128),125),(X(115-o),146),(X(108-o),166)],GO[2],1.6,c.last)
            for x,y,l in((196,18,5),(170,64,7),(150,96,6),(131,124,7),(112-o,156,5)): c.shape([(X(x-2),y-1),(X(x+3),y),(X(x+1),y+l*1.4,1)],GO,R=2,line=False) # the trim's come away in places
            for x,y,h in((176,120,20),(194,150,24),(158,164,22),(136,180,18),(202,84,16)): c.shape([(X(x),y,1),(X(x+3.4),y+h*.45),(X(x+1),y+h,1),(X(x-2.6),y+h*.5)],pal('07060f','07060f','0c1c28'),R=2) # tears, and nothing behind them
    wing(-1,True); wing(1,True)
    # ---- hair behind, coming apart at the ends as it goes up and out
    for s,P in ((-1,[(100,44),(84,56),(66,60),(46,42+u(2)),(30,38+u(3),1),(46,54),(62,68),(50,76+u(2)),(38,74+u(3),1),(60,86),(76,92),(70,108),(60,122,1),(82,114),(94,100),(104,80)]),(1,[(136,44),(152,56),(170,60),(190,40-u(2)),(206,38-u(3),1),(190,54),(174,68),(186,76-u(2)),(198,76-u(3),1),(176,86),(160,92),(166,108),(176,124,1),(154,114),(142,100),(132,80)])): c.shape(P,HA,R=10,cuts=(.05,.42,.9),bias=-.1)
    for q in ([(98,56),(72,62),(40,42)],[(98,66),(76,78),(46,76)],[(138,56),(164,62),(196,42)],[(138,66),(160,78),(190,76)]): c.ink(q,HA[0]); 
    # ---- her: neck, shoulders, the top of the gown
    c.shape([(96,86),(104,78),(118,81),(132,78),(140,86),(146,104),(142,130),(118,150),(94,130),(90,104)],LIN,R=14,cuts=(-.05,.4,.84)); g=c.last; c.ink([(118,92),(118,146)],LIN[1],1.4,g); [c.ink([(112,q),(124,q+3)],GO[1],1,g) for q in(98,106,114,122)]
    c.shape([(110,62),(126,62),(126,76),(132,82),(118,90),(104,82),(110,76)],PALE,R=6,cuts=(.05,.45,.95)); c.ink([(113,70),(112,80)],PALE[1]); c.ink([(123,70),(124,80)],PALE[1]); c.shape([(108,60),(128,60),(125,72),(118,76),(111,72)],pal('4c3048','6c4c64'),line=False,clip=c.last) # too long a neck
    c.shape([(92,87),(103,79),(109,86),(118,91),(127,86),(133,79),(144,87),(131,93),(118,98),(105,93)],GO,R=3)
    wing(-1,False); wing(1,False)
    # ---- her arms: out from under the wings, bare, thin, and much too long, holding them shut from outside
    for s in(-1,1):
        X=lambda x:cx+s*x; dy=(0 if s>0 else 14)+u(.6); dx=0 if s>0 else -8; T=lambda q:(X(q[0]+dx),q[1]+dy)
        c.limb([T(q) for q in((12,94),(30,99),(46,108),(58,122))],[5.4,4.2,4.6,3],PALE,cuts=(-.05,.35,.92)); m=c.last; c.ink([T(q) for q in((24,100),(40,107),(53,119))],PALE[2],1,m)
        c.shape([T(q) for q in((4,86),(14,84),(22,88),(30,91),(35,94),(33,99),(36,106,1),(29,105),(27,115,1),(21,107),(16,117,1),(11,107),(4,104))],LIN,R=8,cuts=(-.05,.35,.84)); m=c.last # what's left of a wide sleeve
        c.ink([T(q) for q in((10,92),(20,95),(29,99))],LIN[1],1,m); c.ink([T(q) for q in((33,93),(32,99),(34,103))],GO[2],1.6,m)
        c.shape([T(q) for q in((54,117),(61,116),(67,122),(69,131),(64,137),(56,135),(53,126))],PALE,R=6,cuts=(-.05,.35,.92))
        for a,b,e in(((66,122),(78,124),(88,139)),((67,128),(77,135),(83,155)),((64,133),(70,145),(72,167)),((58,133),(60,147),(57,169))):
            a,b,e=T(a),T(b),T(e); d=(e[0]-b[0],e[1]-b[1]); n=math.hypot(*d); d=(d[0]/n,d[1]/n)
            c.limb([a,b,((b[0]+e[0])/2+s*1.8,(b[1]+e[1])/2-1),e],[3.1,2.8,2.2,1.6],PALE,cuts=(-.05,.35,.92)); c.ink([(b[0]-d[1]*1.6,b[1]+d[0]*1.6),(b[0]+d[1]*1.6,b[1]-d[0]*1.6)],PALE[2])
            c.shape([(e[0]-d[1]*2.1,e[1]+d[0]*2.1),(e[0]+d[1]*2.1,e[1]-d[0]*2.1),(e[0]+d[0]*10,e[1]+d[1]*10+2,1)],HORN,R=2,cuts=(.0,.5))
    # ---- horns, out of the parting, black, and cracked
    for s in(-1,1):
        X=lambda x:cx+s*x; c.shape([(X(4),25),(X(8),14),(X(19),5),(X(33),1),(X(43),-3),(X(48),-14,1),(X(55),-2),(X(51),11),(X(38),18),(X(26),23),(X(17),33)],HORN,R=8,cuts=(-.05,.35,.8)) ; m=c.last
        for t in((14,14,18,25),(24,7,27,22),(34,2,38,18),(44,-3,53,6)): c.ink([(X(t[0]),t[1]),(X((t[0]+t[2])/2+2),(t[1]+t[3])/2),(X(t[2]),t[3])],HORN[0],1,m)
        for q in([(9,24),(15,18),(18,20),(25,12)],[(31,13),(37,8),(42,10),(48,-1)]): c.ink([(X(a),b) for a,b in q],'ff7a2c',1,m)
    # ---- the face: hers, and quite still
    x,y=cx,46
    c.shape([(x-13,y-14),(x-14.6,y),(x-12.4,y+9),(x-6.4-jaw*2,y+17+jaw*12),(x,y+21.4+jaw*16),(x+6.4+jaw*2,y+17+jaw*12),(x+12.4,y+9),(x+14.6,y),(x+13,y-14),(x,y-18)],PALE,R=12,cuts=(-.25,.12,.94)); f=c.last
    c.shape([(x-16,y-14),(x-15,y+6),(x-9,y+2),(x-5,y-4),(x,y-5),(x+5,y-4),(x+9,y+2),(x+15,y+6),(x+16,y-14)],pal('6c4c64','8c6c84'),line=False,clip=f)
    for s in(-1,1): # sockets, gone dark, and what's burning in them
        c.shape([(x+s*2.4,y+3),(x+s*5,y-2),(x+s*10.4,y-3),(x+s*13,y+1),(x+s*11,y+6.4),(x+s*5.6,y+7.4)],pal('140a18','2c1830'),R=4,line=False,clip=f)
        r=["....oyyo",".oyyWWWy","oyWWWWyo",".oyyyyo.","..ooo..."] if s>0 else ["oyyo....","yWWWyyo.","oyWWWWyo",".oyyyyo.","...ooo.."]; c.cells(r,x+(4 if s>0 else -12),y-1,dict(y='ffc83c',W='fffbe0',o='f0641c'))
        for j in range(15): c.dot(int(x+s*(7.6+(j>6)*.6+(j>11)*.6)),int(c.o[1]+y+6+j),'140a18' if j<13 else '3c2438',f) # what it's run down her face
    c.cells(["k..k"],x-2,y+11,dict(k='8c6c84')); J=jaw*15+2.2 # the mouth goes all the way back to the hinge, and it's never quite shut
    c.shape([(x-13,y+8.4),(x-8,y+12.4),(x,y+13.6),(x+8,y+12.4),(x+13,y+8.4),(x+9,y+13+J*.72),(x,y+13.6+J),(x-9,y+13+J*.72)],pal('1c0a18','0a040c'),line=False,clip=f); mo=c.last
    for q in range(-11,12,2): # needles, up and down
        yt=13.6-abs(q/12)**2*4.4; yb=13.6+J-abs(q/12)**2*(4.4+J*.3); h=1+jaw*(4 if q%4 else 2.6)
        for v in range(int(round(h))): c.dot(int(c.o[0]+x+q),int(round(c.o[1]+y+yt+v)),'ece0dc',f)
        if jaw>.3:
            for v in range(int(round(h))): c.dot(int(c.o[0]+x+q+1),int(round(c.o[1]+y+yb-v)),'c8b0b8',f)
    yy,xx=np.mgrid[0:c.h,0:c.w]; B=np.tile(B4,(c.h//4+1,c.w//4+1))[:c.h,:c.w]
    for s in(-1,1): d=np.hypot(xx-(x+s*8),(yy-c.o[1]-(y+4))*1.1)/11; k=f&((1-d)*.8>B)&(c.a[...,0]>120)&(c.a[...,1]>90); c.a[k,:3]=hx('f0a070')
    # ---- her own hair over it, parted in the middle, the way she always has it
    for s in(-1,1):
        X=lambda a:x+s*a; c.shape([(X(0),y-22),(X(9),y-21),(X(16),y-13),(X(18.6),y),(X(18),y+16),(X(24),y+34),(X(27),y+48),(X(23+u(1)),y+68,1),(X(18),y+52),(X(13),y+38),(X(11.4),y+20),(X(13.4),y+6),(X(11),y-4),(X(5),y-10),(X(0),y-12)],HA,R=8,cuts=(-.05,.36,.88)); m=c.last; c.ink([(X(2),y-20),(X(10),y-13),(X(15.4),y),(X(15),y+20),(X(20),y+40),(X(22),y+58)],HA[1],1,m); c.ink([(X(4),y-19),(X(13),y-13),(X(17),y+2)],HA[1],1,m)
    c.ink([(x,y-22),(x,y-11)],HA[0])
    # the pin she always wears. It's the only thing on her that hasn't changed
    c.cells(["..y..",".yYy.","yYWYy",".yYy.","..y.."],x-18,y-8,dict(y='f8b83c',Y='fce890',W='ffffff'))
    c.outline('04030a'); return c
def sheet(jaw=0):
    from tall1 import small; import tower5
    W,H=360,262; s=Pane(W,H); xx,yy=s.xx,s.yy; HZ=150
    s.tone(yy<H,np.clip(yy/HZ,0,1)**1.3,['05061a','0a0c2c','121640','1e1e54','34286c','5c3c80'],1.2); s.stars(150,110,seed=12)
    s.glow(40,86,60,'8c5c88',.5); s.glow(40,86,34,'f0a868',.7); tower(s,40,170,66,9,lit=1); s.glow(40,82,9,'fffbe0',1.)
    for f,p,sd in((lambda x:HZ-6*np.sin(x*.02+1)-3*np.sin(x*.05),['0a1030','121a44','1c2658'],2),(lambda x:HZ+18-7*np.sin(x*.016+2.4),['081428','0e2038','162e4a'],5)): y0=f(xx); m=yy>=y0; s.tone(m,np.clip(.9-(yy-y0)/30+(vnoise(xx/9,yy/3,sd)-.5)*.4,0,1),p)
    y0=196+3*np.sin(xx*.02); m=yy>=y0; s.tone(m,np.clip(.55-(yy-y0)/90+(vnoise(xx/14,yy/5,7)-.5)*.6,0,1),['07101e','0c1c2c','14303c','1c4448']); R=random.Random(3)
    for i in range(150): x,y=R.uniform(0,W),R.uniform(200,H); [s.dot(int(x+a),int(y+b),'245050') for a,b in((0,0),(-1,-1),(1,-1),(0,-2))]
    cx=232 # the dark she stands in, in dots
    d=np.hypot((xx-cx)/150,(yy-118)/128); k=(1-d)*1.25>s.B; s.mixdots(k,'04030e',.62); d=np.hypot((xx-cx)/122,(yy-236)/16); k=(1-d)*1.6>s.B; s.a[k]=(*hx('04030c'),255)
    c=demon(jaw=jaw); b=Image.fromarray(s.a); b.alpha_composite(c.im(),(cx-118,2)); s.a[...]=np.asarray(b)
    # smoke off her hem and her horns: dots, going up in steps
    R=random.Random(8)
    for i in range(46): x=cx+R.uniform(-104,104); y=R.uniform(206,240); r=R.uniform(5,15); s.mixdots(((1-np.hypot(xx-x,(yy-y)*1.8)/r)*.9>s.B),'0a0816',.85)
    small(s,74,238,'her',0,'idle')
    # torch: a small round of light, and it leans away from her
    s.shadow(74,239,13,3)
    return s
if __name__=='__main__':
    for j,n in((0,''),(1,'-open')): sheet(j).im().convert('RGB').resize((360*4,262*4),0).save(f'/tmp/demon{n}.png')
