"""The ones the owner hasn't drawn, from nought: the Asker, the Cellar Mother with her sacs and young, the Moss Stag, Lord Umber, the Landlord's boat,
the toadstool, the Acorn Knight and the Old Idol. Each is built on sculpt.py in parts, so the parts can move. foes.py and bosses.py put them through their paces."""
import os
from sculpt import *
from move import over, poly, BAYER
I = '2b1a18 5c3c2a 85603e b08a5a cdae7c e4cf9e'; CL = '1b2433 2a3548 3d5470 5f7c98 8fa6b4'   # sandstone, and the paint that's left on it

def kingface():
    """How light the owner's own carved king is, dot by dot: the model for a carved face."""
    from bosses import big_, light
    f='/tmp/beast-face.npy'
    if os.path.exists(f): return np.load(f)
    o=big_('twokings',size=2.6); H=o.shape[0]; o=o[int(H*.14):int(H*.46),:int(o.shape[1]*.5)]; L=light(o); L[o[...,3]==0]=-1; np.save(f,L); return L


# ---- the Asker
def asker_head(W=130,H=134,fx=56,fy=54,eye=1.,jaw=0,extra=0):
    s=Sculpt(W,H,5); X,Y=s.X,s.Y
    back=s.layer(I,[('e',fx+18,fy+4,30,40,-10),('e',fx+24,fy+34,24,28,-8)],k=5,z=-6,tint=-.16); s.paint(back,CL,((X-fx-10)*.55+(Y-fy))%10<5)
    dome=s.layer(I,[('e',fx+7,fy-14,33,27,-6),('e',fx+12,fy-4,31,26,0)],k=6,z=0,cut=Y<fy+16,tint=-.1); st=(np.hypot((X-fx+4)*.9,(Y-fy-14))%10<5); s.paint(dome,CL,st)
    fl=s.layer(I,[('b',bez([(fx+25,fy-2,8),(fx+31,fy+18,11),(fx+30,fy+42,12),(fx+24,fy+62,11)]))],z=6,tint=-.1); s.paint(fl,CL,(Y-fy+(X-fx)*.12)%8<4)
    fr=s.layer(I,[('b',bez([(fx-19,fy+2,4),(fx-21,fy+18,5.5),(fx-18,fy+40,7),(fx-14,fy+58,7)]))],z=5,tint=-.12); s.paint(fr,CL,(Y-fy+(X-fx)*.1)%8<4)
    f=s.layer(I,[('e',fx+2,fy+6,21,27,0,0,13),('e',fx-2,fy+27,14,11,0,2,10)],k=5,z=10,tint=-.14,deep=4)
    L=kingface(); r=L[12:50,21:67]; keep=[i for i in range(46) if i not in (1,3,6,9,12,16,19)]; r=r[:,keep]; h,w=r.shape; y0,x0=fy-13,fx-20
    V=np.interp(r,[0,12,22,32,45,58,70,80],[0,.03,.16,.32,.5,.66,.84,.98]); ok=(r>0); m=np.zeros((H,W),bool); m[y0:y0+h,x0:x0+w]=ok; m&=nd.binary_erosion(f.m,iterations=1); big=np.zeros((H,W)); big[y0:y0+h,x0:x0+w]=V
    f.V=np.where(m,big,f.V)
    chin=s.layer(I,[('e',fx-5,fy+40+jaw,9,5.5)],z=12,tint=-.08)
    beard=s.layer(I,[('b',[(fx-5,fy+45+jaw,6),(fx-6,fy+58+jaw,5.4),(fx-9,fy+70+jaw,4.4)])],z=11,tint=-.12); s.bands(beard,lambda X,Y:np.where((Y-fy-jaw)%6<2,-1,.3),.3)
    bd=s.layer('5c3418 8a5424 b57c34 d4a24c e8c878',[('b',bez([(fx-19,fy-12,3),(fx-6,fy-17,3.4),(fx+10,fy-17,3.4),(fx+22,fy-9,3),(fx+25,fy+3,2.6)]))],z=14,tint=-.1); s.stone(bd,7,.4,4)
    cb=s.layer('5c3418 8a5424 b57c34 d4a24c',[('b',bez([(fx-6,fy-18,3.4),(fx-9,fy-26,3.2),(fx-6,fy-32,3.6)])),('e',fx-10,fy-34,5,3.6,-20)],z=16,tint=-.1)
    for l,sd in ((dome,3),(fl,5),(fr,6),(back,7)): s.stone(l,10,.35,sd,.1,.5); s.pits(l,14,sd+3)
    n=noise(H,W,7,9)
    for l in (dome,fl,fr,back): l.over=[(a,mm&(n>.40),c) for a,mm,c in l.over]
    # broken: a bite out of the crown and a crack down through the eye
    bite=np.hypot((X-fx-32)/9.,(Y-fy+30)/7.)+ (noise(H,W,3,4)-.5)*.7<1; dome.m&=~bite
    s.crack(dome,[(fx+27,fy-24),(fx+20,fy-14),(fx+25,fy-6)],2,seed=5); s.crack(f,[(fx+13,fy-14),(fx+16,fy-4),(fx+13,fy+10),(fx+16,fy+22)],1,.5,.12,5,1.5,1); s.crack(fl,[(fx+36,fy+20),(fx+28,fy+30),(fx+32,fy+42)],2,seed=8)
    s.shadow(bd,f,1,4,.2); s.shadow(f,fl,4,3,.14); s.shadow(fl,back,4,2,.12); s.shadow(chin,beard,1,4,.2)
    o=s.done()
    return o,s

