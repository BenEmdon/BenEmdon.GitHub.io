"""Small ones redrawn from nought in the owner's hand: the ones that came off his sheets too rough (the bramble dog, the drowned sailor, the storm crow)
or too smooth (the stones, the slime, the echo, the leftover) at this size. Same designs as his, built on sculpt.py."""
from sculpt import *
from move import over, poly, BAYER
from eyes import K
WOOD_='17131c 2b1a18 452b22 63402c 855a3a a67a50'; MOSS_='18261f 263d2c 3a5a38 567a48 7c9c5c a4ba7a'; SLATE_='1b2433 2a3548 3d4b60 566680 7789a0 a0b0c0'; IRON='17131c 241f2b 35323f 4b4a58 656674 84868f'; ROPE='17131c 1b2433 2a3548 3d4b60 566680 7789a0'; MIST='26345c 3a5282 587aa8 86a6c8 b8cfde e4e0d2'

def rot(x,y,cx,cy,a): c,s=np.cos(a),np.sin(a); return cx+(x-cx)*c-(y-cy)*s, cy+(x-cx)*s+(y-cy)*c
def boulder(d=66,spin=0.,eyes=1,face=None):
    """A stone that rolls: planes, dents, a crack, a bit of moss, and two hollows with a light in them. spin: how far it has turned (the light doesn't turn with it)."""
    W=H=d+5; s=Sculpt(W,H,6); X,Y=s.X,s.Y; c=W/2-.5; R_=d/2.; a=np.radians(spin); g=np.random.default_rng(11); n=noise(H,W,5,3)
    lump=[('e',c,c,R_*.93,R_*.93)]
    for i in range(7): t=i*.9+.4; x,y=rot(c+np.cos(t)*R_*.42,c+np.sin(t)*R_*.42,c,c,a); lump.append(('e',x,y,R_*(.52+.05*((i*3)%4)),R_*(.52+.05*((i*3)%4))))
    l=s.layer(SLATE_,lump,k=R_*.10,z=0,deep=d*.12,tint=-.10)
    # planes, that go round with it
    from scipy.spatial import cKDTree
    N=max(9,int(d*d/110)); P=np.stack([g.random(N)*W,g.random(N)*H],1); Q=np.stack(rot(P[:,0],P[:,1],c,c,a),1); q=cKDTree(Q).query(np.stack([X+(n-.5)*4,Y+(noise(H,W,5,8)-.5)*4],-1))[1]; flat=np.nan_to_num(nd.mean(l.V,np.where(l.m,q+1,0),np.arange(1,N+1)))+(g.random(N)-.5)*.16; l.V=np.where(l.m,l.V*.52+flat[q]*.48,l.V); up=(np.roll(q,1,0)!=q)|(np.roll(q,1,1)!=q); dn=(np.roll(q,-1,0)!=q)|(np.roll(q,-1,1)!=q); some=g.random(N)[q]<.6; l.V+=np.where(up&some,.09,0)-np.where(dn&some,.13,0)
    for x,y,r in ((.62,.30,.13),(.30,.66,.11),(.70,.66,.15),(.50,.86,.07),(.16,.50,.07)):
        x,y=rot(x*W,y*H,c,c,a); r*=d*.5; e=np.hypot(X-x,(Y-y)*1.1); l.V=np.where(e<r,l.V-.15-.10*((Y-y)+(X-x)<0),l.V); l.V=np.where((e>=r)&(e<r+1.3)&((X-x)+(Y-y)>0),l.V+.13,l.V)
    f=lambda *p: [rot(x*W,y*H,c,c,a) for x,y in p]
    s.crack(l,f((.55,.04),(.50,.16),(.58,.28),(.54,.42)),2 if d>45 else 1,seed=4,forks=2 if d>45 else 1); s.crack(l,f((.86,.44),(.76,.52),(.80,.62)),1,seed=9,forks=0); s.crack(l,f((.20,.80),(.32,.82),(.38,.92)),1,seed=5,forks=0)
    if d>40:
        mx,my=rot(c+R_*.30,c-R_*.82,c,c,a); m=(np.hypot((X-mx)/(d*.17),(Y-my)/(d*.10))+(n-.5)*.9<1)&l.m; s.paint(l,MOSS_,m,-.04)
    o=solo(s.done()); 
    if eyes: 
        big=d>45; ex,ey=.17*W,.24*H; ink=dict(d='17131c',m='2a3548',l='a0b0c0',**{k:K[k] for k in 'kwoy'}); gap=(12 if d>60 else 10) if big else 7
        A=[['dd     ','mddd   ',' mmdddd','dkkkkkd','dkkooyd','dkkkokd',' dkkkd ','  lll  '],['      dd','   ddddm',' dddmmm ','dkkkkkkd','dkoyokkd','dkkokkkd',' dkkkkd ','  llll  ']] if big else [['d   ','mddd','dkkd','dkod','dkkd',' ll '],['   d','dddm','dkkd','dokd','dkkd',' ll ']]
        if eyes==2: A=[[r if i in (0,1,2) else r.replace('o','m').replace('y','m').replace('k','m') for i,r in enumerate(z)] for z in A]
        t=np.degrees(a)%360
        if t<20 or t>340:
            for z,x in zip(A,(ex,ex+gap)): x_,y_=rot(x+3,ey+4,c,c,a); text(o,int(round(x_-3)),int(round(y_-4)),z,ink)
        else: # mid-roll: only the two lights, going round
            for x in (ex+3,ex+gap+3): x_,y_=rot(x,ey+4,c,c,a); x_,y_=int(round(x_)),int(round(y_)); (0<=y_-2 and y_+3<H and 1<x_<W-3) and text(o,x_-2,y_-1,[' kkk ','kkoyk','kkkok',' kkk '] if big else ['kkk','kok','kkk'],ink)
    return o

