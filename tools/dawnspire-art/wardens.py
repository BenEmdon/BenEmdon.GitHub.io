# The Wardens in a fight, every act: the same pots as warden2.py, with their arms and heads moved about. And the First Warden coming apart.
import sys; sys.path.insert(0,'/home/claude/work/map')
from warden2 import *
from clay import *; import warden2 as WA
def pose(c,*T): # one move after another, the last one outermost
    F=[]
    for dx,dy,rot,cx,cy in T: a,b=math.cos(math.radians(rot)),math.sin(math.radians(rot)); F.append((dx,dy,a,b,cx,cy))
    def xf(p):
        for dx,dy,a,b,cx,cy in F: x,y=p[0]-cx,p[1]-cy; p=(cx+dx+x*a-y*b,cy+dy+x*b+y*a)
        return p
    c.xf=xf if F else None; return c
def N(act,ph): return {'attack':int(ph*4+.01),'wind':int(ph*2+.01),'hurt':int(ph*2+.01),'trick':int(ph*3+.01),'ult':int(ph*4+.01),'climb':int(ph*3+.01)}.get(act,0)
STEEL=pal('0a0e1a','3c4c64','6c829e','9cb2c8','d4e4f0'); STRAW=pal('141020','4c3c34','80684c','b49c68','dcc890')
def sweeper(ph=0,act='idle'):
    """the jar with the lid, and a broom as old as it is"""
    i=N(act,ph); WA.PH[0]=ph if act=='idle' else .0 if act in('wind','attack','trick') else .5; w=math.sin(ph*math.tau) if act=='idle' else 0; u=w*.7
    c=Clay(150,122,30,11); cx,by=50,104; on=act!='hurt' or i==0
    B={'attack':[(-4,0,-6),(-10,-2,-10),(-12,0,-8),(-4,0,-3)][i],'wind':[(5,1,6),(6,2,8)][i%2],'hurt':[(6,0,9),(3,0,5)][i%2],'trick':[(0,2,0),(0,3,-3),(0,2,3)][i%3]}.get(act,(0,0,0)); B=(*B,cx,by); by-=8
    arm={'attack':[40,-10,-46,-20],'wind':[52,60],'hurt':[14,8],'trick':[10,-14,12]}.get(act,[w*4])[i if act!='idle' else 0]
    lid={'wind':5,'hurt':9 if i==0 else 5,'attack':3,'trick':1}.get(act,0)
    pose(c,B); rings(c,[(70,48+u),(80,60+u),(78,74+u)],(6,7),CD,3); mitt(c,78,80+u,6,1); key(c,85,50+u,ph*math.tau)
    foot(c,cx-13,by+8); foot(c,cx+13,by+8,9,CD)
    c.shape([(cx-14,24+u),(cx+14,24+u),(cx+17,30+u),(cx+27,42+u),(cx+29,56+u),(cx+22,74+u),(cx+14,96),(cx-14,96),(cx-22,74+u),(cx-29,56+u),(cx-27,42+u),(cx-17,30+u)],CL,R=26,cuts=C3); m=c.last
    band(c,m,cx-28,cx+28,39+u,3,11); hoop(c,m,cx-30,cx+30,32+u); hoop(c,m,cx-30,cx+30,70+u); core(c,cx-3,57+u,7,7,m); crack(c,m,[(cx-8,76+u),(cx-12,82+u),(cx-7,86+u),(cx-10,94)])
    c.ball(cx-1,24+u,17,6,CL,cuts=C3); c.ball(cx-1,23+u,14.4,4.6,DK)
    lift=2+w*1.2+lid; c.shape([(cx-14,23+u),(cx-13,13+u-lift),(cx+11,13+u-lift),(cx+12,23+u),(cx-1,27+u)],DK,raw=True,line=False)
    lamp(c,cx-9,19+u-lift*.4,3.6+(act in('attack','wind'))*.7,on,-1); lamp(c,cx+4,19+u-lift*.4,3.6+(act in('attack','wind'))*.7,on,1)
    pose(c,(0,0,{'hurt':12,'wind':-5}.get(act,0),cx+12,13+u-lift),B)
    c.shape([(cx-18,13+u-lift),(cx-15,7+u-lift),(cx-7,2+u-lift),(cx+5,2+u-lift),(cx+13,7+u-lift),(cx+16,13+u-lift),(cx-1,17+u-lift)],CL,R=11,cuts=C3); c.ball(cx-1,1+u-lift,3.4,2.6,BR,cuts=C3)
    pose(c,B); sprig(c,cx+15,30+u,((9,-11),(15,-3),(2,-15)),3.6)
    pose(c,(0,0,arm,26,50+u),B) # and the broom goes with the arm
    c.limb([(20,30+u),(13,92+u)],1.8,STRAW,cuts=C3)
    c.shape([(8,90+u),(18,91+u),(23,108+u),(14,106+u),(8,109+u),(2,105+u),(-1,107+u)],STRAW,raw=True,R=6,cuts=C3); b=c.last
    for a in(2,7,12,17): c.ink([(10+a*.25,93+u),(a,106+u)],STRAW[1],1,b)
    c.shape([(7.6,90+u),(18.4,91+u),(19.4,95+u),(6.6,94+u)],STEEL,raw=True,R=3,cuts=C3)
    rings(c,[(26,48+u),(14,60+u),(17,74+u)],(6.4,7.6),CL,3); mitt(c,17,79+u,6.6,-1)
    pose(c); c.outline('0a0a16')
    if act=='attack' and i in(1,2): # dust, swept at you
        for a in range(26): t=(a*37%100)/100; x=-22+t*46-(i-1)*8; y=106-((a*53)%100)/100*(10+16*(1-t)); c.dot(int(x+30),int(y+11),('98a8bc','c8d4e0','6c7c94')[a%3])
    c.shadow(50,by+8,31,5); return c
