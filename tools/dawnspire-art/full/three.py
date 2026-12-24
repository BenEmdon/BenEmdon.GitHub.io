from kit import *
import tower3 as T3
LX,LY=300,92  # the wick, catching
KF=2.15
def rays(f=0):
    """the lens from underneath, and light coming out of the middle of it"""
    s=pane(); xx,yy=s.xx,s.yy; d=np.hypot(xx-LX,yy-LY); a=np.arctan2(yy-LY,xx-LX)
    s.tone(yy<H,np.clip(.97-d/330,0,1),['0a0b22','131640','241c50','43245c','743464','b44c50','e07c3c','f8b04c','ffdc84'],1.25)
    rib=np.abs(((a/math.tau*20+.2)%1)-.5)*2; m=(rib<.10)&(d>84); s.a[m,:3]=(s.a[m,:3]*.60).astype(np.uint8); m=(rib>=.10)&(rib<.14)&(d>84); s.mixdots(m,'ffc878',.28)
    for r in(150,226,312,410): m=np.abs(d-r)<3; s.a[m,:3]=(s.a[m,:3]*.58).astype(np.uint8); m=(d>=r+3)&(d<r+4.6); s.mixdots(m,'ffc878',.30)
    return s
def burst(f=0,n=6):
    """the light itself: long streaks, jumping"""
    s=pane(); xx,yy=s.xx,s.yy; d=np.hypot(xx-LX,yy-LY); a=np.arctan2(yy-LY,xx-LX); R=random.Random(11)
    for i in range(70):
        t=i/70*math.tau+R.uniform(-.03,.03); ph=R.random(); g=(ph+f/n)%1; r0=R.uniform(66,130)+g*26; r1=r0+R.uniform(110,360)*(1-.35*math.sin(g*math.pi)); th=R.uniform(.006,.020); da=np.abs((a-t+math.pi)%math.tau-math.pi)
        k=(da<th*np.clip((d-r0)/90,0,1))&(d>r0)&(d<r1)&(np.clip((r1-d)/70,0,1)>s.B); s.a[k]=(*hx(('fff0b0','ffd070','f09048')[i%3]),255)
    j=(0,3,1,4,2,0)[f%6]
    for r,c,al in((122,'f8a044',.55),(88,'ffd46c',.8),(54,'fff4c0',1.15)): s.glow(LX,LY,r+j*2,c,al)
    pts=[]
    for i in range(16): t=i/16*math.tau+.1; r=((46 if i%4==0 else 31)+j*1.6) if i%2==0 else 15; pts.append((LX+math.cos(t)*r,LY+math.sin(t)*r))
    s.shape(pts,pal('fff4b0','ffffff','ffffff'),raw=True,line=False); m=ellm(s,LX,LY,15,15); s.a[m]=(255,255,255,255); return s
def burner():
    s=pane(k=2,o=(LX/2-117,LY/2-4)); BR=pal('3c1c20','7c4430','bc7c3c','f0b850','fff0a8'); w=152
    s.shape([(w+90,-60),(139,-40),(133,8),(137,28),(w+90,70)],pal('141430','2c3468','5468a8','98b4e0','d8e8ff'),R=12,cuts=(-.1,.35,.8)); m=s.last
    for r in range(70,560,17): k=m&(np.abs(np.hypot(s.xx-LX-330,s.yy-LY+20)-r)<1.3); s.a[k]=(*hx('2c3468'),255); k=m&(np.abs(np.hypot(s.xx-LX-330,s.yy-LY+20)-r-2.2)<.9); s.mixdots(k,'ffe8b8',.6)
    s.limb([(w+70,44),(w+6,35),(132,25),(119,19)],[6,5,4.4,4],BR); s.shape([(107,13),(128,12),(126,23),(118,27),(110,23)],BR,R=6); s.limb([(106,13),(129,12)],2,BR); s.limb([(117,13),(117,5)],2,pal('4c3040','b0a090','f0e8d8'))
    for x,y in((140,27.6),(150,33)): s.ball(x,y,5.6,5.6,BR); s.ball(x,y,2,2,BR)
    return s