def slime(W=60,H=50,k=1.,shut_=0):
    """A slime you can see into: thick at the foot, light through its far side, things it has swallowed."""
    s=Sculpt(int(W*k),int(H*k),4,k=k); X,Y=s.X,s.Y; ft=H-3; n=noise(s.h,s.w,5,2)
    I_='18261f 263d2c 3a5a38 567a48 7c9c5c a4ba7a ccd4a0'
    b=s.layer(I_,[('e',29,25,17,17,6),('e',30,35,23,12),('e',21,20,9,8,-20),('b',[(10,41,5),(29,42,6),(50,41,5)]),('e',7,42,4.5,3.6),('e',53,42,4.6,3.8)],k=4,z=0,deep=7,tint=-.16,cut=Y<ft+.6*np.sin(X*.7))
    # light goes through it: brightest low on the far side, darkest in its middle
    d=np.hypot((X-28)/15,(Y-30)/11); b.V-=.17*np.clip(1.15-d,0,1); b.V+=.30*np.exp(-(((X-44)/7)**2+((Y-35)/6)**2)); b.V+=.10*np.exp(-(((Y-ft+3)/2.2)**2))*(np.sin(X*.55+1)>.1)
    # folds running down
    for x0,sl in ((13,-.18),(38,.16),(47,.26)): u=X-x0-(Y-20)*sl-1.2*np.sin(Y*.25); w=np.clip((Y-20)/14,0,1); b.V+=(-.13*np.exp(-(u/1.5)**2)+.12*np.exp(-((u+2.4)/1.4)**2))*w
    o=s.draw(b); K_=dict(d='263d2c',m='3a5a38',l='567a48',p='7c9c5c',b='a4ba7a',h='ccd4a0',w='f6ecd0',k='17131c',s='b59c78',t='8f7a5e',g='b57c34',y='d4a24c')
    if k<.8:
        t_=lambda x,y,r: text(o,*s.at(x,y),r,K_); t_(14,13,['  hh','hwh ','hh  ']); t_(40,28,['mm ','hhm',' mh']); t_(10,22,['dkd','wkk','kkk',' k '] if not shut_ else ['ppp','ppp','kkk']); t_(20,22,['ddd ','kwkd','kkkd',' kk '] if not shut_ else ['pppp','pppp','kkkk']); t_(12,34,['kkkk']); return solo(o)
    # swallowed: a bone, a coin, bubbles
    text(o,32,22,[' dd     ','dhbd    ','dhhbd   ',' dbhbd  ','  dbhbdd','   dbhbd','    dbhd','     dd '],K_); text(o,38,36,[' gg ','gyyg','gygg',' gg '],dict(g='7c9c5c',y='a4ba7a'))
    for x,y,r in ((17,34,2),(27,39,1),(45,27,1),(24,12,1)): text(o,x,y,[' mm ','mhpm','mppm',' mm '] if r==2 else ['mm','hm'],K_)
    # wet shine
    text(o,14,13,['    hhhh','  hhwwh ',' hwwhb  ',' hwhb   ','hwh     ','hhb     ','hb      '],K_); text(o,12,23,['hb','hb'],K_); text(o,33,10,['hhb ',' bbb'],K_)
    # eyes: small, dark and wet, one bigger, looking left
    text(o,8,21,['dddd ','dkkkd','kwkkd','kkkkd','kkkkd',' kkd '],K_); text(o,18,21,[' ddddd','dkkkkd','dkwwkkd','dkwkkkd','dkkkkkd',' dkkkd ','  ddd  '],K_)
    text(o,10,31,['dkkkkkd   ','  dddkkkd ','     dddd'],K_)
    return solo(o)
