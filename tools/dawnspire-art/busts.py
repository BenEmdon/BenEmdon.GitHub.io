# Everybody you talk to, close up: head and shoulders, in the same hand as Becalyn's scene figure. They look right, towards the words.
# python3 busts.py [names] writes busts.png and the bust/ entries; idle (2), talk (2), and a blink.
import sys,json; from multiprocessing import Pool
from hero import *; from exact import *
W_,H_=92,92; X,Y=43,38
ELF=SKN; GOB=pal('4a4418','8c8c34','b8b848','d4d068','ecec9c'); ORCS=pal('26502c','4c8444','74ac58','9cc878','cce8a8'); FROG=pal('17483c','2c8464','50b888','88dca4','d0f8cc'); GHOST=pal('4c68a0','8cacd8','b8d4f0','dcecfc','ffffff'); PALE=pal('7c687c','c4b0b8','e4d4d0','f6ece4','ffffff')
def C5(*c): return pal(*c)
H=dict(brown=C5('4a2824','7c4a34','a86c44','cc9460','ecc08c'),black=C5('14121e','2c2a40','444462','66688c','a0a4c4'),red=C5('5c1c18','a83c24','d86434','f4924c','ffc888'),grey=C5('4c4460','8c84a4','b8b2c8','dcd8e6','ffffff'),white=C5('7c7890','bcb8c8','e0dee6','f8f6f8','ffffff'),mouse=C5('4a2c30','74443c','98604c','bc8460','d8a87c'),silver=C5('5c5068','948aa0','c0b8c8','e4dce4','ffffff'))
def cloth(k): return dict(cream=C5('7c6858','c4b090','e8d8b4','fbf2dc','ffffff'),blue=C5('283c60','4c6c94','7094b8','9cbcd4','d0e4f0'),navy=C5('141c38','283458','3c4c7c','5c70a4','90a4cc'),yellow=C5('6c4014','b8781c','e4a834','f8d058','fff0a0'),red=C5('5c1424','9c2c38','cc4848','ec7860','ffb490'),orange=C5('5c2418','9c4828','c86c3c','e8985c','ffcc90'),green=C5('1c3c2c','3c7044','5c9c54','8cc470','c4e8a0'),purple=C5('2c1a48','54387c','7c58a4','a484c8','d0b8e8'),brown=C5('3c2018','6c4028','945c38','bc8450','e0b07c'),grey=C5('343448','5c607c','848aa4','acb2c4','dce0e8'),teal=C5('183848','34647c','5488a0','84b0bc','bcdce0'),pink=C5('6c2c40','b05870','d8848c','f0b0a8','ffdcd0'),dark=C5('120e1c','28223c','3c3454','584e78','8478a4'),wine=C5('3c1424','6c2838','943c4c','bc6064','e49890'),steel=C5('343c54','64708c','94a0b8','c4ccd8','f8faff'),white=C5('8c8490','c8c0bc','ece4d4','fffaec','ffffff'),pale=C5('6c5c70','a898a8','d0c4cc','ece4e8','ffffff'),ghost=GHOST,wood=C5('4c2c18','8c5830','b87c44','dca868','f8d49c'),straw=C5('6c4420','b08038','dcac54','f4d47c','fff4bc'))[k]
GOLD=C5('6c4014','b8781c','e8ac34','fcdc6c','fff8c8')
EYES=dict(brown=('7c3c1c','c07838','f0b868'),teal=('1c5c6c','2ca498','8cf0d8'),blue=('24407c','4478c0','98ccf4'),violet=('44286c','7c50b4','c8a0ec'),grey=('3c4058','70789c','b8c0dc'),green=('1c4c2c','3c8c4c','a0dc7c'),amber=('6c3410','d08020','ffd860'),dark=('201828','4c3c50','8c7c8c'))
def torso(c,o,w,dy):
    """shoulders and chest, cut off by the bottom of the frame"""
    k=o.get('wear','coat'); V=cloth(o['cloth']); b=o.get('build',0); U=cloth(o.get('under','cream')); l,r=X-22-b,X+20+b; t=Y+17+dy
    SK=o['skin']; c.pose()
    # far arm, body, near arm
    c.shape([(r-8,t+1),(r-1,t+5),(r+4,t+16),(r+6,t+40),(r-6,t+42),(r-9,t+14)],V if k!='apron' else U,R=6,bias=-.16)
    B=[(X-10,t-3),(X-1,t-4),(X+9,t-3),(r-5,t+2),(r-3,t+14),(r-5,t+44),(l+6,t+44),(l+4,t+16),(l+6,t+3)]
    c.shape(B,U if k in('apron','vest','open') else V,R=13); m=c.last
    if not o.get('noneck'):
        c.shape([(X-6,Y+7),(X+6,Y+7),(X+6,Y+14),(X+9,t+1),(X+7,t+5),(X+1,t+7),(X-7,t+4),(X-9,t+0),(X-6,Y+14)],SK,line=False,cuts=(.12,.5,.99),R=4); c.ink([(X-5,Y+11),(X+1,Y+14.6),(X+6,Y+12)],SK[1],3.4)
    if k=='coat':
        c.ink([(X+5,t),(X+5,t+42)],V[0],1,m); [c.cells(["yy","oy"],X+1,t+q,dict(y='fcdc6c',o='b8781c')) for q in(8,18,28,38)]
        c.shape([(X-12,t-4),(X-3,t+3),(X+3,t+8),(X-6,t+9),(X-15,t+3)],o.get('collar') and cloth(o['collar']) or V,R=4); c.shape([(X+10,t-4),(X+6,t+2),(X+4,t+8),(X+12,t+7),(X+15,t+1)],o.get('collar') and cloth(o['collar']) or V,R=4,bias=-.1)
    if k=='gown':
        pass
        c.shape([(X-13,t-4),(X-4,t+3),(X+3,t+7),(X+9,t+3),(X+14,t-3),(X+17,t+2),(X+10,t+9),(X+3,t+13),(X-7,t+9),(X-17,t+2)],cloth(o.get('collar','cream')),R=4)
    if k=='apron':
        A=cloth(o['apron']) if 'apron' in o else V; c.shape([(X-10,t+10),(X+12,t+10),(X+14,t+20),(X+15,t+44),(X-14,t+44),(X-13,t+20)],A,R=9); a=c.last; c.ink([(X-9,t+11),(X-13,t-1)],A[1],2.4); c.ink([(X+11,t+11),(X+13,t)],A[1],2.4); c.ink([(X-13,t+28),(X+15,t+28)],A[0],1,a)
        c.shape([(X-12,t-4),(X-3,t+3),(X+2,t+7),(X-6,t+8),(X-15,t+2)],U,R=4); c.shape([(X+10,t-4),(X+5,t+2),(X+3,t+7),(X+11,t+6),(X+14,t)],U,R=4,bias=-.1)
    if k in('vest','open'):
        for q in([(X-13,t-2),(X-5,t+4),(X-1,t+18),(X-2,t+44),(l+6,t+44),(l+5,t+14),(l+8,t+2)],[(X+12,t-2),(X+8,t+6),(X+6,t+18),(X+8,t+44),(r-5,t+44),(r-3,t+14),(r-6,t+2)]): c.shape(q,V,R=6,bias=0 if q[0][0]<X else -.12)
        c.shape([(X-12,t-4),(X-3,t+3),(X+2,t+7),(X-5,t+8),(X-14,t+2)],U,R=4); c.shape([(X+10,t-4),(X+5,t+2),(X+3,t+7),(X+10,t+6),(X+13,t)],U,R=4,bias=-.1)
    if k=='armour':
        c.ink([(X+4,t+6),(X+4,t+29)],V[1],1,m); c.ink([(l+8,t+25),(X-2,t+29),(X+10,t+29),(r-6,t+25)],V[0],1,m); c.shape([(X-14,t-4),(X-3,t+1),(X+12,t-4),(X+15,t+2),(X+2,t+8),(X-15,t+3)],V,R=4,bias=.1)
        for q in(l+8,r-7): [c.px(q+a,t+9+a%3,'f8faff') for a in(0,3)]
    # near arm, over everything
    s=(l+7,t+7); arm=V if k not in('apron',) else U
    if o.get('up'): # a hand held up, for something in it
        c.shape([(l+3,t+4),(l+11,t+3),(l+15,t+12),(l+12,t+27),(l+4,t+36),(l-4,t+30),(l-3,t+14)],arm,R=8,cuts=(-.1,.34,.84))
    else:
        c.shape([(l+4,t+3),(l+11,t+3),(l+15,t+13),(l+14,t+30),(l+13,t+44),(l-2,t+44),(l-3,t+26),(l-1,t+12)],arm,R=8,cuts=(-.1,.34,.84))
    if k=='armour': c.shape([(l-3,t+13),(l+0,t+4),(l+8,t+0),(l+16,t+5),(l+17,t+13),(l+7,t+16)],V,R=7); c.ink([(l-2,t+11),(l+7,t+14),(l+16,t+11)],V[1])
