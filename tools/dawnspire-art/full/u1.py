# the cure, picture 1: the black tears like paper, and there's a morning behind it
from sky import *
SUN=(262,206)
def back():
    s=pane(); dawn(s,300,SUN); rays(s,SUN,13,.5); [puff(s,x,y,w,h,sd,['b09cd0','dcb4cc','fccfb8','fff0d0']) for x,y,w,h,sd in((110,92,130,20,3),(390,70,150,22,8),(330,136,110,13,5),(60,168,100,12,11))]; sunball(s,SUN,19)
    hill(s,240,10,3,['8c8cc4','a8a0cc','d0b4c8','f4d0b8']); hill(s,268,12,8,['5c7ca4','7c9cac','a8bca8','ecdca8'],trees=10,tc=('4c6c90','6484a0','8ca4a8','c4c4a4')); hill(s,308,14,5,['2c5c58','40805c','6ca860','b4cc6c','f0e88c'],trees=7); hill(s,360,10,1,['1c4844','2c6c4c','4c9450','84bc58','d0e074'],.012)
    blades(s,('2c6c4c','4c9450','84bc58','d0e074','a8d060'),330,372,446,flower=.10); s.glow(SUN[0],SUN[1],150,'fff0c8',.24); return s
N=9
def cut(edge=1):
    """the black, in strips with torn edges. All together they cover everything"""
    R=random.Random(7); s=pane(); E=[]; ys=np.arange(H)
    for i in range(1,N):
        x=i*W/N+R.uniform(-9,9); tilt=R.uniform(-.13,.13); j=np.array([0.]*H); a=0
        for y in range(H): a+=R.uniform(-2.6,2.6) if y%4==0 else 0; a*=.985; j[y]=a
        E.append(x+(ys-220)*tilt+j*1.6+3*np.sin(ys/17+i*2))
    E=[np.full(H,-1.)]+E+[np.full(H,W+1.)]; out=[]
    for i in range(N):
        p=pane(); a,b=E[i][:,None],E[i+1][:,None]; b=np.maximum(b,a+7); m=(p.xx>=a-2)&(p.xx<b+3); p.tone(m,np.clip(.3+(vnoise(p.xx/30+i*9,p.yy/40,4)-.5)*.9,0,1),['030208','08060f','0f0c1c'],1.1)
        J=432+4*np.sin(np.arange(W)/3.1+i)+3.5*np.sin(np.arange(W)/1.3+i*2); m&=p.yy<J[None,:]
        for q,c in((0,'d8c8cc'),(1.4,'8c7c98'),(3,'2c2440')): # paper, where it's torn
            for z in((p.xx-(a-2),(b+3)-p.xx,J[None,:]-p.yy-.5) if edge else ()): k=(z>=q)&(z<q+1.5)&m; p.a[k&m]=(*hx(c),255)
        # creases
        for _ in range(3): x=R.uniform(.25,.75); y=R.uniform(30,400); X=float(a[int(y),0]*(1-x)+b[int(y),0]*x); p.ink([(X,y),(X+R.uniform(-9,9),y+R.uniform(16,36)),(X+R.uniform(-9,9),y+R.uniform(40,70))],'1c1730',1.4,m)
        out.append(p)
    return out
if __name__=='__main__': P=cut(); look([back()]+[P[i] for i in(0,1,3,6,8)],to='/tmp/fx.png')