def lamplighter(ph=0,act='idle'):
    """four pots high on one wheel, and a lantern that goes round"""
    i=N(act,ph); WA.PH[0]=ph if act=='idle' else 0; w=math.sin(ph*math.tau) if act=='idle' else 0; u=w*.6; c=Clay(176,150,46,14); cx,by=44,129; on=act!='hurt' or i==0; tr=ph*6.28 if act!='attack' else -ph*9
    B={'attack':[(-2,0,-5),(-8,0,-12),(-9,0,-13),(-3,0,-5)][i],'wind':[(4,0,7),(5,0,9)][i%2],'hurt':[(6,0,11),(3,0,6)][i%2],'trick':[(0,0,-3),(0,0,0),(0,0,3)][i%3]}.get(act,(0,0,w*1.4)); B=(*B,cx+2,by-9)
    H={'attack':[-6,-13,-15,-6],'wind':[8,10],'hurt':[14,8],'trick':[-12,0,12]}.get(act,[w*2])[i if act!='idle' else 0]; H=(0,0,H,cx,40)
    hot={'wind':1,'attack':1 if i<3 else 0,'trick':i==1}.get(act,0)
    c.ball(cx+2,by-9,12,12,BR,cuts=C3); c.ball(cx+2,by-9,8,8,CD,cuts=C3); c.ball(cx+2,by-9,2.4,2.4,BR); [c.ink([(cx+2+3*math.cos(a+tr),by-9+3*math.sin(a+tr)),(cx+2+7*math.cos(a+tr),by-9+7*math.sin(a+tr))],CL[0]) for a in(0,1.05,2.1,3.14,4.19,5.24)]
    pose(c,B); c.shape([(cx-7,by-22),(cx+10,by-22),(cx+8,by-7),(cx+4,by-7),(cx+4,by-14),(cx-2,by-14),(cx-2,by-7),(cx-5,by-7)],BR,raw=True,R=4,cuts=C3)
    def pot(y,h,r0,r1,r2,p,dx=0): c.shape([(cx+dx-r0,y+u),(cx+dx+r0,y+u),(cx+dx+r1,y+h*.38+u),(cx+dx+r2,y+h+u),(cx+dx-r2,y+h+u),(cx+dx-r1,y+h*.38+u)],p,R=r1*.95,cuts=C3); return c.last
    m=pot(81,28,11,21,10,CL,0); band(c,m,cx-22,cx+22,89+u,3,9); hoop(c,m,cx-20,cx+20,100+u,3,2,4); crack(c,m,[(cx+10,81+u),(cx+14,89+u),(cx+9,95+u),(cx+13,103+u)])
    m=pot(59,24,8,15,9,CL,1); core(c,cx-1,71+u,5.4,5.4,m); m=pot(41,20,6,11,6,CL,0); hoop(c,m,cx-12,cx+12,47+u,3,1.6,3)
    rings(c,[(cx+17,87+u),(cx+27,95+u),(cx+21,105+u)],(4.2,5),CD,3)
    a={'attack':[30,70,84,40],'wind':[-14,-20],'trick':[120,140,120],'hurt':[-30,-14]}.get(act,[w*3])[i if act!='idle' else 0]; pose(c,(0,0,a,cx-17,87+u),B); rings(c,[(cx-17,87+u),(cx-28,95+u),(cx-20,106+u)],(4.6,5.2),CL,3); mitt(c,cx-18,110+u,4.4,1)
    pose(c,(0,3,0,0,0),H,B)
    c.shape([(cx-15,37+u),(cx+15,37+u),(cx+13,41+u),(cx-13,41+u)],BR,raw=True,R=3,cuts=C3)
    c.shape([(cx-12,17+u),(cx+12,17+u),(cx+14,37+u),(cx-14,37+u)],pal('08060c','5c1c0c','b04014','fc9c3c') if hot else pal('08060c','14080c','2c0a10','5c0c14') if on else DK,raw=True,R=12,cuts=(-.2,.6)); m=c.last
    lamp(c,cx-6.4,27+u,4.4+hot,on,-1); lamp(c,cx+6.4,27+u,4.4+hot,on,1)
    for x in(-13,13): c.ink([(cx+x*.88,17+u),(cx+x,37+u)],BR[2],2,None); c.ink([(cx+x*.88-1,18+u),(cx+x-1,36+u)],BR[3],1)
    c.shape([(cx-19,17+u),(cx-12,10+u),(cx-4,4+u),(cx+4,4+u),(cx+12,10+u),(cx+19,17+u),(cx,20+u)],CL,R=9,cuts=C3); c.ball(cx,2.6+u,3,2.6,BR,cuts=C3)
    c.shape([(cx+13,16+u),(cx+25,13+u),(cx+26,31+u),(cx+15,37+u)],BR,raw=True,R=4,cuts=(-.3,.2,.7)); [c.ink([(cx+24,y+u),(cx+15,y+2.4+u)],BR[1],1,c.last) for y in(17,21,25,29)]
    ex,ey=c.T([(cx-14,29+u)])[0]; pose(c); c.outline('0a0a16')
    if act=='attack' and i in(1,2): # a throw of fire off the lamp
        for a in range(90): t=(a*61%97)/97; q=((a*37)%89)/89-.5; x=ex-t*46*(1 if i==1 else 1.1); y=ey+t*30+q*(6+26*t); s=t+abs(q)*.8; (c.a[...,3][min(149,max(0,int(y))),min(175,max(0,int(x)))]==0) and [c.dot(int(x)+j,int(y)+k,'fffbd0' if s<.3 else 'fcd45c' if s<.6 else 'fc8c30' if s<.9 else 'd84820') for j in(0,1) for k in(0,1)]
    c.shadow(cx+2,by,17,4); return c