def ears(c,o,near=True):
    e,S=o.get('ear','elf'),o['skin']; x,y=X,Y
    if e=='elf': P=[(x-6,y+1),(x-12,y-4),(x-21,y-8,1),(x-18,y+1),(x-12,y+6),(x-7,y+7)]; I=[(x-9,y+3),(x-16,y-4)]
    elif e=='orc': P=[(x-6,y+1),(x-13,y-3),(x-24,y-5,1),(x-19,y+3),(x-12,y+7),(x-7,y+7)]; I=[(x-9,y+3),(x-19,y-2)]
    elif e=='gob': P=[(x-6,y+0),(x-13,y-5),(x-26,y-7,1),(x-24,y+0),(x-17,y+8),(x-8,y+8)]; I=[(x-9,y+4),(x-15,y+2),(x-22,y-4)]
    else: return
    c.shape(P,S,R=4,cuts=(-.3,.1,.9)); c.ink(I,S[1],1.4 if e=='gob' else 1)
def faceof(c,o,eye,mouth):
    """the soft anime face of the scene figures, with a jaw of its own"""
    S=o['skin']; j=o.get('jaw',0); x,y=X,Y; big=o.get('sex','f')=='m'
    bald=o.get('hair','none') in('none','rim'); top=[(x+10.8,y-2),(x+11.6,y-9),(x+7,y-15.6),(x-2,y-18.4),(x-10.4,y-14.4),(x-12.4,y-6)] if bald else [(x+10.8,y-2),(x+9,y-9),(x-9,y-8)]
    c.shape([(x-10-j*.4,y+2),(x-8.6-j,y+7+j*.6),(x-3-j*.6,y+11.8+j*.7),(x+3.2,y+13.2+j*.6),(x+7.4+j*.6,y+11.2+j*.4),(x+10.6,y+5)]+top,S,R=7 if not bald else 11,cuts=(-.55,-.12,.985) if not bald else (-.5,-.1,.9)); f=c.last
    if o.get('hair') not in(None,'none','rim'): c.shape([(x-11,y-10),(x-11,y+1),(x-5,y-1),(x-2,y+1.5),(x+2,y-1),(x+6,y+1),(x+12,y-2),(x+12,y-11)],[S[1],S[1],S[2]],line=False,clip=f)
    return f
def features(c,o,eye,mouth):
    S=o['skin']; x,y=X,Y; I,i,l=EYES[o.get('eyes','brown')]; K='241426'; p=dict(k=K,I=I,i=i,l=l,w='ffffff',b=o.get('brow') or (H[o['hue']][1] if 'hue' in o else S[0]),p=o.get('blush','f49c8c'),n=S[1],m='a84450',s=S[1],t='fffaec',S=S[2])
    E=lambda r,dx,dy:c.cells(r,x+dx,y+dy,p); m=o.get('sex','f')=='m'; old=o.get('old')
    if eye=='shut': E(["k....k",".kkkk."],-5,4); E(["k..k",".kk."],5,4)
    elif o.get('sleepy'): E([".kkkk.","kSSSSk",".wIIlw","..iiw."],-5,1); E(["kkkk","kSSk","wIlw",".ii."],5,1)
    elif m: E([".kkkk.","kwIIwk",".wkIw.",".wiiw."],-5,1); E(["kkkk","wIIw","wkIw",".ii."],5,1)
    else: E([".kkkk.","kkIIkk","kwkIIk",".wkIlw","..iil."],-5,0); E(["kkkk","kIIk","wkIw","wkIl",".ii."],5,0)
    if eye!='shut' and not o.get('sleepy'): E(["w"],-3+(0 if m else 1),2 if m else 1); E(["w"],7,2 if m else 1)
    bw=dict(calm=((".bbbb.",-5,-3),("bbb.",5,-3)),cross=(("bbb...",-6,-3),("..bbb",4,-3)),kind=(("..bbb.",-6,-3),(".bbb",5,-3)),worry=(("...bbb",-6,-3),("bb..",6,-3)))[o.get('mood','calm')]
    for r,dx,dy in bw: E([r],dx,dy)
    if o.get('mood')=='cross': E(["...bb."],-6,-2); E(["bb"],4,-2)
    if old: E(["s"],-6,7); E([".ss"],-5,8); E(["ss"],6,8); E(["ss.ss"],-3,-5)
    else: E(["pp"],-6,8); E(["p"],8,8)
    if o.get('nose')=='big': c.ball(x+3.4,y+7.4,2.8,1.7,S,R=3,cuts=(-.5,-.1,.6))
    else: E(["n"],4,7)
    if not o.get('beard') or o.get('beard')=='tash':
        E(dict(calm=["mmm"],open=["mmmm","mkkm",".mm."],smile=["m...m",".mmm."])[mouth],0,10)
        if o.get('tusk'): E(["t"],-1,9); E(["t"],4,9); E(["t"],-1,8)
        if o.get('fang'): E(["t"],0,11)
