# The rest of the bosses: the Asker, the Two Kings, the Straw King, the Mill, the Bookwyrm, the Cellar Mother and what she lays. Same hand as newfoes.py.
from newfoes import *
from newboss import sheet
from boss3 import turn,still
ROCK=ramp('34222c','64424a','986850','c49060','e0b478','f4d8a0'); SANDY=ramp('b87838','f0b858','ffe08c','fff8d0'); WORN=ramp('1c3048','30587c','5488a4','94bcc0'); NOSEP=ramp('3c1c24','70383c','a45c50')
KROCK=ramp('241c34','483c5c','74688c','a498ac','ccc4c4','f0ecdc'); KGOLD=ramp('5c3010','a86c1c','e8b03c','ffe48c','fff8d0'); KBLUE=ramp('0c1c54','1c3c94','3c70dc','84b4f8','dcf0ff'); MOSS2=ramp('16301c','2c5a28','50882c','8cb83c','ccdc74')
SACK=ramp('40281c','74502c','a47c44','cca464','ecd098'); COATR=ramp('300818','6c1428','a82838','d85048','f48864'); WHEAT=ramp('5c3410','a86c1c','e4a834','fcd868','fff4b4'); LINEN=ramp('5c4838','a48c6c','d8c8a0','f8f0d8')
MILLW=ramp('3c2c3c','84606c','c49c80','ecd0a4','fcf0d0','fffcf0'); TIMB=ramp('24141c','4c2c28','7c5038','b07c50','d8ac78'); THATCH=ramp('2c1c2c','5c3c38','946848','c89c60','ecc884'); SAILT=ramp('6c6080','ac9ca8','dcccc0','f8ecd8','ffffff'); LAMPY=ramp('d8601c','ffa838','ffe070','fffbd8')
PAPER=ramp('7c6058','b8a084','e4d4ac','fcf4d4','ffffff'); COV=[ramp('380c1c','741c30','b03440','e06850'),ramp('0c2c30','1c5450','388474','78bc98'),ramp('141c4c','283c84','4c6cbc','8ca8e4'),ramp('3c2010','744018','b06c2c','e0a454'),ramp('2c1438','54286c','8448a0','bc84d0')]; INKB=ramp('0c0a18','1c1830','343058')
PALES=ramp('3c3054','665880','9488ac','bcb0c8','dcd0dc','f4ecec'); LACE=ramp('8c94b8','c4cce0','ecf0f8','ffffff'); BLUSH=ramp('5c2c44','a05468','d88c90','f4c0b4'); BONN=ramp('2c1c3c','543458','8c587c','c890a0','f0c8c4')
def cond(f): f.sq*=.4; f.sy=1-f.sq; f.sx=1+f.sq; return f
_box=box
def box(c,r,rd=1.,**k): # the same box, only looked at closely from close by. A Bookwyrm is a great many books
    g=_box(c,r,rd,**k); R=float(np.linalg.norm(r)); c=np.array(c,np.float32)
    def h(P):
        d=np.linalg.norm(P-c,axis=1)-R; m=d<3; d=np.maximum(d,.5).astype(np.float32)
        if m.any(): d[m]=g(P[m])
        return d
    return h
def tidy(f):
    # whole numbers for who's in front of whom: the drawing step cuts off anything after the point
    K={k:n for n,k in enumerate(sorted({k for _,_,k in f.b.parts}|{m[1] for m in f.b.marks}))}; f.b.parts=[(g,i,K[k]) for g,i,k in f.b.parts]; f.b.marks=[(p,K[k],*r) for p,k,*r in f.b.marks]; return f
def F4(ph): return int(ph*4+.01)%4
def F3(ph): return int(ph*3+.01)%3
# ---------------------------------------------------------------- the desert
def asker(ph=0,act='idle',d=-1,k=1.):
    """older than the road. She's in no hurry, and she'd like an answer"""
    f=still(Fig(276,176,ph,act,d,foot=9,k=k)); f.b.least=6 if k>.6 else 3; L=f.limb; w,c=math.sin(ph*math.tau),math.cos(ph*math.tau); i=F4(ph); st=lambda g,a=.9,s=3,fr=.28:skin(g,lambda P:a*(noise(P,fr,s)-.5)*1.6)
    ox,oy,rt,pw,lit,jaw,run=0,.8*w,1.2*w,0,.0,0,1.; px,py=0,0
    if act=='wind': ox,oy,rt,px,py,lit=-7,3+w,10,-10,44,.6
    if act=='attack': ox,oy,rt,px,py,lit,jaw=[(-4,4,8,4,50,1,.2),(9,-5,-9,20,16,1,.7),(12,-9,-12,18,-1,1,.8),(5,-3,-4,6,2,.6,.2)][i]
    if act=='hurt': ox,oy,rt,run=-10+2*w,2,15,2.2
    if act=='trick': j=F3(ph); ox,oy,rt,lit,jaw=[(2,2,-14,.6,0),(4,1,-22,1,.6),(3,2,-18,1,.35)][j]
    # behind: tail, far legs
    f.add(st(L([(-78,14,-10),(-92,20+w,-10),(-97,34+w*2,-9),(-90,45+w*2,-8)],[5.6,5,4.6,4.4])),ROCK,1); f.add(f.ell(-88,48+w*2,-8,(6.6,6,5.6)),ROCK,1)
    f.add(st(join(3,L([(12,24,-16),(46,11,-17)],[12,10]),f.ell(56,8,-17,(12,8.4,9)))),ROCK,2)
    # the long body, in the blocks she was built from
    body=join(9,f.ell(-40,33,0,(44,26,25)),f.ell(-8,36,0,(34,27,22)),f.ell(17,46,0,(24,34,21)))
    f.add(st(body,1.3),ROCK,4); hip=f.ell(-58,29,13,(25,26,15)); f.add(st(hip,1.),ROCK,5); f.add(st(join(3,L([(-52,9,24),(-30,7.6,27)],[9,8]),f.ell(-20,6.8,27,(10,7,8)))),ROCK,6)
    for x,y,x1,y1 in((-30,59,-34,34),(-4,60,-2,20),(-34,40,8,37),(-78,38,-60,37)): f.b.mark([f.p(x,y,20),f.p((x+x1)/2+1,(y+y1)/2,20),f.p(x1,y1,20)],4,-1)
    for P_ in([(-20,62,20),(-24,53,20),(-17,46,20),(-22,38,20),(-16,30,20)],[(14,60,20),(20,50,20),(15,43,20)]): f.b.mark([f.p(*p) for p in P_],4,-3,1)
    f.b.mark([f.p(-66,52,20),f.p(-60,44,20),f.p(-65,36,20),f.p(-58,28,20)],5,-3,1)
    f.b.mark([f.p(-38,46,26),f.p(-41,34,26),f.p(-40,20,26)],5,-1)
    # near front leg, the one she taps
    if act in('wind','attack') and py>4: f.add(st(join(3,L([(22,34,14),(40+px*.6,34+py*.5,20),(56+px,20+py,22)],[13,10.6,9]),f.ell(64+px,18+py,23,(12,10,10)))),ROCK,60); fx,fy=66+px,17+py
    else: f.add(st(join(3,L([(20,26,14),(52+px,11,20)],[13,10.4]),f.ell(62+px,8.4,21,(13,8.8,10)))),ROCK,60); fx,fy=66+px,8
    for n_ in(-1,0,1): f.b.mark([f.p(fx+3+n_*4,fy+6,30),f.p(fx+5+n_*4.2,fy-5,30)],60,-3); f.add(L([(fx+5+n_*3.6,fy-2-abs(n_),29-abs(n_)),(fx+9+n_*4,fy-6,29-abs(n_))],[1.6,.3]),TOOTH,62)
    # the sand that runs out of her, and where it's got to
    for n_,(x,y,z,r) in enumerate(((-19,44,25,1.9),(16,44,22,1.4))):
        r*=run**.5; f.add(skin(L([(x,y,z-2),(x+1.4,y*.55,z+3),(x+1.8,5,z+4)],[r*.7,r,r*1.3]),lambda P:.9*np.sin(P[:,1]*.55+ph*math.tau)),SANDY,66+n_); f.add(skin(join(3,f.ell(x+2,1.6,z+4,(12*run**.4,5.4,7)),f.ell(x+1,4.6,z+4,(5.4,4.2,4))),lambda P:.6*noise(P,.5,4)),SANDY,68+n_)
    for m_,(r,y,z) in enumerate(((19,57,3),(20.6,51,3))): f.add((lambda P,y=y,r=r:np.maximum(join(9,f.ell(-8,36,0,(34,27,22)),f.ell(17,46,0,(24,34,21)))(P)-1.4,np.maximum(np.abs(P[:,1]-y-(P[:,0]*f.d-17)*.42)-1.7,6-P[:,0]*f.d))),(WORN,KGOLD)[m_],12+m_)
    # her head, on top of all that patience
    hd=turn(24,84,ox,oy,rt); he=lambda x,y,z,r,rz=0:f.ell(*hd(x,y,z),r,rz=rz+rt)
    f.add(st(L([(18,60,0),hd(24,84,0)],[17,15])),ROCK,20)
    cl=join(6,he(16,94,-3,(21,22,21)),L([hd(10,96,-2),hd(-2,78,0),hd(-6,60,2)],[18,15,9])); f.add(cl,WORN,22)
    for v in range(-4,6): f.add((lambda P,v=v,cl=cl:np.maximum(cl(P)-.5,np.abs((P[:,0]*f.d-hd(16,94)[0])*.34+(P[:,1]-hd(16,94)[1])*.94-v*8.4)-1.9)),ROCK,23)
    for x,z,b_ in((38,-6,0),(17,13,1)): # one ear's been gone for a thousand years or so
        e=L([hd(x,107,z),hd(x-2,118,z),hd(x-5,129 if b_ else 119,z)],[9,6.4,.6 if b_ else 5]); f.add(st(e if b_ else cut(e,box(hd(x-2,127,z),(14,7,14),.3,rz=(rt-24)*f.d),.3),.6),ROCK,24+b_)
        if b_: f.add(L([hd(x+1,111,z+6),hd(x-1,119,z+5.4),hd(x-3,125,z+3)],[4,2.8,.4]),NOSEP,26)
    f.add(st(join(4,he(29,95,3,(20,17.4,18)),he(20,88,10,(10,8,10)),he(41,88,9,(8.6,7,8.6))),.6),ROCK,28)
    f.add(join(1.5,he(37,86.4,18,(6.6,5.4,5)),he(47,87,14,(5.6,5.2,5))),ROCK,28.5) # two round cheeks to keep a secret in
    if jaw: f.add(he(42,80-jaw*5,13,(8,4,6)),ROCK,27); f.add(he(43,82.6-jaw*2,15,(7,2+jaw*3,5)),BLACK,27.5)
    else: f.add(he(42.6,80.6,15,(4.6,2.8,4)),ROCK,28.2)
    f.add(join(1,he(43.4,91.6,20,(3.6,2.4,2.4)),he(43.4,90,20.6,(1.6,2,2))),NOSEP,30)
    for x,y in((35,87),(38,85),(48.6,86.6)): f.eye(["k"],*hd(x,y,26),k='986850')
    if k>.6: # what's left of her stripes
        for P_ in([(17,92,20),(12,91,19)],[(17,87.6,20),(12.4,85.6,19)],[(30,111,20),(31,105.4,21)],[(35,111.4,20),(35.6,105,21)],[(40,110,18),(40,104.8,20)]): f.b.mark([f.p(*hd(*q)) for q in P_],28,-2)
    f.b.mark([f.p(*hd(16,108,18)),f.p(*hd(21,102,20)),f.p(*hd(16,97,20)),f.p(*hd(21,90,20)),f.p(*hd(18,82,18))],28,-3,1)
    f.add(he(35,114.6,14,(3.2,4,2.4)),LAMPY if lit else WORN,31)
    big_=k>.6
    for x,y,z,fl in((28,97.4,21,0),(45.6,97,17,1)):
        if f.shut: f.eye(["k....k",".kkkk."] if big_ and not fl else ["k..k",".kk."] if big_ else ["kk"],*hd(x,y,z))
        elif not big_: f.eye(["yk"] if not lit else ["yy"],*hd(x,y,z),y='ffd850')
        elif lit: f.eye(["...kkk.","kkkyyyk","kyywwyk","kyyyyk.",".kkkk.."] if not fl else ["kkk..","yyykk","ywwyk","yyyk.","kkk.."],*hd(x,y,z),k='6c2418',y='ffc840',w='fffbd8')
        else: f.eye(["...kkkk","kkkkkkk","kyygkyk",".kyykk."] if not fl else ["kkk..","kkkkk","kygkk",".kkk."],*hd(x,y,z),y='d89838',g='ffe27a')
    f.add(st(L([hd(27,82,18),hd(24,68,21),hd(25,56,21)],[4,5.6,4])),WORN,32); 
    for v in range(3): f.add(L([hd(20,76-v*8,24),hd(30,75-v*8,25)],[1.3,1.3]),ROCK,33)
    if act=='trick' and jaw: # she breathes out
        j=F3(ph)
        for n_ in range(5+j*2): a=n_*2.4+j; r=4+n_*1.2; x,y,z=hd(58+n_*6,84+math.sin(a)*4,10); f.add(skin(f.ell(x,y,z,(r,r*.72,r)),lambda P:1.4*noise(P,.5,5)),SANDY,80+n_)
    if act=='hurt':
        for n_,(x,y,r) in enumerate(((52,122,2.6),(8,126,2.2),(-12,74,2.8),(60,108,1.8))): crag(f,x+w*2,y,22,(r,r,r),30+n_,ROCK,90+n_)
    return f
