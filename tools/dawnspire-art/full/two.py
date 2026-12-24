from kit import *
SK=pal('74384c','c47868','e8a484','fccca8','ffe6cc'); HER=pal('844c6c','cc909c','f0bcb4','ffe0d0','fff4ea'); SHI=HR.SHI; TEAL=BC.GOW
CU=(-.12,.26,.66,.95); CY=(-.45,-.08,.30,.985)
K=1.62; O=(240-80*K,276-60*K)  # the torch's middle, in the middle of the screen
D=np.array([.13,-.99]); P=lambda t,o=0:(80+D[0]*t+.99*o,60+D[1]*t+.13*o)
AT=lambda p:(p[0]*K+O[0],p[1]*K+O[1]); TOP=AT(P(50))
def back():
    """the dark, with the fire's light in it, and the lamp's foot out of focus behind"""
    s=pane(); xx,yy=s.xx,s.yy; d=np.hypot((xx-TOP[0])/250,(yy-TOP[1]+30)/255); s.tone(yy<H,np.clip(1-d*.98,0,1)**1.15,['0e0a24','1a123a','30184c','4e2458','7c3458','b04c4c','d8703c','f09a3c'],1.25)
    # the lens they're holding it up to: rings of glass, each with the fire in it
    r=np.hypot(xx-250,(yy-150)*.94); f=(r/19)%1; n=np.floor(r/19); a=np.arctan2(yy-150,xx-250); k=(r>14)&(f<.10); s.a[k,:3]=(s.a[k,:3]*.55).astype(np.uint8)
    g=np.exp(-((f-.24)/.16)**2)*np.clip(1.15-r/330,0,1)*(.55+.45*np.cos(a*2+n*.9+.6)); s.mixdots((g*.85>s.B)&(r>14),'ffb85c',.42); s.mixdots((g*.42>s.B)&(r>14),'fff0b8',.45)
    k=(r>14)&(f>.72)&((f-.72)*1.6*np.clip(1.1-r/300,0,1)>s.B); s.mixdots(k,'1a1038',.35)
    # the bars of its cage
    for x0,bend,w in((40,34,13),(118,20,11),(372,-20,11),(452,-34,13)):
        m=np.zeros((H,W),bool); x=x0+bend*(((yy-190)/220)**2-1)*-1; u=(xx+.5-x)/w; m=(np.abs(u)<1); s.tone(m,np.clip(.30-u*.18*(1 if x0<240 else -1)*-1+(1-d)*.42,0,1),['140e2c','3a2040','683850','a05c48','dc9850','ffd488'],1.3)
    return s
def cloth(s,a,b,wa,wb,p,n=5,sg=1):
    """a sleeve, with folds that pull towards the wrist"""
    s.limb([a,b],[wa,wb],p,cuts=(-.1,.34,.84)); m=s.last; dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy); ux,uy=dx/l,dy/l; nx,ny=-uy,ux
    for i in range(n):
        t=.22+i*.72/n; w=(wa+(wb-wa)*t); o=(-.7,.2,-.2,.6,-.5)[i%5]*w; x,y=a[0]+dx*t+nx*o,a[1]+dy*t+ny*o; L=l*(.16+.05*(i%3)); s.ink([(x,y),(x+ux*L*.5+nx*2*sg,y+uy*L*.5+ny*2*sg),(x+ux*L,y+uy*L)],p[1],1.6,m,taper=1); s.ink([(x+nx*1.2,y+ny*1.2),(x+ux*L*.45+nx*3.1*sg,y+uy*L*.45+ny*3.1*sg)],p[-1],1,m)
