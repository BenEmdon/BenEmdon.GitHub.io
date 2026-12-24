# the change, picture 5: all of her, from one side of the screen to the other, and the hero a finger high
from kit import *
import demon3 as D
def big():
    D.W,D.H=W,H; D.CX=240; D.FT=452; D.yy,D.xx=np.mgrid[0:H,0:W].astype(np.float32); D.xx+=.5; D.yy+=.5; D.BB=np.tile(B4,(H//4+1,W//4+1))[:H,:W]
def her(f,n=12):
    big(); a=D.demon(f/n,k=1.42,eye=1.,look=(-1.5,4)); I=a if isinstance(a,Image.Image) else a.im() if hasattr(a,'im') else Image.fromarray(np.asarray(a).astype(np.uint8)); return I
def back():
    s=pane(); xx,yy=s.xx,s.yy; v=np.clip(yy/360,0,1); d=np.hypot((xx-240)/230,(yy-190)/190); s.tone(yy<H,np.clip(.16+np.clip(1-d,0,1)**.8*.80+(vnoise(xx/60,yy/22,3)-.5)*.22,0,1),['0c0a24','1c1640','342660','543c80','7c5898','ac80a8','d8b0b4'],1.1)
    for y0,h,sd in((70,22,3),(140,18,8),(214,24,5),(30,16,13)): # cloud, torn into strips, going round her
        q=np.abs(yy-y0-14*np.sin(xx/80+sd))/h; k=np.clip(1-q,0,1)*np.clip(vnoise(xx/38,yy/6,sd)*2-.6,0,1); s.mixdots(k>s.B,'140f30',.62)
    f=372-26*np.exp(-((xx-240)/170)**2)+2*np.sin(xx/19); m=yy>f; s.tone(m,np.clip(.62-(yy-f)/70+(vnoise(xx/7,yy/3,4)-.5)*.35,0,1),['06060f','0c0e22','171a38','282c54','484a78'],1.); R=random.Random(6)
    for i in range(420): x=R.uniform(0,W); y=372-26*math.exp(-((x-240)/170)**2)+R.uniform(-1,64)**1.; l=R.uniform(4,11); s.ink([(x,y),(x+l*.7,y-l*.32),(x+l*1.5,y-l*.3)],R.choice(('0c0e22','282c54','3c3e6c')),1)
    return s
if __name__=='__main__':
    p=pane(); over_=her(0); print(over_.size); look([back(),over_],to='/tmp/fx.png')