def hairback(c,o,w):
    A=o.get('hair'); 
    if not A or A=='none': return
    P=H[o['hue']]; x,y=X,Y
    if A=='long': c.shape([(x-10,y-10),(x-15,y+4),(x-17,y+20),(x-20-w,y+36),(x-12-w,y+44),(x-2,y+38),(x+8,y+42),(x+15-w*.5,y+34),(x+14,y+16),(x+11,y-6)],P,R=9,bias=-.26); [c.ink([(a,y+10),(a-1-w,y+38)],P[0]) for a in(x-13,x-7,x+12)]
    if A=='plait': c.shape([(x-10,y-8),(x-14,y+4),(x-14,y+16),(x-6,y+18),(x+6,y+8),(x+8,y-6)],P,R=7,bias=-.25)
    if A=='bun': c.ball(x-10,y-15,8,7,P,cuts=(-.05,.34,.9)); c.ink([(x-15,y-16),(x-10,y-19),(x-5,y-16)],P[1])
def hairfront(c,o,w):
    A=o.get('hair'); 
    if not A or A=='none': return
    P=H[o['hue']]; x,y=X,Y; cut=(-.05,.34,.9)
    if A in('long','plait','bun'):
        c.shape([(x-14,y+3),(x-14.6,y-7),(x-9,y-16),(x+2,y-18),(x+9.6,y-14),(x+13,y-6),(x+13,y+4),(x+12.4,y+(13 if A!='bun' else 7)+w*.4),(x+10.6,y+6),(x+10.4,y-1),(x+7,y-5.4),(x+4.6,y-9),(x+2,y-4),(x-3,y-1),(x-7,y+.4),(x-9,y+6),(x-9.4+w*.5,y+(14 if A!='bun' else 8)),(x-12.4,y+(17 if A!='bun' else 10)),(x-13.6,y+9)],P,R=9,cuts=cut); h=c.last
        c.ink([(x+4.6,y-17),(x+4.8,y-13),(x+4.6,y-9)],P[0]); c.ink([(x+3,y-15),(x-3,y-9),(x-7,y-3)],P[1]); c.ink([(x+1,y-17),(x-8,y-11),(x-11.4,y-1)],P[1]); c.ink([(x+7,y-13),(x+10.6,y-6)],P[1])
    if A in('short','mop'):
        c.shape([(x-13,y+4,1),(x-14,y-6),(x-16,y-10,1),(x-11,y-13),(x-10,y-18,1),(x-3,y-17),(x+3,y-20,1),(x+6,y-16),(x+13,y-13,1),(x+12.4,y-6),(x+12,y+1,1),(x+9,y-3.4),(x+7,y+.8,1),(x+4,y-4),(x+0,y+1.4,1),(x-2,y-4),(x-6,y+2,1),(x-7,y-3),(x-9,y+4),(x-11,y+8,1)],P,R=9,cuts=cut); h=c.last
        c.ink([(x+2,y-17),(x-3,y-11),(x-4,y-4)],P[1]); c.ink([(x+4,y-17),(x+7,y-10),(x+6,y-4)],P[1]); c.ink([(x-5,y-15),(x-10,y-9)],P[1])
    if A=='slick':
        c.shape([(x-13,y+6),(x-15,y-5),(x-10,y-15),(x+1,y-18.6),(x+10,y-14),(x+13,y-7),(x+11,y-5.4),(x+4,y-9.6),(x-4,y-7),(x-8,y-1),(x-9,y+5)],P,R=9,cuts=cut); h=c.last; c.ink([(x+8,y-13),(x-2,y-13),(x-10,y-4)],P[1]); c.ink([(x+4,y-17),(x-7,y-14),(x-13,y-2)],P[1])
    if A=='rim': c.shape([(x-13,y+8),(x-14,y+0),(x-12,y-7),(x-9,y-4),(x-9,y+5)],P,R=4,cuts=cut); h=c.last
    if A!='rim': c.shape([(x-10,y-8),(x-6,y-12.4),(x-1,y-14),(x-2,y-11),(x-7,y-8)],[P[4],P[4],P[4]],line=False,clip=h)
def beard(c,o,w):
    b=o.get('beard'); 
    if not b: return
    P=H[o.get('bhue','white')]; x,y=X,Y
    if b=='full': c.shape([(x-10,y+4),(x-5,y+8),(x+1,y+8.4),(x+7,y+7.6),(x+11,y+4),(x+11.4,y+12),(x+8,y+23),(x+3,y+31+w*.5,1),(x-3,y+27),(x-9,y+18)],P,R=8,cuts=(-.05,.3,.8)); [c.ink(q,P[1]) for q in([(x-5,y+13),(x-3,y+23)],[(x+3,y+14),(x+3,y+27)],[(x+8,y+12),(x+6,y+21)])]
    if b=='short': c.shape([(x-10,y+3),(x-6,y+8.6),(x+1,y+9.4),(x+7,y+8.4),(x+11,y+3),(x+10.6,y+11),(x+6,y+17),(x,y+18),(x-7,y+14)],P,R=6,cuts=(-.05,.3,.8))
    if b in('full','short','tash'): c.shape([(x-5,y+10),(x-1,y+7.6),(x+2.4,y+8.6),(x+6,y+7.4),(x+10,y+9.6),(x+6,y+11.4),(x+2.4,y+10.6),(x-2,y+12)],P,R=3,cuts=(-.2,.2,.7))
def horns(c):
    for x,y,s in((X-10,Y-17,-1),(X+9,Y-18,1)): c.shape([(x-3,y+5),(x-3.4+s,y),(x-1+s*3,y-6),(x+s*5.6,y-9,1),(x+2.6+s*2,y-2),(x+3,y+4)],pal('6c5444','b89c80','e4d0ac','fbf0d8'),R=3)