def slime_lids(o):
    K_=dict(d='263d2c',m='3a5a38',l='567a48',p='7c9c5c',b='a4ba7a'); q=o.copy(); text(q,8,21,['lppp ','lpppp','lpppp','ddppd',' ddd ','llll '],K_); text(q,18,21,[' lpppp','lppppl','lpppppl','dppppdl','lddddll',' lllll ','  lll  '],K_); return q

def ghost(k=1.,ink=MIST,seed=3,yell=0,coal='58c8f0',W=74,H=100,shut_=0):
    """A shroud with nobody in it: a hollow face crying out to the left, folds that all blow one way, a torn hem that thins out into a tail."""
    s=Sculpt(int(W*k),int(H*k),seed,k=k); X,Y=s.X,s.Y; n=noise(s.h,s.w,6,seed)
    # the tail first, then two rags of arm, then the hood
    tl=s.layer(ink,[('b',bez([(40,60,16),(40,74,12),(28,84,7.5),(17,90,4.4),(12,96,1.2)])),('b',bez([(50,58,10),(54,74,7),(48,84,3.6),(42,90,.8)])),('b',bez([(32,64,9),(22,72,5),(13,74,2.4),(7,72,.6)]))],k=3.4,z=0,deep=6,tint=-.20)
    s.fur(tl,along([(44,50),(40,72),(26,85),(12,96)],[(52,50),(55,72),(42,90)],[(34,60),(22,72),(7,72)]),16*max(k,.7),5,2.6,seed,.20,out=False)
    ar=s.layer(ink,[('b',bez([(56,52,6),(64,58,4.8),(66,68,3),(62,75,1)]))],z=1,tint=-.22); s.fur(ar,(.1,1),9*max(k,.7),4,2,seed+1,.2,out=False)
    hd=s.layer(ink,[('e',37,32,26,28,-8),('e',42,50,21,18,-10),('e',26,40,16,18,10)],k=6,z=2,deep=10,tint=-.15)
    s.fur(hd,along([(30,6),(52,20),(58,44),(50,66)],[(24,8),(38,30),(42,64)],[(20,10),(12,28),(18,56)]),17*max(k,.7),6.5,3,seed+2,.13,out=False)
    # the hollow the face looks out of
    d=np.hypot((X-19-(Y-34)*.04)/13.,(Y-36)/21.); hd.V-=.20*np.clip(1.35-d,0,1)*(d<1.35)
    s.shadow(hd,tl,1,6,.14)
    # hem of the hood: ragged
    o=s.done(); K_=dict(k='17131c',d='17131c' if ink!=MIST else '1b2433'); H_,W_=o.shape[:2]; on=o[...,3]>0
    ell=lambda x,y,a,b,t=0: (((X-x)*np.cos(t)+(Y-y)*np.sin(t))/a)**2+((-(X-x)*np.sin(t)+(Y-y)*np.cos(t))/b)**2
    f=ink.split() if isinstance(ink,str) else ink; 
    for x,y,a,b,t in ((11.5,27,4.2,6.2,.12),(25,26,5.4,7.,-.10)):
        if shut_: m=(np.abs(Y-(y+2+((X-x)/a)**2*-1.6))<.55/k+.35)&(np.abs(X-x)<a); o[m&on]=hexc('17131c'); continue
        e=ell(x,y,a,b,t); o[(e<1.45)&on]=hexc(f[1]); o[(e<1)&on]=hexc('17131c'); lid=(Y<y-b*.42+(X-x)*(.42 if x>18 else -.3)); o[(e<1.1)&lid&on]=hexc(f[2])
    h=(4 if yell<0 else 11.5+yell*2.2); m=ell(16.5,46+max(0,yell),5.6+yell*.5,h,.16)
    if shut_!=1: o[(m<1.35)&on]=hexc(f[1]); o[(m<1)&on]=hexc('17131c'); lip=(m<1.6)&(m>=1.1)&(Y>50)&on; o[lip]=hexc(f[4])
    else: q=(np.abs(Y-43)<.8/k)&(np.abs(X-16)<4); o[q&on]=hexc('17131c')
    o=solo(o)
    if coal and not shut_:
        for x,y in ((11,29),(25,28.5)): x,y=s.at(x,y); text(o,x-1,y-1,['ab ','bba',' a '] if k>.8 else ['b'],dict(a=coal,b='b8f0ff' if coal=='58c8f0' else 'ffd048'))
    return o

def few3(o):
    from dress import fewer
    return fewer(o,3)