def asker_parts():
    W, H = 300, 196; ft = H - 4; DY = 6
    P={}
    def S(): return Sculpt(W,H,3)
    def fin(l,z,sd,mix=.5,rough=.17): 
        n1=noise(H,W,9,sd+40)*9; strata=np.sin((s_.Y+.18*s_.X+n1)*.95)+.7*np.sin((s_.Y*.41-.08*s_.X+n1*.6)*1.3+sd); l.V=np.where(l.m,l.V+np.where(strata>1.05,-.10,np.where(strata<-1.1,.07,0)),l.V)
        s_.stone(l,z,mix,sd,rough,.6); s_.pits(l,34,sd+20,.3)
    s_=s=S(); T=-.13; y=DY
    t=s.layer(I,[('b',bez([(238,150+y,8.5),(264,160+y,7.4),(276,138+y,6.4),(266,112+y,6),(272,96+y,5.4)]))],z=-30,tint=T-.05); fin(t,8,3); tt=s.layer(I,[('e',273,90+y,8.5,13,15),('e',277,79+y,5,9,20)],z=-29,tint=T); s.fur(tt,(.25,-1),7,4,2,3,.2); s.crack(t,[(262,150+y),(270,152+y)],1); P['tail']=s.done()
    s_=s=S(); far=s.layer(I,[('b',bez([(116,128+y,15),(84,146+y,12),(46,162+y,9.5),(22,169+y,8.6)])),('e',15,170+y,12.5,8.6)],z=-10,tint=T-.17,k=4); fin(far,9,3); [s.crack(far,[(10+i*6,164+y),(8+i*6,170+y),(9+i*6,180+y)],1,.5,.2,3+i,.6,0) for i in range(3)]; P['far']=s.done()
    s_=s=S(); farh=s.layer(I,[('b',[(200,160+y,16),(168,174+y,10),(150,177+y,8.5)])],z=-12,tint=T-.18); fin(farh,9,3); P['farh']=s.done()
    s_=s=S(); X,Y=s.X,s.Y
    b=s.layer(I,[('e',160,112+y,56,33,3),('e',206,112+y,34,34),('e',118,106+y,30,38,-12),('e',104,92+y,24,36,-20),('e',96,120+y,22,26,0,4),('b',[(118,84+y,15),(160,82+y,12),(205,84+y,12)],4)],k=7,z=0,deep=9,tint=T)
    sh=s.layer(I,[('e',118,112+y,20,34,14,10),('e',108,136+y,16,18,0,12)],k=5,z=20,deep=6,tint=T)
    ha=s.layer(I,[('e',214,132+y,37,40,-20,10,30),('b',[(196,150+y,18,8),(178,166+y,13,8),(206,170+y,12,8)],0),('b',[(206,176+y,9.5,8),(170,177+y,8.8,8),(152,176+y,9,8)]),('e',148,176+y,11,9,0,9)],k=5,z=22,deep=7,tint=T)
    for l,on in ((sh,b),(ha,b)): s.shadow(l,on,4,4,.16)
    for i in range(5):
        x=146+i*13; s.bands(b,lambda X,Y,x=x: np.exp(-((X-x-(Y-116)*.25-4)/2.2)**2)*(-1)*np.exp(-((Y-120)/20)**2)+.7*np.exp(-((X-x-(Y-116)*.25)/2.6)**2)*np.exp(-((Y-120)/20)**2),.15)
    fin(b,13,4); fin(sh,11,7); fin(ha,13,9)
    [s.crack(ha,[(144+i*6,172+y),(142+i*6,178+y),(143+i*6,186+y)],1,.5,.2,3+i,.6,0) for i in range(3)]
    s.crack(b,[(150,84+y),(156,100+y),(148,116+y),(156,134+y)],2,seed=4); s.crack(ha,[(224,98+y),(216,116+y),(226,134+y),(218,150+y)],2,seed=6); s.crack(sh,[(130,90+y),(122,104+y),(126,122+y)],2,seed=9); s.crack(b,[(186,82+y),(182,96+y),(190,108+y)],1,seed=12)
    # a block gone out of the back, and the seam of another
    for l in (b,):
        n=noise(H,W,4,31)*6; cut=(Y<78+y+n-np.abs(X-181)*.55)&(np.abs(X-181)<17); lip=nd.binary_dilation(cut,iterations=3)&l.m&~cut; l.m&=~cut; l.V=np.where(lip,.2+.35*(X<178),l.V)
        s.crack(l,[(176,84+y),(170,96+y),(176,106+y)],2,seed=21)
    # the collar: rows of beads, half of them fallen out
    col=s.layer(I,[('b',bez([(86,78+y,10),(98,100+y,13),(124,104+y,12),(140,84+y,9)]))],z=24,tint=T-.02,cut=Y>70+y); d=np.hypot(X-114,(Y-68-y)*1.25); n=noise(H,W,6,7); s.bands(col,lambda X,Y: np.where(d%7<1.3,-1.,np.where((d%7>5.5),.4,0)),.3)
    for j,(ink,lo) in enumerate(((CL,28),('3c141c 64202a 8e2f32 b44a40',35),('5c3418 8a5424 b57c34 d4a24c',42),(CL,49))): s.paint(col,ink,(d>=lo)&(d<lo+7)&(n>.42))
    s.stone(col,9,.3,6,.1,.5); s.shadow(col,b,3,4,.16); s.shadow(col,sh,3,4,.16); P['body']=s.done()
    s_=s=S(); leg=s.layer(I,[('e',110,134+y,15,17,0,2),('b',bez([(108,138+y,14.5),(94,157+y,12.2),(70,170+y,10),(56,174+y,9.6)])),('e',47,174.5+y,14,10.4,0,2),('b',[(104,140+y,5,9),(84,162+y,3.5,7)])],k=4,z=0,deep=6,tint=T); fin(leg,11,7); s.crack(leg,[(94,148+y),(88,158+y),(94,168+y)],2,seed=3)
    for i in range(3): s.crack(leg,[(41+i*7,169+y),(39+i*7,175+y),(40+i*7,187+y)],1,.6,.3,3+i,.6,0)
    P['near']=s.done()
    q=P['near']  # claws
    for x in (34,40,47,54): text(q,x-1,ft-4,['kkk','kwk','kwk',' k '],dict(k='2b1a18',w='e4cf9e'))
    q=P['far']
    for x in (4,9,15): text(q,x-1,ft-9,['kkk','kwk','kwk',' k '],dict(k='2b1a18',w='b08a5a'))
    return P

def glowface(o,fx,fy,v):
    """The eyes: coals under the brow."""
    K='17131c'
    if v<=0: text(o,fx-17,fy+3,['kkkkkk ',' kkkk  '],dict(k=K)); text(o,fx+2,fy+3,['kkkkkkkkk',' kkkkkkk '],dict(k=K)); return o
    a,b,c=('b57c34','ff9a30','ffd048') if v<.7 else ('ff9a30','ffd048','fff4b0')
    ink=dict(k=K,a=a,b=b,c=c)
    text(o,fx-18,fy+1,['kkkkkkk ',' kkabbkk',' kabcbk ','  kaak  '],ink); text(o,fx+2,fy+1,[' kkkkkkkkk','kkkabbcbkk','kkabccbak ',' kkaabak  '],ink)
    return o


# ---- the Cellar Mother
LEG='17131c 2b1a18 452b22 6b5a48 8f7a5e b59c78'; HEAD='17131c 2b1a18 452b22 63402c 8f7a5e b59c78'; BOD='17131c 2b1a18 3c141c 5a2c44 7a4250 a06a68'; DUST='2b1a18 6b5a48 8f7a5e b59c78 d3bd94'; WEB='4b4a58 84868f a5a6a6 c7c5bb e4e0d2'
TW=-.22
def spider_leg(s,root,knee,ank,toe,r=1.,z=0,tint=0.,seed=1,ink=LEG):
    """Hip, knee up high, down to an ankle and a hooked toe. Thick where it carries weight, a knob at every joint, hair along it."""
    (rx,ry),(kx,ky),(ax,ay),(tx,ty)=root,knee,ank,toe; m1=((rx+kx)/2,(ry+ky)/2-4)
    L=s.layer(ink,[('b',bez([(rx,ry,7.5*r),(m1[0],m1[1],8.6*r),(kx,ky,5.6*r)],7)),('e',kx,ky,6.4*r,5.6*r),('b',[(kx,ky,5.2*r),((kx*2+ax)/3,(ky*2+ay)/3,5.6*r),(ax,ay,3.4*r)]),('e',ax,ay,4.1*r,3.8*r),('b',[(ax,ay,3.2*r),((ax+tx)/2,(ay+ty)/2,2.7*r),(tx,ty,1.6*r)])],k=1.6,z=z,tint=TW+tint,deep=3)
    def flow(x,y):
        # down the leg from where you are, away from the bone
        if (abs(x-rx)+abs(y-ry))<(abs(kx-rx)+abs(ky-ry)) and y>ky-6 and min(rx,kx)-9<x<max(rx,kx)+9 and abs((x-kx)*(ry-ky)-(y-ky)*(rx-kx))/np.hypot(rx-kx,ry-ky)<11*r: d=(rx-kx)*-1,(ry-ky)*-1; n=np.hypot(*d); return d[0]/n*.9,d[1]/n*.6-.35
        d=(ax-kx,ay-ky) if y<ay else (tx-ax,ty-ay); n=np.hypot(*d)+1e-6; return d[0]/n+(.55 if x>kx+(y-ky)*(ax-kx)/(ay-ky+1e-6) else -.55),d[1]/n
    s.fur(L,flow,7*r+1,5,1.7,seed,.22)
    s.bands(L,lambda X,Y: np.where(((np.hypot(X-ax,Y-ay)<4*r)|(np.hypot(X-kx,Y-ky)<5*r)),.6,0)-np.where(np.abs(np.hypot(X-ax,Y-ay)-5.5*r)<1.4,.9,0)-np.where(np.abs(np.hypot(X-kx,Y-ky)-7.4*r)<1.4,.9,0),.16)
    return L

