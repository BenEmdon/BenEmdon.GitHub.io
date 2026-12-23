from base import *
SK2=pal('74384c','c47868','e8a484','fccca8','ffe6cc'); PANTS=pal('382c2c','5c4c44','80705f','a89680')
class Low(Clay):
    """the same figure, seen from the floor: wide at the boots, small at the top"""
    VP=(50,112,.0030)
    def T(s,P):
        q=[s.xf(p) for p in P] if s.xf else P; x0,y0,k=s.VP; o=[]
        for p in q: t=1+(p[1]-y0)*k; o.append(((x0+(p[0]-x0)*t+s.o[0])*s.k,(p[1]+s.o[1])*s.k))
        return o
LEAN,TILT=8,-13
def reach(who='her',f=0,K=1.38):
    """up on their toes, one arm right out"""
    keep=(HR.Clay,HR.poses,HR.hand,HR.PLU); w=(0,1,0,-1)[f%4]
    def mk(*a,**k): c=Low(int(172*K),int(168*K),52,44); c.k=K; return c
    p=dict(HR.P0); p.update(lean=LEAN,dy=-2,far=((76,22),(91,-6)),near=((33,57),(38,72)),legs=((43,86,34,104),(58,84,57,106)),tilt=TILT,eye='none',mouth='calm',hx=1)
    HR.Clay=mk; HR.poses=lambda a,b:p; HR.PLU=PANTS; HR.hand=lambda c,x,y,r=3.6,fist=True: c.ball(x,y,r+.5,r+.3,SK2,cuts=(-.3,.2,.66,.95))
    try: c=HR.hero(0,'cast',who)
    finally: HR.Clay,HR.poses,HR.hand,HR.PLU=keep
    c.a[c.a[...,3]<255]=0
    # the face, big enough to have a look on it, and it's looking up
    r=math.radians(LEAN); a,b=55-50,17.5-70; X,Y=50+a*math.cos(r)-b*math.sin(r),70-2+a*math.sin(r)+b*math.cos(r); t=math.radians(LEAN*.5+TILT)
    at=lambda dx,dy:(X+dx*math.cos(t)-(dy-12)*math.sin(t),Y+12+dx*math.sin(t)+(dy-12)*math.cos(t)); P=dict(HR.EYE,I='7c3c1c',i='d88c30',l='ffd878',b='8c5430')
    N=["..kkkkk..",".kkkkkkkk","kk.wIIIkk","k.wwIkIIk","..wwIkIIw","..wwikiw.","..wwwll.."]; F=[".kkkkk","kkkkkk","kIIIkk","wIkIIk","wIkIIw","wikiw.",".wll.."]
    c.cells(N,*at(-6.6,-.6),P); c.cells(["ww","ww"],at(-6.6,-.6)[0]+3/K,at(-6.6,-.6)[1]+2/K,P); c.cells(F,*at(5,-1.4),P); c.cells(["w","w"],at(5,-1.4)[0]+1/K,at(5,-1.4)[1]+2/K,P)
    c.cells(["...bbbb",".bbbb..","bb....."],*at(-6.6,-4.6),P); c.cells(["bbbb.","...bb"],*at(5.4,-5),P); c.cells(["mmm","..m"],*at(2.2,9.6),dict(m='a84450',W='fff0e4'))
    # hair and a hem that the draught has got hold of
    B=HR.BLO
    for q in ([(-10,-9),(-19,-12-w),(-27,-8+w,1),(-20,-5),(-12,-1)],[(-11,-3),(-21,-1+w),(-30,5-w,1),(-20,6),(-11,5)],[(-7,-15),(-15,-19),(-22,-17+w,1),(-14,-13)]): c.shape([(*at(*z[:2]),*z[2:]) for z in q],B,R=4,cuts=(-.05,.32,.86))
    c.outline('1c1024'); return c