def thorns(s,pts,ink=WOOD_,z=20,tint=.02):
    """Little hooked spikes: (x, y, dx, dy)."""
    for x,y,dx,dy in pts: s.layer(ink,[('b',[(x,y,1.7),(x+dx*.55,y+dy*.6,1.1),(x+dx,y+dy,.5)])],k=.8,z=z,tint=tint,deep=2)
def vine(s,pts,z,r=1.9,tint=0.,ink=WOOD_,sd=1):
    """One briar wound over the rest, light along its top."""
    l=s.layer(ink,[('b',bez([(*p,r) for p in pts],7))],k=.8,z=z,tint=tint,deep=2,line='17131c'); l.V+=np.where(((s.X*.8+s.Y*.6)%5)<1.2,-.12,.02); return l
def leafy(s,x,y,a,z,n=1.): 
    c,q=np.cos(a),np.sin(a); l=s.layer(MOSS_,[('b',[(x-c*4*n,y-q*4*n,.6),(x-c*1*n,y-q*1*n,2.5*n),(x+c*2.4*n,y+q*2.4*n,1.7*n),(x+c*5*n,y+q*5*n,.4)])],k=1,z=z,tint=-.02,deep=2); u=-(s.X-x)*q+(s.Y-y)*c; l.V=np.where(np.abs(u)<.6,l.V-.22,l.V+.10*(u<0)); return l
def dog(shut_=0,k=1.,W=82,H=64):
    """The bramble dog: a low, hunting dog plaited out of briars, thorns along its back, coals for eyes."""
    s=Sculpt(int(W*k),int(H*k),6,k=k); X,Y=s.X,s.Y; ft=H-4; T=-.12
    def leg(pts,z,t,sd): l=s.layer(WOOD_,[('b',pts)],k=1.2,z=z,tint=T+t,deep=3); s.fur(l,along([p[:2] for p in pts]),9,3.6,1.7,sd,.26,out=False); return l
    paw=lambda x,z,t: s.layer(WOOD_,[('e',x,ft-1.6,4.6,2.6),('e',x-3,ft-1.2,2.6,2)],k=1,z=z,tint=T+t)
    leg([(36,42,5),(33,49,3.6),(27,54,3),(24,ft-2,2.6)],-6,-.2,1); paw(22,-5,-.2); leg([(62,38,6),(66,46,4.2),(70,52,3),(68,ft-2,2.6)],-6,-.2,2); paw(66,-5,-.2)
    tl=s.layer(WOOD_,[('b',bez([(64,31,4),(71,26,5),(75,18,5),(74,9,1.4)]))],k=2,z=-3,tint=T-.04); s.fur(tl,along([(64,31),(72,26),(76,17),(74,8)]),8,4,1.9,5,.28)
    b=s.layer(WOOD_,[('e',42,35,14,11.5,8),('e',55,34,12,8.5,-4),('e',63,33,9,10,10),('e',36,29,8,7,0,2)],k=5,z=0,deep=6,tint=T); s.fur(b,along([(28,30),(40,24),(56,26),(70,30)],[(28,40),(42,44),(56,40),(70,38)],[(30,34),(48,35),(70,34)]),13,3.8,2.1,4,.30,out=False)
    vine(s,[(32,26),(38,34),(36,44)],3,2.,-.02); vine(s,[(44,24),(50,33),(47,45)],3,2.,-.04); vine(s,[(56,25),(60,33),(56,42)],3,1.9,-.08); vine(s,[(30,38),(44,30),(58,34),(70,28)],4,1.9,.03)
    leg([(41,41,6),(42,48,4),(36,53,3.2),(34,ft-2,2.8)],6,0,3); paw(32,7,0); leg([(65,36,8),(70,45,4.6),(74,51,3.2),(72,ft-2,2.8)],6,-.04,4); paw(70,7,-.04)
    # neck and head, low and forward
    nk=s.layer(WOOD_,[('b',[(39,30,8.5),(30,26,7)])],z=8,tint=T); s.fur(nk,(1,.3),8,3.8,2,6,.28)
    jw=s.layer(WOOD_,[('b',[(24,35,4),(15,38.5,2.8),(8,39,1.8)])],z=9,tint=T-.12); s.fur(jw,(1,-.2),6,3.4,1.5,7,.2,out=False)
    hd=s.layer(WOOD_,[('e',24,25,9.5,8,12),('e',26,29,7,6.5),('b',[(20,27,6),(11,31,4.4),(5,33,3.2)]),('b',[(17,20,2.4,3),(24,17.5,2.6,3)])],k=3,z=11,deep=5,tint=T+.02); s.fur(hd,along([(4,31),(14,24),(26,17),(36,22)],[(6,35),(18,33),(34,32)]),9,3.6,1.8,8,.28,out=False)
    mo=poly((s.h,s.w),*[(x*k,y*k) for x,y in ((7,36.5),(20,34.5),(24,36.5),(18,38),(8,38.6))]); m_=s.shape('17131c 3c141c 64202a',mo,.45-.03*(X-8),z=10,edge=False)
    for x,y,x2,y2,z in ((28,19,36,7,5),(22,18,27,5,12)): e=s.layer(WOOD_,[('b',bez([(x,y,3.4),((x+x2)/2+1.5,(y+y2)/2,2.8),(x2,y2,.6)]))],z=z,tint=T+(.06 if z>9 else -.12)); s.fur(e,(.4,-1),6,3,1.4,x,.2,out=False)
    thorns(s,[(28,14,5,-5),(33,12,5,-2),(25,11,-4,-3)],z=13); thorns(s,[(40,24,3,-7),(47,24,4,-7),(54,26,4,-6),(61,25,4,-6),(68,28,5,-3)],z=2); thorns(s,[(78,18,5,-3),(72,14,-5,-3),(77,11,3,-5),(71,24,-3,5),(76,23,5,2)],z=-2,tint=-.08); thorns(s,[(34,23,4,-6),(37,33,-2,7)],z=9)
    for x,y,a,z,n in ((49,31,.5,8,1.15),(53,29,-.9,9,1.),(74,27,.9,-1,1.),(33,16,-.4,14,.9),(66,42,1.2,9,.9)): leafy(s,x,y,a,z,n)
    o=solo(s.done()); k_=dict(k='17131c',r='8e2f32',e='ff4a38',o='ff9a30',d='2b1a18',w='dcc096',n='241f2b')
    if k<.8: t_=lambda x,y,r: text(o,*s.at(x,y),r,k_); t_(2,31,['kk','kk']); t_(17,23,['kkkk','keok',' kk '] if not shut_ else ['    ','dkkk']); t_(9,36,['w w']); return o
    text(o,1,30,[' kkk','knnk','kkkk',' kk '],k_)
    for i,x in enumerate((8,12,17)): text(o,x,35,['ww','w '],k_)
    text(o,10,37,['ww  ww'],k_)
    text(o,16,22,['kkkk     ','dkkkkkk  ',' dkeoekk ','  kreekk ','   kkkk  '] if not shut_ else ['dddd     ','ddddddd  ',' ddddddd ','  kkkkkd ','   dddd  '],k_)
    return o