def mum(k=1., W=300, H=196, OX=0, OY=0, lace=True):
    """All of her, in parts: s.part has them by name."""
    s=Sculpt(int(W*k),int(H*k),9,k=k,ox=OX,oy=OY); X,Y=s.X,s.Y; s.part={}; W,H=s.w,s.h; fl=max(.62,k); lr=1. if k>.7 else 1.45
    # far legs
    for i,(kn,a,t) in enumerate((((58,38),(22,100),(6,166)),((94,20),(66,96),(56,172)),((186,24),(206,96),(214,170)),((222,44),(258,104),(276,164)))): s.part['far%d'%i]=[spider_leg(s,(112+i*9,96),kn,a,t,.86*lr,-40+i,-.2,i+1)]
    # abdomen
    ab=s.layer(BOD,[('e',196,92,54,45,12),('e',226,112,30,30,20),('e',160,92,22,22)],k=9,z=-5,deep=9,tint=-.04)
    s.fur(ab,lambda x,y:(1,.35+(y-90)*.012),9*fl,5.5*fl,2.4*fl,4,.2); s.part['ab']=[ab]
    n=(noise(H,W,5,8)-.5)*5
    mid=lambda X:62+((X-196)/54)**2*24
    # the pattern down her back: a pale leaf edged dark, bars going off it, like a real one's
    v=Y-mid(X)-3+n*.5; u=X-150
    leaf=(np.abs(v-4)<9*np.sin(np.clip(u/92,0,1)*3.14)**.7*(1+.35*np.sin(u*.42)))
    s.paint(ab,DUST,leaf,-.12)
    for i in range(5):
        x0=166+i*15; bar=np.abs((X-x0)-(Y-mid(x0))*.45+n*.6)<(3.2-(Y-mid(x0)-14)*.045); s.paint(ab,DUST,bar&(Y>mid(x0)+14)&(Y<mid(x0)+44-i*3),-.16)
    # thorax and head
    th=s.layer(LEG,[('e',124,96,32,23,-6),('e',100,96,20,18)],k=6,z=8,deep=6,tint=-.1); s.fur(th,lambda x,y:(1,(y-92)*.05-.1),7,5,2.2,5,.22); s.shadow(th,ab,5,4,.18); s.part['th']=[th]
    # near legs
    for i,(rt,kn,a,t) in enumerate((((104,104),(62,46),(34,116),(20,188)),((116,108),(92,30),(84,116),(80,190)),((134,108),(168,34),(186,116),(194,190)),((144,102),(208,42),(246,112),(258,188)))):
        l=spider_leg(s,rt,kn,a,t,lr,30+i,0,i+11); s.part['near%d'%i]=[l]; s.shadow(l,th,3,4,.14); s.shadow(l,ab,5,5,.16)
    hd=s.layer(HEAD,[('e',84,94,23,19,-10),('e',70,100,14,13)],k=5,z=40,deep=5,tint=-.13); s.fur(hd,lambda x,y:(1,-.5 if y<90 else .35),7,5,2.1,6,.26,where=~((X<84)&(Y>86)&(Y<112)))
    s.part['hd']=[hd]
    for x,z in ((78,41),(64,42)): c=s.layer(HEAD,[('b',bez([(x+4,104,6),(x,118,8),(x-3,130,6)]))],z=z,tint=-.12+(x<70)*.04); s.fur(c,(-.25,1),6,4.4,1.8,x,.26); s.part['hd'].append(c)
    for x,z in ((61,43),(75,40)): s.part['hd'].append(s.layer('17131c 3c141c 64202a b59c78 f6ecd0',[('b',bez([(x+1,132,3.8),(x-4,143,3),(x+3,154,1.1)]))],z=z,tint=-.05))
    for q,z,t in (([(98,104,4.6),(108,122,5),(104,142,4),(92,152,2.4)],44,-.1),([(58,102,4),(44,106,4),(38,124,3.2),(44,138,2)],38,-.2)):
        p=s.layer(LEG,[('b',bez(q))],z=z,tint=t); s.fur(p,(-.5,.8),5,4,1.6,8,.22); s.shadow(p,hd,2,3,.16); s.part['hd'].append(p)
    # what's left of her lace, all cobweb now: over her shoulders, in holes, hanging in threads
    if not lace: return s
    a=np.arctan2(Y-93,X-90); r=np.hypot((X-90)/1.05,(Y-93)); sc=np.abs(np.sin(a*5.5)); nn=noise(H,W,6,14); R1=26+7*sc**.6-6*np.clip(nn-.62,0,1)*3; ruff=(r<R1)&(r>16)&(np.abs(a+.05)<1.75)
    torn=(nn<.24)&(r>20); ruff&=~torn; web=((np.abs(r-22.4-1.6*sc)<.75)|(np.abs(r-18.6-1.2*sc)<.7)|(np.abs(np.sin(a*11))<.16+.02*(28-r).clip(0)))
    w=s.shape(WEB,ruff,.62-.30*(X-90)/34*np.clip((Y-70)/60,0,1)-.012*(Y-80)-.20-.12*(sc<.3)+.34*web,z=39); w.check=.25; w.line='4b4a58'; s.part['hd'].append(w)
    # threads of it, off her and between her legs
    for (x0,y0),(x1,y1),sag in (((114,118),(150,120),16),((150,120),(188,130),12),((40,104),(66,62),5),((214,72),(244,104),8),((100,122),(118,120),20)):
        for i in range(60): t=i/59; x,y=x0+(x1-x0)*t,y0+(y1-y0)*t+sag*4*t*(1-t); th_=np.zeros((H,W),bool); th_[int(y),int(x)]=True; s.threads=getattr(s,'threads',[])+[(int(x),int(y),i)]
    return s

def mum_eyes(o,x=62,y=90,shut_=0):
    k=dict(k='17131c',r='8e2f32',w='f6ecd0',l='b59c78',d='64202a',g='452b22')
    text(o,x,y,['  gkkkg   ',' gkwwkkg  ',' kwwkkkk  ',' kwkkkkk  ',' kkkkkrk  ',' gkkkrkg  ','  gkkkg   '],k)
    text(o,x+12,y-1,['  gkkkkg  ',' gkwwkkkg ',' kwwkkkkk ',' kwkkkkkk ',' kkkkkkrk ',' kkkkkrrk ',' gkkkrrkg ','  gkkkkg  '],k)
    for a,b in ((3,-7),(13,-9),(23,-5),(24,4)): text(o,x+a,y+b,[' kk ','kwkk','kkrk',' kk '],k)
    text(o,x-3,y+3,[' k ','wkk',' k '],k)
    return o


# ---- the Moss Stag
DEER='18261f 2c3a38 4a5a50 6b7a68 93a088 bcc4a4 dfe2c4'
BK='2b1a18 452b22 63402c 855a3a a67a50 c49c70'; MO='18261f 263d2c 3a5a38 567a48 7c9c5c a4ba7a'
def stag_body(k=.78):
    OY=15; W,H=134,155
    s=Sculpt(int(W*k),int(H*k),5,oy=OY,k=k); X,Y=s.X,s.Y; T=-.12
    def leg(pts,joints,z,t,sd):
        l=s.layer(DEER,[('b',pts)]+[('e',x,y,r,r*.95) for x,y,r in joints],k=1.4,z=z,tint=T+t,deep=3); s.fur(l,lambda x,y:(.25,1),6,4,1.6,sd,.18,where=Y<96); l.check=.14; return l
    # far legs: elbow, knee, fetlock, hoof
    for pts,j,h,z in (([(44,82,6.6),(37,94,4.8),(34,106,3.3),(36,120,2.7),(33,130,2.9)],[(34.4,106,4.1),(36,121,3.3)],(31.5,133),-10),([(92,78,9),(98,92,6),(104,103,4),(99,119,2.8),(97,130,3)],[(104,103,4.8),(99,120,3.5)],(95.5,133),-11)): leg(pts,j,z,-.2,3); s.layer('17131c 241f2b 452b22 63402c',[('e',h[0],h[1],4.6,3.2)],z=z+1,tint=-.2)
    b=s.layer(DEER,[('e',50,70,17,20,12),('e',68,70,22,16,0),('e',90,66,17,17,10),('b',[(48,58,8),(68,58,8),(92,54,8)]),('e',42,72,11,15,20)],k=6,z=0,deep=8,tint=T)
    # neck rising, long throat hair
    nk=s.layer(DEER,[('b',bez([(48,66,13),(38,52,9.5),(33,40,7.2),(31,32,6.4)]))],k=4,z=3,deep=5,tint=T)
    s.fur(b,lambda x,y:(1,.18+(y-66)*.012),12,8.5,3.8,4,.3); s.fur(nk,lambda x,y:(.35,1),11,7,3.2,6,.28)
    ruff=s.layer(DEER,[('b',bez([(26,44,4),(30,58,6.5),(37,72,8)]))],z=4,tint=T+.10); s.fur(ruff,lambda x,y:(-.12,1),13,6.5,3.2,7,.32)
    tl=s.layer(DEER,[('b',bez([(105,58,4),(110,64,4),(111,72,2)]))],z=-2,tint=.05); s.fur(tl,(.2,1),7,4,1.8,8,.2)
    sh=s.layer(DEER,[('e',50,72,10,15,12,6),('b',[(52,82,8,3),(47,93,5.4,3),(46,107,3.5,3),(48.5,121,2.8,3),(46,132,3,3)]),('e',46,107,4.4,4.2,0,3),('e',48.6,122,3.5,3.3,0,3)],k=2.4,z=8,tint=T,deep=4); s.fur(sh,lambda x,y:(.3 if y<92 else .1,1),10,7,3,9,.26,where=Y<100)
    ha=s.layer(DEER,[('e',94,68,14,17,-12,6),('b',[(92,80,9.5,3),(100,93,6.2,3),(109,103,4,3),(105,120,2.9,3),(102,132,3.1,3)]),('e',109,103.5,4.8,4.4,0,3),('e',104.6,121.5,3.6,3.4,0,3)],k=3,z=8,tint=T,deep=4); s.fur(ha,lambda x,y:(.45 if y<92 else .1,1),10,7,3,10,.26,where=Y<100)
    s.shadow(sh,b,4,3,.14); s.shadow(ha,b,-3,3,.1)
    for x,y in ((44.5,135),(100.5,135)): s.layer('17131c 241f2b 452b22 63402c 855a3a',[('e',x,y,4.8,3.4)],z=9,tint=-.05)
    # head: skull, cheek, muzzle
    er=s.layer(DEER,[('b',[(40,25,3.2),(49,20,4),(57,16,1.4)])],z=6,tint=T-.02); s.bands(er,lambda X,Y:np.exp(-((Y-20.5+(X-48)*.4)/1.4)**2)*(X>42)*-1,.3)
    er2=s.layer(DEER,[('b',[(29,21,2.8),(25,13,3.2),(21,7,1.2)])],z=1,tint=T-.14)
    hd=s.layer(DEER,[('e',33,27.5,10.4,9.2,20),('e',34.5,34,8,6.8,0,1),('b',[(27,33.5,7),(16.5,39.5,5.7),(9,43,4.7)]),('b',[(29.5,25,4,3),(17.5,32,2.9,3)])],k=2.5,z=10,deep=4,tint=T); s.fur(hd,lambda x,y:(1,-.35),8,6,2.4,11,.2,where=X>24)
    # antlers
    def ant(z,t,dx,sx=1.):
        P=lambda x,y,r:(36+dx+x*sx,21+y,r); m=[('b',bez([P(0,0,3.6),P(5,-10,3.1),P(18,-14,2.6),P(31,-22,2.2),P(33,-32,1.3)],7))]; T_=[(P(10,-11,2.4),P(13,-21,2),P(9,-31,1.3)),(P(21,-16,2.3),P(33,-14,1.9),P(43,-20,1.3))]
        if sx>0: T_.append((P(2,-4,2.3),P(-7,-8,1.9),P(-10,-16,1.2)))
        for q in T_: m.append(('b',bez(q,7)))
        l=s.layer(BK,m,k=.4,z=z,tint=T+t); l.V+=np.where(((X*.5+Y*1.3+noise(s.h,s.w,4,3)*6)%6)<1.3,-.17,.03); return l
    ant(12,.0,0); ant(-3,-.2,-9,-.66)
    # moss: grows out of the back in cushions, hangs down in beards
    mo=s.layer(MO,[('e',56,55,14,7,-6),('e',74,54,14,7.5),('e',91,52,12,7,8),('e',64,60,9,7),('e',84,59,9,7),('e',45,56,8,7,20)],k=3,z=14,tint=T-.02); s.fur(mo,lambda x,y:(.1*np.sin(x),1),9,6.5,3.6,12,.3)
    for x,y,n in ((50,62,12),(60,64,17),(68,64,11),(78,64,18),(87,62,13),(97,58,10)):
        q=s.layer(MO,[('b',[(x,y-4,4.4),(x+1,y+n*.5,3),(x,y+n,1)])],z=13,tint=T-.06); s.fur(q,(.05,1),8,5,2.4,int(x),.28)
    for x,y,n in ((56,8,8),(67,1,7)): q=s.layer(MO,[('b',[(x-3,y,2),(x+3,y-1,2)]),('b',[(x,y,1.8),(x+.5,y+n,.9)])],z=15,tint=T); s.fur(q,(.05,1),5,3,1.4,int(x),.24)
    for l in s.layers: l.check=min(l.check,.16)
    return s