def bellringer(ph=0,act='idle'):
    """a bell with feet. It jumps, and it comes down"""
    i=N(act,ph); WA.PH[0]=ph if act=='idle' else 0; w=math.sin(ph*math.tau) if act=='idle' else 0; c=Clay(112,96,26,30); cx,by=30,59; u=w*.8; on=act!='hurt' or i==0
    r,up,sq={'attack':[(-14,-14,1.06),(-22,-9,1.02),(14,0,.94),(6,0,1)][i],'wind':[(0,2,.90),(3,3,.88)][i%2],'hurt':[(16,-2,1),(-8,0,1)][i%2],'trick':[(-18,-3,1),(18,-3,1),(-8,0,1)][i%3]}.get(act,(w*2.4,0,1))
    k=1.18; S=lambda c_,*T:pose(c_,*T); base=c.k
    def SC(*T): # everything a bit bigger than it was drawn
        pose(c,*T); f=c.xf or (lambda p:p); c.xf=lambda p:f((cx+(p[0]-cx)*k,by+(p[1]-by)*k*(sq if sq<1 else 1)))
    F=up*.8; SC((0,F,0,0,0)); foot(c,cx-8,by,6); foot(c,cx+9,by,6,CD); SC((0,up-3,r,cx,20))
    cl=r*-1.1; f0=c.xf; SC((0,0,cl,cx,20),(0,up-3,r,cx,20)); c.limb([(cx,40),(cx,53)],1.6,BR); c.ball(cx,53,4,4,BR,cuts=C3); SC((0,up-3,r,cx,20))
    c.shape([(cx-6,14),(cx+6,14),(cx+14,22),(cx+18,36),(cx+24,48),(cx,52),(cx-24,48),(cx-18,36),(cx-14,22)],CL,R=20,cuts=C3); m=c.last
    band(c,m,cx-24,cx+24,37,3,10); hoop(c,m,cx-26,cx+26,46,3.4,2.4,6)
    c.shape([(cx-14,25),(cx+6,25),(cx+7,34),(cx-15,34)],DK,R=3,clip=m); g=2.9+(act in('attack','wind'))*.8; lamp(c,cx-9.4,30,g,on,-1); lamp(c,cx+2,30,g,on,1)
    crack(c,m,[(cx+13,20),(cx+10,26),(cx+15,31),(cx+12,37)]); c.ball(cx,12,4.4,3.6,BR,cuts=C3); c.ball(cx,11.6,1.8,1.4,DK); pose(c); c.outline('0a0a16')
    if act in('attack','trick') and i in(1,2): # the note, going out of it
        yy,xx=np.mgrid[0:c.h,0:c.w]; d=np.hypot((xx-56)*.8,yy-66); t=np.tile(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16,(24,28)); 
        for R_ in((34,44) if i==1 else (38,50)): z=(np.abs(d-R_)<1.6)&(c.a[...,3]==0)&(t<.62); c.a[z]=(*hx('bfe4ff'),255)
    c.shadow(cx,by,26,4.4); return c
def doorkeeper(ph=0,act='idle'):
    """an oven with its doors shut. It has decided"""
    i=N(act,ph); WA.PH[0]=ph if act=='idle' else 0; w=math.sin(ph*math.tau) if act=='idle' else 0; u=w*.6; c=Clay(236,150,60,37); cx,by=62,106; on=act!='hurt' or i==0
    B={'attack':[(-2,0,-5),(-10,0,-12),(-12,0,-13),(-4,0,-4)][i],'wind':[(3,2,3),(3,3,4)][i%2],'hurt':[(5,0,6),(3,0,3)][i%2],'trick':[(0,2,0),(0,4,0),(0,2,0)][i%3]}.get(act,(0,0,0)); B=(*B,cx-16 if act=='attack' else cx+14,by)
    L={'attack':[96,60,6,14],'wind':[-24,-30],'hurt':[-34,-16],'trick':[-20,-44,-26]}.get(act,[w*3])[i if act!='idle' else 0]; Rr={'attack':[-40,-20,20,10],'wind':[24,30],'hurt':[-20,-8],'trick':[20,44,26]}.get(act,[-w*3])[i if act!='idle' else 0]
    pose(c,B); key(c,111,44+u,ph*math.tau,1.1); pose(c,(0,0,Rr,98,36+u),B); rings(c,[(98,36+u),(110,54+u),(106,78+u)],(8.4,10),CD,3); mitt(c,106,88+u,8,1)
    pose(c,*([B] if act=='attack' else [])); foot(c,cx-20,by,12); foot(c,cx+20,by,12,CD); pose(c,B)
    c.shape([(cx-38,98),(cx-40,52+u),(cx-36,30+u),(cx-20,17+u),(cx,13+u),(cx+20,17+u),(cx+36,30+u),(cx+40,52+u),(cx+38,98)],CL,R=22,cuts=C3); m=c.last
    for y,o in((40,0),(56,5),(72,0),(88,5)):
        for s in(-1,1): c.ink([(cx+s*41,y+u),(cx+s*25,y+u)],CL[1],1,m); c.ink([(cx+s*(33-o),y+u),(cx+s*(33-o),y+16+u)],CL[1],1,m)
    for a in(-60,-36,-12,12,36,60): t=math.radians(a-90); c.ink([(cx+26*math.cos(t),48+30*math.sin(t)+u),(cx+44*math.cos(t),50+40*math.sin(t)+u)],CL[1],1,m)
    A=lambda r,g:[(cx-r,98-g),(cx-r,48+u)]+[(cx-r*math.cos(j*math.pi/10),48-r*1.02*math.sin(j*math.pi/10)+u) for j in range(1,10)]+[(cx+r,48+u),(cx+r,98-g)]
    c.shape(A(27,0),CD,raw=True,R=4,cuts=C3); c.shape(A(23,2),BR,raw=True,R=6,cuts=(-.4,.52,.95)); d=c.last; c.ink([(cx,24+u),(cx,97)],BR[1],1.6,d)
    for y in(60,84): c.shape([(cx-23,y),(cx+23,y),(cx+23,y+4),(cx-23,y+4)],BR,raw=True,R=2,clip=d,cuts=C3)
    ey=5.4+(act in('attack','wind'))*1.
    for sd in(-1,1): c.shape([(cx+sd*11-8,50+u),(cx+sd*11-8,38+u),(cx+sd*11+8,38+u),(cx+sd*11+8,50+u)],DK,raw=True,R=3); lamp(c,cx+sd*11,45+u,ey,on,sd)
    core(c,cx,72,8,8); crack(c,m,[(cx+28,22+u),(cx+31,30+u),(cx+27,36+u),(cx+33,44+u)])
    c.shape([(cx+6,18+u),(cx+8,6+u),(cx+22,6+u),(cx+25,20+u)],CD,raw=True,R=8,cuts=C3); c.ball(cx+15,6+u,8.4,3,CD,cuts=C3); c.ball(cx+15,5.4+u,6,1.8,DK,line=False)
    pose(c,(0,0,L,28,38+u),B); rings(c,[(26,36+u),(12,54+u),(16,80+u)],(9,10.6),CL,3); mitt(c,16,90+u,8.6,-1); pose(c); c.outline('0a0a16')
    c.shadow(cx,by,44,6); return c