IRON2='17131c 241f2b 35323f 4b4a58 656674 a5a6a6'
def ropeline(s,pts,z,r=3.2,tint=0.,ink=ROPE):
    """A turn of thick rope: strands laid across it, so it reads as rope and not as a worm."""
    P=bez([(*p,r) for p in pts],8); l=s.layer(ink,[('b',P)],k=.8,z=z,tint=tint,deep=2.5); A=np.array([p[:2] for p in P]); d=np.cumsum(np.r_[0,np.hypot(*np.diff(A,axis=0).T)]); i=((s.X[...,None]-A[:,0])**2+(s.Y[...,None]-A[:,1])**2).argmin(-1); t=np.gradient(A,axis=0); n=(s.X-A[i,0])*-t[i,1]+(s.Y-A[i,1])*t[i,0]; n/=np.hypot(t[i,0],t[i,1])+1e-6; u=(d[i]+n*.9)*max(s.k,.7)%4.6; l.V=np.where(u<1.2,l.V-.24,np.where(u<2.4,l.V+.10,l.V)); return l
def wisp(s,pts,z,ink=MIST,tint=0.): l=s.layer(ink,[('b',bez(pts,7))],k=1.4,z=z,tint=tint,deep=3); s.fur(l,along([p[:2] for p in pts]),9,4,1.9,int(pts[0][0]),.18,out=False); return l
def sailor(W=80,H=100,part='all',glow=1,ph=0.,k=1.):
    """The drowned sailor: what's left is rope, his wheel, his anchor, and cold light where the rest of him was."""
    s=Sculpt(int(W*k),int(H*k),5,k=k); X,Y=s.X,s.Y; g=np.random.default_rng(2); w_=lambda f: 2*np.sin((ph+f)*6.283)
    if part in ('all','mist'):
        for x0,x1,x2,y2,r,z,t in ((24,20,14,88,7,0,-.1),(34,36,28,96,8,2,0),(44,48,46,92,7.5,1,-.12),(52,60,62,84,6.5,0,-.1),(58,68,74,72,5,-1,-.16),(17,12,6,70,4.6,-1,-.02)): wisp(s,[(x0,58,r),(x1+w_(x0*.03)*.5,72,r*.72),((x1+x2)/2+w_(x0*.03+.2),y2-9,r*.42),(x2+w_(x0*.03+.35)*1.4,y2,.7)],z,tint=t-.10)
        wisp(s,[(34,24,6),(26+w_(.1)*.5,14,4.4),(14,13+w_(.3)*.5,3),(4,8+w_(.5)*.6,.7)],-2,tint=-.06); wisp(s,[(40,24,5),(36,12,3.6),(24+w_(.4),4,.7)],-3,tint=-.16)
    if part in ('all','wheel'):
        cx,cy=57,22; a0=.2
        for i in range(8): a=a0+i*np.pi/4; l=s.layer('17131c 2b1a18 452b22 63402c 855a3a',[('b',[(cx,cy,1.5),(cx+np.cos(a)*12,cy+np.sin(a)*12,1.6),(cx+np.cos(a)*16,cy+np.sin(a)*16,1.4),(cx+np.cos(a)*19.5,cy+np.sin(a)*19.5,2.1)])],k=.7,z=5,tint=-.05)
        d=np.hypot(X-cx,Y-cy); ring=(np.abs(d-12.5)<2.4); q=(np.arctan2(Y-cy,X-cx)-a0)%(np.pi/4); l=s.shape('17131c 2b1a18 452b22 63402c 855a3a a67a50',ring,.55-.030*(X-cx)*np.sign(d-12.5)*-.4-.014*(X-cx)-.018*(Y-cy)-.25*(np.abs(q-np.pi/8)<.05),z=6); s.layer('5c3418 8a5424 b57c34 d4a24c',[('e',cx,cy,4,4)],z=7,tint=-.1)
    if part in ('all','ball'):
        c=s.layer('17131c 1b2433 2a3548',[('e',35,42,25,21,-6)],z=8,tint=-.3)
        ropes=[]
        for i in range(9 if k>.8 else 5): y=26+i*(4.4 if k>.8 else 8.); h=np.sqrt(max(.05,1-((y-42)/21.)**2))*25; ropes.append(([(35-h,y+3),(35-h*.4,y-2+g.random()*3),(35+h*.4,y-1+g.random()*4),(35+h,y+5)],9+i%3,.10-.012*i))
        for i in range(6 if k>.8 else 2): x=(17+i*7.4) if k>.8 else 24+i*26; h=np.sqrt(max(.05,1-((x-35)/25.)**2))*21; ropes.append(([(x+3,42-h),(x-3+g.random()*4,38),(x+1+g.random()*4,48),(x-3,42+h)],10+i%3,.12-.045*i))
        for p,z,t in ropes: 
            l=ropeline(s,p,z,3.0 if k>.8 else 4.6,t-(.16 if k>.8 else .02)); l.V-=np.clip(((X-35)*.012+(Y-42)*.013),-.12,.35)
        ropeline(s,[(52,56),(62,50),(60,38),(52,36)],13,2.6,-.24); ropeline(s,[(18,30),(26,21),(40,20),(50,27)],13,3.2,.02)
        ropeline(s,[(22,56),(17,62),(16,70)],13,2.4,-.06)
    if part in ('all','anchor'):
        ax,ay=17,64
        s.layer(IRON2,[('b',[(ax,ay+2,2.4),(ax+1,ay+22,2.6)])],z=20,tint=-.10); s.layer(IRON2,[('b',[(ax-9,ay+7,1.9),(ax+9,ay+5,1.9)])],z=21,tint=-.06); s.layer(IRON2,[('b',bez([(ax-13,ay+13,1.2),(ax-11,ay+21,2.4),(ax+1,ay+26,3),(ax+12,ay+20,2.4),(ax+14,ay+12,1.2)]))],k=1,z=22,tint=-.08)
        for q in (-1,1): s.layer(IRON2,[('b',[(ax+q*13,ay+11,.8),(ax+q*12.4+.4,ay+15,3)])],z=23,tint=-.05)
        d=np.hypot(X-ax,Y-ay+2); s.shape(IRON2,(np.abs(d-3.6)<1.5),.6-(X-ax)*.05-(Y-ay)*.04,z=22)
    o=solo(s.done()) if s.layers else np.zeros((s.h,s.w,4),np.uint8)
    o=few3(o)
    if part in ('all','ball'):
        kk=dict(k='17131c',a='b8cfde',b='b8f0ff',w='fff4b0' if 0 else 'f6ecd0',c='58c8f0',d='1b2433'); on=o[...,3]>0; e=np.minimum(np.hypot((X-20)/6.8,(Y-41)/5.),np.hypot((X-36)/8.4,(Y-40.5)/5.6)); o[(e<1.18)&on]=hexc('1b2433'); o[(e<1)&on]=hexc('17131c')
        if k<.8: glow and [text(o,*s.at(x,y),r,kk) for x,y,r in ((17,39,['b  ','cwb',' cc']),(33,38,['  bb','cwwb',' cc ']))]
        elif glow: text(o,16,38,['bb     ','kcwb   ',' kbwwb ',' kcbwck','  kccc '] if glow<2 else ['bbbb   ','cwwwbb ',' bwwwwb',' cbwwbc','  cccc '],kk); text(o,31,37,['      ccb','    cbwbk','  cbwwbck',' cbwwbck ',' kcccck  '] if glow<2 else ['    ccbb ','  cbwwwbc',' cbwwwwbk',' cbwwwbc ','  ccccc  '],kk)
    return o