def frog(c,o,eye,mouth,w):
    S=FROG; x,y=X,Y; 
    if o.get('hat')=='peak': c.pose(1,(c.xf((0,0))[1] if c.xf else 0)-4); hat(c,o,w); c.pose(0,(c.xf((0,0))[1] if c.xf else 0)+4)
    c.shape([(x-15,y-4),(x-12,y-11),(x-2,y-10),(x+6,y-11),(x+14,y-8),(x+18,y+1),(x+17,y+9),(x+9,y+15),(x-3,y+16),(x-13,y+12),(x-18,y+4)],S,R=11,cuts=(-.3,.1,.8)); f=c.last
    c.shape([(x-17,y+7),(x-4,y+9),(x+8,y+9),(x+18,y+5),(x+16,y+11),(x+8,y+15.4),(x-3,y+16),(x-13,y+13)],pal('50b888','a8e4b0','d8f8c8','f4ffe0'),R=6,line=False,clip=f)
    for ex,r in((x-8,7.2),(x+10,6.6)):
        c.ball(ex,y-11,r,r,S,cuts=(-.3,.1,.8))
        if eye=='shut': c.ink([(ex-4,y-11),(ex,y-9),(ex+4.4,y-11)],'17483c',1.6); continue
        c.ball(ex+1,y-10.6,r-2.4,r-2.4,pal('241426','fff4d0','fffbea','ffffff'),R=9); c.cells(["kkk","kwk","kkk","kkk"],ex+1,y-12,dict(k='241426',w='ffffff'))
        if o.get('sleepy'): c.shape([(ex-5.4,y-11),(ex-3.6,y-16),(ex+1,y-17.4),(ex+5.6,y-15),(ex+6.4,y-11)],S,R=4,cuts=(-.3,.1,.8),raw=False)
    c.cells(["n..n"],x+1,y+1,dict(n='2c8464')); c.cells(["pp"],x-12,y+3,dict(p='f4a48c')); c.cells(["pp"],x+13,y+2,dict(p='f4a48c'))
    if mouth=='open': c.shape([(x-12,y+6),(x-1,y+8.6),(x+14,y+5),(x+8,y+11),(x-2,y+12.4),(x-9,y+10)],pal('17483c','8c3444','b84c54'),R=3)
    else: c.ink([(x-14,y+5),(x-10,y+7.6),(x+1,y+8.8),(x+11,y+7.2),(x+16,y+3)],'17483c')
def owl(c,eye,w):
    P=cloth('blue'); x,y=X,Y
    c.shape([(x-17,y+14),(x-19,y-2),(x-17,y-20,1),(x-8,y-15),(x+3,y-16),(x+13,y-21,1),(x+18,y-3),(x+17,y+14),(x+1,y+22)],P,R=12); c.ink([(x-14,y-12),(x-11,y-4)],P[1])
    c.shape([(x-13,y+3),(x-13,y-6),(x-6,y-11),(x+1,y-6),(x+8,y-11),(x+15,y-5),(x+14,y+5),(x+8,y+14),(x+1,y+16),(x-7,y+13)],cloth('white'),R=8,cuts=(-.3,.1,.7))
    for ex in(x-6,x+8):
        if eye=='shut': c.ink([(ex-4,y-1),(ex,y+1.6),(ex+4,y-1)],'241426',1.6)
        else: c.ball(ex,y-1,5.4,5.6,pal('241426','e89c2c','fcd050','fff0a0'),R=8); c.ball(ex+.8,y-.6,3.2,3.6,pal('241426','241426','342a44'),line=False); c.cells(["ww","ww"],ex-1,y-3,dict(w='ffffff'))
    c.shape([(x-2,y+3),(x+1,y+1),(x+5,y+3),(x+2,y+10,1)],pal('6c3410','d08020','f8b84c','ffe088'),R=3)
    for a,b in((-9,16),(-3,19),(5,19),(11,16)): c.cells(["v.v",".v."],x+a-6,y+b,dict(v=P[1]))