def stag_chest(s,o,ph=0.):
    """A light in the chest: a few tufts of its hair shine, and the ones round them a little."""
    g=1+.1*np.sin(ph*6.28); x,y=s.at(35,68); f=s.k/.78
    for c,pts in (('bcc4a4',((-5,-3,7),(5,-3,8),(0,-6,6),(-3,4,8),(4,5,7))),('e8e6b8',((-3,-1,7),(3,0,8),(0,4,7))),('fff4b0',((0,-1,6*g),(-3,3,3*g),(3,4,3*g)))):
        for dx,dy,l in pts:
            X,Y=s.X0-x-dx*f,s.Y0-y-dy*f; m=(np.abs(X+Y*.12)<np.clip((1-np.clip(Y,0,99)/(l*f))*2.6*f,0,2.6))&(Y>-1.5*f)&(Y<l*f)&(o[...,3]>0); o[m]=hexc(c)
    return o
def outlined(o):
    """The line round it all the way, brown on wood and green on the rest."""
    from lift import lab
    m=o[...,3]>0; e=m&~nd.binary_erosion(m); L=lab(o[...,:3].reshape(-1,3))[:,0].reshape(m.shape); w=o[...,0].astype(int)>o[...,1].astype(int)+14; o=o.copy(); o[e&(L>24)&w]=hexc('2b1a18'); o[e&(L>24)&~w]=hexc('18261f'); return o
def stag_face(s,o,ph=0.,shut_=0,chest=True):
    K=dict(k='17131c',w='f6ecd0',d='2c3a38',b='4a5a50',p='241f2b',l='dfe2c4'); big=s.k>.7
    if chest: stag_chest(s,o,ph)
    if big:
        x,y=s.at(22,28.5); text(o,x,y,['  dddd','dddkkk',' kkkkk',' kwkkk',' kkkkd','  ddd '] if not shut_ else ['      ','      ',' dddd ','kkkkkk','      ','      '],K); x,y=s.at(4.6,40); text(o,x,y,['kkkk','kkkk',' kk '],K); x,y=s.at(8,46.2); text(o,x,y,['kkkkkk','     dd'],K)
    else: x,y=s.at(23,28.5); text(o,x-1,y,[' ddd','dkkk','dkwk',' kkd'] if not shut_ else ['    ',' ddd','kkkk','    '],K); x,y=s.at(5,41); text(o,x,y,['kk','kk'],K)
    return o