FEA='17131c 201830 18203c 2a3548 3d4b60 566680 7789a0'
def feather(s,x0,y0,x1,y1,r,z,tint,sd=0,ink=FEA):
    """One long feather, shaft and barbs."""
    mx,my=(x0+x1)/2+(y1-y0)*.07,(y0+y1)/2-(x1-x0)*.07; l=s.layer(ink,[('b',bez([(x0,y0,r*.7),(mx,my,r),(x1*.9+mx*.1,y1*.9+my*.1,r*.75),(x1,y1,.5)],7))],k=.8,z=z,tint=tint,deep=2); L=np.hypot(x1-x0,y1-y0)+1e-6; u=((s.X-x0)*(x1-x0)+(s.Y-y0)*(y1-y0))/L; t=(-(s.X-x0)*(y1-y0)+(s.Y-y0)*(x1-x0))/L; l.V+=np.where((u+np.abs(t)*1.4)%4.2<1.1,-.13,.03)*(np.abs(t)>.5); return l
def bolt(s,pts,z=30,r=1.6): return s.shape('ff9a30 ffd048 fff4b0',np.zeros((s.h,s.w),bool),0,z=z)
def crow(part='all',W=90,H=100,shut_=0,k=1.):
    """The storm crow, under its own cloud: a big ragged bird with its wing up and its beak open, feathers in rows."""
    s=Sculpt(int(W*k),int(H*k),7,k=k); X,Y=s.X,s.Y; T=-.06
    if part in ('all','cloud'):
        C='1b2433 2a3548 3d4b60 566680 7789a0 a0b0c0'; c=s.layer(C,[('e',20,24,15,7),('e',33,16,14,12),('e',47,12,14,11),('e',60,18,13,10),('e',72,24,14,6.5),('b',[(12,27,4),(80,27,4)])],k=.7,z=-4,deep=4,tint=-.20,ao=.10); s.layer(C,[('e',27,23,9,7),('e',41,21,10,8),('e',56,24,9,6.5),('e',68,25,8,5.5)],k=.6,z=-3.9,deep=4,tint=-.22,ao=.09,edge=False); s.layers[-1].m&=c.m; [setattr(q_,'V',q_.V-np.clip((Y-18)*.040,0,.45)) for q_ in s.layers]
    if part in ('all','body'):
        for i,(x,y) in enumerate(((86,96),(81,98),(74,97),(66,95))): feather(s,56,78,x,y,3.6,-1-i*.1,-.10-.03*i)
        b=s.layer(FEA,[('e',42,66,20,14,24),('e',31,56,12,11,20),('e',55,76,9,7,30)],k=5,z=2,deep=7,tint=T-.04); s.fur(b,along([(22,50),(36,58),(52,70),(64,82)],[(24,62),(38,76),(56,84)]),8,5,2.7,3,.24)
        for x,z,t in ((36,1,-.12),(46,3,-.02)): # legs drawn up, claws
            s.layer('17131c 241f2b 35323f 4b4a58 656674',[('b',[(x,78,3),(x-3,86,1.7)])],k=.8,z=z,tint=t); [s.layer('17131c 241f2b 35323f 4b4a58 656674',[('b',bez([(x-3,86,1.5),(x-3+dx*.6,88,1.3),(x-3+dx,91+dy,.5)]))],k=.6,z=z+.1,tint=t) for dx,dy in ((-6,0),(-2,2),(4,1))]
    if part in ('all','head'):
        nk=s.layer(FEA,[('b',[(34,55,10),(25,47,9)]),('e',22,42,10.5,9.5)],k=4,z=6,deep=5,tint=T); s.fur(nk,along([(14,38),(24,40),(38,56)],[(16,48),(28,58),(36,66)]),7,4.6,2.4,4,.24)
        for x,y,x1,y1 in ((22,34,28,27),(26,35,34,30),(29,38,37,35)): feather(s,x,y,x1,y1,2.2,5,.02)
        BE='17131c 241f2b 35323f 4b4a58 656674 a5a6a6'; s.layer(BE,[('b',bez([(16,46,3.4),(9,50,2.4),(3,52,.7)]))],z=7,tint=-.16); s.shape('17131c 3c141c 64202a',poly((s.h,s.w),*[(x*k,y*k) for x,y in ((4,44),(16,43),(18,47),(6,50))]),.5,z=7.2,edge=False); s.layer(BE,[('b',bez([(17,39,4.4),(9,40,3.6),(1,45,.8)]))],z=8,tint=.0)
    if part in ('all','wing'):
        P_=((88,30),(88,38),(87,46),(84,54),(79,61),(72,67)); 
        for i,(x,y) in enumerate(P_): feather(s,48+i*.6,54+i*1.6,x,y,3.9,12-i*.4,.02-.028*i)
        for i,(x,y) in enumerate(((74,31),(74,39),(71,47),(66,54),(60,60))): feather(s,45+i*.5,53+i*1.6,x,y,3.6,14-i*.3,.12-.03*i)
        w=s.layer(FEA,[('b',bez([(40,58,7),(48,48,6.4),(60,36,4.6),(72,27,3)]))],k=2,z=16,tint=T+.08,deep=4); s.fur(w,along([(40,58),(52,46),(72,28)]),7,4.4,2.3,6,.24)
    o=solo(s.done()) if s.layers else np.zeros((s.h,s.w,4),np.uint8); k_=dict(k='17131c',y='ffd048',o='ff9a30',w='fff4b0',d='201830',g='566680',l='7789a0')
    if k<.8: part in ('all','head') and text(o,*s.at(15,38),['kkk ','kyok','kkk '] if not shut_ else ['kkk ','gkkk'],k_); return o
    if part in ('all','head'): text(o,15,37,['ggg     ','kkgggg  ','kkkkkkg ',' kwyokk ',' kkoykk ','  kkkk  '] if not shut_ else ['ggg     ','kkgggg  ','kkkkkkg ',' gkkkkk ',' ggddgg ','  ggdd  '],k_); text(o,9,39,['kk'],k_)
    return o