def hands():
    s=pane(k=K,o=(O[0]/K,O[1]/K)); xx,yy=(s.xx-O[0])/K,(s.yy-O[1])/K
    WD=pal('2c1820','5c3828','8c5c34','bc8848','f0c878'); s.limb([P(-120),P(40)],[5.0,7],WD,cuts=(-.3,.2,.7)); m=s.last
    for o,a,b in((-3,-100,-52),(1.4,-96,-60),(3.4,-88,-50),(-1,20,30),(2.6,21,29)): s.ink([P(a,o),P((a+b)/2,o+.6),P(b,o)],'5c3828',1,m)
    # rag round the head of it, wound three times, one end loose
    s.shape([P(33,7),P(31,14),P(24,20),P(17,18)+(1,),P(26,10)],pal('2c1820','543044','7c4c54','a87068'),R=4)
    s.limb([P(31),P(49)],[8,9.6],pal('2c1820','543044','7c4c54','a87068','e0a080')); m=s.last; [s.ink([P(q,-9),P(q+1.4,0),P(q+3.4,9)],'2c1820',1.6,m) for q in(33,38,43)]; [s.ink([P(q,-9),P(q+1.4,0),P(q+3.4,9)],'c88870',1,m) for q in(34.4,39.4,44.4)]
    def nail(x,y,a,p=SK): s.pose(0,0,a,x,y); s.shape([(x-1.7,y-1.3),(x+1.7,y-1.3),(x+1.9,y+1.1),(x,y+1.9),(x-1.9,y+1.1)],[hx('b87060'),hx('ffd8c4'),hx('fff0e4')],R=2,inner='d08c78'); s.pose()
    def fist(c,sg):
        s.ball(*P(c,-sg*13),13.4,14.6,SK,rot=7*sg,cuts=CY,inner='d88c70')
        for j in range(4):
            t=c+(1.5-j)*7.6; L=(13.6,15,14.4,11.6)[j]; s.limb([P(t+1.4,-sg*13),P(t+1,0),P(t-.6,sg*L)],[4.7,4.9,4.2],SK,cuts=CY,inner='c87c64'); m=s.last
            s.ink([P(t+2.6,-sg*2.4),P(t+.6,-sg*3)],'dc9478',1,m); s.ink([P(t+3.4,-sg*11),P(t+3.6,-sg*6)],'fff0dc',1,m); s.ink([P(t-2.6,sg*(L-7)),P(t-3,sg*(L-3))],'dc9478',1,m)
        s.limb([P(c+11,-sg*15),P(c+17,-sg*5),P(c+15.4,sg*7)],[5,4.8,3.9],SK,cuts=CY,inner='c87c64'); m=s.last; s.ink([P(c+19.4,-sg*5.4),P(c+16,-sg*6.2),P(c+13.4,-sg*5.2)],'e09c80',1,m); q=P(c+15.6,sg*7.4); nail(q[0],q[1]-.4,8+80*sg)
    # lower hand first: its arm comes up from the right
    a=P(-30,20); s.limb([(230,175),(a[0]+6,a[1]+4)],[21,10],SK,cuts=CU); cloth(s,(250,207),(a[0]+24,a[1]+13),31,16,SHI); s.limb([(a[0]+14,a[1]+24),(a[0]+30,a[1]-1)],[4.8,4.8],SHI,cuts=(-.1,.34,.84)); fist(-26,-1)
    # upper hand: from the left
    a=P(8,-20); s.limb([(-70,132),(a[0]-4,a[1]+3)],[21,10],SK,cuts=CU); cloth(s,(-90,166),(a[0]-31,a[1]+18),30,16.4,SHI,sg=-1); s.limb([(a[0]-36,a[1]+1),(a[0]-20,a[1]+28)],[4.8,4.8],SHI,cuts=(-.1,.34,.84)); fist(9,1)
    # hers: in from the corner, light, on the wrist
    s.limb([(14,18),(45,42)],[7,7],HER,cuts=CU); s.shape([(-190,-70),(-70,-66),(-10,-34),(14,-12),(27,5),(36,22),(29,36),(13,42),(-10,48),(-70,62),(-190,80)],TEAL,R=17,cuts=(-.1,.4,.84)); m=s.last
    for q,w in(([(-40,-16),(-10,-4),(8,20)],2),([(-50,4),(-20,12),(4,32)],2),([(-20,-34),(4,-12),(20,12)],2),([(-44,28),(-18,30),(0,40)],1.6),([(-110,-30),(-70,-10),(-20,6)],2),([(-120,20),(-70,30),(-30,40)],2),([(-60,-50),(-30,-30),(-4,-8)],2)): s.ink(q,TEAL[1],w,m,taper=.8); s.ink([(x+1.2,y+1.2) for x,y in q],TEAL[3],1,m)
    h=(45,42); s.shape([(23,1),(29,3),(41,20),(34,34),(20,43),(15,39),(27,30),(33,20)],BC.GLD,R=3); m=s.last; s.ink([(27,5),(37,20),(30,32),(19,40)],BC.GLD[-1],1,m)
    s.ball(h[0]+2,h[1]+1,9.4,8,HER,rot=34,cuts=CY,inner='ffe0d0')
    for j,(ex,ey) in enumerate(((63,53),(59,60),(52,64),(44.6,63.6))):
        mx,my=h[0]+9-j*4.2,h[1]+5+j*2.4; s.limb([(mx-3,my-3),((mx+ex)/2+2.4-j*.6,(my+ey)/2-2),(ex,ey)],[3.7,3.4,2.5],HER,cuts=CY,inner='c88890'); m=s.last; kx,ky=(mx+ex)/2+1.6-j*.6,(my+ey)/2-1.8; s.ink([(kx-1.6,ky+1.4),(kx+1.4,ky-1.4)],'e0a4a0',1,m); nail(ex-.4,ey-.6,-30+j*16)
    s.limb([(h[0]+4,h[1]-5),(h[0]+13,h[1]-4),(h[0]+18,h[1]+2)],[3.4,3.2,2.4],HER,cuts=CY,inner='c88890'); nail(h[0]+17.6,h[1]+1.4,-58)
    # firelight: warm from above, violet underneath
    d=np.hypot((s.xx-TOP[0]),(s.yy-TOP[1]+20)); shade(s,(112-d)/60,(1.05,1.0,.84),.22); shade(s,(d-200)/80,(.82,.70,.76),.3); shade(s,(d-262)/80,(.70,.70,.88),.3); shade(s,(d-318)/80,(.70,.72,.94),.3)
    s.outline('1c1024'); return s
def fire(f,n=8):
    s=pane(); x,y=TOP[0],TOP[1]+10; flame(s,x,y,160,f,n,base=.30)
    front=pane(); front.a[...]=0; return s
if __name__=='__main__': h=hands(); look([back(),h,fire(0)])
