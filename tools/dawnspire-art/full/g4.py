# the change, picture 4: black, and then it isn't
from kit import *
EX,EY=240,122
def back():
    s=pane(); xx,yy=s.xx,s.yy; s.tone(yy<H,np.clip(.2+(vnoise(xx/50,yy/44,3)-.5)*1.3,0,1),['030309','05050e','080814'],1.4); return s
def murk(f,n=8):
    """not quite even"""
    s=pane(); t=f/n*math.tau; xx,yy=s.xx,s.yy; v=vnoise(xx/34+math.cos(t)*.8+20,yy/26+math.sin(t)*.8+20,6)*.6+vnoise(xx/14-math.cos(t)*.6+20,yy/12+math.sin(t)*.6+20,8)*.4; k=(np.clip((v-.52)*1.9,0,1)>s.B); s.a[k]=(*hx('0e0c20'),255); return s
def eye(o,lx=0,ly=0,big=1.):
    """o: how open. Dark lids, white, red, and a black dot"""
    s=pane(); xx,yy=s.xx,s.yy; w,h=46*big,31*big*max(o,.02); u=(xx+.5-EX)/w; top=-h*np.sqrt(np.clip(1-np.abs(u)**2.2,0,1)); bot=h*.86*np.sqrt(np.clip(1-np.abs(u)**2.,0,1)); q=yy+.5-EY-(1-o)*8; m=(np.abs(u)<1)&(q>top)&(q<bot); gl=np.clip(1-np.hypot((xx-EX)/98,(yy-EY)/74),0,1)*o; k=(gl*.62>s.B); s.a[k]=(*hx('2c0c1c'),255); k=(gl**1.6*.7>s.B); s.a[k]=(*hx('541424'),255)
    e=(np.abs(u)<1.07)&(q>top-5)&(q<bot+4); s.a[e]=(*hx('030308'),255)
    s.tone(m,np.clip(1.02-np.clip(1-(q-top)/(9),0,1)*.55-np.abs(u)**4*.45,0,1),['8c6c84','c8b4bc','ece4e0','fffcf4'],.9)
    # veins, thin, from the corners
    R=random.Random(3)
    for i in range(12): sg=-1 if i%2 else 1; y0=R.uniform(-.5,.5)*h; x=EX+sg*w*.93; P=[(x,EY+(1-o)*8+y0*.5)]; [P.append((P[-1][0]-sg*R.uniform(3,6),P[-1][1]+R.uniform(-3,3))) for _ in range(R.randint(2,4))]; s.ink(P,'d87c80',1,m)
    ix,iy=EX+lx,EY+ly+(1-o)*8; d=np.hypot(xx+.5-ix,yy+.5-iy); r=18*big; I=m&(d<r); an=np.arctan2(yy-iy,xx-ix); s.tone(I,np.clip(.30+(d/r)*.40+(vnoise(an*7+20,d*.2,3)-.5)*.6-(d>r*.86)*.45,0,1),['4c0410','a01020','e02830','f86440'],1.); s.a[m&(d<r*.42)]=(*hx('030206'),255); s.a[m&(np.hypot(xx+.5-ix+r*.36,yy+.5-iy+r*.4)<r*.17)]=(*hx('ffffff'),255); return s
if __name__=='__main__': look([back(),murk(0),eye(1.,0,6)],to='/tmp/fx.png')