def hat(c,o,w):
    h=o.get('hat'); x,y=X,Y
    if not h: return
    if h=='chef':
        P=cloth('white'); c.shape([(x-12,y-10),(x-13,y-19),(x-19,y-25),(x-13,y-34),(x-3,y-35),(x+5,y-36),(x+15,y-32),(x+17,y-23),(x+12,y-17),(x+12,y-10)],P,R=11); [c.ink(q,P[1]) for q in([(x-7,y-20),(x-8,y-28)],[(x+1,y-19),(x+1,y-29)],[(x+8,y-20),(x+9,y-27)])]; c.shape([(x-13,y-16),(x+0,y-14),(x+13,y-17),(x+13,y-9),(x+0,y-6.6),(x-13.4,y-9)],P,R=5)
    if h=='kettle':
        P=cloth('steel'); c.shape([(x-14,y-8),(x-13,y-17),(x-6,y-23),(x+3,y-24),(x+11,y-19),(x+13.6,y-9)],P,R=11); c.ball(x-1,y-24.4,2.4,2.2,GOLD); c.shape([(x-19,y-8),(x-7,y-12),(x+7,y-12),(x+18,y-9),(x+15,y-5),(x+1,y-6.4),(x-15,y-4)],P,R=3.4)
    if h=='straw':
        P=cloth('straw'); c.shape([(x-11,y-10),(x-10,y-19),(x-2,y-22),(x+8,y-20),(x+11,y-11)],P,R=8); c.shape([(x-11.4,y-13),(x+0,y-11),(x+11.4,y-14),(x+11.4,y-9),(x,y-6),(x-11.4,y-8)],cloth(o.get('band','orange')),R=3); c.shape([(x-25,y-7),(x-12,y-11),(x-5,y-7.4),(x+7,y-8),(x+13,y-12),(x+24,y-9),(x+19,y-3.6),(x+5,y-3),(x-9,y-2.4),(x-21,y-2.6)],P,R=4); [c.cells(["d.d",".d."],x+a,y+b,dict(d=P[1])) for a,b in((-20,-6),(-13,-7),(15,-8),(2,-18),(-6,-17))]
        if o.get('leaf'): c.shape([(x+6,y-14),(x+13,y-20),(x+18,y-19),(x+14,y-13),(x+9,y-11)],cloth('green'),R=3)
    if h=='stack':
        y0=y-9
        for i,(k,wd,ht) in enumerate((('brown',17,7),('teal',14,6),('yellow',12,5),('red',9,5))):
            P=cloth(k); q=x+(-1,2,-1,1)[i]+w*.4*i; c.shape([(q-wd*.6,y0+1),(q-wd*.56,y0-ht),(q,y0-ht-2),(q+wd*.56,y0-ht),(q+wd*.6,y0+1)],P,R=6); c.shape([(q-wd,y0),(q-wd*.4,y0-2),(q+wd*.4,y0-2),(q+wd,y0-1),(q+wd*.7,y0+3),(q,y0+3.4),(q-wd*.7,y0+3)],P,R=3); y0-=ht
    if h=='witch':
        P=C5('241a44','443474','64509c','8c78c4','c0b0e8'); c.shape([(x-11,y-8),(x-9,y-20),(x-5,y-30),(x-10,y-37,1),(x+1,y-34),(x+7,y-24),(x+11,y-9)],P,R=9); c.ink([(x-3,y-26),(x-5,y-19)],P[1]); c.shape([(x-11.4,y-13),(x,y-10.4),(x+11,y-14),(x+12,y-9),(x+0,y-5.4),(x-12,y-7.6)],GOLD,R=3); c.shape([(x-28,y-7),(x-13,y-10.6),(x-4,y-6.4),(x+7,y-7),(x+13,y-11),(x+27,y-10),(x+20,y-3.6),(x+5,y-2),(x-9,y-1.6),(x-22,y-2)],P,R=4)
    if h=='peak':
        P=cloth('navy'); c.shape([(x-16,y-14),(x-18,y-22),(x-7,y-27),(x+7,y-27),(x+18,y-22),(x+16,y-13)],P,R=8); c.shape([(x-15,y-17),(x,y-15),(x+16,y-17),(x+15,y-11),(x+0,y-8.6),(x-14,y-11)],cloth('white'),R=4); c.ball(x+4,y-20,3,3,GOLD)
    if h=='scarf':
        P=cloth('pink'); c.shape([(x-17,y-13),(x-13,y-21),(x-1,y-24),(x+12,y-21),(x+17,y-13),(x+13,y-15.4),(x+9,y-17),(x+4,y-15),(x+1,y-11.6),(x-3,y-15),(x-8,y-17.4),(x-13,y-15.4)],P,R=8); [c.ball(x+a,y+b,1.4,1.3,cloth('white'),line=False) for a,b in((-9,-18),(0,-20),(8,-18))]; c.shape([(x-16,y-13),(x-22,y-17),(x-26,y-11),(x-20,y-10),(x-24,y-4),(x-17,y-7)],P,R=3)
    if h=='knight':
        P=cloth('steel'); R_=cloth('red'); c.shape([(x-2,y-22),(x-8,y-33),(x-20-w,y-34),(x-26-w,y-22),(x-22-w,y-12,1),(x-17,y-22),(x-9,y-24)],R_,R=6); c.ink([(x-6,y-28),(x-17-w,y-30),(x-22-w,y-20)],R_[1])
        c.shape([(x-14,y+3),(x-15,y-8),(x-11,y-18),(x,y-23),(x+10,y-18),(x+13.6,y-8),(x+12,y-6),(x+2,y-8),(x-7,y-6),(x-8.6,y+5)],P,R=10); c.shape([(x-15,y-10),(x+0,y-12),(x+14,y-10),(x+13.6,y-6),(x+0,y-7.4),(x-14,y-5)],P,R=3); c.ball(x-10,y-6,2,2,GOLD)
    if h=='crown':
        q=y-15; c.shape([(x-10,q+5),(x-12,q-6,1),(x-6,q-1),(x-2,q-9,1),(x+3,q-1),(x+9,q-7,1),(x+9,q+4),(x,q+6)],GOLD,R=5,raw=False); c.ball(x-1,q+1.6,1.8,1.8,pal('5c1424','cc4848','ffb490')); c.px(x-7,q+2,'8cf0d8'); c.px(x+5,q+1,'8cf0d8')
    if h=='veil':
        P=cloth('straw'); N=cloth('white'); c.shape([(x-18,y-8),(x+18,y-9),(x+20,y+10),(x+15,y+22),(x,y+25),(x-15,y+22),(x-20,y+10)],pal('fffaec','fffaec'),line=True); m=c.last; keep=c.a.copy()
        c.shape([(x-10,y-13),(x-9,y-22),(x,y-25),(x+9,y-23),(x+11,y-14)],P,R=8); c.shape([(x-26,y-10),(x-11,y-15),(x+11,y-16),(x+25,y-12),(x+17,y-6),(x-2,y-5),(x-19,y-5)],P,R=4)
    if h=='night':
        P=cloth('ghost'); c.shape([(x-14,y-6),(x-13,y-16),(x-4,y-23),(x+8,y-21),(x+13,y-9),(x+0,y-12)],P,R=9); c.shape([(x-6,y-21),(x-16,y-24),(x-26-w,y-14),(x-26-w,y-6),(x-21-w,y-8),(x-14,y-15)],P,R=5); c.ball(x-26-w,y-4,3.4,3.4,cloth('white')); c.shape([(x-15,y-9),(x,y-13),(x+14,y-10),(x+13.6,y-5),(x+0,y-8),(x-14,y-3.6)],cloth('white'),R=4)