# ---- the biggest one. Nobody's inside, as far as anybody knows
GRN=pal('101c1c','1c3430','2c4c40','447058','6c9474')
def first(ph=0,act='idle',br=None):
    """br: 0 to 1, coming apart"""
    i=N(act,ph); b_=br or 0; WA.PH[0]=ph if act=='idle' and br is None else (0 if act!='hurt' else .5); w=math.sin(ph*math.tau) if act=='idle' and br is None else 0; u=w*.8
    c=Clay(332,214,60,30); cx,by=106,176; on=(act!='hurt' or i==0) and b_<.3; hot=(act in('attack','wind','ult'))*1.2
    B={'attack':[(3,0,3),(-8,0,-7),(-10,0,-8),(-4,0,-3)][i],'wind':[(4,2,3),(5,3,4)][i%2],'hurt':[(6,0,5),(3,0,2)][i%2],'trick':[(0,2,0),(0,3,-2),(0,2,2)][i%3],'ult':[(0,3,0),(0,4,3),(-8,0,-7),(-5,0,-4)][i]}.get(act,(0,0,0)); B=(*B,cx-24 if act in('attack','ult') else cx+24,by)
    I=0 if act=='idle' else i
    LA={'attack':[118,74,8,14],'wind':[-14,-18],'hurt':[-26,-12],'trick':[-8,-16,-8],'ult':[60,130,20,10]}.get(act,[w*2.4])[I]; RA={'attack':[-16,-34,10,4],'wind':[14,18],'hurt':[-14,-6],'trick':[-30,-64,-30],'ult':[-60,-130,-16,-8]}.get(act,[-w*2.4])[I]
    HD={'attack':(-3,1,-5),'wind':(1,2,4),'hurt':(5,-2,10) if i==0 else (3,0,5),'trick':(0,0,-6+6*(i%3)),'ult':(0,-1,0)}.get(act,(0,w*.8,w*1.2))
    # coming apart: the head goes first, then the arms, then it opens down the middle
    E=lambda t0,t1:max(0,min(1,(b_-t0)/(t1-t0))); hd=E(.18,.62)**2; la=E(.30,.74)**2; ra=E(.24,.66)**2; op=E(.42,1)**1.5
    Hx=(HD[0]+hd*78,HD[1]+hd*128,HD[2]+hd*118,cx,40); LAx=(-la*4,la*54,LA+la*64,46,60+u); RAx=(ra*8,ra*66,RA-ra*50,160,56+u)
    arms=lambda:None
    def right():
        P=[(158,54+u),(186,78+u),(180,118+u)]; c.limb(P,5,BR,cuts=C3)
        for a,b in(((164,52),(190,72)),((158,62),(178,84)),((190,84),(186,114)),((176,88),(174,114))): c.limb([(a[0],a[1]+u),(b[0],b[1]+u)],2.2,BR,cuts=C3)
        for x,y,r in((160,54,9),(186,78,8),(180,118,8)): c.ball(x,y+u,r,r,BR,cuts=C3); c.ball(x,y+u,r*.4,r*.4,DK,line=False)
        for a in(-12,-2,8): c.limb([(180+a*.7,122+u),(180+a*1.2,136+u),(178+a*.8,148+u)],[3.6,3,2],BR,cuts=C3)
    def left():
        rings(c,[(56,60+u),(26,84+u),(24,122+u)],(14,17),CL,4); c.ball(25,140+u,17,15,BR,cuts=C3)
        for q in range(4): c.limb([(14+q*7.4,144+u),(13+q*7.6,155+u)],4,BR,cuts=C3)
        c.limb([(38,136+u),(43,146+u)],4.2,BR,cuts=C3)
    pose(c,B); key(c,190-26,62+u,ph*math.tau,2) if b_<.5 else None
    pose(c,RAx,B); right(); pose(c,*([B] if act in('attack','ult') else [])); foot(c,cx-32,by,22); foot(c,cx+34,by,22,CD)
    # the body: two halves of one pot. They only part at the end
    BODY=[(cx-54,166),(cx-62,124+u),(cx-60,88+u),(cx-48,58+u),(cx-30,42+u),(cx+30,42+u),(cx+48,58+u),(cx+60,88+u),(cx+62,124+u),(cx+54,166)]
    def body(side=0):
        c.shape(BODY,CL,R=38,cuts=C3); m=c.last
        for k,y in enumerate((64,78,92,106,120,134,148)):
            o=(k%2)*9
            for s in(-1,1):
                c.ink([(cx+s*64,y+u),(cx+s*40,y+2+u)],CL[1],1,m)
                for x in(42+o,58+o): c.ink([(cx+s*x,y+u+1),(cx+s*x,y+14+u)],CL[1],1,m)
        hoop(c,m,cx-64,cx+64,140+u,8,7,14); band(c,m,cx-62,cx+62,50+u,7,17,h=6)
        # a plate over the front of it, bolted on all the way round, and the big light in the middle
        A=lambda r,g:[(cx-r,134-g+u),(cx-r,92+u)]+[(cx-r*math.cos(j*math.pi/12),92-r*1.0*math.sin(j*math.pi/12)+u) for j in range(1,12)]+[(cx+r,92+u),(cx+r,134-g+u)]
        c.shape(A(36,0),BR,raw=True,R=5,cuts=C3); c.shape(A(31,4),CL,raw=True,R=24,cuts=(-.12,.42,.86)); g=c.last
        for y in(72,): c.ink([(cx-32,y+u+4),(cx,y+u),(cx+32,y+u+4)],CL[1],1.4,g)
        c.ink([(cx-32,118+u),(cx+32,118+u)],CL[1],1.4,g); c.ink([(cx,60+u),(cx,72+u)],CL[1],1.2,g); c.ink([(cx,118+u),(cx,130+u)],CL[1],1.2,g)
        for x,y in((-25,124),(25,124),(-9,124),(9,124),(-26,84),(26,84),(-17,70),(17,70),(0,65)): c.ball(cx+x,y+u,1.9,1.9,BR,line=False,cuts=C3)
        core(c,cx,97+u,14,15,g); 
        crack(c,m,[(cx+42,56+u),(cx+47,68+u),(cx+42,80+u),(cx+51,94+u),(cx+46,108+u),(cx+55,124+u)])
        c.shape([(cx-52,168),(cx-62,150),(cx-54,146),(cx-46,154),(cx-36,150),(cx-28,158),(cx-16,157),(cx-10,168)],GRN,R=6,clip=m,cuts=(.05,.4,.85),tex=lambda x,y:((x+y)%2)*.35-.17,line=False)
        for s in(-1,1): x=cx+s*50; c.shape([(x-14,58+u),(x-11,32+u),(x+11,32+u),(x+14,58+u)],CD if s>0 else CL,raw=True,R=11,cuts=C3); hoop(c,c.last,x-14,x+14,46+u,4,2,4); c.ball(x,32+u,12.6,4.6,CD if s>0 else CL,cuts=C3); c.ball(x,31+u,9,2.8,DK,line=False)
        return m
    if not op:
        pose(c,B); m=body()
        if b_: # it splits, and the light comes out through the splits
            n=int(E(.0,.42)*7)+1; R_=random.Random(5)
            for k in range(n):
                a=k*2.4+.5; x,y=cx+math.cos(a)*15,97+math.sin(a)*15; P=[(x,y)]
                for j in range(5): x+=math.cos(a)*9+R_.uniform(-5,5); y+=math.sin(a)*9+R_.uniform(-5,5); P.append((x,y))
                c.ink(P,'0c1c44',4,m); c.ink(P,'74ccff',2.2,m); c.ink(P,'e8fcff',1,m)
    else: # two halves, falling outwards, jagged where it went
        keep=c.a.copy()
        for s in(1,-1):
            c.a[...]=0; pose(c,(s*op*17,op*20,s*op*46,cx+s*44,by-6)); m=body(); zig=[(cx+s*(3+ (6 if j%2 else -4)),30+j*13) for j in range(12)]; half=c.mask([c.T([(cx+s*140,10),*zig,(cx+s*140,190)])]); 
            c.a[~half]=0; e=half&(c.a[...,3]>0); ed=e&~(np.roll(e,1,1)&np.roll(e,-1,1)&np.roll(e,1,0)&np.roll(e,-1,0)); c.a[ed]=(10,14,26,255); k=c.a[...,3]>0; keep[k]=c.a[k]
        c.a[...]=keep
    if hd<1: # the head: a lid, a slot, and two red lights in it
        pose(c,Hx,B)
        c.shape([(cx-24,46+u),(cx-26,30+u),(cx+26,30+u),(cx+24,46+u),(cx,52+u)],CD,R=14,cuts=C3); c.shape([(cx-21,42+u),(cx-22,31+u),(cx+22,31+u),(cx+21,42+u),(cx,46+u)],DK,raw=True,line=False)
        lamp(c,cx-11,40+u,6+hot,on,-1); lamp(c,cx+11,40+u,6+hot,on,1)
        c.shape([(cx-33,31+u),(cx-29,20+u),(cx-14,12+u),(cx+14,12+u),(cx+29,20+u),(cx+33,31+u),(cx,37+u)],CL,R=16,cuts=C3); l=c.last; hoop(c,l,cx-33,cx+33,24+u,5,5,9)
        for x,h in((-24,8),(-16,12),(-8,9),(0,15),(8,7),(16,11),(24,8)):
            y=20-(1-(x/30)**2)*8+u; c.shape([(cx+x-2.6,y),(cx+x-2.6,y-h),(cx+x+2.6,y-h-1),(cx+x+2.6,y)],pal('3c2c34','a89480','d8c8a8','f8f0d8'),raw=True,R=3,cuts=(-.1,.5)); c.ink([(cx+x,y-h),(cx+x+.6,y-h-2.6)],'1c1218',1)
    pose(c,LAx,B); left(); pose(c); c.outline('0a0a16')
    if op<.6: c.shadow(cx,by,70,8)
    if b_>.36: # nobody can see a thing in there for the dust
        g=min(1,(b_-.36)/.34); SM=pal('3c4860','54627e','7888a4','a4b4c8','d0dce8'); R_=random.Random(9); PP=sorted([(R_.random(),R_.random(),R_.random()) for k in range(34)],key=lambda q:-q[1])
        for a,h_,r_ in PP:
            hump=1-abs(a-.5)*1.5; x=cx+(a-.5)*(40+118*g); y=by-6-h_*112*g*max(.12,hump); r=(9+15*r_)*(.45+.55*g)*(1.1-h_*.35)
            c.ball(x,y,r,r*.86,SM[:1]+SM[1:] if h_>.25 else SM[:4],line=False,R=r,cuts=(-.05,.36,.72),tex=lambda x_,y_:((x_+y_)%2)*.22-.11)
    return c