def king(ph=0,act='idle',d=-1,k=1.,blue=False):
    """half of the King. The other half's standing next to him"""
    if (act=='fall' and ph<.2) or (act=='rise' and ph>.7): act,ph='hurt',.25
    f=still(Fig(190,164,ph,'idle' if act in('fall','rise') else act,d,foot=9,k=k)); f.b.least=5 if k>.6 else 3; L=f.limb; w,c=math.sin(ph*math.tau),math.cos(ph*math.tau); i=F4(ph); CO=KBLUE if blue else KGOLD; s0=7 if blue else 3; st=lambda g,a=.8,s=s0,fr=.3:skin(g,lambda P:a*(noise(P,fr,s)-.5)*1.6)
    if blue and act=='idle': w,c=-w,-c
    if act in('fall','rise'): # a heap of king, with his hat on top
        t=[.2,.5,.9,1.][i] if act=='fall' else [1.,.85,.5,.2][i]; R=np.random.RandomState(4); g=t*t
        for n_,(x,y,r) in enumerate(((-9,6,12),(9,6,11),(0,24,14),(0,46,17),(-16,62,9),(16,60,9),(3,66,14),(-20,40,7),(20,38,7),(6,86,12))):
            hx_=x*(1+.9*g)+R.uniform(-3,3)*g; hy=max(r*.8,y*(1-g)+(7+(n_%3)*7+(n_==9)*9)*g); crag(f,hx_,hy,(n_%2)*8-2,(r*1.08,r*(1-.16*g),r),50+n_,KROCK,1+n_,rz=(-1)**n_*24*g)
        x,y=6+4*g,102*(1-g)+37*g; y+=3; tl=turn(x,y,0,0,-15*g); f.add(L([tl(x-12,y,8),tl(x,y-1,11),tl(x+12,y,8)],[3.4,3.6,3.2]),CO,30)
        if blue: f.add(join(2,L([tl(x,y+1,1),tl(x-3,y+16,-1)],[12.4,10.6]),L([tl(x-3,y+14,-1),tl(x-7,y+26,-2)],[8.4,2.6])),CO,29)
        else: [f.add(L([tl(x+v*.8,y,4),tl(x+v*1.2,y+18-abs(v)*.6,4)],[4.4,1.2]),CO,29) for v in(-11,-5,1,7,13)]
        for x_ in(1,10): f.eye(["oo"] if t<.9 else ["kk"],x_+2*g,88*(1-g)+27*g,20,o='ffe070' if not blue else 'bff0ff')
        f.add(skin(f.ell(-14*(1+g),58*(1-g)+13*g,8,(9,4,8)),lambda P:1.4*noise(P,.4,2)),MOSS2,33); f.add(skin(f.ell(0,1,4,(22+26*g,2.4,12)),lambda P:.8*noise(P,.5,3)),SANDY,34); return f
    lean,oy,hop=0,.7*w,0; hx_,hy,a=30,44+w,1.0+.02*w; nx,ny,rt=0,0,1.*w; lit=act in('wind','attack','trick'); step=0
    if act=='wind': lean,hx_,hy,a,rt=-7,36,88+w,1.9,6
    if act=='attack': lean,hx_,hy,a,rt,step=[(-3,38,96,1.3,3,4),(9,40,66,.1,-6,9),(12,40,44,-.62,-9,9),(5,33,46,.5,-3,4)][i]
    if act=='hurt': lean,hx_,hy,a,rt=-9,18,40+w,1.9,12
    if act=='trick': lean,hx_,hy,a=[(-2,31,50,1.1),(0,36,74,1.0),(0,33,60,1.05)][F3(ph)]; oy=[0,3,1][F3(ph)]
    B_=lambda x,y,z=0:(x+lean*y/90,y+oy*min(1,y/50),z); E=lambda x,y,z,r,**q:f.ell(*B_(x,y,z),r,**q); X=lambda x,y,z,r,rd=2.,rz=0:box(f.p(*B_(x,y,z)),r,rd,rz=rz*f.d); LL=lambda pts,r:L([B_(*p) for p in pts],r)
    # legs like gateposts
    for x,z,s_ in((-9,-4,0),(10,6,1)): x2=x+step*s_; f.add(st(join(2,LL([(x*.9,36,z*.7)],[8]) if False else LL([(x*.9,36,z*.7),(x2,12,z)],[9.4,8.6]))),KROCK,1+s_*3); f.add(st(box(f.p(x2+3,5.4,z+2),(12,5.8,9),2.4)),KROCK,2+s_*3); f.b.mark([f.p(x2+8,10,z+12),f.p(x2+9,2,z+12)],2+s_*3,-2); f.b.mark([f.p(x2+4,10,z+12),f.p(x2+4,2,z+12)],2+s_*3,-2)
    # kilt, belt
    f.add(st(join(3,X(0,34,0,(17,9,13),4)),.5),KROCK,8)
    for v in range(-3,4): f.b.mark([f.p(*B_(v*5,42,14)),f.p(*B_(v*5.6,26,14))],8,-1)
    f.add(st(cut(LL([(3,42,13),(4,22,14)],[5.6,6.6]),X(4,14,14,(12,5,12),.3)),.3),CO,9); f.add(band(X(0,43,0,(18,9,14),4),1,B_(0,43)[1],2.6,1.2),CO,10); f.add(E(5,43,15,(4.4,4.4,2)),KROCK,11)
    # far arm, held across
    f.add(st(LL([(-19,69,-4),(-25,54,4),(-6,52+w*.5,17)],[8.4,7,6])),KROCK,12); f.add(st(E(-1,52+w*.5,18,(5.4,5,4.4))),KROCK,13)
    f.add(st(join(5,X(0,60,0,(18.6,15,12),6),E(4,64,5,(15,11,10)))),KROCK,14); 
    for P_ in([(-12,72,14),(-7,64,14),(-12,57,14),(-6,50,14)],[(10,58,16),(14,52,16)]): f.b.mark([f.p(*B_(*p)) for p in P_],14,-3,1)
    # a collar in rings
    for m_,(r,y) in enumerate(((19.6,71),(16.6,74),(13.4,77))): f.add(E(2,y,2,(r,4.2,r*.76)),CO if m_%2==0 else KROCK,15+m_)
    # the head: tusks, a jaw, and a brow you could stand a cup on
    hd=turn(3,78,lean*.9,oy,rt); he=lambda x,y,z,r,rz=0:f.ell(*hd(x,y,z),r,rz=rz+rt); hb=lambda x,y,z,r,rd=3.:box(f.p(*hd(x,y,z)),r,rd,rz=rt*f.d)
    f.add(join(2,hb(-5,88,-3,(13,14,13),4),L([hd(-9,86,0),hd(-13,74,4)],[8,5])),CO,20)
    for v in range(4): f.add((lambda P,v=v,g=join(2,hb(-5,88,-3,(13,14,13),4),L([hd(-9,86,0),hd(-13,74,4)],[8,5])):np.maximum(g(P)-.5,np.abs(P[:,1]-hd(-5,76+v*7)[1])-1.3)),KROCK,21)
    f.add(st(join(3,hb(5,90,3,(10.6,10.6,10.4),4.4),he(11,83,6,(10.4,7.4,9.4))),.6),KROCK,22)
    f.add(L([hd(-1,97,10),hd(9,96.6,11.4),hd(16,94.6,9)],[2.4,2.8,2]),KROCK,23); f.add(join(1,L([hd(13,93,12),hd(16.6,87.6,13)],[2.2,2.8])),KROCK,23)
    f.b.mark([f.p(*hd(4,82,17)),f.p(*hd(12,80.6,17)),f.p(*hd(19,82,15))],22,-3)
    for x,z in((6,16),(18,13)):
        if blue and x==18: f.add(L([hd(x,81,z),hd(x+.6,84.4,z+1)],[2.1,1.8]),HORN,24) # his brother says he fell on it
        else: f.add(L([hd(x,81,z),hd(x+1,86.4,z+1.6),hd(x-.4,90.6,z+1.6)],[2.3,1.7,.3]),HORN,24)
    g_='ffe070' if not blue else 'bff0ff'; big_=k>.6
    for x,z in((4,16),(13.4,14)): f.eye((["ggggg","gwwwg",".ggg."] if lit else ["kkkkk","kgggk",".kkk."]) if not f.shut and big_ else ["g"] if not f.shut else ["kkk"],*hd(x,91.6,z),g=g_,w='ffffff')
    f.add(st(L([hd(13,77,13),hd(14,66,14.6)],[4,4.8]),.2),CO,25); 
    for v in(0,1): f.add(L([hd(9.4,73-v*4.4,17),hd(18,73-v*4.4,17)],[.9,.9]),KROCK,26)
    # what he's got on it
    f.add(L([hd(-8,101,10),hd(5,100.6,13.4),hd(17,100,9)],[3.2,3.4,3]),CO,27); f.add(he(6,102.6,16,(2.8,3.2,1.8)),LAMPY if not blue else ramp('2c7c9c','68d0e4','d8fcff'),29)
    if not blue:
        for n_,(x,h) in enumerate(((-8,112),(-1,118),(6,121),(13,117),(19,110))): f.add(L([hd(x*.8+1,101,2),hd(x*1.16-1,h,2)],[4.4,1.2]),CO,28); 
    else:
        f.add(cut(join(2,L([hd(3,101,1),hd(-1,116,-1)],[12.4,10.6]),L([hd(-1,114,-1),hd(-5,126,-2)],[8.4,2.6])),he(12,125,0,(9,8,20)),.6),CO,28); f.add(L([hd(-6,108,11),hd(4,109,12),hd(12,107,9)],[1.4,1.5,1.4]),KROCK,28.5)
    f.add(skin(join(3,E(-18,78,1,(8.6,3.4,8.6)),E(-23,71,5,(4,7,4.6))),lambda P:1.4*noise(P,.4,2)),MOSS2,30); f.add(skin(he(-10,103,-2,(6,2.6,7)),lambda P:1.4*noise(P,.4,2)),MOSS2,30); f.add(L([B_(-24,68,9),B_(-24.6,57+w,10)],[1.2,.5]),MOSS2,30)
    # the near arm and what's in it
    ca,sa=math.cos(a),math.sin(a); T=lambda s,h=0,z=20:(hx_+s*ca-h*sa+lean*.5,hy+s*sa+h*ca,z)
    f.add(L([T(-16),T(34)],[2.,2.]),CO,31)
    if not blue: f.add(st(f.ell(*T(38),(8.4,8.4,8)),.6),KROCK,32); [f.add(L([T(38+7*math.cos(v),7*math.sin(v)),T(38+11.4*math.cos(v),11.4*math.sin(v))],[2.4,.6]),CO,33) for v in(0,1.05,-1.05,2.1,-2.1)]; f.add(L([T(29,-5),T(29,5)],[1.8,1.8]),CO,33)
    else: f.add(sheet(f,[T(20,0)[:2],T(22,11)[:2],T(30,17)[:2],T(41,13)[:2],T(37,6)[:2],T(39,-2)[:2],T(28,-5)[:2]],20,2.),KROCK,32); f.add(f.ell(*T(30),(3.4,3.4,4)),CO,33); f.add(L([T(34),T(44)],[2.2,.5]),CO,33)
    f.add(st(LL([(20,70,6),(26+min(8,abs(hx_-25)*.2),58+max(0,hy-50)*.5,12)],[9,7.6])),KROCK,35); f.add(st(L([B_(26+min(8,abs(hx_-25)*.2),58+max(0,hy-50)*.5,12),T(0,0,18)],[7.4,6])),KROCK,35); f.add(E(20,74,6,(10,5,9.4)),CO,36); f.add(st(f.ell(*T(0,0,22),(6,5.6,5))),KROCK,37)
    for v in(-1,1): f.b.mark([T_ for T_ in(f.p(*T(v*2-1,4,27)),f.p(*T(v*2-1,-4,27)))],37,-2)
    f.add(skin(f.ell(0,.8,5,(25,2.6,12)),lambda P:.8*noise(P,.5,3)),SANDY,40); return f