EY=dict(k='2c1424',I='6c3418',i='c87424',l='ffcc60',w='fffaf2',W='ffffff',b='a86848',s='d8b8b8')
NE=["....kkkkkk...","..kkkkkkkkkk.",".kkkIIIIIkkkk","kkssIIkkIIskk","k.wwIkkkWWIw.","..wwIkkkWWIw.","..wwIkkkkiIw.","..wwIikkiiIw.","...wwiilliw..","....wwllww...",".....bbbb...."]
FE=["..kkkkkk.",".kkkkkkkk","kkIIIIkkk","kIIkkIIsk","wIkkWWIw.","wIkkWWIw.","wIkkkiIw.","wIikkiiw.",".wiilliw.","..wllww..","...bbb..."]
def reach(f=0,n=6,blink=0,who='her'):
    K=KF; keep=(HR.Clay,HR.poses,HR.hand,HR.PLU); t=f/n*math.tau; LEAN,TILT=T3.LEAN,T3.TILT
    def mk(*a,**k): c=T3.Low(int(172*K),int(168*K),52,44); c.k=K; return c
    p=dict(HR.P0); p.update(lean=LEAN,dy=-2,far=((76,22),(91,-6)),near=((33,57),(38,72)),legs=((43,86,34,104),(58,84,57,106)),tilt=TILT,eye='none',mouth='none',hx=1)
    HR.Clay=mk; HR.poses=lambda a,b:p; HR.PLU=PANTS; HR.hand=lambda c,x,y,r=3.6,fist=True: c.ball(x,y,r+.5,r+.3,T3.SK2,cuts=(-.3,.2,.66,.95)); HD=HR.head
    HR.head=lambda c,who,x,y,tilt=0,eye='open',mouth='calm',ph=0,back=False: HD(c,who,x,y,tilt,'none','calm',0)
    try: c=HR.hero(0,'cast',who)
    finally: HR.Clay,HR.poses,HR.hand,HR.PLU=keep; HR.head=HD
    c.a[c.a[...,3]<255]=0
    r=math.radians(LEAN); a,b=55-50,17.5-70; X,Y=50+a*math.cos(r)-b*math.sin(r),70-2+a*math.sin(r)+b*math.cos(r); q=math.radians(LEAN*.5+TILT)
    at=lambda dx,dy:(X+dx*math.cos(q)-(dy-12)*math.sin(q),Y+12+dx*math.sin(q)+(dy-12)*math.cos(q))
    face=[hx('fcd0b0')]*3; c.shape([at(-2,8.6),at(4,8.6),at(4.6,13),at(-1,13)],[hx('ffe8d4')]*3,line=False)
    if blink: c.cells(["k...........k",".kk.......kk.","...kkkkkkk..."],*at(-7.4,4.4),EY); c.cells(["k.......k",".kkkkkkk."],*at(5,3.6),EY)
    else: c.cells(NE,*at(-7.4,-.4),EY); c.cells(FE,*at(5.2,-1.2),EY)
    c.ink([at(-7,-3.6),at(-3.5,-5),at(-.4,-4.4)],'9c5c30',1.4); c.ink([at(5,-4.8),at(7.6,-5.2),at(9.6,-4)],'9c5c30',1.4)
    c.cells(["n",".n"],*at(5.2,7.2),dict(n='d88870')); c.cells([".mmm.","mMMm.",".mm.."],*at(2.4,10),dict(m='a84450',M='7c2c3c'))
    for x,y in((-6,8),(-4.6,8.4),(-3.2,8),(7.6,7.2),(8.8,7)): c.cells(["pp"],*at(x,y),dict(p='f8b09c'))
    # hair that the draught has got hold of: long strands, thrown back, behind the head
    h=T3.Low(c.w,c.h,52,44); h.k=K; B=HR.BLO
    for i,(y0,L,y1,w) in enumerate(((-13,22,-22,2.8),(-10,30,-19,3.2),(-6,38,-10,3.4),(-1,33,-13,3),(1,43,2,3.4),(6,36,9,3.2),(4,28,-3,2.6),(10,33,19,3),(14,24,24,2.6))):
        if who=='him': L*=.42; y1=y0+(y1-y0)*.6; w*=1.15
        g=lambda u,k: math.sin(t-u*3.6+i*.7)*k*(.6 if who=='him' else 1); P=[at(-3,y0*.7),at(-9-L*.3,y0+(y1-y0)*.1-2+g(.3,1.2)),at(-9-L*.68,y0+(y1-y0)*.62+2.4+g(.66,2.4)),at(-9-L,y1-3+g(1,4.4))]
        h.limb(P,[w*1.3,w*1.25,w*.72,.3],B,cuts=(-.05,.32,.86)); m=h.last; h.ink([P[0],P[1],P[2],P[3]],B[1],1,m)
    h.outline('241426'); I=h.im(); I.alpha_composite(c.im()); c.a[...]=np.asarray(I); c.outline('1c1024'); return c,c.T([(91,-6)])[0]
def hero_(f=0,who='her',blink=0):
    c,h=reach(f,6,blink,who); s=pane(); ox,oy=int(LX-34-h[0]),int(LY+44-h[1]); 
    b=Image.new('RGBA',(W,H)); I=c.im(); b.paste(I,(ox,oy)); s.a[...]=np.asarray(b); s.a[s.a[...,3]<255]=0; hh=(h[0]+ox,h[1]+oy); w=(0,1,-1,0)[f%4]
    g=pane(); stick(g,hh[0]-6,hh[1]+16,hh[0]+15,hh[1]-22,4.6)
    k=np.hypot(s.xx-hh[0],s.yy-hh[1])<11; front=s.a.copy(); front[~k]=0; I=Image.fromarray(s.a); I.alpha_composite(g.im()); I.alpha_composite(Image.fromarray(front)); s.a[...]=np.asarray(I)
    d=np.hypot(s.xx-LX,s.yy-LY); shade(s,(150-d)/60,(1.05,1.0,.86),.2); shade(s,(d-190-(LX-s.xx)*.25)/90,(.80,.72,.82),.25); shade(s,(d-290)/90,(.76,.74,.90),.3)
    e=s.a[...,3]>0; ed=ero(e,iterations=1); rim=ed&~np.roll(ed,-2,1)&(d<230)&(d>24); s.a[rim,:3]=hx('ffd888'); return s,(hh[0]+15,hh[1]-22)
if __name__=='__main__': s,t=hero_(0); fl=pane(); flame(fl,t[0],t[1]+4,48,0); look([rays(),burner(),burst(0),s,fl],to='/tmp/full3.png')
