# the change, pictures 2 and 3: the ground by your feet. Every shadow's gone with the light but one
from kit import *
import demon3 as D, g5, g1
CX=240
def back():
    """dead grass and bare earth, from straight above, by torchlight"""
    s=pane(); xx,yy=s.xx,s.yy; d=np.hypot((xx-CX)/250,(yy-330)/300); L=np.clip(1-d,0,1); g=vnoise(xx/26,yy/20,3)*.6+vnoise(xx/9,yy/8,5)*.4
    s.tone(yy<H,np.clip(.06+L**.9*.70+(g-.5)*.42,0,1),['0a0a18','16142a','2a2438','483848','705448','987450','c09c64'],1.1); e=vnoise(xx/30+20,yy/24,9)>.56; s.tone(e,np.clip(.04+L*.62+(vnoise(xx/5,yy/5,2)-.5)*.3,0,1),['0a0814','181020','30202c','503434','74503c','946c4c'],1.)
    R=random.Random(3)
    for i in range(900):
        x,y=R.uniform(-6,W+6),R.uniform(-6,H+6); q=max(0,1-math.hypot((x-CX)/250,(y-330)/300)); a=R.uniform(-.5,.5)-1.2; l=R.uniform(5,13); c=('101428','1c2440','38405a','5c6054','8c8858','c0b478')[min(5,int(q*6.4+R.random()*.9))]; s.ink([(x,y),(x+math.cos(a)*l*.5,y+math.sin(a)*l*.5),(x+math.cos(a+.5)*l,y+math.sin(a+.5)*l)],c,1)
    for x,y,r in((168,250,5),(322,214,6),(300,344,4),(182,372,5),(154,150,4),(338,120,5)): q=max(0,1-math.hypot((x-CX)/250,(y-330)/300)); s.ball(x+2,y+3,r+1,r*.7,pal('08080f','0c0c18','10101e')); s.ball(x,y,r,r*.74,pal('1c1c30','4c4450' if q>.3 else '282840','8c7868' if q>.3 else '383854','d0b48c' if q>.4 else '505078'))
    return s
def boots(who='him'):
    """yours"""
    s=pane(k=1.7,o=(CX/1.7-50,H/1.7-50)); BT=pal('140c10','34201c','543428','80543c','b8845c')
    for sg in(-1,1):
        c=lambda x:50+sg*x; s.shape([(c(5),52),(c(4.4),30),(c(6),15),(c(11),9),(c(17),12),(c(20),22),(c(20.4),36),(c(19),52)],BT,R=7,cuts=(0,.4,.86)); m=s.last; s.ink([(c(5.6),24),(c(12),20),(c(19.4),25)],BT[0],1.6,m); [s.ink([(c(8),y),(c(16.6),y+.6)],BT[4],1.1,m) for y in(29,34,39)]; s.ink([(c(8.6),13.4),(c(12),11.6)],BT[4],1.6,m); s.ink([(c(18.6),17),(c(20),34)],BT[0],1.2,m)
        if who=='him': s.shape([(c(1),54),(c(3),43),(c(13),41),(c(23),44),(c(25),54)],pal('241c20','443830','6c5c4c','988468'),R=6); s.ink([(c(9),43),(c(8),53)],'241c20',1.4,s.last)
    if who=='her': s.shape([(8,54),(12,43),(24,46),(36,41.6),(50,45.6),(64,41.6),(76,46),(88,43),(92,54)],pal('241c20','443830','6c5c4c','988468'),R=6); m=s.last; [s.ink([(x,44),(x+(x-50)*.08,54)],'241c20',1.4,m) for x in(24,37,50,63,76)]; s.ink([(12,45),(24,48),(36,43.8),(50,47.8),(64,43.8),(76,48),(88,45)],'8c2c30',2,m)
    return s.outline('0a0810')
def hem():
    """hers, at the top, on her toes"""
    s=pane(k=1.7,o=(CX/1.7-50,0)); G=pal('0a2430','10404c','186068','288484','5cb8a8'); s.shape([(18,-8),(82,-8),(78,12),(70,9),(62,15),(54,11),(46,15.6),(38,10.6),(30,14.6),(22,10)],G,R=10,cuts=(.05,.5,.94)); m=s.last; [s.ink([(x,-6),(x+(x-50)*.1,14)],G[0],1.6,m) for x in(29,38,46,54,62,71)]; s.ink([(22,8),(30,12.6),(38,8.6),(46,13.6),(54,9),(62,13),(70,7),(78,10)],BC.GLD[1],2,m); return s.outline('0a0810')
