# the change, picture 1: her back, on the top of a bare hill, and the tower's light coming round behind her
from kit import *
import o3
from faces import HB
K=1.0; FX,FY=236,322; TX,TY=308,196 # the lamp, a long way off
GW=pal('0c2c3c','145058','1c7478','349c94','84d8c4')
def hill(x): return 318+((x-238)/150.)**2*30+2.4*np.sin(x/23.)
def back():
    s=pane(); xx,yy=s.xx,s.yy; v=np.clip(yy/300,0,1); s.tone(yy<H,v**1.3,['060820','0a0e30','121848','1c2560','2c3878','46508e'],1.1); s.stars(230,220,seed=31)
    for y0,h,sd,a in((96,20,3,.8),(168,14,7,.9),(226,18,12,1.)): d=np.abs(yy-y0-7*np.sin(xx/64+sd))/h; k=np.clip(1-d,0,1)*np.clip(vnoise(xx/44,yy/4,sd)*1.8-.55,0,1)*a; s.mixdots(k>s.B,'0a0c2a',.6)
    for y0,am,sd,c in((262,9,3,['10163e','182052','222c66']),(288,8,8,['0a0f2c','10173e','182250'])): f=y0+am*np.sin(xx*.02+sd)+am*.4*np.sin(xx*.06+sd); m=yy>f; s.tone(m,np.clip(.95-(yy-f)/34+(vnoise(xx/8,yy/4,sd)-.5)*.3,0,1),c,1.)
    # Dawnspire, no bigger than her hand
    x=TX; st=['0a0e2c','141b46','222c62','384684']
    for dx,y0,w in((-8,232,3),(9,226,3.4),(0,206,5)): m=(np.abs(xx+.5-x-dx)<w)&(yy>=y0)&(yy<268); s.tone(m,np.clip(.7-(xx+.5-x-dx)/w*.4,0,1),st,.8); t=(yy-(y0-w*3.2))/(w*3.2); m=(t>0)&(t<1)&(np.abs(xx+.5-x-dx)<t*(w+2)); s.tone(m,np.clip(.8-(xx-x-dx)/w*.4,0,1),['0a1238','182660','30489c'])
    return s
def lamp(): s=pane(); s.glow(TX,TY+6,30,'c89058',.5); s.glow(TX,TY+6,15,'f8d080',.9); s.a[TY+2:TY+9,TX-4:TX+4]=(*hx('fff4c0'),255); return s
def beam(f,n=14):
    """one time round: it swings toward us from the right, goes over, and away to the left"""
    s=pane(); xx,yy=s.xx,s.yy; u=f/(n-1); th=math.radians(8+164*u); wd=.10+.30*math.sin(u*math.pi)**2; a=np.arctan2(-(yy-TY-5)*1.,(xx-TX)*1.); d=np.hypot(xx-TX,yy-TY-5); near=math.sin(u*math.pi)
    e=np.clip(1-np.abs(a-th)/wd,0,1); k=e**.7*(.50+.18*near)*np.clip(1.1-d/620,0,1)*(yy<TY+20)>s.B
    s.a[k]=(*hx('8c80a4'),255); k2=e**1.6*(.42+.22*near)*np.clip(1.1-d/420,0,1)*(yy<TY+20)>s.B; s.a[k2]=(*hx('f0d8a0'),255); return s
def ground(lit=0):
    s=pane(); xx,yy=s.xx,s.yy; f=hill(xx); m=yy>f; s.tone(m,np.clip(.66-(yy-f)/76+(vnoise(xx/8,yy/3,5)-.5)*.35+lit*.2,0,1),['050713','090d22','10183a','1a2650','2c3c6c'],1.); e=m&(yy<f+1.6); s.a[e]=(*hx('d8b47c' if lit else '3c4c84'),255); return s