# ---- Lord Umber
COAT='17131c 241f2b 35323f 4b4a58 656674'; WARM='17131c 241f2b 452b22 63402c 855a3a a67a50'; LIN='17131c 3c141c 64202a 8e2f32 b44a40'; TRIM='5c3418 8a5424 b57c34 d4a24c'; PALE='38284c 57406e 8f7a7e b59c9a dcc0b0 f6e0d0'
HAIR='35323f 656674 84868f a5a6a6 c7c5bb e4e0d2'; SK='452b22 8a5a50 b98a74 dcb498 f0d8b8'
FX,FY=40,78
def umber_body():
    W,H=190,196; ft=H-6
    s=Sculpt(W,H,7); X,Y=s.X,s.Y; s.point=(FX,FY,34,150,.52); T=.0
    n=noise(H,W,5,3); warm=lambda l,far=34:(s.paint(l,WARM,(np.hypot(X-FX,(Y-FY)*.9)<far+(np.tile(BAYER,(H//4+1,W//4+1))[:H,:W]-8)*.9),0.))
    ragged=lambda y0,a=7,per=9.,ph=0: Y<y0-a*np.abs(((X+ph)/per)%2-1)**1.4*1.6+(n-.5)*7
    # the back of the coat, blown out behind
    tr=s.layer(LIN,[('b',bez([(92,112,12),(118,140,17),(150,168,14)]))],z=-8,tint=-.2,cut=ragged(182,9,10))
    b2=s.layer(COAT,[('b',bez([(90,96,13),(104,130,11),(124,170,9)])),('b',bez([(94,96,12),(120,130,12),(150,162,9)])),('b',bez([(98,92,10),(130,122,10),(170,146,7)])),('b',bez([(86,100,12),(94,140,9),(104,180,8)]))],k=2.2,z=-6,tint=-.03,deep=5,cut=ragged(186,10,8,3)&(X+(Y-150)*.5<166-9*np.abs((Y/7.)%2-1)))
    # skirt of it in front: heavy folds from the belt
    fr=s.layer(COAT,[('b',bez([(72,100,8),(62,140,7.5),(52,184,8)])),('b',bez([(78,100,8),(72,140,7),(66,186,7)])),('b',bez([(84,100,8),(83,140,7.5),(81,186,7.4)])),('b',bez([(90,100,8),(95,140,7.5),(97,186,8)]))],k=1.4,z=0,deep=4,tint=T,cut=ragged(ft+1,8,7,1))
    op=s.layer(LIN,[('b',bez([(70,112,2),(60,150,4.5),(50,186,5)]))],z=1,tint=-.05,cut=ragged(ft-2,6,6,2))
    boot=s.layer('17131c 241f2b 35323f 4b4a58',[('b',[(64,184,6),(54,187,5),(44,189,3.4)])],z=-1); boot2=s.layer('17131c 241f2b 35323f 4b4a58',[('b',[(92,185,6),(82,188,5),(72,190,3.2)])],z=-2,tint=-.1)
    # far arm, reaching
    fa=s.layer(COAT,[('b',bez([(66,70,10),(48,80,8.5),(30,74,7)]))],z=-1,tint=-.02); 
    cuff=s.layer(LIN,[('b',[(38,78,7),(31,75.6,7.4),(26.5,74,7.8)])],z=0,tint=.05); dk=(np.hypot((X-23.4)/3,(Y-73.4)/5.4)<1)&cuff.m; cuff.V=np.where(dk,.04,cuff.V); dk0=dk; wr=s.layer(PALE,[('b',[(24.5,73,2.7),(19,69.5,3.3)])],z=0,deep=2,tint=-.16,line='241f2b'); wr.arm='far'; wr.V=np.where(X>22.6,wr.V-.24,wr.V)
    # torso, bent forward, waistcoat and belt
    to=s.layer(COAT,[('e',82,80,20,27,-14),('e',86,62,17,15,-10)],k=5,z=4,deep=6)
    ve=s.layer(LIN,[('b',bez([(66,64,5),(66,82,7),(72,100,6)]))],z=5,cut=X<74+(Y-64)*.12,tint=-.02); s.bands(ve,lambda X,Y:1.2*((np.abs(X-67-(Y-64)*.1)<.9)&((Y-60)%7<2))-.8*((np.abs(X-68.6-(Y-64)*.1)<.7)),.3)
    be=s.layer(TRIM,[('b',bez([(66,101,3.2),(78,103,3.4),(96,99,3.2)]))],z=8,tint=-.12); 
    # mantle: two capes over the shoulders, trimmed, worn
    m2=s.layer(COAT,[('b',bez([(70,62,9),(88,72,14),(106,88,13)])),('e',92,66,20,17,18)],k=5,z=12,deep=6,tint=.02,cut=ragged(104,5,6,2)&(Y<72+(X-62)*1.0+0*X))
    m1=s.layer(COAT,[('b',bez([(68,55,8),(84,58,13),(100,70,11)])),('e',86,56,17,13,18)],k=5,z=16,deep=5,tint=.05,cut=(Y<58+(X-60)*.62))
    for m,z in ((m2,13),(m1,17)):
        e=m.m&~nd.binary_erosion(m.m,iterations=4); low=e&(nd.shift(m.m.astype(float),(-4,1),order=0)<.5); s.paint(m,TRIM,low&(n>.34),-.05)
        for i in range(6): s.bands(m,lambda X,Y,i=i: -np.exp(-(((X-72-i*7)-(Y-60)*.45)/1.6)**2)+.6*np.exp(-(((X-69-i*7)-(Y-60)*.45)/1.8)**2),.16)
    co=s.layer(COAT,[('b',bez([(64,58,5),(78,52,7.5),(90,40,6),(95,30,3)]))],z=18,tint=.02); s.paint(co,LIN,(Y<56-(X-64)*.62)&co.m,0.)
    # near arm, holding the flame
    na=s.layer(COAT,[('b',bez([(90,72,11),(84,100,10.5),(64,100,9)])),('b',[(88,92,8),(86,102,6)]),('b',[(66,99,9.4),(60,97,10.4)])],k=3,z=20,deep=5,tint=.03); s.shadow(na,to,4,5,.15); s.shadow(na,ve,4,5,.15)
    hang=s.layer(COAT,[('b',bez([(74,102,9),(70,116,8),(68,130,4)]))],z=19,cut=ragged(134,7,6,4)); 
    nc=s.layer(LIN,[('b',[(64,99,8.4),(57,97.4,8.8),(53,96.4,9.2)])],z=21,tint=.05); dk=(np.hypot((X-50)/3.2,(Y-95.4)/6.6)<1)&nc.m; nc.V=np.where(dk,.04,nc.V); wn=s.layer(PALE,[('b',[(51.6,95.4,2.9),(45,93,3.6)])],z=21,deep=2,tint=-.12,line='241f2b'); wn.arm='near'; wn.V=np.where(X>49.4,wn.V-.26,wn.V)
    na.V=na.V+0.; seg=lambda a,b:(lambda t:np.hypot(X-a[0]-(b[0]-a[0])*t,Y-a[1]-(b[1]-a[1])*t))(np.clip(((X-a[0])*(b[0]-a[0])+(Y-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2),0,1)); folds=[((73,90),(87,99)),((73,91),(83,107)),((72,92),(74,108)),((85,84),(92,92))]
    for l in (na,hang): [s.bands(l,lambda X,Y,i=i: -np.exp(-(((X-92+i*8)+(Y-90)*.5)/1.5)**2)+.6*np.exp(-(((X-95+i*8)+(Y-90)*.5)/1.7)**2),.18) for i in range(4)]
    for l in (fr,fa,to,m2,m1,co,na,hang,b2): warm(l,{id(b2):16}.get(id(l),34)); s.grain(l,int(l.z)+30,.10,5)
    for l,fl in ((fr,lambda x,y:((x-80)*.012,1)),(b2,lambda x,y:((x-88)*.02,1)),(m2,lambda x,y:(.4,1)),(m1,lambda x,y:(.4,1)),(to,(.2,1)),(na,(-.6,.8)),(hang,(-.1,1)),(fa,(-.5,1))): s.fur(l,fl,15,6,2.6,int(l.z)+40,.13,out=False)
    for l in (fr,fa,to,m2,m1,co,na,hang,b2,op): l.V=np.where(l.m,l.V*(.66 if l not in (fr,b2) else .84)+.02,l.V)
    s.bands(co,lambda X,Y:-1.*(np.abs((Y+(X-60)*.5)%9-4)<.8),.12)
    s.paint(fr,TRIM,(np.abs(X-(72-(Y-104)*.215))<1.6)&(n>.30),-.12); s.paint(fr,TRIM,(fr.m&~nd.shift(fr.m.astype(np.uint8),(-5,0),order=0).astype(bool))&(n>.42)&(Y>150),-.2); s.paint(b2,TRIM,(b2.m&~nd.shift(b2.m.astype(np.uint8),(-4,-2),order=0).astype(bool))&(n>.5)&(Y>140),-.3)
    for i,(a,b) in enumerate(folds): na.V=np.where(na.m,na.V-.26*np.exp(-(seg(a,b)/1.5)**2)+.30*np.exp(-(seg((a[0]+2.6,a[1]-2.2),(b[0]+1.6,b[1]-3))/1.3)**2),na.V)   # the elbow, where the sleeve folds
    for l in (ve,cuff,nc): l.V*=.82
    s.paint(cuff,TRIM,(X<29.5-np.abs(Y-73)*.12)&~dk0,-.05); s.paint(nc,TRIM,(X<57-np.abs(Y-95)*.14)&~dk,-.05)
    for l,c in ((cuff,33),(nc,61)): s.bands(l,lambda X,Y,c=c:-np.exp(-((X-c-3.5-(Y-90)*.12)/1.3)**2)-.8*np.exp(-((X-c-10+(Y-90)*.1)/1.4)**2)+.7*np.exp(-((X-c-1-(Y-90)*.12)/1.2)**2)+.6*np.exp(-((X-c-7.5)/1.3)**2),.17)
    return s
def umber_head(s):
    X,Y=s.X,s.Y
    ear=s.layer(PALE.replace('38284c','452b22'),[('b',bez([(76,40,4),(85,35,3.8),(96,28.5,1)]))],z=40,tint=-.08); s.bands(ear,lambda X,Y:-np.exp(-((Y-40+(X-76)*.52)/1.3)**2)*(X<90),.35)
    f=s.layer(PALE,[('e',68,36,11,13.5,8),('e',64,46,8,9,14),('b',[(60,50,5),(58,58,3.6)])],k=3,z=38,deep=3,tint=-.10,line='241f2b')
    no=s.layer(PALE,[('b',bez([(61,32,2.4),(56,39,3.2),(53,45,2.8)])),('e',60,42,4,6)],k=2,z=38.5,tint=-.06,line='452b22')
    cheek=s.layer(PALE,[('b',[(58,44,2.4),(68,42,3),(74,40,2.4)])],z=39,cut=f.m,edge=False,tint=0)
    s.bands(f,lambda X,Y:-np.exp(-(((X-66)/6)**2+((Y-49)/3.4)**2))-.9*np.exp(-(((X-62)/5)**2+((Y-38)/2.4)**2)),.5); f.V*=.9
def hands(o):
    k=dict(k='241f2b',a='8f7a7e',b='dcc0b0',c='f6e0d0',d='57406e')
    # far hand, fingers spread, towards you
    text(o,8,60,['  kk    kk     ',' kcbk  kcbk    ',' kcbk kcbk kkk ','  kcbkkcbkkcbbk','kkkcbkcbbkcbbak',' kccbbbbbbbbbak','kkkbcbbbbbbbaak',' kcccbbbbbbaak ','kccbkkbbbbaadk ',' kkk  kbbaadk  ','       kkkkk   '],k)
    # near hand, cupped, light on the palm
    text(o,34,88,['kk          kk ','kcck      kkbbk','kcbbkk  kkbbbbk',' kcbbbkkbbbbbak','  kcbbbbbbbbaak','   kccbbbbaaak ','  kccbbbbaaadk ','   kkbbaaaddk  ','     kkkkkk    '],k)
    return o
def flame(o,ph=0.,big=1.):
    Y,X=np.mgrid[0:o.shape[0],0:o.shape[1]]; x,y=FX+1.5,92; q=o.copy()
    for w,h,c in ((6.6,27,'b44a40'),(5.6,24,'ff9a30'),(4,17,'ffd048'),(2.4,10,'fff4b0')):
        t=(y-Y)/(h*big); sway=1.6*np.sin(t*4.2+ph*6.28)*np.clip(t,0,1)*1.5; r=w*np.sqrt(np.clip(np.sin(np.clip(t,0,1)**.62*np.pi),0,1)); m=(np.abs(X-x-sway)<r)&(t>0)&(t<1); q[m]=hexc(c)
    q=ember(q,x,y-12,30*big,('ffd048','ff9a30','b57c34'),v=.62+.05*np.sin(ph*6.28),on=False)
    return q
def eye(o,v=1):
    k=dict(k='17131c',a='ff9a30',y='ffd048',w='fff4b0',b='452b22'); text(o,55,34,['kkkk    ','bkkkkkk ',' kywakkk','  kaakk '],k); text(o,54,53,['kkk   ','  kkkk'],dict(k='452b22')); return o


# ---- the Landlord's boat, with his house on it
WOOD='17131c 2b1a18 452b22 63402c 8f7a5e b59c78'; WD2='17131c 2b1a18 452b22 6b5a48 8f7a5e c49c70'
SLATE='1b2433 2a3548 3d4b60 566680 7789a0 a0b0c0'; SAIL='4b4a58 84868f a5a6a6 c7c5bb e4e0d2'
MO='18261f 263d2c 3a5a38 567a48 7c9c5c a4ba7a'; ROCK='35323f 656674 84868f a5a6a6 c7c5bb'
def boat(ph=0.,lamp=1,W=150,H=110):
    """The boat with the house on it. Its middle at 74, its keel at 104."""
    s=Sculpt(W,H,8); X,Y=s.X,s.Y; n=noise(H,W,5,3)
    P=lambda *p: poly((H,W),*p); hx,hy=74,92
    def planks(l,step,sl=0.,sd=1,bw=9):
        y=(Y+X*sl); row=np.floor(y/step); g=np.random.default_rng(sd); off=g.random(60)*40; j=(X+off[(row.astype(int)%60)])%(bw*4)
        l.V=np.where((y%step)<1,l.V-.34,l.V); l.V=np.where((y%step>=1)&(y%step<2),l.V+.10,l.V); l.V=np.where(j<1,l.V-.3,l.V); l.V+=(g.random(60)[(row.astype(int)%60)]-.5)*.16
        gr=np.sin((y*2.4+noise(H,W,9,sd+2)*9+np.sin(X*.11+row)*1.2)); l.V=np.where(gr>.86,l.V-.10,l.V)
    # mast and a patched sail for a flag
    m=s.layer(WD2,[('b',[(50,30,2.4),(50,84,2.8)])],z=-3); s.crack(m,[(50,34),(51,60)],1,.3,.1,2,.6,0)
    w1,w2=2*np.sin(ph*6.28),2*np.sin(ph*6.28+1.9); fm=P((49,33),(36,35+w1*.6),(20,32+w2),(22,42+w2),(17,54+w2),(27,52),(34,56+w1*.6),(41,53),(49,56))
    f=s.shape(SAIL,fm,.66+.2*np.sin(X*.34+ph*6.28)-.008*(Y-33)-.25*(np.abs((X+Y*.1)%13-6)<.6),z=-2,line='4b4a58'); f.V=np.where(P((25,37),(33,37),(33,45),(25,45)),f.V-.28,f.V); f.V=np.where((n<.22)&(Y>47),.05,f.V)
    # chimney, walls
    c=s.shape(ROCK,P((96,26),(104,26),(104,48),(96,48)),.75-(X-96)*.06,z=0); s.stone(c,5,.7,3,.2,.7); c.V=np.where(Y<28,c.V+.1,c.V)
    w=s.shape(WD2,P((62,52),(110,52),(110,80),(62,80)),.66-(X-62)*.004-np.clip((60-Y)*.05,0,.4),z=1); planks(w,6,0,4)
    # roof: slates, some gone, one patch of planks
    rm=P((56,58),(64,42),(80,38),(98,37),(108,41),(117,57)); sag=(Y+1.6*np.sin((X-56)/19)); r=s.shape(SLATE,rm,.74-.004*(X-56)-(Y-38)*.006,z=3); row=np.floor(sag/5); g=np.random.default_rng(6); cell=(np.floor((X+row*3.5)/7)*13+row*7).astype(int)%97; r.V=np.where(sag%5<1,r.V-.36,r.V); r.V=np.where((sag%5>=1)&(sag%5<2),r.V+.10,r.V); r.V=np.where((X+row*3.5)%7<1,r.V-.26,r.V); r.V+=(g.random(97)[cell]-.5)*.26; gone=g.random(97)[cell]<.09; s.paint(r,'17131c 2b1a18 452b22',gone,-.3); pt=P((86,44),(98,43),(99,51),(87,52)); s.paint(r,WD2,pt,-.02); s.paint(r,MO,(n>.66)&(Y>48),.02); s.shadow(r,w,1,5,.2)
    # windows
    for x in (68,92):
        fr=s.shape(WD2,P((x-1,57),(x+11,57),(x+11,71),(x-1,71)),.6,z=4); s.shadow(fr,w,2,2,.1)
        gl=P((x+1,59),(x+9,59),(x+9,69),(x+1,69)); q=s.shape('8a5424 ff9a30 ffd048 fff4b0' if lamp else '17131c 1b2433 2a3548',gl,(.95-np.hypot(X-x-5,Y-65)*.085) if lamp else .5,z=5,line='2b1a18')
    door=None
    # hull: strakes with a sheer to them
    hm=P((26,76),(40,79),(74,80),(108,78),(124,71),(130,68),(126,82),(119,94),(108,102),(48,102),(36,94)); y0=lambda X:Y-(-.0032*(X-74)**2)
    h=s.shape(WOOD,hm,.80-(Y-76)*.016-np.abs(X-70)*.0016,z=6); yy=y0(X); row=np.floor(yy/6); h.V=np.where(yy%6<1,h.V-.38,h.V); h.V=np.where((yy%6>=1)&(yy%6<2),h.V+.10,h.V); g=np.random.default_rng(3); h.V+=(g.random(90)[(row.astype(int)%90)]-.5)*.18; off=(g.random(90)*50)[(row.astype(int)%90)]; h.V=np.where((X+off)%34<1,h.V-.32,h.V); gr=np.sin(yy*2.3+noise(H,W,9,5)*10+np.sin(X*.1+row)*1.3); h.V=np.where(gr>.84,h.V-.12,h.V)
    nail=(np.abs(yy%6-3.5)<.6)&(np.abs((X+off)%34-3)<.7); h.V=np.where(nail,.0,h.V)
    s.paint(h,'3d4b60 566680 7789a0 a0b0c0',(row==np.floor(y0(74.)[80,74]/6)+0)&(n>.38),-.02)
    # rail, stem, rib
    ra=s.layer(WOOD,[('b',bez([(24,75,2.6),(50,79,2.6),(80,80,2.6),(110,77,2.6),(131,67,3.2)]))],z=8,tint=-.05); st=s.layer(WOOD,[('b',bez([(131,66,3.4),(128,82,3),(119,96,2.6)]))],z=7,tint=-.12)
    s.shadow(ra,h,0,3,.18); s.crack(h,[(62,84),(66,92),(63,100)],2,seed=3)
    # patch nailed over a hole, weed and barnacles along the bottom
    pa=s.shape(WD2,P((84,85),(101,83),(102,93),(85,95)),.6-(Y-84)*.012,z=7); planks(pa,5,.1,9)
    for x,y in ((86,87),(99,85),(87,93),(100,91)): pa.V[int(y),int(x)]=0
    g=np.random.default_rng(4)
    for i in range(9):
        x=46+i*7.4+g.random()*3-(i%3)*2; y=98-g.random()*6; r=1.5+g.random()*1.1; b=s.layer(ROCK,[('e',x,y,r+.6,r)],z=9,tint=-.02,check=.1); b.V=np.where(np.hypot(X-x+.3,Y-y+.4)<.8,0,b.V)
    for x,n_ in ((38,9),(54,7),(110,10),(117,6),(74,6)): q=s.layer(MO,[('b',[(x,93,2.2),(x+1,97+n_*.5,1.8),(x,98+n_,.7)])],z=10,tint=-.1); s.fur(q,(.1,1),5,3,1.3,x,.22)
    net=None
    return s


# ---- the small ones
WD='17131c 2b1a18 452b22 63402c 855a3a a67a50 c49c70'; MO='18261f 263d2c 3a5a38 567a48 7c9c5c a4ba7a'; RED='2b1a18 3c141c 64202a 8e2f32 b44a40 cf7460'; FLESH='2b1a18 63402c 8f7a5e b59c78 d3bd94 ead9b4'
SA='2b1a18 5c3c2a 85603e b08a5a cdae7c e4cf9e'
def toad(W=74,H=74,k=1.,shut_=0):
    """An old toadstool that's had enough: a leaning cap, torn at the rim, warts, gills, roots for feet."""
    s=Sculpt(int(W*k),int(H*k),3,k=k); X,Y=s.X,s.Y; ft=H-4; n=noise(s.h,s.w,4,3); T=-.12
    for x0,x1,x2,z in ((30,20,12,2),(36,32,27,4),(46,52,60,2),(40,43,46,5)): r=s.layer(FLESH,[('b',bez([(x0,56,5),(x1,64,4),(x2,ft-1,2)]))],z=z,tint=T-.08*(z==2)); s.fur(r,(np.sign(x2-38)*.5,1),7,4,1.7,x0,.2,out=False)
    st=s.layer(FLESH,[('b',bez([(40,30,10),(38,46,12),(39,58,12.5)])),('e',38,56,14,8)],k=4,z=6,deep=6,tint=T); s.fur(st,(.06,1),11,4.6,2,5,.2,out=False)
    gi=s.shape('17131c 3c141c 5a2c44 8f7a5e',(np.hypot((X-38)/29.,(Y-33)/7.5)<1),.42+.3*(((X-38)/ (1+np.abs(Y-26)*.12)+40)%4<1.4)-.25*np.clip((Y-34)/6,0,1),z=7)
    cp=s.layer(RED,[('e',36,26,30,22,-7),('e',30,16,17,12,-14),('e',50,30,18,12,8)],k=6,z=9,deep=9,tint=T+.02,cut=Y<33.5+3.2*np.sin((X-6)/9.5)+(n-.5)*5); s.grain(cp,4,.16,6)
    s.fur(cp,lambda x,y:((x-34)*.03,1),7,5,2.4,8,.13,out=False); tear=poly((s.h,s.w),*[(x*k,y*k) for x,y in ((55,27),(60,27),(59,38),(56,38))]); cp.m&=~tear
    s.shadow(cp,st,2,6,.2)
    for x,y,a,b in ((18,20,4.6,3.6),(33,10,5.4,3.2),(47,16,4.4,3.8),(31,23,4.4,3.4),(10,28,2.6,2.8),(57,24,2.6,2.8),(43,27,3,2.2),(23,30,2.4,1.8)):
        w=s.layer('63402c 8f7a5e b59c78 d3bd94 f6ecd0',[('e',x,y,a,b)],z=11,tint=T+.04); w.m&=(noise(s.h,s.w,2,int(x))>.22); s.shadow(w,cp,1,2,.16)
    for x in (13,20,54,61): m=s.layer(MO,[('e',x,ft-2,4,2.6)],z=12,tint=-.12); s.fur(m,(.1,-1),5,3,1.5,x,.24)
    o=solo(s.done()); K=dict(k='17131c',w='f6ecd0',d='63402c',b='8f7a5e',a='452b22')
    if k<.8:
        x,y=s.at(27,43); x2,_=s.at(41,43); text(o,x,y,['ddd','kkk','kwk'] if not shut_ else ['ddd','kkk'],K); text(o,x2,y,['ddd','kkk','kwk'] if not shut_ else ['ddd','kkk'],K); x,y=s.at(31,53); text(o,x,y,['kkkkk'],K); return o
    # a scowl under the cap, turned to the left
    if shut_: text(o,24,41,['aaa     ',' dkkaa  ','  dkkka ','  bddk  ','   bb   '],K); text(o,38,41,['      aaa','   aakkd ',' aakkdd  ','  kddd   ','   bb    '],K); text(o,28,53,['  kkkkkk  ',' kd    dk '],K); return o
    text(o,24,41,['aaa     ',' dkkaa  ','  kkkka ','  kwkk  ','   kk   '],K); text(o,38,41,['      aaa','   aakkd ',' aakkkk  ','  kwkkk  ','   kkk   '],K)
    text(o,27,53,['  dkkkkkkd  ',' kkwkkkwkkk ','dk       kkd'],K); text(o,31,48,['bdd','ddd'],K)
    return o
def acorn(W=78,H=78,sword=True,body=True,shield=True,k=1.,shut_=0):
    """The Acorn Knight: a nut in a scaly cap, twig arms, a thorn for a sword and half a walnut for a shield."""
    s=Sculpt(int(W*k),int(H*k),2,k=k); X,Y=s.X,s.Y; ft=H-4; T=-.12; NUT='2b1a18 452b22 63402c 855a3a b57c34 d4a24c'
    if body:
        for x0,x1,z,t in ((31,26,1,-.1),(43,45,2,0)): l=s.layer(WD,[('b',bez([(x0,54,4),(x0-2,62,3.4),(x1,69,3)])),('b',[(x1+1,70,3),(x1-7,72,2.4)])],k=1.5,z=z,tint=T+t); s.fur(l,(.1,1),6,3.4,1.5,x0,.2,out=False)
        b=s.layer(NUT,[('e',38,46,15.5,17),('e',37,60,7,7),('b',[(37,64,3),(36,68,1)])],k=5,z=4,deep=7,tint=T-.04); s.fur(b,lambda x,y:((38-x)*.02,1),13,4,1.8,4,.13,out=False)
        c=s.layer(WD,[('e',39,28,20.5,12.5,-4),('e',40,20,13,9)],k=5,z=8,deep=6,tint=T,cut=Y<33+2.6*np.cos((X-39)/14)); 
        r=np.floor(Y/4.2); u=(X+(r%2)*2.6)%5.2; sc=np.hypot((u-2.6)/2.6,((Y%4.2)-1.)/3.6); c.V+=np.where(sc>1,-.26,np.where((u<2.4)&(Y%4.2<2.2),.10,0)); s.shadow(c,b,1,4,.22)
        s.layer(WD,[('b',bez([(43,13,2.6),(46,8,2.2),(52,5,1.8)]))],z=9,tint=T); lf=s.layer(MO,[('e',57,9,7.5,3.6,24)],z=10,tint=T); s.crack(lf,[(51,6),(57,9),(63,12)],1,.4,.1,2,.3,0)
        arm=s.layer(WD,[('b',bez([(51,44,3),(58,48,2.6),(58,41,2.4)]))],z=11,tint=T)
    if sword:
        w=s.layer('452b22 6b5a48 8f7a5e b59c78 ead9b4',[('b',bez([(58,44,2.2),(60,28,2.7),(58,12,1.8),(53,2,.7)]))],z=14,tint=T+.05); [s.layer('452b22 6b5a48 8f7a5e b59c78',[('b',[(59.5,y,1.7),(59.5+d*5,y-4,.6)])],z=13,tint=T) for y,d in ((32,1),(22,-1),(17,1))]; g=s.layer(WD,[('b',[(53,39,1.8),(64,40.5,1.8)])],z=15,tint=T); hnd=s.layer(WD,[('e',58,43.5,3.4,2.8)],z=16,tint=T+.04)
    if shield:
        sh=s.layer(WD,[('e',19,49,10,12.5,-6)],z=18,deep=5,tint=T+.02); v=np.hypot((X-19)/10.,(Y-49)/12.5); s.stone(sh,5,.4,5,.25,.7); s.bands(sh,lambda X,Y:-1.*(np.abs(X-19-(Y-49)*.1-1.4*np.sin(Y*.5))<.9)+.8*((v>.74)&(v<.88))-.9*((v>.64)&(v<.72)),.3)
    o=solo(s.done()); K=dict(k='17131c',o='ff9a30',y='ffd048',d='452b22')
    if body and k<.8: x,y=s.at(29,38); x2,_=s.at(41,38); [text(o,q,y,['kkkk','kook','kkk '] if not shut_ else ['kkkk','kkkk'],K) for q in (x,x2)]; return o
    if body: text(o,27,38,['kkkkkkkk     kkkkkkkk',' kkkkkkkk   kkkkkkkk ',' kkkkkkkk   kkkkkkk  ','  kkkkk      kkkkk   '] if shut_ else ['kkkkkkkk     kkkkkkkk',' kkkkkkkk   kkkkkkkk ',' kkooykkk   kkooykk  ','  kkkkk      kkkkk   '],K)
    return o
def idol(glow=1.,W=84,H=104,mouth=0,k=1.):
    """An old god's head out of the ground: the owner's own carved face on a leaning block."""
    s=Sculpt(int(W*k),int(H*k),4,k=k); X,Y=s.X,s.Y; ft=H-5; T=-.13; n=noise(s.h,s.w,6,3)
    b=s.layer(SA,[('e',44,56,27,40,2),('e',44,30,24,20,0),('e',44,84,29,16)],k=7,z=0,deep=9,tint=T,cut=(Y<ft-1+(n-.5)*4)); s.stone(b,11,.5,3,.18,.6); s.pits(b,24,5,.3)
    for x,t in ((17,0),(71,-.14)): e=s.layer(SA,[('e',x,48,5.4,12,4),('e',x,62,4.4,4.6)],k=2,z=-1 if x>40 else 4,tint=T+t); s.stone(e,7,.5,x,.18,.6); s.crack(e,[(x,40),(x+1,54)],1,.4,.15,3,.4,0)
    cr=s.layer(SA,[('b',[(20,27,6),(44,20,7.5),(67,27,6)])]+[('b',[(24+i*10,22-3*(2-abs(i-2)),4.6),(23+i*10,11-4*(2-abs(i-2))+(i==3)*7,3.6)]) for i in range(5)],k=1.6,z=6,tint=T); s.stone(cr,8,.5,7,.18,.7); s.bands(cr,lambda X,Y:-1.*((np.abs((X-23)%10-5)<.8)&(Y>14)&(Y<24)),.3); s.shadow(cr,b,2,4,.2)
    L=kingface(); r=L[12:50,20:68]; h,w=r.shape; V=np.interp(r,[0,12,22,32,45,58,70,80],[0,.03,.16,.32,.5,.66,.84,.98]); q_=lambda a:nd.map_coordinates(a,[Y-31,X-18],order=0 if k==1 else 1,cval=0.); big=q_(V.astype(float)); m=q_((r>0).astype(float))>.5; m&=np.hypot((X-42)/24.,(Y-51)/24.)<1; b.V=np.where(m,big*.95,b.V)
    s.crack(b,[(60,28),(56,40),(61,54),(57,70),(62,86)],2,seed=5); s.crack(b,[(26,70),(31,80),(28,92)],2,seed=8)
    # its collar of worn signs
    s.bands(b,lambda X,Y:-1.*((np.abs(Y-77)<.8)|(np.abs(Y-89)<.8)|((Y>78)&(Y<88)&(((X*1.+np.floor(Y/3)*2)%9<1.2)))),.3)
    for q,z,sd in (([(20,24),(30,17),(38,17)],12,2),([(58,20),(66,25),(68,34)],12,3),([(16,92),(26,90),(36,95)],12,4),([(58,94),(70,90),(74,96)],12,6)):
        mo=s.layer(MO,[('b',[(*p,4) for p in q])],k=2,z=z,tint=T); s.fur(mo,(.05,1),6,4,1.9,sd,.26)
    gr=[s.layer(MO,[('b',[(x,ft,1.8),(x+d,ft-8,.6)])],z=13,tint=T) for x,d in ((10,-3),(14,2),(47,-2),(52,3),(76,3),(80,0))]
    o=solo(s.done())
    ink=dict(k='17131c',a='b57c34' if glow>.3 else '2b1a18',b='ff9a30' if glow>.3 else '2b1a18',c=('fff4b0' if glow>.8 else 'ffd048') if glow>.3 else '2b1a18')
    if k<.8:
        for x,y in ((24,45),(48,46)): x,y=s.at(x,y); text(o,x,y,['kkkkkk','kabbak','kkbakk'],ink)
        return o
    text(o,23,44,[' kkkkkkkk ','kkkabbckkk',' kkabccbkk','  kkaabak '],ink); text(o,46,45,[' kkkkkkkk ','kkkcbbakkk','kkbccbakk ',' kabaakk  '],ink)
    return o

def stag_parts(k=.78):
    """The stag as three pieces that lap over one another: (body, neck, head), each a function of nothing, all on one canvas. Head: with its antlers and what hangs from them."""
    s=stag_body(k); L=s.layers; z=lambda l:l.z; i=[j for j,l in enumerate(L) if l.z==10][0]; hd=[l for j,l in enumerate(L) if l.z in (10,6,1,12,-3,15) and j>=i-2]; nk=[l for l in L if l.z in (3,4)]; back=[l for l in L if l not in hd and l not in nk and l.z<3]; front=[l for l in L if l not in hd and l not in nk and l.z>=3]
    return s,s.only(*back),s.only(*nk),s.only(*front),s.only(*hd)
def goose(k=1.,wing=0,gull=0,step=0,W=58,H=52):
    """A goose, cross, neck out to the left; or a gull, neck in."""
    s=Sculpt(int(W*k),int(H*k),3,k=k); T=-.08; PL='4b4a58 84868f a5a6a6 c7c5bb e4e0d2 f6ecd0' if gull else '35323f 656674 84868f a5a6a6 c7c5bb e4e0d2'; GR='241f2b 3d4b60 566680 7789a0 a0b0c0' if gull else '241f2b 6b5a48 8f7a5e b59c78 d3bd94'; OR='5c3418 8a5424 b57c34 ff9a30' if 0 else '5c3418 8a5424 b57c34 d4a24c e8c878'
    for x,q in ((30,step),(37,-step)): s.layer(OR,[('b',[(x,38,1.6),(x-1+q*2,46-abs(q)*(q>0),1.4)]),('b',[(x-1+q*2,47-abs(q)*(q>0),1.5),(x-6+q*2,48-abs(q)*(q>0),1.2)])],k=.5,z=-1 if x>33 else 5,tint=-.05-(x>33)*.15)
    b=s.layer(PL,[('e',35,32,15,9.5,-8),('e',26,32,8,8.5),('b',[(44,29,5),(53,24,1.2)])],k=3,z=0,deep=5,tint=T); s.fur(b,(1,-.1),7,4.4,2.2,3,.16,out=False)
    if gull: n=s.layer(PL,[('b',[(26,28,7),(20,21,5.6)]),('e',18,19,6,5.4)],k=2,z=3,tint=T+.04); hx,hy=18,19
    else: n=s.layer(PL,[('b',bez([(27,30,7),(19,24,4.6),(19,14,3.6),(14,8,3.6)])),('e',13,8,4.8,4.2,10)],k=2,z=3,tint=T+.04); s.fur(n,along([(14,8),(19,14),(19,24),(27,30)]),6,4,1.8,4,.14,out=False); hx,hy=13,8
    s.layer(OR,[('b',bez([(hx-4,hy+1,2.3),(hx-8,hy+2,1.7),(hx-11,hy+2.6,.7)]))],k=.5,z=4,tint=0)
    if wing:
        for i in range(5): x,y=(54-i*4,2+i*5) ; l=s.layer(GR,[('b',bez([(32+i,28,2.6),((32+x)/2-1,(28+y)/2-2,3.4),(x,y,1)]))],k=.8,z=6-i*.2,tint=.02-.05*i); 
    else:
        w=s.layer(GR,[('e',38,30,12.5,6.4,-16),('b',[(46,27,3.4),(54,25,.8)])],k=2,z=6,tint=T+.02,deep=4); s.fur(w,(1,-.18),9,4.2,2.2,5,.24,out=False)
        if gull: s.paint(w,'17131c 241f2b 35323f',s.X>50)
    o=solo(s.done()); x,y=s.at(hx-1.5,hy-1); text(o,x-1,y-1,['ddd','kkd','wk '] if k>.7 else ['kk','wk'],dict(k='17131c',w='f6ecd0',d='84868f')); return o