def p3(W=152,H=194,f=0,who='her'):
    s=Pane(W,H); xx,yy=s.xx,s.yy; L=(117,4); d=np.hypot(xx-L[0],yy-L[1]); a=np.arctan2(yy-L[1],xx-L[0])
    # the roof going away above, all its ribs running to the lamp
    s.tone(yy<H,np.clip(.95-d/165,0,1),['0c0c26','161842','2c2058','5c3064','a84c50','e4803c','fcb850','ffe48c'],1.3)
    rib=np.abs(((a/math.tau*22)%1)-.5)*2; m=(rib<.16)&(d>40); s.a[m,:3]=(s.a[m,:3]*.62).astype(np.uint8); 
    for r in(78,128,182): m=(np.abs(d-r)<1.4); s.a[m,:3]=(s.a[m,:3]*.6).astype(np.uint8)
    # speed lines, out of the wick
    R=random.Random(11)
    for i in range(64):
        t=i/64*math.tau+R.uniform(-.03,.03); r0=R.uniform(30,62)+(f%2)*3; r1=r0+R.uniform(40,170); th=R.uniform(.006,.022); da=np.abs((a-t+math.pi)%math.tau-math.pi); k=(da<th*np.clip((d-r0)/50,0,1))&(d>r0)&(d<r1); s.a[k]=(*hx(('fff0b0','ffd070','f09048')[i%3]),255)
    # the flash
    for r,c,al in((58,'fcb048',.6),(40,'ffe07c',.85),(24,'fff8d0',1.1)): s.glow(L[0],L[1],r+(f%2)*2,c,al)
    # the burner: a brass arm from the lamp, and the glass swung open
    BR=pal('3c1c20','7c4430','bc7c3c','f0b850','fff0a8')
    s.shape([(W+4,-14),(139,-8),(134,8),(137,28),(W+4,44)],pal('141430','2c3468','5468a8','98b4e0'),R=10,cuts=(0,.5)); s.limb([(W+6,35),(132,25),(119,19)],[5,4.4,4],BR); s.shape([(107,13),(128,12),(126,23),(118,27),(110,23)],BR,R=6); s.limb([(106,13),(129,12)],2,BR); s.limb([(117,13),(117,4)],2,pal('4c3040','b0a090','f0e8d8'))
    pts=[]
    for i in range(16): t=i/16*math.tau+.1; r=(23 if i%4==0 else 15) if i%2==0 else 7.5; pts.append((L[0]+math.cos(t)*r,L[1]+math.sin(t)*r))
    s.shape(pts,pal('fff4b0','ffffff','ffffff'),raw=True,line=False); m=ellm(s,L[0],L[1],7,7); s.a[m]=(255,255,255,255)
    return s,L
def figure(f=0,who='her'):
    c=reach(who,f); t=Pane(c.w,c.h); t.a[...]=c.a; h=(91,-6); hx_=c.T([h])[0]
    return t,hx_
def full(f=0,who='her',W=152,H=194,pad=40):
    """the panel, and what breaks out of it, on a bigger sheet: (sheet, panel's place on it)"""
    bg,L=p3(W,H,f,who); t,h=figure(f,who); ox,oy=int(L[0]-17-h[0]),int(L[1]+26-h[1])
    b=Pane(W+pad*2,H+pad*2); xx,yy=b.xx-pad,b.yy-pad
    b.a[...]=0; I=Image.fromarray(b.a); I.alpha_composite(Image.fromarray(t.a),(ox+pad,oy+pad)); b.a[...]=np.asarray(I)
    # the torch in the hand
    hh=(h[0]+ox+pad,h[1]+oy+pad); g=Pane(b.w,b.h); g.limb([(hh[0]-2,hh[1]+5),(hh[0]+9,hh[1]-15)],[2.6,3.4],pal('2c1820','6c4030','a87040','e0a860')); g.limb([(hh[0]+8,hh[1]-13),(hh[0]+11,hh[1]-19)],[4,4.6],pal('2c1820','543044','7c4c54','a87068')); w=(0,1,-1,0)[f%4]
    g.shape([(hh[0]+5,hh[1]-18),(hh[0]+5,hh[1]-26),(hh[0]+13+w,hh[1]-38,1),(hh[0]+17,hh[1]-28),(hh[0]+21,hh[1]-20),(hh[0]+13,hh[1]-14)],pal('d8582c','f8903c','ffc850','fff0a0'),R=6,cuts=(-.3,.1,.5))
    k=np.hypot(b.xx-hh[0],b.yy-hh[1])<6.4; front=b.a.copy(); front[~k]=0; g.a[b.a[...,3]>0]=np.where(k[...,None],g.a,g.a)[b.a[...,3]>0]
    I=Image.fromarray(g.a); I2=Image.fromarray(b.a); I2.alpha_composite(I); I2.alpha_composite(Image.fromarray(front)); b.a[...]=np.asarray(I2)
    # light: hot down the side that's turned to it, violet on the other
    d=np.hypot(xx-L[0],yy-L[1]); shade(b,(d-88-(L[0]-xx)*.25)/70,(.72,.66,.80),.5); shade(b,(d-138)/60,(.74,.72,.88),.5)
    e=b.a[...,3]>0; rim=e&~np.roll(e,-2,1)&(d<112)&(d>12); rim=np.roll(rim,-1,1)&e; b.a[rim,:3]=hx('ffd888')
    return bg,b
if __name__=='__main__':
    bg,b=full(); T=Image.new('RGBA',(232,274),(240,228,204,255)); T.paste(bg.im(),(40,40)); T.alpha_composite(b.im()); T.resize((232*4,274*4),0).convert('RGB').save('/tmp/p3.png')