RB=pal('07060f','151228','221f44','343062','4c4884','7470ac'); LN=pal('1c0c14','4c1420','7c2028','b03c34','dc7050'); SK=pal('2c1c28','6c5058','9c8080','c8b0a8','e8d8cc'); HR=pal('1c1c28','545468','8c8ca0','c4c4d0','f0f0f4'); SV=pal('14141c','3c4050','70788c','a8b0c0','e8ecf4'); C3=(-.05,.32,.68,.93)
def gloam(ph=0,act='idle'):
    """the dark wizard. An old man in a big hat, and very pleased with himself"""
    i=N(act,ph); w=math.sin(ph*math.tau) if act=='idle' else 0; u=w*.7; c=Clay(188,152,34,22); cx,by=60,124; I=0 if act=='idle' else i
    B={'attack':[(3,0,4),(-6,0,-7),(-9,0,-10),(-3,0,-3)][I%4],'wind':[(3,1,3),(4,1,5)][I%2],'hurt':[(6,0,11),(3,0,5)][I%2],'trick':[(0,1,-2),(-2,2,-7),(0,1,-2)][I%3],'ult':[(0,2,0),(0,-6,0),(0,-9,0),(0,-3,0)][I%4],'climb':[(0,0,-4),(0,0,5),(0,0,0)][I%3]}.get(act,(0,0,0)); B=(*B,cx,by)
    LA={'attack':[70,54,60,20],'wind':[84,96],'hurt':[-20,-8],'trick':[6,10,6],'ult':[60,112,122,70],'climb':[-30,-34,20]}.get(act,[w*3])[I]; RA={'attack':[-10,-18,-14,-6],'wind':[-14,-18],'hurt':[-54,-24],'trick':[-96,-150,-120],'ult':[-60,-112,-122,-70],'climb':[16,22,-60]}.get(act,[-w*2])[I]
    HD={'attack':(-2,0,-4),'wind':(1,0,4),'hurt':(3,0,8),'trick':(-1,2,-8),'ult':(0,-1,0)}.get(act,(0,0,w*1.2)); HD=(*HD,cx,54); HT={'hurt':[(2,-7,12),(1,-3,6)][I%2],'trick':[(-1,-1,-4),(-6,-3,-24),(-3,-1,-10)][I%3],'ult':[(0,0,0),(0,-4,0),(0,-6,3),(0,-2,0)][I%4]}.get(act,(0,0,0)); HT=(*HT,cx,34)
    big={'wind':1.5,'attack':[2.0,0,0,.8][I%4],'ult':[1.5,2.2,2.4,1][I%4],'hurt':0,'climb':0,'trick':0}.get(act,1); cast=0; pose(c,B)
    # the coat, right down to the floor, open at the front over a dark red lining
    c.shape([(cx-12,56+u),(cx+13,56+u),(cx+20,72+u),(cx+24,94),(cx+32,122),(cx+20,119),(cx+10,124),(cx,120),(cx-10,124),(cx-19,119),(cx-31,122),(cx-23,94),(cx-19,72+u)],RB,R=18,cuts=C3); m=c.last
    c.shape([(cx-6,60+u),(cx+2,60+u),(cx+5,84),(cx+10,122),(cx-1,119),(cx-11,122),(cx-8,84)],LN,R=9,cuts=C3,clip=m); q=c.last
    c.shape([(cx-5,60+u),(cx+2,60+u),(cx+3,80),(cx+5,112),(cx-2,108),(cx-7,112),(cx-6,80)],pal('08080f','14141f','20202f','303044'),R=6,cuts=C3,clip=m)
    for a,b in((-13,-24),(-10,-17),(12,17),(15,25)): c.ink([(cx+a,74+u),((cx*2+a+b)/2+1,96),(cx+b,119)],RB[1],1.2,m)
    for y in(68,75,82): c.dot(*map(int,c.T([(cx-2,y+u*.6)])[0]),SV[4])
    # shoulders: a short cape with a ragged edge
    c.shape([(cx-10,52+u),(cx+11,52+u),(cx+22,62+u),(cx+27,75+u,1),(cx+20,72+u),(cx+15,79+u,1),(cx+10,72+u),(cx+2,70+u),(cx-6,72+u),(cx-12,79+u,1),(cx-18,72+u),(cx-26,75+u,1),(cx-21,62+u)],RB,R=9,cuts=C3); k=c.last
    # arms. One's behind his back till he wants it; the other has a flame in its fingers, going out
    lift=cast*18
    for s in(1,-1):
        pose(c,(0,0,LA if s<0 else RA,cx+s*17,64+u),B); X=lambda x:cx+s*x; hx_,hy_=(X(29),82-lift+u) if s<0 else (X(24),92-lift*1.4+u)
        c.limb([(X(17),64+u),(X(25),(74 if s<0 else 78)-lift*.5+u),(hx_,hy_)],[6,5.4,8],RB,cuts=C3); c.ball(hx_-(2 if s<0 else 0),hy_+2,5,4.4,LN,cuts=C3)
        if s<0: # a long thin hand, palm up
            c.ball(hx_-4,hy_+1,3.6,2.8,SK,cuts=C3); [c.limb([(hx_-5+a,hy_),(hx_-8+a*1.5,hy_-4),(hx_-7+a*1.3,hy_-8)],[1.1,1,.6],SK,cuts=C3) for a in(-3,0,3)]
            hp=c.T([(hx_-7,hy_-9)])[0]
            if big: # the fire in it stands up whichever way the hand's turned
                pose(c); fx,fy=hp[0]-c.o[0],hp[1]-c.o[1]; k=big; FP=pal('123c84','2c88ec','74ccff','e8fcff'); c.ball(fx,fy-3*k,6*k,6*k,pal('0c1c44','123c84'),line=False) if k>1.4 else 0; c.shape([(fx-3*k,fy),(fx-3.8*k,fy-5*k),(fx+w,fy-14*k,1),(fx+3.2*k,fy-5*k),(fx+3*k,fy),(fx,fy+2*k)],FP,R=3*k,cuts=(-.2,.4)); [c.dot(*map(int,c.T([(fx+a*k,fy-15*k-b_+w)])[0]),'74ccff') for a,b_ in((2,3),(-2,6),(3,9),(0,12))]
        else: c.ball(hx_+1,hy_+4,3.2,3.2,SK,cuts=C3); [c.limb([(hx_+a,hy_+5),(hx_+a*1.6,hy_+11)],[1.1,.6],SK,cuts=C3) for a in(-2,0,2)]
    pose(c,B)
    # collar, stood up round his ears
    for s in(1,-1): X=lambda x:cx+s*x; c.shape([(X(3),62+u),(X(13),56+u),(X(19),38+u,1),(X(12),46+u),(X(8),54+u)],RB,R=5,cuts=C3)
    pose(c,HD,B)
    # the head: long, narrow, pointed ears, a nose to look down
    for s in(1,-1): X=lambda x:cx+s*x; c.shape([(X(9),40+u),(X(20),35+u,1),(X(16),42+u),(X(9),46+u)],SK,R=3,cuts=C3)
    c.shape([(cx-10,34+u),(cx+9,34+u),(cx+9.6,42+u),(cx+7,50+u),(cx+1,57+u),(cx-3,58+u),(cx-8,50+u),(cx-10.6,42+u)],SK,R=9,cuts=(-.1,.3,.8)); f=c.last
    c.shape([(cx-12,32+u),(cx+12,32+u),(cx+11,40.6+u),(cx-12,40.6+u)],pal(SK[0],'5c4454','6c5464'),raw=True,line=False,clip=f) # his hat's shadow
    for s in(-1,1): # eyes with rings under them, and nothing in them but the blue
        x=cx-1.5+s*4.6; c.ink([(x-2.4,45+u),(x+2.4,44.6+u)],SK[1],1,f); c.cells(['.....','kkkkk'] if act=='hurt' or(act=='idle' and ph>.9) else ['kkkkk','.BBB.'] if act in('attack','ult','wind') else ['kkkkk','.bBb.'],x-2,41+u,dict(k='140c18',b='2c88ec',B='e8fcff'),flip=s>0); c.ink([(x+s*3.4,37+u),(x-s*3,39.4+u)],HR[1],1.8,f)
    c.shape([(cx-3,41+u),(cx-1,41+u),(cx+0,48+u),(cx-3,50+u),(cx-5,48.4+u)],SK,R=2,cuts=(.0,.4)); c.ink([(cx-6,53+u),(cx-2,53.6+u),(cx+3,51.6+u)],'3c1c28',1,f)
    # a beard cut to a point, and hair he hasn't cut at all
    c.shape([(cx-6,54+u),(cx-2,55+u),(cx+3,53.6+u),(cx+2,61+u),(cx-2+w*.5,70+u,1),(cx-5,61+u)],HR,R=3,cuts=C3)
    for s in(1,-1): X=lambda x:cx+s*x; c.shape([(X(8),36+u),(X(11),37+u),(X(12.6),48+u),(X(15+w*.5),62+u,1),(X(10.4),56+u),(X(8.4),46+u)],HR,R=3,cuts=C3)
    pose(c,HT,HD,B)
    # the hat: wide, black-blue, bent over twice, with a snuffed candle for a pin
    c.shape([(cx-29,36+u),(cx-20,30.6+u),(cx-8,28.6+u),(cx+8,28.6+u),(cx+20,30+u),(cx+30,33+u),(cx+24,39+u),(cx+8,41+u),(cx-10,41+u),(cx-23,40.6+u)],RB,R=5,cuts=(-.1,.3,.7)); b=c.last
    c.shape([(cx-13,34+u),(cx-10,18+u),(cx-3,4+u),(cx+7,-3+u),(cx+18,-2+u+w*.5),(cx+27,7+u+w,1),(cx+17,5+u+w*.5),(cx+12,9+u),(cx+13,20+u),(cx+15,34+u),(cx+1,37+u)],RB,R=11,cuts=C3); h=c.last
    c.shape([(cx-14,29+u),(cx+1,32+u),(cx+15,29+u),(cx+16,34+u),(cx+1,37.4+u),(cx-14,34+u)],LN,raw=True,R=3,cuts=C3,clip=h)
    for P in([(cx-6,18+u),(cx+2,21+u),(cx+11,17+u)],[(cx-1,8+u),(cx+5,10+u),(cx+12,7+u)]): c.ink(P,RB[1],1.2,h)
    c.shape([(cx-7,33+u),(cx-3,33+u),(cx-3,25+u),(cx-7,25.6+u)],pal('3c3c4c','a8a4b0','d8d4dc','f8f4f4'),raw=True,R=2,cuts=(-.1,.5)); c.ink([(cx-5,25+u),(cx-4.4,22+u)],'0a0a10',1)
    pose(c); c.outline('04040a')
    if act=='attack' and i in(1,2): # the word he said, on its way
        for a in range(64): t=(a*61%97)/97; q=((a*37)%89)/89-.5; x=cx-46-t*44; y=60+t*22+q*(6+20*t)+math.sin(t*9+i)*4; s=t+abs(q)*.7; [c.dot(int(x)+34+j,int(y)+22+k,'e8fcff' if s<.35 else '74ccff' if s<.7 else '2c88ec' if s<1 else '5c3c9c') for j in(0,1) for k in(0,1)]
    if act=='ult' and i in(1,2): [c.dot(int(cx+34+math.cos(a*.7)*(46+a%9)),int(60+22-math.sin(a*.7)*(50+a%7)),('74ccff','e8fcff','8c5cd8')[a%3]) for a in range(44)]
    c.shadow(cx,by,34,5); return c