BOLTS=(((14,29),(10,32),(13,33),(9,37)),((63,30),(67,37),(62,38),(66,47)),((22,62),(17,68),(22,69),(15,78)),((70,70),(76,74),(74,78),(82,84)),((50,31),(53,36),(49,37),(52,43)),((12,55),(7,59),(11,61),(5,68)))
def zigzag(o,x0,y0,which,k=1.):
    """Lightning, hard edged: two dots of light with a warm side."""
    for i in which:
        P=[(int(round(x*k)),int(round(y*k))) for x,y in BOLTS[i%len(BOLTS)]]
        for (xa,ya),(xb,yb) in zip(P,P[1:]):
            n=max(abs(xb-xa),abs(yb-ya))
            for t in range(n+1):
                x,y=int(round(xa+(xb-xa)*t/n))+x0,int(round(ya+(yb-ya)*t/n))+y0
                if 0<=y<o.shape[0] and 1<=x<o.shape[1]-2: o[y,x:x+2]=hexc('fff4b0'); 
                if 0<=y<o.shape[0] and 1<=x<o.shape[1]-2 and tuple(o[y,x+2,:3])!=(255,244,176): o[y,x+2]=hexc('ffd048')
    return o
def crow_(dx,dy,which,shut_=0,k=1.):
    q=crow('cloud',k=k); q=zigzag(q,0,0,which,k)
    for p in ('body','head','wing'): q=over(q,crow(p,shut_=shut_ if p=='head' else 0,k=k))
    return q
if __name__=='__main__':
    from lift import show
    import sys; up=int(sys.argv[2]) if len(sys.argv)>2 else 6
    A=dict(smooth=lambda:[boulder(66),boulder(51),boulder(39),boulder(66,120),slime(),slime_lids(slime()),ghost(),ghost(yell=2),ghost(.5,'201830 38284c 57406e 7c6290 a68cb0 ccb8cc',5,0,'ffd048')],dog=lambda:[dog(),dog(shut_=1)],sailor=lambda:[sailor()],crow=lambda:[over(zigzag(crow('cloud'),0,0,(0,1,3)),over(crow('body'),over(crow('head'),crow('wing')))) if 0 else crow_(0,0,(0,1,3)),crow_(0,0,(4,5),1)])[sys.argv[1]](); show(A,'/tmp/mon_w.png',up,cols=4,gap=3)