def prop(c,o,w,back=False):
    p=o.get('prop'); l=X-22-o.get('build',0); t=Y+17; S=o['skin']; hx_,hy_=l+3,t+22
    if back:
        if p=='wings': 
            P=cloth('pale')
            for s in(-1,1): c.shape([(X+s*14,t+6),(X+s*26,t-12-w),(X+s*41,t-14-w),(X+s*42,t+4),(X+s*34,t+16),(X+s*38,t+28),(X+s*24,t+34),(X+s*14,t+24)],P,R=9,cuts=(-.2,.2,.8)); c.ball(X+s*32,t-2-w,4,4,cloth('orange')); c.ball(X+s*32,t-2-w,1.8,1.8,cloth('dark'),line=False)
        if p=='spear': c.limb([(l-8,Y-30),(l-8,96)],1.7,cloth('wood')); c.shape([(l-8,Y-37,1),(l-4,Y-27),(l-8,Y-20),(l-12,Y-27)],cloth('steel'),R=3)
        if p=='pack': P=cloth('brown'); c.shape([(X-30,t+30),(X-32,t+2),(X-24,t-12),(X,t-16),(X+24,t-12),(X+32,t+2),(X+30,t+30)],P,R=10); c.limb([(X-26,t-12),(X+26,t-13)],5,cloth('teal')); [c.ink([(X+a,t-17),(X+a+1,t-8)],P[0],2) for a in(-15,15)]
        if p=='net': c.limb([(l-9,Y-20),(l-3,96)],1.6,cloth('wood')); 
        return
    def fist(x=hx_,y=hy_): c.ball(x,y,4.6,4.4,S,cuts=(-.4,.1,.95)); c.ink([(x-1,y-3),(x+0,y+2)],S[1]); c.ink([(x+2,y-3),(x+2.6,y+2)],S[1])
    if p=='spear': fist(l-8,t+18)
    if p=='hammer': c.limb([(hx_-2,Y-4),(hx_+1,hy_+8)],1.9,cloth('wood')); c.shape([(hx_-13,Y-14),(hx_+6,Y-17),(hx_+9,Y-14),(hx_+9,Y-4),(hx_+5,Y-2),(hx_-12,Y-1),(hx_-14,Y-4)],cloth('steel'),R=6); fist()
    if p=='flag':
        c.limb([(hx_-3,Y-34),(hx_+1,hy_+10)],1.5,cloth('wood')); P=cloth('white'); c.shape([(hx_-3,Y-33),(hx_-9,Y-31-w),(hx_-17,Y-33+w,1),(hx_-17,Y-15+w,1),(hx_-9,Y-13-w),(hx_-3,Y-15)],P,R=8); c.ball(hx_-10,Y-23,3.6,3.6,GOLD); fist()
    if p=='rolls':
        c.shape([(X-20,t+22),(X+22,t+20),(X+24,t+26),(X-20,t+29)],cloth('wood'),R=4)
        for a,b in((-14,16),(-3,14),(8,15),(17,15),(3,9),(-8,10)): c.ball(X+a,t+b,6.4,5,pal('6c3818','b87030','e4a050','fcd48c','fff0c4')); c.ink([(X+a-3,t+b-1),(X+a+1,t+b-3)],'fff0c4')
        c.ball(X-20,t+26,4.6,4.4,S,cuts=(-.4,.1,.95))
    if p=='lantern': c.ink([(hx_,hy_+2),(hx_,hy_+7)],'4c3c30',2); c.shape([(hx_-7,hy_+9),(hx_+7,hy_+9),(hx_+8,hy_+24),(hx_-8,hy_+24)],pal('4c3418','f8b84c','ffe088','fffbe0'),R=9); c.shape([(hx_-8,hy_+10),(hx_,hy_+4),(hx_+8,hy_+10)],GOLD,R=3); c.ball(hx_,hy_,4.4,4,pal('6c3410','d08020','f8b84c','ffe088'))
    if p=='rod': c.limb([(hx_+3,hy_+10),(hx_-6,Y-10),(hx_-16,Y-34)],[1.8,1.4,.8],cloth('wood')); c.ink([(hx_-16,Y-34),(hx_-17+w,Y-10),(hx_-15+w,Y+4)],'e8f0f4'); c.ball(hx_-15+w,Y+6,2.4,2.4,cloth('red')); fist()
    if p=='worms':
        for a,b,q in((-5,-9,-1),(0,-12,1),(5,-8,1)): c.limb([(hx_+a,hy_-7),(hx_+a+q*2+w,hy_+b-2),(hx_+a-q,hy_+b-6)],[1.8,1.7,1.3],cloth('pink'))
        c.shape([(hx_-9,hy_-9),(hx_+8,hy_-9),(hx_+8,hy_+6),(hx_-9,hy_+6)],cloth('steel'),raw=True,R=8); c.ink([(hx_-9,hy_-6),(hx_+8,hy_-6)],cloth('steel')[1]); c.shape([(hx_-6,hy_-4),(hx_+4,hy_-4),(hx_+4,hy_+3),(hx_-6,hy_+3)],cloth('cream'),raw=True,line=False); c.cells(["pp...","..pp."],hx_-3,hy_-1,dict(p='b05870')); fist(hx_+7,hy_+0)
    if p=='net':
        R_=11; cx,cy=l-5,Y-26; c.shape([(cx-9,cy),(cx+10,cy+2),(cx+8,cy+16),(cx+2,cy+25),(cx-5,cy+17)],pal('3c5c6c','e4ecec'),line=True); m=c.last; c.a[m,3]=150; [c.ink([(cx-10+i*5,cy),(cx-14+i*5+8,cy+26)],'5c8c9c',1,m) for i in range(6)]; [c.ink([(cx+10-i*5,cy),(cx+14-i*5-8,cy+26)],'5c8c9c',1,m) for i in range(6)]; c.ink([(cx-10,cy-1),(cx,cy-3),(cx+11,cy+1)],cloth('wood')[2],2.4); fist(l-5,t+16)
    if p=='broom': c.limb([(hx_-3,Y-12),(hx_+2,hy_+20)],1.6,cloth('wood')); c.shape([(hx_-8,Y-12),(hx_+1,Y-13),(hx_+6,Y-32,1),(hx_-1,Y-29),(hx_-6,Y-35,1),(hx_-10,Y-29),(hx_-17,Y-31,1)],cloth('straw'),R=5); [c.ink(q,cloth('straw')[1]) for q in([(hx_-4,Y-14),(hx_-6,Y-28)],[(hx_-6,Y-14),(hx_-12,Y-27)],[(hx_-1,Y-14),(hx_+1,Y-26)])]; c.ink([(hx_-8,Y-14),(hx_+1,Y-15)],cloth('red')[2],2); fist()
    if p=='drink': c.shape([(hx_-6,hy_-13),(hx_+6,hy_-14),(hx_+4,hy_-1),(hx_-3,hy_-1)],pal('8c5c34','f8a03c','fcd05c','fff0a0'),R=6); c.limb([(hx_+2,hy_-12),(hx_+4,hy_-19)],.9,cloth('red')); c.shape([(hx_-6,hy_-14),(hx_-1,hy_-22),(hx_-13,hy_-19)],cloth('green'),R=3); fist(hx_,hy_+1)
    if p=='plank': c.shape([(X-46,t+17),(X+46,t+10),(X+46,t+19),(X-46,t+26)],cloth('wood'),raw=True,R=5); [c.ink([(X+a,t+21-a*.07),(X+a+14,t+20-a*.07)],cloth('wood')[1]) for a in(-40,-20,2,24)]; c.ball(X-19,t+26,4.6,4.4,S,cuts=(-.4,.1,.95)); c.ball(X+20,t+22,4.4,4.2,S,cuts=(-.4,.1,.95))
    if p=='mug': c.shape([(hx_-8,hy_-12),(hx_+7,hy_-12),(hx_+7,hy_+5),(hx_-8,hy_+5)],cloth('wood'),R=7); [c.ink([(hx_-8,hy_+q),(hx_+6,hy_+q)],cloth('steel')[2],2) for q in(-9,2)]; c.shape([(hx_-9,hy_-12),(hx_-7,hy_-17),(hx_-1,hy_-18),(hx_+6,hy_-17),(hx_+8,hy_-11),(hx_+2,hy_-9),(hx_-5,hy_-8)],cloth('white'),R=4); fist(hx_+6,hy_-2)
    if p=='flower':
        c.limb([(hx_,hy_-8),(hx_+w*.5,hy_-20)],1.2,cloth('green'))
        for a in(-1,1): c.shape([(hx_,hy_-11),(hx_+a*5,hy_-16),(hx_+a*9,hy_-14),(hx_+a*5,hy_-10)],cloth('green'),R=3)
        for q in range(5): c.ball(hx_+w*.5+math.cos(q*1.257-1.57)*4.6,hy_-23+math.sin(q*1.257-1.57)*4.6,3.2,3.2,cloth('red'))
        c.ball(hx_+w*.5,hy_-23,2.4,2.4,GOLD); c.shape([(hx_-8,hy_-9),(hx_+8,hy_-9),(hx_+5,hy_+6),(hx_-5,hy_+6)],cloth('orange'),raw=True,R=6); c.shape([(hx_-9,hy_-11),(hx_+9,hy_-11),(hx_+9,hy_-7),(hx_-9,hy_-7)],cloth('orange'),raw=True,R=3); fist(hx_+6,hy_)
    if p=='ladle': c.limb([(hx_-6,Y-8),(hx_+1,hy_+8)],1.5,cloth('steel')); c.ball(hx_-7,Y-12,7,6,cloth('steel')); c.ball(hx_-7,Y-14,5,3,cloth('red')); fist()
    if p=='candles':
        hx_-=5; c.limb([(hx_-9,Y+6),(hx_,Y+12),(hx_+9,Y+6)],1.4,GOLD); c.limb([(hx_,Y+2),(hx_+3,hy_+4)],1.6,GOLD)
        for a,b in((-9,3),(0,-1),(9,3)): c.shape([(hx_+a-2,Y+b+3),(hx_+a-2,Y+b-8),(hx_+a+2,Y+b-8),(hx_+a+2,Y+b+3)],cloth('white'),raw=True); c.shape([(hx_+a-2.4,Y+b-10),(hx_+a+w*.6,Y+b-18,1),(hx_+a+2.6,Y+b-10),(hx_+a,Y+b-8)],pal('d85c24','f8a03c','ffe070','fffbe0'),R=3)
        fist(hx_+3,hy_+1)
    if p=='wings':
        for s in(-1,1): c.limb([(X+s*3,Y-16),(X+s*7,Y-25),(X+s*12+w*.6,Y-30)],[1,.9,.7],H['silver']); c.ball(X+s*13+w*.6,Y-30,2.4,1.8,H['silver'])
    if p=='jar': c.shape([(hx_-8,hy_-14),(hx_+7,hy_-14),(hx_+8,hy_+2),(hx_-9,hy_+2)],pal('4c7c94','a8d4dc','d8f0ec','ffffff'),R=9); c.shape([(hx_-8,hy_-18),(hx_+7,hy_-18),(hx_+7,hy_-13),(hx_-8,hy_-13)],cloth('wood'),R=3); [c.cells(["ww","w."],hx_+a,hy_+b,dict(w='fcd05c')) for a,b in((-4,-9),(2,-6),(-2,-3))]; fist(hx_+5,hy_-1)
    if p=='honey': c.shape([(hx_-9,hy_-10),(hx_+8,hy_-10),(hx_+9,hy_+4),(hx_-10,hy_+4)],GOLD,R=9); c.shape([(hx_-8,hy_-14),(hx_+7,hy_-14),(hx_+7,hy_-9),(hx_-8,hy_-9)],cloth('cream'),R=3); fist(hx_+6,hy_-1)
    if p=='letter': c.shape([(hx_-10,hy_-14),(hx_+7,hy_-16),(hx_+9,hy_-4),(hx_-8,hy_-2)],cloth('white'),raw=True,R=6); c.ink([(hx_-10,hy_-14),(hx_-.5,hy_-7),(hx_+7,hy_-16)],cloth('white')[1]); c.ball(hx_,hy_-7,2,2,cloth('red')); fist(hx_+5,hy_-1)
    if p=='coins': [c.ball(hx_-3+a,hy_-6-b*3,4.6,2.4,GOLD) for a,b in((0,0),(1,1),(-1,2),(0,3))]; fist(hx_,hy_)