def twokings(ph=0,act='idle',d=-1,k=1.): return king(ph,act,d,k,False)
def twoking(ph=0,act='idle',d=-1,k=1.): return king(ph,act,d,k,True)
# ---------------------------------------------------------------- the big field
def bird(f,x,y,z,up,key,s=1.,way=1):
    f.add(join(2,f.ell(x,y,z,(7*s,5.6*s,5*s),rz=-14*way),f.ell(x+6*way*s,y+5*s,z,(4.2*s,4*s,4*s))),NIGHT,key); f.add(f.limb([(x-5*way*s,y-1,z),(x-12*way*s,y-4*s,z)],[2.8*s,1.2*s]),NIGHT,key); f.add(f.limb([(x+9*way*s,y+5*s,z+1),(x+14*way*s,y+3.4*s,z+1)],[1.9*s,.5]),BEAK,key+.2)
    if up: f.add(f.limb([(x,y+2,z+2),(x-4*way*s,y+10*s*up,z+3),(x-11*way*s,y+15*s*up,z+3)],[3.4*s,3*s,.6]),NIGHT,key+.4)
    else: f.add(f.ell(x-1.6*way*s,y+.4,z+4*s,(6*s,3.4*s,2*s),rz=16*way),NIGHT,key+.4)
    f.eye(["yy","yk"] if s>.7 else ["y"],x+7*way*s,y+6*s,z+5*s,y='ffe27a')
