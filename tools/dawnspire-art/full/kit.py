# the story moments, each one a whole screen: 480x440 dots, in layers, cut round the middle by whatever screen it's on
import sys; sys.path[:0]=[__file__.rsplit('/',2)[0]+'/comic',__file__.rsplit('/',2)[0]]
from base import *
W,H=480,440; PANTS=pal('382c2c','5c4c44','80705f','a89680')
def pane(w=W,h=H,k=1,o=(0,0)): s=Pane(w,h); s.k=k; s.o=o; return s
def put(s,I,x,y):
    b=Image.fromarray(s.a); w=Image.new('RGBA',b.size); w.paste(I,(int(x),int(y))); b.alpha_composite(w); s.a[...]=np.asarray(b)
def person(who,act='idle',ph=0,**p):
    """the figures from the fights, in a pose of their own. Feet in the middle of the bottom."""
    if who=='becalyn': return BC.becalyn(ph,act)
    keep=HR.poses,HR.PLU; q=dict(HR.P0); q.update(p); HR.poses=lambda a,b:q; HR.PLU=PANTS
    try: c=HR.hero(ph,'idle',who)
    finally: HR.poses,HR.PLU=keep
    c.a[c.a[...,3]<255]=0; return c
def flame(s,x,y,h,f,n=8,lean=0,base=.42,seed=3):
    """a flame of height h standing on (x,y), the f'th of n that run round: a field of heat, cut into flat tones"""
    ph=f/n; t=ph*math.tau; w=h*base; v=(y+.5-s.yy)/h; u=(s.xx+.5-x)/w; a=np.clip(v,0,1.3)
    u=u-lean/w*a**1.5-a*(.16*np.sin(a*5.2-t)+.09*np.sin(a*9-t*2+1.3)); z=h/26 if h>60 else 1
    def nz(q): return vnoise(u*2.1+7+seed,(v*2.9-q*2.4)+40,seed)*.62+vnoise(u*4.4+3,(v*5.6-q*4.8)+40,seed+5)*.38
    N=nz(ph)*(1-ph)+nz(ph-1)*ph; N=.5+(N-.5)*(1+.35*math.sin(ph*math.pi))
    wd=np.where(v<.26,np.sqrt(np.clip(1-((.26-v)/.31)**2,0,1)),np.clip(1-(v-.26)/.86,0,1)**.86); q=np.abs(u)/np.maximum(wd,.02)
    H_=(1-q**1.5)*(1.08-.52*a)+(N-.52)*1.5*np.clip(a*1.35-.08,0,1); m=(H_>.06)&(v<1.35)&(v>-.10+.09*np.abs(u)**2*3)&(wd>.02)
    F=['b0342c','e45c30','f88c38','ffb848','ffdc6c','fff4b4','ffffff']; T=np.clip((H_-.06)/.98,0,1)**.92; s.tone(m,T,F,.75 if h>60 else .35)
def stick(s,x0,y0,x1,y1,r=2.4):
    s.limb([(x0,y0),(x1,y1)],[r,r*1.25],pal('2c1820','6c4030','a87040','e0a860')); dx,dy=x1-x0,y1-y0; l=math.hypot(dx,dy); u=(dx/l,dy/l)
    s.limb([(x1-u[0]*r*2.6,y1-u[1]*r*2.6),(x1,y1)],[r*1.5,r*1.8],pal('2c1820','543044','7c4c54','a87068'))
def look(layers,box=None,k=1,to='/tmp/full.png'):
    I=Image.new('RGBA',(W,H),(0,0,0,255)); [I.alpha_composite(l if isinstance(l,Image.Image) else l.im()) for l in layers]
    phone=I.crop((142,9,337,431)); desk=I.crop((0,110,480,381)); S=Image.new('RGB',(195*3+480*2+10,422*3)); S.paste(phone.resize((585,1266),0).convert('RGB'),(0,0)); S.paste(desk.resize((960,542),0).convert('RGB'),(595,0)); S.paste(I.resize((720,660),0).convert('RGB'),(595,560)); S.save(to)