CAST=dict(
 queen=dict(skin=ELF,sex='f',hair='plait',hue='grey',eyes='violet',wear='gown',cloth='blue',collar='white',hat='crown',mood='worry',old=1),
 lampsister=dict(skin=ELF,sex='f',hair='long',hue='silver',eyes='amber',wear='gown',cloth='white',collar='yellow'),
 king=dict(skin=ELF,sex='m',hair='slick',hue='grey',beard='full',bhue='grey',jaw=1,build=5,eyes='blue',wear='coat',cloth='navy',collar='white',hat='crown',mood='worry',old=1),
 baker=dict(skin=ORCS,ear='orc',sex='m',jaw=2.4,build=4,tusk=1,eyes='brown',wear='apron',cloth='grey',apron='white',under='cream',hat='chef',prop='rolls',mood='kind'),
 guard=dict(skin=ELF,sex='m',hair='short',hue='brown',eyes='blue',wear='armour',cloth='steel',hat='kettle',prop='spear',jaw=.6,build=2,sleepy=1),
 pip=dict(skin=GOB,ear='gob',sex='m',hair='mop',hue='mouse',horn=1,eyes='amber',wear='coat',cloth='yellow',collar='brown',mood='kind',fang=1),
 smith=dict(skin=GOB,ear='gob',sex='m',horn=1,jaw=2,build=5,eyes='brown',wear='apron',cloth='brown',apron='brown',under='cream',prop='hammer',up=1,mood='cross',beard='tash',bhue='mouse',nose='big'),
 osk=dict(skin=ORCS,ear='orc',sex='m',hair='slick',hue='black',tusk=1,jaw=1,build=3,eyes='green',wear='coat',cloth='red',collar='cream',prop='flag',up=1,mood='kind'),
 owl=dict(skin=cloth('blue'),special='owl',wear='coat',cloth='blue',collar='grey',noneck=1,prop='letter',up=1),
 fisher=dict(skin=FROG,special='frog',wear='coat',cloth='yellow',noneck=1,prop='rod',up=1,build=2),
 harbourmaster=dict(skin=FROG,special='frog',wear='coat',cloth='navy',collar='white',noneck=1,hat='peak',build=4),
 umber=dict(skin=ELF,wear='coat',cloth='dark'),
 maid=dict(skin=GOB,ear='gob',sex='f',hair='bun',hue='black',horn=1,eyes='amber',wear='apron',cloth='dark',apron='white',under='dark',prop='candles',up=1),
 innkeeper=dict(skin=ORCS,ear='orc',sex='m',jaw=2,build=5,hair='rim',hue='white',beard='full',eyes='brown',wear='apron',cloth='wine',apron='cream',under='wine',prop='mug',up=1,mood='kind',nose='big'),
 gardener=dict(skin=GOB,ear='gob',sex='f',hair='long',hue='mouse',eyes='green',wear='apron',cloth='green',apron='green',under='cream',hat='straw',band='green',leaf=1,prop='flower',up=1,mood='kind'),
 cook=dict(skin=ORCS,ear='orc',sex='f',hair='bun',hue='red',tusk=1,eyes='amber',wear='apron',cloth='grey',apron='grey',under='white',hat='chef',prop='ladle',up=1,build=2,mood='cross'),
 carpenter=dict(skin=GOB,ear='gob',sex='f',hair='mop',hue='red',horn=1,eyes='green',wear='vest',cloth='green',prop='plank',build=1,mood='kind'),
 beekeeper=dict(skin=ORCS,sex='m',ear='orc',eyes='green',jaw=1,wear='coat',cloth='white',collar='yellow',hat='veil',prop='honey',up=1,mood='kind',build=3),
 peddler=dict(skin=GOB,ear='gob',sex='m',horn=1,eyes='violet',nose='big',wear='coat',cloth='purple',collar='yellow',prop='pack',mood='kind',fang=1),
 witch=dict(skin=ELF,sex='f',hair='long',hue='red',eyes='violet',wear='gown',cloth='pink',collar='cream',hat='witch',prop='drink',up=1,mood='kind'),
 sweeper=dict(skin=GOB,ear='gob',sex='f',hair='bun',hue='grey',horn=1,old=1,eyes='grey',wear='vest',cloth='blue',under='straw',prop='broom',up=1))