def grass(f,n=6,lit=0):
    """pressed flat by a wind you can't hear"""
    s=pane(); R=random.Random(8); C=('0c1430','1a2650','2c3c6c','46588c') if not lit else ('141430','3c3858','8c7060','e8c488')
    for i in range(560):
        x=R.uniform(-10,W); q=R.random()**1.6*110; y=hill(x)+q; l=R.uniform(7,15)*(1+q/150); w=math.sin(f/n*math.tau+x*.05+q*.03)*1.6; c=C[min(3,int((1-q/120)*3+R.random()))]; s.ink([(x,y),(x+l*.5,y-l*.30+w*.3),(x+l*1.15,y-l*.24+w)],c,1)
    return s
def fig(f=0,n=6,lit=0):
    s=pane(k=K,o=(FX/K-50,FY/K-123)); t=f/n*math.tau; sw=math.sin(t); s2=math.sin(t-1)
    # the wind's got her dress
    s.shape([(41,58),(59,58),(63,76),(70+sw,96),(84+sw*2.4,112),(92+s2*3,118,1),(78+sw*2,121),(66,123.6),(52,124),(38,123.4),(29,122),(33,104),(38,80)],GW,R=13,cuts=(-.02,.44,.88)); m=s.last
    for P,c in(([(46,62),(42,92),(37,121)],1),([(51,62),(52,92),(55,122)],0),([(56,62),(62,88),(76+sw*2,116)],1),([(59,66),(68,94),(86+s2*2,116)],0)): s.ink(P,GW[c],1.4,m)
    s.ink([(29.6,119.6),(40,121.4),(54,121.8),(68,121),(79+sw*2,118.6),(90+s2*3,116)],BC.GLD[1],1.6,m)
    s.shape([(38,33),(44,29),(56,29),(62,33),(62,46),(58.4,58),(41.6,58),(38,46)],GW,R=9); s.shape([(41,56),(50,58.4),(59,56),(59.6,60),(50,62.4),(40.6,60)],BC.GLD,R=3)
    # arms round herself
    for sg in(-1,1): s.limb([(50+sg*11,34),(50+sg*15.4,45),(50+sg*11,54)],[4.6,4.8,4.2],GW,bias=.05*-sg)
    s.limb([(50,20),(50,29)],[3,3.4],o3.SKN,bias=-.3)
    for sg in(-1,1): s.shape([(50+sg*6.8,11.6),(50+sg*13.2,7.6,1),(50+sg*11,12.6),(50+sg*7,15.6)],o3.SKN,R=2.4)
    s.ball(50,10.4,8.8,10,HB)
    for i,(x0,L) in enumerate(((44,52),(47,60),(50,66),(53,62),(56,54))): # and her hair
        w1=math.sin(t-i*.5); s.limb([(x0,9),(x0+1,26),(x0+9+w1*1.4,40),(x0+22+w1*3,48-i),(x0+L*.62+w1*4.4,52-i*3+w1*2)],[4,4.4,4,3,.4],HB,cuts=(-.08,.3,.88)); m=s.last; s.ink([(x0+.6,12),(x0+1.6,27),(x0+10+w1*1.4,41)],HB[1],1,m)
    s.shape([(41.4,9),(43.4,3),(50,.2),(56.6,3),(58.6,9),(58,18),(50,22),(42,18)],HB,R=8,cuts=(-.1,.26,.84)); m=s.last; [s.ink([(50+(x-50)*.4,1.4),(x,9),(x,19)],HB[1],1,m) for x in(45,50,55)]
    s.outline('060818'); a=s.a[...,3]>0; s.a[a,:3]=np.clip(s.a[a,:3]*np.array((.42,.46,.66)),0,255).astype(np.uint8)
    if lit: # the light behind her: only her edges
        for q,c in(((2,1),'ffe0a0'),((-2,1),'f8c880'),((1,0),'ffe8b8')): e=a&~np.roll(a,q[0],q[1])&(s.yy<FY-4); s.a[e,:3]=hx(c)
    return s
if __name__=='__main__':
    f=int(sys.argv[1]) if len(sys.argv)>1 else 6; L=3<=f<=10; look([back(),beam(f),lamp(),ground(L),grass(0,lit=L),fig(0,lit=L)],to='/tmp/fx.png')