def solid(s,m,soft=3):
    s.a[m]=(*hx('04040c'),255); q=m
    for v in np.linspace(.2,.8,soft): e=q&~ero(q); s.a[e&(s.B>v)]=0; q=ero(q)
    return s
def shadow():
    """hers, head toward you. It ought to have gone with the light"""
    s=pane(); S=lambda P,R=6:s.shape(P,pal('04040c','04040c'),raw=True,line=False,R=R); L=lambda P,w:s.limb(P,w,pal('04040c','04040c'),line=False)
    S([(188,10),(296,10),(286,60),(270,104),(259,140),(256,158),(224,158),(221,140),(210,104),(196,60)]); S([(224,150),(256,150),(264,170),(275,184),(268,194),(250,199),(230,199),(212,194),(205,184),(216,170)])
    for g in(-1,1): L([(240+g*30,186),(240+g*40,164),(240+g*22,146)],[8,7.6,6.6]); S([(240+g*18,232),(240+g*36,222,1),(240+g*32,234),(240+g*19,246)],3)
    L([(240,196),(240,218)],[8,7.4]); s.ball(240,240,21,26,pal('04040c','04040c')); [L([(240+o,250),(240+o*1.3,226),(240+o*1.25+3,204),(240+o*1.7+6,184)],[6,5.4,4,.6]) for o in(-15,15)]
    return solid(pane(),s.a[...,3]>0)
def yours(f,n=4):
    """your own shadow, jumping about with the torch"""
    s=pane(); w=(0,5,-3,3)[f%4]; m=np.zeros((H,W),bool)
    for sg in(-1,1): x=CX+sg*21+w; m|=ellm(s,x+sg*10,H-10,20,60+w)
    k=m&(s.B<.62); s.a[k]=(*hx('0c0a16'),255); return s
R=random.Random(11); ARMS=[]
for i in range(12): sd=1 if i%2 else -1; ARMS.append(dict(s=sd,y=160+(i//2)*6,a=(-64,-38,-14,12,36,62)[i//2]+R.uniform(-6,6),L=(92,100,102,98,92,84)[i//2],ph=R.random(),k=R.uniform(.8,1.4),c=R.uniform(-1,1),r=8.4-(i//2)*.3))
def arms(f,n=16,grow=1.):
    """more than two. Each keeps its own time, and one of them turns its hand over"""
    g5.big(); t=f/n; B=D.field()
    for i,a in enumerate(ARMS):
        x,y=CX+a['s']*10,a['y']; N=22; th=math.radians(a['a']); P=[(x,y)]; A=[a['r']+1.5]; st=a['L']*grow/N
        for j in range(N):
            u=(j+1)/N; v=math.sin(math.tau*(t+a['ph']-u*a['k'])); h=th+v*(.07+.36*u)+a['c']*.25*u+.8*u*u*(1 if a['a']<0 else -.6); x+=a['s']*math.cos(h)*st; y+=math.sin(h)*st; P.append((x,y)); A.append(a['r']*(1-u)**.6*.9+1.7)
        D.tube(B,P,A); (px,py),(qx,qy)=P[-2],P[-1]; d=math.atan2(qy-py,qx-px)
        # long fingers. The fourth hand rolls right over, slowly
        roll=math.cos(math.tau*t) if i==5 else 1.; D.tube(B,[(qx,qy),(qx+math.cos(d)*6,qy+math.sin(d)*6)],[2.6,3.6*abs(roll)*.5+2.])
        for z in range(4): o=(z-1.5)*.34*roll*(1+.25*math.sin(math.tau*(t+a['ph']+z*.1))); m=(qx+math.cos(d)*5-math.sin(d)*(z-1.5)*1.9*roll,qy+math.sin(d)*5+math.cos(d)*(z-1.5)*1.9*roll); p=(m[0]+math.cos(d+o)*12,m[1]+math.sin(d+o)*12); D.tube(B,[m,p,(p[0]+math.cos(d+o*2.2+.25)*10,p[1]+math.sin(d+o*2.2+.25)*10)],[2.2,1.7,.6])
        D.tube(B,[(qx+math.cos(d)*2,qy+math.sin(d)*2),(qx+math.cos(d-1.1*roll)*9,qy+math.sin(d-1.1*roll)*9),(qx+math.cos(d-.7*roll)*15,qy+math.sin(d-.7*roll)*15)],[1.8,1.4,.5])
    s=pane(); return solid(s,B<0)
if __name__=='__main__':
    a=len(sys.argv)>1; look([back(),yours(1)]+([arms(int(sys.argv[1]))] if a else [])+[shadow(),hem(),boots()],to='/tmp/fx.png')