CAST.pop('umber')
CAST.update({'sand-merchant':dict(skin=GOB,ear='gob',sex='m',eyes='amber',nose='big',beard='tash',bhue='mouse',wear='coat',cloth='cream',collar='orange',hat='straw',band='orange',prop='coins',up=1,mood='kind'),
 'hat-seller':dict(skin=GOB,ear='gob',sex='m',eyes='green',wear='coat',cloth='orange',collar='teal',hat='stack',mood='kind',fang=1),
 'bait-seller':dict(skin=FROG,special='frog',wear='apron',cloth='grey',apron='grey',under='brown',noneck=1,prop='worms',up=1,sleepy=1,build=2),
 'net-mender':dict(skin=FROG,special='frog',wear='apron',cloth='teal',apron='teal',under='pink',noneck=1,hat='scarf',prop='net',up=1,build=2),
 'old-knight':dict(skin=ELF,sex='m',old=1,hat='knight',beard='full',eyes='blue',wear='armour',cloth='steel',build=5,mood='worry',nose='big'),
 'moth-seller':dict(skin=PALE,ear='none',sex='f',hair='mop',hue='silver',eyes='dark',blush='e8a8a0',wear='gown',cloth='pale',collar='white',prop='wings'),
 'old-lord':dict(skin=GHOST,ear='elf',sex='m',old=1,hat='night',beard='full',bhue='white',eyes='blue',blush='b8d0f0',brow='8cacd8',wear='gown',cloth='ghost',collar='white',sleepy=1)})
def bust(who,act='idle',n=0):
    o=CAST[who]; c=Clay(W_,H_); ph=n/2; w=math.sin(n*math.pi) if 0 else (0,1)[n%2]; dy=(0,1)[n%2] if act=='idle' else 0
    eye='shut' if act=='blink' else 'open'; mouth=('open','smile')[n%2] if act=='talk' else 'smile' if o.get('mood')=='kind' else 'calm'; hd=(0,-1)[n%2] if act=='talk' else dy
    A=lambda:c.pose(0,hd); sp=o.get('special')
    c.pose(); prop(c,o,w,back=True)
    if not sp: A(); hairback(c,o,w); c.pose()
    torso(c,o,w,dy)
    A()
    if sp=='frog':
        frog(c,o,eye,mouth,w); A()
        if o.get('hat')!='peak': hat(c,o,w)
    elif sp=='owl': owl(c,eye,w)
    else:
        behind=o.get('hat')=='veil'
        faceof(c,o,eye,mouth); ears(c,o); beard(c,o,w); hairfront(c,o,w); 
        if o.get('horn'): horns(c)
        if not behind: hat(c,o,w)
        features(c,o,eye,mouth)
        if o.get('beard')in('full','short') and mouth=='open' and act=='talk': c.cells(["mmmm",".mm."],X+0,Y+11,dict(m='8c3444'))
        if behind: 
            a0=c.a.copy(); hat(c,o,w); P=pal('fffaec')[0]; f=(c.a[...,:3]==np.array(P)).all(2)&(np.arange(H_)[:,None]>Y-9); yy,xx=np.mgrid[0:H_,0:W_]; thin=f&(a0[...,3]>0); c.a[thin]=a0[thin]
        if who=='witch': pass
    c.pose(0,dy if o.get('up') else 0); prop(c,o,w); 
    if o.get('hair')=='plait': 
        P=H[o['hue']]; c.pose(0,hd); [c.ball(X-15-(i%2)*1.4,Y+18+i*6,5-i*.3,4.4,P,rot=-28 if i%2 else 28,cuts=(-.05,.32,.86)) for i in range(5)]; c.ball(X-15,Y+48,3.4,2.4,GOLD)
    c.outline(OUTL); return c
def fr(j): return bust(*j).im()
G='/home/claude/benemdon.github.io/assets/img/game/'; ACT=[('idle',0),('idle',1),('talk',0),('talk',1),('blink',0)]
if __name__=='__main__':
    N=list(CAST)
    with Pool(4) as p: I=p.map(fr,[(n,a,k) for n in N for a,k in ACT],chunksize=5)
    if 'write' in sys.argv:
        S,q=trimpack(I,760); savep(S,G+'busts.png'); at=json.load(open(G+'atlas.json')); at={k:v for k,v in at.items() if not k.startswith('bust/')}
        for i,n in enumerate(N): at['bust/'+n]=dict(s='busts',w=W_,h=H_,ax=X,ay=H_,f=5,k='b',acts=dict(idle=[0,2,1.6],talk=[2,2,6],blink=[4,1]),q=q[i*5:i*5+5])
        json.dump(at,open(G+'atlas.json','w'),separators=(',',':')); import os; print(S.size,os.path.getsize(G+'busts.png'))
    c=9; T=Image.new('RGBA',(W_*c,H_*((len(N)+c-1)//c)),(104,140,176,255)); [T.alpha_composite(I[i*5],(i%c*W_,i//c*H_)) for i in range(len(N))]; T.resize((T.width*2,T.height*2),0).convert('RGB').save('/tmp/bu.png'); print(len(N),N)