def strawking(ph=0,act='idle',d=-1,k=1.):
    """he's seen everybody who's ever walked past, and he does them all"""
    f=still(Fig(214,194,ph,act,d,foot=9,k=k)); f.b.least=5 if k>.6 else 3; L=f.limb; w,c=math.sin(ph*math.tau),math.cos(ph*math.tau); i=F4(ph); big_=k>.6
    lean,oy,rt,na,fa,fly,hem=1.6*w,.8*c,4+3*w,(52,92+2*w),(-50,100-2*w),0,0
    if act=='wind': lean,oy,rt,na,fa,hem=-12,4,-10,(50,126+w),(-46,124),-5
    if act=='attack': lean,oy,rt,na,fa,hem,fly=[(-6,8,-4,(54,126),(-44,112),-4,.6),(17,-1,12,(74,92),(-28,120),9,1),(21,-5,17,(76,66),(-24,122),12,1),(9,0,9,(60,80),(-40,108),5,.5)][i]
    if act=='hurt': lean,oy,rt,na,fa,fly=-15,3,-30+4*w,(28,78),(-52,82),1
    if act=='trick': lean,oy,rt,na,fa,fly=[(0,3,-20,(46,80),(-46,122),.4),(0,5,-42,(42,70),(-42,134),1),(0,3,-34,(44,74),(-44,128),.7)][F3(ph)]
    B_=lambda x,y,z=0:(x+lean*(y/100)**1.3,y+oy*min(1,y/60),z); LL=lambda p,r:L([B_(*q) for q in p],r); straw=lambda g,a=1.2,s=4:skin(g,lambda P:a*noise(P*np.array([.7,.25,.6]),.9,s))
    # the post he comes on
    f.add(LL([(0,1,0),(0,40,0),(0,98,-3)],[3,2.8,2.6]),OAK,1); f.add(skin(f.ell(0,1.4,2,(15,3.4,9)),lambda P:1.2*noise(P,.5,3)),ramp('2c1c20','5c3c30','8c6440','b48c5c'),2)
    for x,h,t in((-12,10,-5),(-7,14,-2),(8,12,3),(12,8,5)): f.add(L([(x,1,7),(x+t+w*.6,h,7)],[1.6,.4]),WHEAT,3)
    # far arm
    ex,ey=(-22+fa[0])/2,(100+fa[1])/2+3
    f.add(LL([(-10,102,-6),(ex,ey,-8)],[8,7.4]),COATR,5); f.add(LL([(ex,ey,-8),(fa[0]+6,fa[1]+1,-8)],[7.4,9.6]),COATR,5)
    def hand(x,y,z,way,key,s=1.):
        f.add(straw(f.ell(*B_(x,y,z),(6*s,5.6*s,5)),1.),WHEAT,key)
        for n_,(a,l) in enumerate(((-46,14),(-22,19),(0,21),(22,19),(58,13))): v=math.radians(way+a); v2=v-math.radians(18+4*w*(n_%2)); m=(x+math.cos(v)*l*.55*s,y+math.sin(v)*l*.55*s); f.add(LL([(x,y,z+1),(*m,z+2),(m[0]+math.cos(v2)*l*.6*s,m[1]+math.sin(v2)*l*.6*s,z+2)],[2.3*s,1.8*s,.3]),WHEAT,key+1)
    hand(fa[0]-3,fa[1],-8,180 if act not in('trick','wind') else 110,6,.92); f.add(LL([(fa[0]+4,fa[1]-8,-7),(fa[0]+4,fa[1]+9,-7)],[2.2,2.2]),GOLDT,8) if 'GOLDT' in globals() else None
    # the coat. It was somebody's best one
    T=lambda x,y:(x-hem*(1-min(1,y/90))*1.2,y)
    f.add(sheet(f,[B_(*T(*p))[:2] for p in((-9,86),(-24,46),(-38,20+w),(-29,22),(-31,10-w),(-20,17),(-13,8+w),(-5,18),(6,16),(8,60))],lambda x,y:-7+2*np.sin(x*.3+c*.8),1.4),COATR,9)
    f.add(straw(join(5,LL([(1,98,0),(1,72,1),(2,46,2)],[13,12.4,12]))),WHEAT,10)
    for n_ in range(6): x=-8+n_*4; f.add(LL([(x,42,8),(x*1.3+1+w*.5,30-(n_%3)*4,9)],[2.4,.4]),WHEAT,11)
    f.add(LL([(-12,66,9),(2,63,14),(14,66,8)],[1.9,1.9,1.9]),ROPE if 'ROPE' in globals() else TWINE,12); f.add(LL([(5,62,15),(7+w,50,15)],[1.5,1.]),TWINE,12); f.add(LL([(3,62,15),(0+w,53,15)],[1.4,.9]),TWINE,12)
    nearc=[(3,104),(-11,103),(-15,76),(-21,44),(-30,17+w),(-21,20),(-20,9-w),(-10,17),(-5,40),(-2,72)]; f.add(sheet(f,[B_(*T(*p))[:2] for p in nearc],lambda x,y:10+1.8*np.sin(x*.4+y*.05+c*.7),1.6),COATR,13)
    fr=[(6,104),(17,101),(17,74),(23,46),(31+w,20),(23,22),(21,11+w),(14,20),(10,44),(8,74)]; f.add(sheet(f,[B_(*T(*p))[:2] for p in fr],lambda x,y:9+1.8*np.sin(x*.4+y*.05+c*.7),1.6),COATR,14)
    for P_ in([(1,102),(-3,72),(-6,40),(-11,18)],[(7.4,102),(8.6,72),(10.6,44),(14.6,21)]): f.add(L([(*B_(*T(*p))[:2],13.4) for p in P_],[1.7,1.6,1.6,1.4]),GOLDS if 'GOLDS' in globals() else TRIM,15)
    for y in(90,78): f.add(f.ell(*B_(-6,y,13),(2,2,1.4)),TRIM,16)
    f.b.mark([f.p(*B_(-17,52,14)),f.p(*B_(-14,58,14))],13,-2); f.add(sheet(f,[B_(*T(*p))[:2] for p in((-20,46),(-11,45),(-10,34),(-21,35))],12.4,1.),ramp('1c3048','345c80','5c94b8'),17)
    for x,y in((-20,44),(-20,38),(-11,42),(-11,36),(-16,46),(-15,35)): f.eye(["w"],*B_(*T(x,y)),16,w='fcf0d0')
    # fur collar, moth-eaten
    f.add(skin(LL([(-13,103,5),(-4,99,11),(5,98,12.4),(15,102,6)],[5,5.2,5,4.4]),lambda P:1.*noise(P,.7,2)),LINEN,18); [f.eye(["k","k"],*B_(x,y,17)) for x,y in((-9,101),(-2,97.6),(7,97),(12,101))]
    # head: a sack, stitched by someone in a hurry
    hd=turn(2,106,*[v-u_ for v,u_ in zip(B_(2,106)[:2],(2,106))],-rt); he=lambda x,y,z,r,rz=0:f.ell(*hd(x,y,z),r,rz=rz-rt)
    for n_,(x,t) in enumerate(((-9,-7),(-4,-3),(8,4),(13,8))): f.add(L([hd(x*.7+1,108,6),hd(x+t*.6,99-(n_%2)*3,9)],[2.4,.4]),WHEAT,19)
    f.add(skin(join(5,he(3,121,1,(14.4,14,13)),he(8,113,3,(11,7.6,10.4)),he(1,108,1,(6,4,6))),lambda P:.7*(noise(P,.35,8)-.4)),SACK,20); f.add(L([hd(-5,108,4),hd(3,106.6,8),hd(10,108.4,4)],[1.7,1.8,1.6]),TWINE,21)
    f.b.mark([f.p(*hd(-6,131,10)),f.p(*hd(-8,121,12)),f.p(*hd(-6,112,11))],20,-1)
    if big_:
        lit_=act in('wind','attack','trick')
        f.eye(["..bbb..",".bBBBb.","bBkBkBb","bBBkBBb","bBkBkBb",".bBBBb.","..bbb.."],*hd(3,122,15),b='1c3048',B='7cb4d8') # one good button
        f.eye(["kk.kk",".kkk.","kk.kk"] if f.shut else [".kkkk.","kkkkkk","kkyykk","kkyykk",".kkkk."],*hd(14,121.6,15),y='ffe27a' if lit_ else 'f0a030')
        for x,y in((-7,126),(-9,117),(-4,130),(6,131),(9,128),(-2,116),(8,115.6),(-10,122)): f.eye(["d.d",".d."],*hd(x,y,16),d='a47c44' if x>-5 else '74502c')
        f.eye(["w.w.w",".w.w."],*hd(-6,111.6,15),w='4c2c20')
        m=[(-3,113.6),(1,111),(6,110),(11,110.4),(16,113)]; op=3.2 if act in('attack','trick') else 0
        if op: f.add(L([hd(0,112,14),hd(7,109.4,15),hd(14,112,13)],[1.4,op,1.4]),BLACK,22)
        f.b.mark([f.p(*hd(x,y,15)) for x,y in m],20,-3); f.eye(["k"],*hd(-4,115,14))
        for x,y in m: f.eye(["k","k","k"],*hd(x,y-(op*.5 if 2<x<14 else 0),16))
        f.eye(["n","nn"],*hd(10.6,117.6,16),n='6c4428')
    else: [f.eye(["ky"],*hd(x,122,15),y='ffc040') for x in(4,13)]; f.eye(["kkk"],*hd(9,112,15))
    # the crown, and the wheat that was meant to be laurels
    cy=133; f.add(he(1,cy,0,(12.6,3,11)),KGOLD,24); 
    for n_,(x,z) in enumerate(((-10,4),(-4,9),(3,10.6),(10,8.6),(14,2),(-7,-6),(6,-8))): f.add(L([hd(x*.98+.4,cy,z),hd(x*1.2+.2,cy+9.6+(n_==2)*2,z*1.1)],[2.6,.8]),KGOLD,24 if z>0 else 23.5); 
    f.add(he(3,cy+.4,11,(2.4,2.4,1.4)),ramp('1c5c50','3cac7c','a8f0b4'),25)
    for s_ in(1,-1): 
        P_=[hd(1+s_*9,cy+1,6),hd(1+s_*16,cy+9,4),hd(1+s_*18+w*.6,cy+18,2)]; f.add(L(P_,[1,.9,.8]),WHEAT,26); [f.add(f.ell(P_[1][0]+(P_[2][0]-P_[1][0])*v+(-1)**n_*1.7,P_[1][1]+(P_[2][1]-P_[1][1])*v,5,(1.7,2.6,1.6),rz=-20*s_),WHEAT,26) for n_,v in enumerate((.0,.35,.7,1.))]
    # near arm, in front of everything
    ex,ey=(10+na[0])/2+2,(100+na[1])/2+(3 if na[1]>70 else -2)
    f.add(LL([(10,100,8),(ex,ey,13)],[8.4,7.6]),COATR,30); f.add(LL([(ex,ey,13),(na[0]-6,na[1],15)],[7.6,10]),COATR,30); vx,vy=na[0]-ex,na[1]-ey; n=math.hypot(vx,vy) or 1; vx/=n; vy/=n
    f.add(LL([(na[0]-5-vy*9,na[1]+vx*9,16),(na[0]-5+vy*9,na[1]-vx*9,16)],[2.4,2.4]),TRIM,31); hand(na[0]+2,na[1],16,math.degrees(math.atan2(vy,vx))+4,32)
    # company
    u=[0,.5,1,.4][i] if act=='idle' and i==3 else 0
    if fly: bird(f,-34-fly*12,122+fly*20+w*2,-4,[1.,.3,-.5,.4][i],40,.9,-1); bird(f,6-fly*20,150+fly*12-w*2,0,[.2,1.,.5,-.4][i],44,.8)
    else: bird(f,-32,113-w,-4,0,40,.9,-1); 
    if not fly and big_: x,y,z=hd(-6,cy+7.4,0); bird(f,x-3,y+3,z,.0,44,.78)
    return f