def wreck(front=0):
    """what's left of it. The far half first, then the near rim he puts his hands on"""
    c=Clay(332,214,60,30); cx,by=106,176; WA.PH[0]=.25; R_=random.Random(3)
    if not front:
        # the back of the pot, still standing, broken along the top
        T=[(cx-52,by-2),(cx-57,by-34),(cx-50,by-52),(cx-41,by-43),(cx-33,by-60),(cx-22,by-50),(cx-11,by-66),(cx+1,by-55),(cx+13,by-63),(cx+24,by-48),(cx+35,by-56),(cx+44,by-40),(cx+54,by-34),(cx+52,by-2)]
        c.shape(T,pal('080b14','10182a','1c283c','2c3c54','40546c'),raw=True,R=16,cuts=(.2,.6,.95)); m=c.last
        for y,o in((10,0),(24,8),(38,0),(52,8)): c.ink([(cx-60,by-y),(cx+60,by-y)],'0c1220',1,m); [c.ink([(cx+x+o,by-y),(cx+x+o,by-y-14)],'0c1220',1,m) for x in range(-60,60,17)]
        hoop(c,m,cx-58,cx+58,by-30,5,6,9)
        # the arm somebody made it, sticking up, and the big fist
        pose(c,(34,42,38,160,56)); P=[(158,54),(186,78),(180,118)]; c.limb(P,5,BR,cuts=C3); [c.ball(x,y,r,r,BR,cuts=C3) for x,y,r in((160,54,9),(186,78,8),(180,118,8))]; [c.limb([(180+a*.7,122),(180+a*1.2,136),(178+a*.8,148)],[3.6,3,2],BR,cuts=C3) for a in(-12,-2,8)]
        pose(c)
    else:
        for x,y,r in((22,4,13),(6,1,9),(192,2,12)): c.ball(x,by-r*.6-y+3,r,r*.8,CL if x<100 else CD,cuts=C3)
        # its head, on one side, lights out
        pose(c,(66,137,64,cx,30)); c.shape([(cx-24,46),(cx-26,30),(cx+26,30),(cx+24,46),(cx,52)],CD,R=14,cuts=C3); c.shape([(cx-21,42),(cx-22,31),(cx+22,31),(cx+21,42),(cx,46)],DK,raw=True,line=False); lamp(c,cx-11,40,5,0,-1); lamp(c,cx+11,40,5,0,1)
        c.shape([(cx-33,31),(cx-29,20),(cx-14,12),(cx+14,12),(cx+29,20),(cx+33,31),(cx,37)],CL,R=16,cuts=C3); hoop(c,c.last,cx-33,cx+33,24,5,5,9); pose(c)
        # the near rim
        T=[(cx-58,by+2),(cx-60,by-16),(cx-50,by-24),(cx-40,by-17),(cx-30,by-25),(cx-18,by-19),(cx-6,by-22),(cx+6,by-18),(cx+18,by-23),(cx+30,by-16),(cx+42,by-21),(cx+52,by-12),(cx+56,by+2)]
        c.shape(T,CL,raw=True,R=13,cuts=C3); m=c.last; c.ink([(cx-60,by-9),(cx+60,by-9)],CL[1],1,m); [c.ink([(cx+x,by-9),(cx+x,by-26)],CL[1],1,m) for x in(-46,-24,-2,22,44)]; [c.ink([(cx+x,by+2),(cx+x,by-9)],CL[1],1,m) for x in(-36,-12,10,34)]
        c.shape([(cx-52,by+2),(cx-60,by-10),(cx-46,by-7),(cx-36,by-12),(cx-26,by+2)],GRN,R=5,clip=m,cuts=(.05,.4,.85),line=False)
        # the light that hasn't noticed yet
        c.ball(cx-34,by+1,9,6,BR,cuts=C3); B_=WA.blue(0); c.ball(cx-34,by,6,3.6,B_,line=False,cuts=(-.1,.62))
        for k in range(12): x=cx-90+k*17+R_.uniform(-5,5); r=R_.uniform(2.5,5.5); c.ball(x,by+3-r*.4,r,r*.75,CL if k%2 else CD,cuts=C3)
    c.outline('0a0a16')
    if not front: c.shadow(cx,by+1,92,9)
    return c
