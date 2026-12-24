# home, picture 4: where it started. It's night, and the light's on
import o1
from kit import *
from o1 import NIGHT,LAMP,ROAD,DEEP,crest
def land(): return o1.land(NIGHT,1)
def beam(f,n=16):
    s=pane(); xx,yy=s.xx,s.yy; X,Y=LAMP; X+=.5; u=f/n; th=u*math.tau; c,z=math.cos(th),math.sin(th) # it turns: out to the side, toward us, out to the other, away
    a=np.arctan2(yy+.5-Y,xx+.5-X); d=np.hypot(xx-X,yy-Y)
    for sg in(1,-1):
        cc,zz=c*sg,z*sg; dirn=0 if cc>0 else math.pi; wd=.055+.20*(1-abs(cc))**1.5; tilt=-.10+.16*max(0,zz); q=np.abs(np.angle(np.exp(1j*(a-(dirn+(tilt if cc>0 else -tilt)))))); L=90+390*abs(cc); e=np.clip(1-q/wd,0,1)*np.clip(1.08-d/L,0,1)*(.9 if zz>=0 else .62)
        k=(e**.75*.72>s.B); s.a[k]=(*hx('8494c0'),255); k=(e**1.3*.66>s.B); s.a[k]=(*hx('fce4a4'),255)
    return s
def lit(f=0):
    s=pane(); s.glow(*LAMP,40+f*3,'c89c68',.45); s.glow(*LAMP,20+f*2,'fce0a0',.85); s.a[LAMP[1]-3:LAMP[1]+4,LAMP[0]-4:LAMP[0]+4]=(*hx('fffbe0'),255); return s
def windows():
    """somebody's home, on every hill"""
    s=pane()
    for x,i,dy in((88,1,9),(96,1,10),(372,1,8),(381,1,10),(66,2,14),(76,2,13),(332,2,12),(420,3,20),(431,3,21),(104,3,16)):
        y=int(crest(i,np.array(x*1.)))+dy; w=3 if i<2 else 4 if i<3 else 5; s.a[y-w-1:y,x-w:x+w+1]=(*hx('0c1838'),255); [s.a.__setitem__((slice(y-w-1-j,y-w-j),slice(x-w-1+j,x+w+2-j)),(*hx('28406c'),255)) for j in range(1,w+1)]; s.a[y-w+1:y-1,x-1:x+2]=(*hx('fcc860'),255); s.glow(x,y-2,9+w,'c88848',.42,m=~((np.abs(s.xx-x)<=w)&(s.yy<y)&(s.yy>y-w-2)))
    return s
def road(i,t):
    x0,x1,w0,w1,b=ROAD[i]; return x0+(x1-x0)*t**1.15+b*math.sin(min(1,t)*math.pi),float(crest(i,np.array(x0*1.)))+t*DEEP[i]
def path():
    """[x, y, how big: 2 a person, 1 a small one, 0 only their torch, where the hill hides them]"""
    P=[]
    for i,z,n,t0 in((4,2,60,.62),(3,1,56,.96),(2,0,44,.9)):
        top=float(crest(i,np.array(ROAD[i][0]*1.)))
        for k in range(n): t=t0*(1-k/(n-1)*1.22); x,y=road(i,max(0,t)); y=y if t>0 else top-t*DEEP[i]*.55; P.append((round(x),round(y),z,round(top)))
    return P
if __name__=='__main__': S=o1.sky(NIGHT,1); [put(S,o1.cloud(w,h,sd,1),x,y) for w,h,sd,x,y in o1.CL]; look([S,beam(int(sys.argv[1]) if len(sys.argv)>1 else 1),land(),windows(),lit(),o1.grass(1,P=NIGHT)],to='/tmp/fx.png')