def mill(ph=0,act='idle',d=-1,k=1.):
    """it got tired of waiting for the wind"""
    f=still(Fig(256,216,ph,act,d,foot=9,k=k)); f.b.least=6 if k>.6 else 3; L=f.limb; w,c=math.sin(ph*math.tau),math.cos(ph*math.tau); i=F4(ph); big_=k>.6; ang=ph*180; lean,oy,la,lb,mouth,blur=1.*w,1.2*abs(c),2*w,-2*w,0,0
    if act=='wind': lean,oy,ang,mouth=-9,0,[-14,-24][int(ph*2+.01)%2],.3
    if act=='attack': lean,oy,la,ang,mouth,blur=[(-3,4,7,10,.5,0),(10,2,3,62,1,1),(14,0,0,122,1,1),(6,1,2,170,.5,.0)][i]
    if act=='hurt': lean,oy,ang,mouth=-11+w*2,0,33+w*5,.8
    if act=='trick': lean,oy,ang=[(0,-3,20),(0,6,48),(0,0,70)][F3(ph)]; mouth=.5
    B_=lambda x,y,z=0:(x+lean*(y/100),y+oy*min(1,y/22),z); LL=lambda p,r:L([B_(*q) for q in p],r); E=lambda x,y,z,r,**q:f.ell(*B_(x,y,z),r,**q)
    plk=lambda g,s=1.,a=.55:skin(g,lambda P:a*np.sin(P[:,1]*s))
    # legs, and good strong clogs
    for x,z,up,key in((-17,-8,lb,1),(16,8,la,4)):
        up=max(0,up); f.add(LL([(x*.9,28,z*.8),(x+3,16+up*.4,z)],[8,7]),TIMB,key); f.add(f.limb([(x+3,16+up*.6,z),(x+1,7+up,z)],[7,6]),TIMB,key); f.add(join(3,f.ell(x+3,5.6+up,z+1,(12,6,9)),L([(x+10,6+up,z+1),(x+18,9+up,z+1)],[5.6,1.6])),COV[3],key+1); f.add(f.limb([(x-6,10.4+up,z+2),(x+7,11+up,z+2)],[1.6,1.6]),TRIM,key+2)
    # the tower: stone up to the door, then plaster and beams
    def cone(P,r0=33.,r1=20.,y0=22.,y1=120.):
        y=(P[:,1]-oy); x=P[:,0]*f.d-lean*(y/100); t=np.clip((y-y0)/(y1-y0),0,1); r=r0+(r1-r0)*t**.85; e=np.hypot(x,P[:,2]*1.08)-r; h=np.maximum(y0-y,y-y1); return (np.minimum(np.maximum(e,h),0)+np.hypot(np.maximum(e,0),np.maximum(h,0))-2)*.88
    f.add(skin(cone,lambda P:.5*(noise(P,.2,3)-.5)),MILLW,8)
    def stone(P): y=P[:,1]-oy; q=cone(P)-1.; row=np.floor(y/7); return np.maximum(q,y-(41+3*noise(P,.12,5)))
    f.add(skin(stone,lambda P:.9*np.minimum(1,np.minimum(np.abs(((P[:,1]-oy)/7)%1-.5)*-4+2,np.abs(((P[:,0]+np.floor((P[:,1]-oy)/7)*5.5)/11)%1-.5)*-5+2.5))),KROCK,9)
    for (x,y,x1,y1) in((-29,46,-20,118),(28,46,19,118),(-25,80,24,80)): zf=lambda x,y:math.sqrt(max(1,(33-13*((y-22)/98)**.85)**2-x*x))/1.08; f.add(f.limb([(*B_(x+(x1-x)*v,y+(y1-y)*v)[:2],zf(x+(x1-x)*v,y+(y1-y)*v)+1) for v in np.linspace(0,1,8)],[1.9]*8),TIMB,10)
    for P_ in([(-20,64,30),(-15,58,30),(-19,52,30)],[(17,100,20),(13,94,24),(17,88,24)]): f.b.mark([f.p(*B_(*p)) for p in P_],8,-3,1)
    # a balcony like a belt
    f.add((lambda P:np.maximum(cone(P)-5.6,np.abs(P[:,1]-oy-46)-1.9)),TIMB,11)
    # the door's a mouth, with the planks for teeth
    f.add(E(6,33+mouth*2,27,(12.4,8+mouth*5,7)),BLACK,12); f.add(L([B_(-8,40,31),B_(-3,45+mouth*3,32.6),B_(7,47+mouth*3.4,33.6),B_(17,44+mouth*3,30),B_(21,38,27)],[2.2,2.4,2.4,2.4,2.2]),TIMB,13)
    for n_,(x,l) in enumerate(((-2,7),(4,9),(10,8),(16,6))): f.add(LL([(x,44+mouth*3,33),(x+.4,44+mouth*3-l,34)],[2.4,1.7]),THATCH,14+n_*.1)
    for n_,(x,l) in enumerate(((1,5),(7,6),(13,5))): f.add(LL([(x,24,33),(x,24+l,33.6)],[2.3,1.6]),THATCH,14.6+n_*.1)
    # lit windows for eyes, shutters for eyebrows
    zz=lambda y:33-13*((y-22)/98)**.85
    for x,s_ in((-6,1),(14,.86)):
        y=62; z=math.sqrt(zz(y)**2-x*x)/1.08; f.add(box(f.p(*B_(x,y,z)),(6.6*s_,6.6,2),1.4),TIMB,15); f.add(box(f.p(*B_(x,y,z+1.6)),(4.6*s_,4.6,1.4),.8),LAMPY if not f.shut else BLACK,16)
        if big_ and not f.shut: q=B_(x+1,y-1,z+4); f.eye(["kk","kk","kk"] if act not in('attack','wind') else ["kkk","kkk"],*q)
        a_=(9 if s_==1 else -9)*(1 if act in('wind','attack') else -.6); f.add(LL([(x-6,y+8+a_*.35*(1 if s_==1 else 1),z+3),(x+6,y+8-a_*.35,z+3)],[2,2]),COV[1],17)
    if not big_: [f.eye(["yy","yy"],*B_(x,62,40),y='ffd850') for x in(-5,13)]
    # the cap: thatch, hat-shaped, pulled down
    f.add(skin(join(5,E(0,123,0,(25.5,10,24)),E(-3,133,0,(18,12,17)),LL([(-8,138,0),(-18,146,0)],[8,2])),lambda P:.9*np.abs(np.sin(np.arctan2(P[:,2],P[:,0]*f.d)*11+P[:,1]*.2))),THATCH,20); f.add(LL([(-19,146,0),(-19,158,0)],[.9,.8]),TIMB,21); f.add(sheet(f,[B_(*p)[:2] for p in((-19,157),(-29-w,156+w),(-34,152-w),(-28,150),(-19,150))],0,.6),COATR,22)
    # hub and sails. Every one's been through a hedge
    hbx,hby,hz=11,119,30; f.add(LL([(4,119,16),(hbx,hby,hz+4)],[6,5]),TIMB,24)
    sx_=.86; 
    for n_ in range(4):
        a=math.radians(ang+n_*90+12); ca,sa=math.cos(a),math.sin(a); Q=lambda r,h,z=0:B_(hbx+(r*ca-h*sa)*sx_,hby+r*sa+h*ca,hz+3+(r*ca-h*sa)*-.18+z)
        bend_=(8 if n_==1 and act=='hurt' else 0)
        f.add(L([Q(-4,0),Q(30,0),Q(54,bend_)],[2.4,1.9,1.4]),TIMB,30+n_*3)
        # the cloth, torn a different way on each
        tear=[[(10,-1),(10,-15),(20,-17),(24,-9),(29,-18),(40,-18),(43,-7),(47,-17),(53,-15),(53,-1)],[(10,-1),(10,-17),(27,-18),(30,-4),(34,-13),(42,-18),(46,-9),(50,-11),(52,-1)],[(10,-1),(10,-16),(17,-9),(21,-18),(38,-18),(40,-10),(53,-18),(53,-1)],[(10,-1),(10,-17),(35,-18),(37,-7),(41,-4),(44,-13),(48,-7),(53,-1)]][(n_%2)*2+1 if n_%2==0 else 2]
        V=[Q(r,h)[:2] for r,h in tear]; f.add(sheet(f,V,lambda x,y,hb=B_(hbx,hby):hz+3-(x-hb[0])*.18,.9),SAILT,31+n_*3)
        for r in(10,24,39,53): f.add(L([Q(r,0,-1.6),Q(r,-18.6,-1.6)],[.8,.7]),TIMB,30+n_*3)
        f.add(L([Q(10,-18,-1.6),Q(32,-18.4,-1.6),Q(53,-18,-1.6)],[.8,.8,.7]),TIMB,30+n_*3)
    f.add(f.ell(*B_(hbx,hby,hz+8),(6.4,6.4,5)),IRON2,45); f.add(f.ell(*B_(hbx-.4,hby+.4,hz+12),(2.6,2.6,2)),TRIM,46)
    if blur: # the air going round with them
        for n_ in range(4):
            a0=math.radians(ang+n_*90-14); f.add(L([(B_(hbx,hby)[0]+math.cos(a0-v)*57*sx_,B_(hbx,hby)[1]+math.sin(a0-v)*57,hz+4) for v in np.linspace(0,.8,7)],[2.2,2,1.7,1.4,1,.7,.3]),WHITEW,50+n_)
    return f