if __name__=='__main__':
    who=sys.argv[1] if len(sys.argv)>1 else 'four'
    if who=='four':
        S=Image.new('RGBA',(1290,560),(84,92,120,255)); y=0
        for f,h in((sweeper,122),(lamplighter,150),(bellringer,96),(doorkeeper,150)):
            x=0
            for act,ph in(('idle',0),('wind',0),('attack',0),('attack',.25),('attack',.5),('attack',.75),('hurt',0),('trick',.34)):
                I=f(ph,act).im(); S.alpha_composite(I,(x,y)) if x+I.width<=1290 else 0; x+=I.width
            y+=h+8
    elif who=='gloam':
        S=Image.new('RGBA',(188*6,152*3),(84,92,120,255)); [S.alpha_composite(gloam(p,a).im(),(j%6*188,j//6*152)) for j,(a,p) in enumerate((('idle',0),('idle',.25),('wind',0),('attack',0),('attack',.25),('attack',.5),('hurt',0),('trick',.0),('trick',.34),('ult',0),('ult',.25),('ult',.5),('climb',0),('climb',.34),('climb',.67)))]
    else:
        L=[first(0,'idle'),first(0,'wind'),first(0,'attack'),first(.25,'attack'),first(.5,'attack'),first(0,'hurt'),first(.34,'trick'),first(.25,'ult')]+[first(0,'hurt' if b<.1 else 'idle',b) for b in(.06,.2,.34,.48,.62,.76,.9,1)]
        S=Image.new('RGBA',(276*4,214*5),(84,92,120,255)); [S.alpha_composite(f.im(),(j%4*276,j//4*214)) for j,f in enumerate(L)]; S.alpha_composite(wreck(0).im(),(0,856)); S.alpha_composite(wreck(1).im(),(0,856)); S.alpha_composite(wreck(0).im(),(276,856)); S.alpha_composite(wreck(1).im(),(552,856))
    S.resize((int(S.width*1.7),int(S.height*1.7)),0).convert('RGB').save('/tmp/fx.png')
def mini(fn,k,ph=0,act='idle'): # the map's copy: the same shapes, drawn small, without the little marks that would only be noise
    g=globals(); was=g['Clay']; wa=WA.Clay
    class K(was):
        def __init__(s,w,h,*q,**o): super().__init__(int(w*k)+2,int(h*k)+2,*q,**o); s.k=k
        def dot(s,*q,**o):
            if getattr(s,'in_',0): super().dot(*q,**o)
        def ink(s,*q,**o): s.in_=1; super().ink(*q,**o); s.in_=0
    g['Clay']=K; WA.Clay=K; WA.WEE=True
    try: return g[fn](ph,act).im()
    finally: g['Clay']=was; WA.Clay=wa; WA.WEE=False