WHITEW=ramp('9cb8d8','dcecf8','ffffff')
# ---------------------------------------------------------------- under and over the castle
def bookwyrm(ph=0,act='idle',d=-1,k=1.):
    """it ate the library, and then it was the library"""
    f=still(Fig(270,212,ph,act,d,foot=9,k=k)); f.b.least=5 if k>.6 else 3; L=f.limb; w,c=math.sin(ph*math.tau),math.cos(ph*math.tau); i=F4(ph); big_=k>.6
    hx_,hy,rt,jaw,wg,storm=50+1.5*w,112+2*c,2*w,.24+.06*w,w*.5,0
    if act=='wind': hx_,hy,rt,jaw,wg=24,128+w,16,.15,1.
    if act=='attack': hx_,hy,rt,jaw,wg=[(30,130,10,.5,1.2),(74,92,-14,1.1,-.3),(84,72,-20,.2,-.8),(66,96,-6,.3,0)][i]
    if act=='hurt': hx_,hy,rt,jaw,wg=32,116+w*2,28,.7,-.6
    if act=='trick': hx_,hy,rt,jaw,wg=[(46,104,-10,.1,1),(50,118,8,.8,1.3),(50,114,2,.4,.4)][F3(ph)]; storm=1
    if act=='ult': hx_,hy,rt,jaw,wg=[(26,134,22,.1,1.2),(30,142,26,.2,1.5),(76,104,-6,1.2,.6),(72,102,-6,1.,.2)][i]; storm=2
    # its back: a curve, and a shelf's worth of books along it
    K=np.array([(-82,7),(-70,12),(-56,20),(-41,25),(-27,19),(-10,13),(10,20),(20,40),(12,60),(8,78),((8+hx_)/2-4,hy-14),(hx_-13,hy-4)],float)
    K[1:6,1]+=np.array([0,2,2.4,-1,-1])*w; n=len(K)
    def at(t): # a smooth run through them
        t=np.clip(t,0,1)*(n-1); j=min(int(t),n-2); u=t-j; p=[K[max(0,min(n-1,j+q))] for q in(-1,0,1,2)]; return .5*((2*p[1])+(-p[0]+p[2])*u+(2*p[0]-5*p[1]+4*p[2]-p[3])*u*u+(-p[0]+3*p[1]-3*p[2]+p[3])*u**3)
    L_=[at(v) for v in np.linspace(0,1,200)]; S_=np.concatenate([[0],np.cumsum([math.dist(a,b) for a,b in zip(L_,L_[1:])])]); tot=S_[-1]
    wing=lambda s_,z,key:[f.add(sheet(f,[(bx,by),(bx-14-m*7+wg*2,by+26+m*3+wg*(12-m*3)+w),(bx-27-m*10,by+24-m*6+wg*(14-m*4)-w),(bx-22-m*6,by+6-m*6)],z-m*s_*1.4,.8),PAPER,key+m) for m in(3,2,1,0)] if False else None
    def fan(bx,by,z,key,s=1.):
        for m in range(6): # a wing is six pages and a great deal of confidence
            a=math.radians(150-m*21+wg*26+(m*3-6)*wg*.8); l=(56-abs(m-1)*4.4)*s; ux,uy=math.cos(a),math.sin(a); vx,vy=-uy,ux; b_=(13-m*.6)*s
            P_=[(bx+ux*3+vx*2,by+uy*3+vy*2),(bx+ux*l*.6+vx*b_*.8,by+uy*l*.6+vy*b_*.8),(bx+ux*l+vx*b_*.7,by+uy*l+vy*b_*.7),(bx+ux*(l-2)-vx*b_*.6,by+uy*(l-2)-vy*b_*.6),(bx+ux*l*.55-vx*b_*.7,by+uy*l*.55-vy*b_*.7)]
            f.add(sheet(f,P_,lambda x,y,z=z,m=m:z+m*1.8+1.2*np.sin((x+y)*.12+m),.7),PAPER,key+m)
            for q in(.3,.44,.58,.72): f.b.mark([f.p(bx+ux*l*q+vx*b_*.45,by+uy*l*q+vy*b_*.45,z+9),f.p(bx+ux*l*q-vx*b_*.35,by+uy*l*q-vy*b_*.35,z+9)],key+m,-1)
    fan(12,74,-26,100,.86)
    # books
    s=6.; m=0; R=np.random.RandomState(5)
    while s<tot-4:
        t=s/tot; r=5+13.5*min(1,t*1.8)*(1-.12*max(0,t-.7)*3); th=(3.4+4.2*min(1,t*1.8))*(1+.25*R.rand()); j=int(np.searchsorted(S_,s)); p=L_[j]; q=np.array(L_[min(199,j+3)])-np.array(L_[max(0,j-3)]); a=math.degrees(math.atan2(q[1],q[0])); o_=R.uniform(-1.6,1.6); C_=COV[(m*2+m//3)%5]; rr=r*(1+.1*R.uniform(-1,1)); z=2*math.sin(m*1.7)
        px,py=p[0],max(p[1],rr*.9*abs(math.cos(math.radians(a)))+1.2)
        aa=(a+o_*4)*f.d; ux,uy=math.cos(math.radians(a+o_*4)),math.sin(math.radians(a+o_*4))
        f.add(box(f.p(px,py,z),(th*.66,rr*.92,rr*.86),.5,rz=aa),PAPER,200+m*3)
        for e in(-1,1): f.add(box(f.p(px+ux*th*.72*e,py+uy*th*.72*e,z),(1.3,rr,rr),.6,rz=aa),C_,201+m*3)
        f.add(box(f.p(px-uy*rr*.95,py+ux*rr*.95,z),(th*.8,1.7,rr),1.2,rz=aa),C_,201+m*3) # spines along its back
        if m%3==1 and r>9: f.add(box(f.p(px-uy*rr*.98,py+ux*rr*.98,z),(th*.84,2,rr*.2),.6,rz=aa),TRIM,202+m*3)
        s+=th*1.74; m+=1
    # a bookmark for a tail
    f.add(L([(-82,8,2),(-90,13+w*2,3),(-97,9-w*2,3),(-104,16+w*3,3)],[2.4,2.6,2.6,1.6]),COATR,190)
    fan(6,72,20,120,1.)
    # the head: one enormous old book, and it's open at a bad page
    hd=turn(hx_,hy,0,0,rt); JA=jaw*30
    up=turn(hx_-10,hy,0,0,rt+JA*.45); lo=turn(hx_-10,hy,0,0,rt-JA*.75)
    def bx(T_,g_,x,y,z,r,rd=.8): f_=T_; return box(f.p(*f_(hx_+x,hy+y,z)),r,rd,rz=g_*f.d)
    gu,gl=rt+JA*.45,rt-JA*.75
    f.add(f.ell(*hd(hx_-14,hy+1,0),(9,14,15)),COV[0],300) # the spine of it
    f.add(bx(lo,gl,12,-6,2,(25,3.6,14.6)),PAPER,301); f.add(bx(lo,gl,12,-10.6,2,(27.5,1.9,16.6),1.4),COV[0],302)
    f.add(bx(up,gu,13,7.6,2,(26,5.6,15)),PAPER,303); f.add(bx(up,gu,12.6,14.4,2,(29,2.2,17),1.6),COV[0],304)
    for q in(-1,0,1): f.b.mark([f.p(*up(hx_-8,hy+7+q*3,18)),f.p(*up(hx_+38,hy+7+q*3,18))],303,-1)
    f.b.mark([f.p(*lo(hx_-8,hy-6,18)),f.p(*lo(hx_+36,hy-6,18))],301,-1)
    for x in(36,): f.add(bx(up,gu,x,14.4,2,(6.6,3,17.8),1.),TRIM,305); f.add(bx(lo,gl,x-1,-10.6,2,(6,2.6,17.4),1.),TRIM,306)
    if jaw>.12:
        f.add(L([lo(hx_-4,hy-1,4),lo(hx_+16,hy+2+w,6),lo(hx_+34,hy-1-w*2,8),lo(hx_+44,hy-9+w*2,9)],[3,3,2.8,1]),FIN,307)
        for n_,x in enumerate((36,28,20,12)): f.add(L([up(hx_+x,hy+2.6,15-n_*.4),up(hx_+x+1,hy-5-(n_%2)*2,16)],[3,.3]),TOOTH,308+n_); f.add(L([lo(hx_+x-3,hy-3,15),lo(hx_+x-2,hy+3.4+(n_%2)*1.6,16)],[2.6,.3]),TOOTH,312+n_)
    # eye, in the cover, and a brass brow
    e_=up(hx_+13,hy+20,10); f.add(join(2,f.ell(*up(hx_+10,hy+18,8),(11,7,10),rz=gu)),COV[0],320); f.add(f.ell(*up(hx_+13,hy+19.4,15.6),(6,5.2,4),rz=gu),LAMPY,321); f.add(L([up(hx_+3,hy+26,14),up(hx_+13,hy+26,18),up(hx_+22,hy+20.6,15)],[2.2,2.4,1.6]),TRIM,322)
    if f.shut: f.eye(["kk....","..kkkk"],*up(hx_+13,hy+19,20))
    else: f.eye(["kk","kk","kk","kk"] if big_ else ["k","k"],*up(hx_+15,hy+19,20))
    f.eye(["kk"],*up(hx_+35,hy+18.4,12))
    # quills for horns
    for n_,(x,y,l,a,z) in enumerate(((-2,20,44,150,8),(-6,17,36,166,10),(4,20,34,134,-6))):
        v=math.radians(a+gu+w*2); p0=up(hx_+x,hy+y,z); ux,uy=math.cos(v),math.sin(v); f.add(L([p0,(p0[0]+ux*l*.6,p0[1]+uy*l*.6+3,z),(p0[0]+ux*l,p0[1]+uy*l+1,z)],[1.3,1.1,.5]),TOOTH,330+n_*2)
        f.add(sheet(f,[(p0[0]+ux*l*.25,p0[1]+uy*l*.25+1),(p0[0]+ux*l*.5-uy*-5,p0[1]+uy*l*.5+7),(p0[0]+ux*l*.85,p0[1]+uy*l*.85+7),(p0[0]+ux*(l+5),p0[1]+uy*(l+5)+1),(p0[0]+ux*l*.8,p0[1]+uy*l*.8-3.4),(p0[0]+ux*l*.45,p0[1]+uy*l*.45-3)],z-1,.7),(COV[2],COV[1],COV[2])[n_],329+n_*2)
    # what it sheds
    N=0 if not big_ else 5 if not storm else 9 if storm==1 else 14
    for n_ in range(N):
        v=(n_*.618+ph*(1 if act=='idle' else .6))%1; a=n_*2.4+ph*math.tau*(1 if storm else 0)
        if storm: rr=34+n_*6; x,y=hx_-6+math.cos(a)*rr*1.1,hy-26+math.sin(a)*rr*.62
        else: v=(n_*.618)%1; x,y=-72+((n_*67)%150)+4*math.cos(ph*math.tau+n_*2),112-84*v+5*math.sin(ph*math.tau+n_*2); a=n_*2.4+.35*math.sin(ph*math.tau+n_)
        if y<5 or y>184 or abs(x)>128: continue
        t=a*1.3+v*5; g,h=6.4,4.6*abs(math.cos(t))+.7; r_=t*.5; q=[(x+g*math.cos(r_)*sx-h*math.sin(r_)*sy,y+g*math.sin(r_)*sx+h*math.cos(r_)*sy) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]; f.add(sheet(f,q,34 if n_%2 else -34,.25,rd=.3),PAPER,400+n_)
        if h>3: f.b.mark([f.p(x-3,y+1.4,38),f.p(x+3,y+1.4,38)],400+n_,-2); f.b.mark([f.p(x-3,y-1.4,38),f.p(x+2,y-1.4,38)],400+n_,-2)
    return f
def paw(f,x,y,z,way,key,s=1.,pal=None):
    """a polite little hand"""
    pal=PALES if pal is None else pal; F_=[f.ell(x,y,z,(3.8*s,3.4*s,3))]
    for n_,a in enumerate((-40,-12,16)): v=math.radians(way+a); F_.append(f.limb([(x+math.cos(v)*2*s,y+math.sin(v)*2*s,z+1),(x+math.cos(v)*7*s,y+math.sin(v)*7*s,z+1.4),(x+math.cos(v-.5)*10*s,y+math.sin(v-.5)*10*s,z+1)],[1.6*s,1.4*s,1.*s]))
    v=math.radians(way+74); F_.append(f.limb([(x,y,z+1),(x+math.cos(v)*6*s,y+math.sin(v)*6*s,z+1.4)],[1.5*s,1.*s])); f.add(join(.6,*F_),pal,key)
def cellarmother(ph=0,act='idle',d=-1,k=1.):
    """you look cold, dear"""
    f=still(Fig(250,172,ph,act,d,foot=9,k=k)); f.b.least=5 if k>.6 else 3; L=f.limb; w,c=math.sin(ph*math.tau),math.cos(ph*math.tau); i=F4(ph); big_=k>.6
    ox,oy,rt,reach,up,mouth=0,1.6*w,2*w,0,0,0
    if act=='wind': ox,oy,rt,up,mouth=-8,8+w,10,1.,.2
    if act=='attack': ox,oy,rt,reach,up,mouth=[(-4,8,6,.2,1,.6),(12,-1,-9,1.,.5,1),(16,-7,-13,1.,-.2,1),(7,-2,-4,.4,.2,.4)][i]
    if act=='hurt': ox,oy,rt,up=-11,-5+w,15,-.4
    if act=='trick': ox,oy,rt,up=[(-2,-5,-6,.4),(0,2,4,.2),(0,0,0,.3)][F3(ph)]
    B_=lambda x,y,z=0:(x+ox,y+oy,z); E=lambda x,y,z,r,**q:f.ell(*B_(x,y,z),r,**q)
    # legs: up, over, and down to a hand each. The far ones first
    def leg(x0,kx,ky,fx,z,key,ln=0,s=1.): 
        a=B_(x0,50,z*.4); kn=B_(kx,ky+ln*1.4,z); fy=7+max(0,ln); f.add(L([a,((a[0]+kn[0])/2,(a[1]+kn[1])/2+5,z*.8),kn],[4.6,3.8,3.2]),PALES,key); f.add(L([kn,((kn[0]+fx)/2+(3 if fx>kx else -3),(kn[1]+fy)/2+4,z),(fx,fy+5,z)],[3.3,2.7,2.]),PALES,key); f.add(f.ell(*kn,(3.9,3.9,3.7)),PALES,key); paw(f,fx+(1 if fx>0 else -1),fy,z+1,-12 if fx>0 else 192,key+.2,s*1.1)
    for n_,(x0,kx,ky,fx) in enumerate(((-20,-58,96,-84),(-6,-30,106,-46),(6,62,104,58),(12,78,88,86))): leg(x0,kx,ky,fx+(ox if act=='attack' and fx>0 else 0),-22,1+n_,max(0,w*(-1)**n_)*2.4,.9)
    # the big soft back of her
    ab=skin(join(6,E(-42,56,0,(38,33,32)),E(-68,46,0,(16,15,16))),lambda P:.7*(noise(P,.16,4)-.5)); f.add(ab,PALES,10)
    for x,y,r in((-50,84,4.6),(-62,72,3.4),(-34,87,3.6),(-72,58,3)): f.add(E(x,y,22-abs(x+50)*.3,(r,r*.8,3)),BONN,11)
    
    for m_ in range(4): # rows of stitches down her back
        x=-30-m_*12; f.add((lambda P,x=x,m_=m_:np.maximum(ab(P)-.5,np.abs(np.hypot(P[:,0]*f.d-ox-x-26,(P[:,1]-oy-58)*.8)-30)-1.5)),BONN,12)
    # the middle, and a shawl she made out of herself
    f.add(join(6,E(2,52,0,(20,18,18)),E(16,56,2,(15,16,15))),PALES,14)
    sh=join(5,E(-2,60,1,(23,17,21)),E(-18,54,1,(17,19,21))); hem=lambda x:44+3.4*np.abs(np.sin(x*.21))
    f.add((lambda P:np.maximum(sh(P)-1.2,hem(P[:,0]*f.d-ox)+oy-P[:,1])),LACE,16)
    for n_ in range(7): # the web in it
        a=math.radians(200+n_*22); f.b.mark([f.p(*B_(4,74,26)),f.p(*B_(4+math.cos(a)*18,74+math.sin(a)*17,28)),f.p(*B_(4+math.cos(a)*42,74+math.sin(a)*38,24))],16,-1)
    for r in(12,20,28): f.b.mark([f.p(*B_(4+math.cos(math.radians(v))*r*1.05,74+math.sin(math.radians(v))*r*.94,27)) for v in range(195,335,14)],16,-1)
    for x in range(-34,20,7): f.add(L([B_(x,46,19+8*math.cos(x*.05)),B_(x+.6+w*.6,38+((x*3)%4),20+8*math.cos(x*.05))],[1.1,.8]),LACE,16)
    # near legs
    for n_,(x0,kx,ky,fx) in enumerate(((-24,-64,88,-94),(-10,-36,98,-58))): leg(x0,kx,ky,fx,24,20+n_,max(0,w*(-1)**(n_+1))*2.4,1.05)
    leg(6,56,92,70+(ox if act=='attack' else 0),2,22,max(0,-w)*2,1.05)
    # her face. She means it kindly
    hd_=turn(26,60,ox,oy,rt); hd=lambda x,y,z=0:hd_(x,y,z+14); he=lambda x,y,z,r,rz=0:f.ell(*hd(x,y,z),r,rz=rz+rt)
    f.add(join(3,he(22,82,-4,(18,14,17)),he(18,72,-2,(14,12,15))),BONN,30); 
    for n_ in range(8): a=math.radians(-20+n_*28); f.add(he(24+math.cos(a)*19.4*.9,76+math.sin(a)*18.6,2,(4,4,4.4)),LACE,31)
    f.add(join(4,he(30,74,5,(15,14.6,14)),he(38,68,8,(9,8,9))),PALES,33)
    f.add(L([hd(16,62,12),hd(20,57,15)],[2,1.6]),FIN,34); [f.add(L([hd(20,58,16),hd(20+x,54+y,17)],[2.6,2]),COATR,34) for x,y in((-7,3),(7,2),(-3,-6),(4,-7))]
    if big_:
        dk=f.shut
        for n_,(x,y,s_) in enumerate(((27,77,1),(39,76,1),(20,82,0),(27,86,0),(35,86,0),(43,83,0))):
            if s_: f.add(he(x,y,17-abs(x-31)*.3,(5.2,5.2,2)),TRIM,35+n_); f.eye(["gggggg","gwkkkg","gkkkkg","gkkkkg",".gggg."] if not dk else ["......","gkk.kg","ggkkgg","......"],*hd(x,y,21),g='ecf4ff',w='ffffff',k='3c1430')
            else: f.eye(["wk","kk"] if not dk else ["kk"],*hd(x,y,20),k='3c1430')
        f.add(L([hd(32,77.6,18),hd(34.6,77.4,18)],[1.2,1.2]),TRIM,39)
        if mouth: f.add(he(37,66,16,(5.4,1.6+mouth*2.6,2.4)),ramp('2c0c20','541430','8c2c48'),41); [f.add(L([hd(x,68,19),hd(x-.4*s_,62-mouth*1.4,19.6)],[1.6,.3]),TOOTH,42) for x,s_ in((33.4,1),(41,-1))]
        else: f.eye(["k.....k",".kkkkk."],*hd(36,66,20),k='70304c'); [f.add(L([hd(x,64.4,18),hd(x,60.8,18.6)],[1.2,.3]),TOOTH,42) for x in(33,40)]
        for x in(22,45): f.eye(["pp","pp"] if x<30 else ["p","p"],*hd(x,70,18),p='e8a8b0')
    else: [f.eye(["kk","kk"],*hd(x,77,20),k='3c1430') for x in(28,39)]
    # and the front pair, folded, until they aren't
    for n_,(z,q) in enumerate(((22,0),(34,1))):
        if reach or up>.6: ex,ey=48+q*3+reach*12,74+up*30-q*4; hx_,hy=62+reach*30-q*3+ox,58+up*46-reach*(8+q*9)+oy; way=(70 if up>.6 and reach<.5 else -24)
        else: ex,ey=44+q*2,46+w*.6-q*2; hx_,hy=53+q*3+ox,58+oy+w*.6-q*3+up*10; way=(118,60)[q]
        f.add(L([B_(20,52,z*.6),B_(ex,ey,z)],[4,3.4]),PALES,50+n_*4); f.add(L([B_(ex,ey,z),(hx_,hy,z+3)],[3.4,2.4]),PALES,50+n_*4); f.add(L([(hx_-3,hy-2,z+3),(hx_-1,hy-.6,z+3)],[3.6,3.8]),LACE,51+n_*4); paw(f,hx_+1.6,hy+1,z+4,way,52+n_*4,1.15)
    return f
def egg(ph=0,act='idle',d=-1,k=1.):
    """warm"""
    f=Fig(56,48,ph,'idle' if act in('wind','trick') else act,d,foot=6,k=k); w=math.sin(ph*math.tau); L=f.limb; r=w*5 if act=='idle' else {'wind':8*w,'trick':-9+9*F3(ph)}.get(act,0)
    f.add(skin(f.ell(0,1.6,0,(11,2.6,8)),lambda P:.9*noise(P,.5,3)),LACE,1); e=f.ell(0,12,0,(9.4,12,9),rz=r); f.add(e,PALES,2)
    f.add(band(e,1,f.p(0,7)[1],1.6,.5),LACE,2); f.b.mark([f.p(-8,16,9),f.p(0,12,9),f.p(8,16,9)],2,-1); f.b.mark([f.p(-5,21,9),f.p(1,16,9),f.p(5,10,9)],2,-1)
    f.eye(["kw..kw","kk..kk"] if w>.2 or act!='idle' else ["......","kk..kk"],2.4,14.6,11,k='3c1430',w='ffffff'); f.eye(["b..",".b.","bb.",".b."],-3,20,9,b='665880'); return f
def hatchling(ph=0,act='idle',d=-1,k=1.):
    """hungry"""
    f=Fig(64,54,ph,act,d,foot=6,k=k); w=math.sin(ph*math.tau); L=f.limb; u=max(0,f.arm)
    for s_ in(1,-1):
        for n_,(x,h,o) in enumerate(((5,17,9),(9,20,14),(8,15,19))): z=(-5+n_*4); q=max(0,w*(-1)**(n_+(s_>0))); f.add(L([(s_*x*.6,10,z),(s_*(x+6),h+q+u*3*(s_>0),z+1),(s_*(o+2)+u*5*(s_>0),2+q+u*6*(s_>0 and n_==2),z+2)],[1.7,1.4,1]),PALES,1+n_+(s_>0)*4); f.add(f.ell(s_*(o+2.4)+u*5*(s_>0),2+q+u*6*(s_>0 and n_==2),z+2.6,2.2),PALES,1+n_+(s_>0)*4)
    f.add(f.ell(-7,14,0,(8,7.4,7.4)),PALES,10); f.add(f.ell(3,13.6,3,(9.4,8.8,8.6)),PALES,12); f.add(L([(-4,7,8),(3,5.4,11),(9,7.4,8)],[1.8,2.2,1.6]),LACE,13)
    f.add(join(1,f.ell(-2,21.4,2,(6.4,3,6)),f.ell(-6,19,1,(4,4,6))),BONN,14); f.eyes([(8.4,14,11),(1.4,14.4,12.6)],EYE); f.eye(["k"],4.6,18.4,12); f.eye(["k"],-2.4,18.6,12); f.eye(["pp"],-3,11,12,p='e8a8b0'); f.eye(["k.k",".k."] if f.open<.3 else ["kkk","wkw"],5.6,10.4,12); return f
for n_ in('asker','king','strawking','mill','bookwyrm','cellarmother','egg','hatchling'): globals()[n_]=(lambda g:lambda *a,**k:tidy(g(*a,**k)))(globals()[n_])
ALL=dict(asker=asker,twokings=twokings,twoking=twoking,strawking=strawking,mill=mill,bookwyrm=bookwyrm,cellarmother=cellarmother,egg=egg,hatchling=hatchling)
if __name__=='__main__':
    from multiprocessing import Pool
    n=sys.argv[1]; J=[(a.split(':')[0],float(a.split(':')[1]) if ':' in a else 0) for a in (sys.argv[2] if len(sys.argv)>2 else 'idle,attack:.5').split(',')]; K=float(sys.argv[3]) if len(sys.argv)>3 else 1.
    def go(j): return ALL[n](j[1],j[0],-1,K).im()
    with Pool(4) as p: I=p.map(go,J,chunksize=1)
    per=int(sys.argv[4]) if len(sys.argv)>4 else min(3,len(I)); W,H=I[0].size; o=Image.new('RGBA',(W*per,H*-(-len(I)//per)),(122,150,120,255))
    for m,q in enumerate(I): o.alpha_composite(q,(m%per*W,m//per*H))
    s=max(1,1500//o.width); o.resize((o.width*s,o.height*s),0).convert('RGB').save(f'/tmp/nb_{n}.png'); print(n,o.size,s,I[0].getbbox())
