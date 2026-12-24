# The five older bosses' biggest attacks, as big drawings: a claw, a sword, a wave, a hill's own underneath, and the wood's roots. python3 bigones.py
import sys,json,os; sys.path.insert(0,'/home/claude/work/map'); from clay import *; import numpy as np
INK='1a1226'
def noise(x,y,s=1): v=np.sin(x*12.9898*s+y*78.233)*43758.5453; return v-np.floor(v)
B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
def grid(w,h): return np.mgrid[0:h,0:w].astype(float)[::-1]
def tone(a,m,v,P,k=1.): # dithered between tones, like the views
    h,w=m.shape; p=np.array(pal(*P.split()),np.uint8); b=np.tile(B4,(h//4+1,w//4+1))[:h,:w]; n=len(p); i=np.clip(np.floor(np.clip(v,0,.9999)*n+(b-.5)*k),0,n-1).astype(int); a[m]=np.concatenate([p[i[m]],np.full((m.sum(),1),255,np.uint8)],1)
def line(a,c=INK): m=a[...,3]>0; o=dil(m)&~m; a[o]=(*hx(c),255); return a
RED=pal(INK,'5c1c24','942c2c','c84438','e8683c','f89c58','ffd08c'); CREAM=pal(INK,'94683c','c89850','ecc878','ffe4ac','fffaec')
def claw(shut):
    c=Clay(150,196); cx=74
    c.limb([(cx+6,-14),(cx+10,24),(cx+2,58)],[21,19,15],RED,cuts=(-.1,.2,.45,.7,.9)); c.limb([(cx-10,52),(cx+18,50)],[12,12],RED,cuts=(-.1,.2,.45,.7,.9))
    for y in(8,22,36): c.ink([(cx-10,y+3),(cx+6,y+8),(cx+24,y+3)],'5c1c24',1.4,c.a[...,3]>0)
    a=0 if shut else 17; 
    # the thumb, behind
    c.pose(rot=-a,cx=cx+26,cy=92); c.shape([(cx+4,82),(cx+34,72),(cx+54,98),(cx+50,136),(cx+26,170),(cx+4,186),(cx+14,158),(cx+20,132),(cx+8,108)],RED,R=22,cuts=(-.1,.2,.45,.7,.92))
    for i,(x,y) in enumerate(((cx+18,136),(cx+17,148),(cx+13,160))): c.ball(x,y,4.5-i*.5,3.6-i*.4,CREAM,rot=20)
    # the big half
    c.pose(rot=a*.8,cx=cx-10,cy=86); c.shape([(cx-14,60),(cx+20,62),(cx+36,84),(cx+26,108),(cx+8,118),(cx+4,142),(cx+4,168),(cx-4,190),(cx-34,166),(cx-54,130),(cx-52,92),(cx-36,70)],RED,R=30,cuts=(-.1,.2,.45,.7,.92)); m=c.last
    for i,(x,y) in enumerate(((cx+7,124),(cx+4,137),(cx+4,150),(cx+3,163))): c.ball(x,y,5-i*.5,4.2-i*.4,CREAM,rot=-10)
    yy,xx=np.mgrid[0:196,0:150]; 
    for i in range(34): # pale spots on the shell, more of them toward the back
        x,y=cx-44+noise(i,1)*74,72+noise(i,2)*62
        if 0<=int(y)<196 and m[int(y),int(x)]: c.ball(x,y,1+noise(i,3)*2.2,1+noise(i,3)*1.8,pal('e8683c','f89c58','ffd08c'),line=False)
    c.ink([(cx-40,84),(cx-46,112),(cx-38,140)],'ffd08c',1.6,m); c.pose(); c.outline(INK); return c.im()
ST=pal('2c3048','414964','5c6888','94a4c0','c8d4e4','f4f8fc','ffffff')
def sword():
    c=Clay(96,232); cx=48; P=lambda *q:[(cx+x,y) for x,y in q]
    c.shape(P((-17,62),(17,62),(15,192),(0,230),(-15,192)),ST,raw=True,R=1); m=c.last; yy,xx=np.mgrid[0:232,0:96]; u=xx+.5-cx
    half=np.interp(yy,[62,192,230],[17,15,0]); v=np.where(u<0,.93-(u/half.clip(1))**2*.12,.42-u/half.clip(1)*.26)+.16*np.clip(1-np.abs((yy+u*.8-96)/9),0,1)+.16*np.clip(1-np.abs((yy+u*.8-160)/5),0,1); tone(c.a,m,v,'2c3048 414964 5c6888 94a4c0 c8d4e4 f4f8fc ffffff',.9)
    f=m&(np.abs(u)<4)&(yy<168-np.abs(u)*3); tone(c.a,f,np.where(u<0,.3,.62)+0*yy,'2c3048 5c6888 94a4c0 c8d4e4',.9); e=m&~ero(m,border_value=0); c.a[e,:3]=hx('2c3048')
    for i in range(6): c.shape([(cx-14.5+noise(i,1)*2,78+i*19),(cx-11,82+i*19),(cx-15.5,85+i*19)],ST,raw=True,line=False) # nicks. Thirty years of them
    G=pal(INK,'54340c','8c5c1c','c49030','ecc458','fff0a8')
    c.shape(P((-40,48),(-30,44),(0,50),(30,44),(40,48),(42,58),(30,60),(0,68),(-30,60),(-42,58)),G,R=7); c.ball(cx-41,53,6,7,G); c.ball(cx+41,53,6,7,G); c.ball(cx,57,8,9,pal(INK,'380c1c','741c30','b03440','dc5c50','ffb0a0'))
    c.limb(P((0,46),(0,10)),6,pal(INK,'30180c','54301c','7c4c20','a87038')); m=c.last
    for i in range(7): c.ink([(cx-7,12+i*5),(cx+7,16+i*5)],'c49030' if i%2 else '30180c',1.3,m)
    c.ball(cx,5,8,8,G); c.outline(INK); return c.im()
def crescent(w=300,h=250): # what the cut leaves: thin and white at the front, coming apart in dots behind
    x,y=grid(w,h); a=np.zeros((h,w,4),np.uint8); d=np.hypot((x-w*.98)/1.12,y+h*.30); R=h*1.02; k=(R-d); u=np.clip((np.arctan2(y+h*.30,x-w*.98)-1.62)/1.2,0,1); fat=np.sin(np.clip(u*1.05,0,1)*np.pi)**.8*46+1; v=1-k/fat; m=(k>=0)&(k<fat)&(u>0)&(u<1); b=np.tile(B4,(h//4+1,w//4+1))[:h,:w]
    m&=v**.8>b*.9; tone(a,m,v**1.2,'3c4470 5c6888 94a4c0 c8d4e4 f4f8fc ffffff ffffff',1.); return Image.fromarray(a)
SEA='0c1c40 1c3a5c 2f6484 3c84a0 58a0ac 7cc4c4 a4dcd0'
def wave(ph=0,w=340,h=236,lit=1):
    """the whole sea, standing up. It curls over to the left, and there's somebody's light in it"""
    x,y=grid(w,h); a=np.zeros((h,w,4),np.uint8); T=lambda k:math.sin(ph*2.094+k)*2
    face=[(18,240),(66,206),(108,170),(128,128),(122,88),(98,62),(70,60),(50,78)]; top=[(24,92),(30,54),(60,24),(104,8+T(0)),(156,8+T(1)),(214,22+T(2)),(276,24+T(3)),(346,38+T(4))]
    F,O=curve(face+[(40,96+T(1))]),curve([(36,104+T(1))]+top); c=Clay(w,h); m=c.mask([F+O+[(346,250),(18,250)]])
    P=np.array(F); d=np.full((h,w),1e9)
    for i in range(0,len(P),2): d=np.minimum(d,np.hypot(x-P[i,0],y-P[i,1]))
    P=np.array(O); e=np.full((h,w),1e9)
    for i in range(0,len(P),2): e=np.minimum(e,np.hypot(x-P[i,0],y-P[i,1]))
    s_=(np.sin(d/4.6-ph*2.094+np.sin((x+y)/37)*.9)*.5+.5)**3; v=.74-np.clip((y-20)/220,0,1)*.52-np.clip((d-20)/190,0,1)*.16+s_*.24+np.clip(1-d/9,0,1)*.2; tone(a,m,v,SEA,1.)
    g=np.clip(1-np.hypot((x-212)/1.25,y-112)/50,0,1)*lit; k=m&(lit>0)&(g*1.05>np.tile(B4,(h//4+1,w//4+1))[:h,:w]); tone(a,k,.18+g*1.0,'58a0ac 8cd4c0 d8f4b8 fffbe0',1.)
    f=m&(e<8+3*np.sin(x/6.+ph*2.1)+3*np.sin(x/2.6+y/5)); tone(a,f,.98-e/19.,'94c8ec c8e8f8 ffffff',1.)
    for i in range(20): # it leans in the light
        pass
    for i in range(230):
        t=noise(i,3); j=int((1-t)*.42*len(O)); px_,py=O[j]; px_+=noise(i,5)*8-4; py+=noise(i,6)*8-3
        if t>.8: q=noise(i,8+ph); px_,py=30+noise(i,7+ph)*26-q*10,98+q*96
        R=(1-t*.4)*(2+noise(i,9)*4.6); k=np.hypot(x-px_,y-py)<R; tone(a,k,.95-((x-px_)*.4+(y-py))/(R+.1)*.38,'5c9ccc 94c8ec c8e8f8 ffffff ffffff',1.)
    a=line(a,'0c1c40'); b=np.tile(B4,(h//4+1,w//4+1))[:h,:w]; a[(x-w+84)/84>b*.98]=0; return Image.fromarray(a) # its far end thins out into the next one
FUR='1c3420 2c5430 3c7438 5c9840 84b848 b0d468 dcec94'
def hill(w=320,h=236):
    """his whole underneath, coming down. Locks of it, one row over the other, and what lives in it"""
    x,y=grid(w,h); a=np.zeros((h,w,4),np.uint8); tone(a,y<h-60,.42-y/h*.3,FUR,.8); J=[]
    for row in range(9):
        for i in range(17): J.append((-44+row*25+noise(i,row+3)*20-10,((i+(row%2)*.5+noise(i,row)*.7)*w/17)%w,58+noise(i,row+20)*34,10+noise(i,row+40)*11,row,i))
    for y0,X0,ln,wd,row,i in sorted(J,key=lambda q:q[0]+q[2]*.4):
        for X in(X0-w,X0,X0+w):
            u=np.clip((y-y0)/ln,0,1); sw=np.sin(u*2.6+i+row)*5*u; hw=wd*np.sin(np.clip(.28+u*.72,0,1)*np.pi)**.62*(1.05-u*.25)+.3; q=x-X-sw; m=(np.abs(q)<hw)&(y>=y0)&(y<y0+ln)
            if not m.any(): continue
            v=.90-(y0+44)/h*.42-q/hw*.17-u*.34+(np.sin(q*1.25+i*2)*.5+.5)**2*.15-.05; tone(a,m,v,FUR,1.); k=m&(q>hw-1.2)&(u>.3); a[k,:3]=hx('2c5430'); k=m&(q<-hw+1.1)&(u>.45); a[k,:3]=hx('3c7438')
    for i in range(16):
        X,Y=noise(i,60)*(w-20)+10,noise(i,61)*(h-80)+14; c_='ffffff ffd8e8' if i%3 else 'fff0a0 ffc83c'
        p_,q_=c_.split()
        for dx,dy in((0,-1),(1,0),(0,1),(-1,0)): a[int(Y+dy),int(X+dx)]=(*hx(p_),255)
        a[int(Y),int(X)]=(*hx(q_),255)
    return Image.fromarray(line(np.pad(a,((0,0),(0,0),(0,0))),'12241a'))
BARK=pal('150f1b','2c2030','544048','78605a','a48a74','c8b094'); THORN=pal('150f1b','5c1028','94183c','d83c50','ff8c80')
def root(i):
    c=Clay(76,230); S=[[(36,240),(26,180),(48,120),(28,64),(44,14),(30,4)],[(40,240),(54,176),(26,124),(46,70),(32,24),(46,6)],[(34,240),(44,190),(34,130),(46,80),(26,36),(36,8)],[(44,240),(28,196),(38,140),(24,88),(40,40),(28,10)]][i]
    s2=[(x+(14 if j%2 else -13),y) for j,(x,y) in enumerate(S)][:5]; c.limb(s2,[7,6.5,5.5,4,1.2],BARK,cuts=(.0,.4,.7,.92)); c.limb(S,[12,11,9.5,7.5,5,1.4],BARK,cuts=(-.1,.28,.58,.84)); m=c.last; q=curve(S)
    for d in(-4,0,5): c.ink([(x+d*(1-j/len(q)),y) for j,(x,y) in enumerate(q)][::3],'2c2030' if d else '544048',1,ero(m,iterations=2))
    for j in range(4,len(q)-6,max(1,len(q)//11)):
        x,y=q[j]; sd=1 if (j//max(1,len(q)//11))%2 else -1; w=12-10*j/len(q); X=x+sd*w*.8; c.shape([(X-sd*2,y-5),(X+sd*13,y-7-noise(j,i)*4),(X-sd*1,y+5)],THORN,raw=True)
    for j in range(8,len(q)-3,max(1,len(q)//7)):
        x,y=q[j]; sd=-1 if j%2 else 1; L_=pal('1c3018','3c6c38','74a048','b0d068')
        c.ball(x+sd*8,y+4,6,3,L_,rot=-28*sd)
    c.outline('0e0a14'); return c.im()
ALL=dict(claw=[claw(0),claw(1)],sword=[sword()],crescent=[crescent()],wave=[wave(i%3,lit=i<3) for i in range(6)],hill=[hill()],root=[root(i) for i in range(4)])
if __name__=='__main__':
    S=Image.new('RGB',(1500,760),(104,132,150)); x=y=0; hh=0
    for n,L in ALL.items():
        for im in L:
            if x+im.width>1500: x=0; y+=hh+6; hh=0
            S.paste(im,(x,y),im); x+=im.width+6; hh=max(hh,im.height)
    S.save('/tmp/fx.png')
    # the game's sheet
    import packwee as pw; from exact import *
    F=[];M=[]
    for n,L in ALL.items(): M.append((n,L[0].width,L[0].height,len(F),len(L))); F+=L
    G=pw.G; S,q=trimpack(F,1024); savep(S,G+'big.png'); at=json.load(open(G+'atlas.json'))
    for n,w,h,a,k in M: at['big/'+n]=dict(s='big',w=w,h=h,ax=w//2 if n!='wave' else 30,ay=h,f=k,k='b',q=q[a:a+k])
    json.dump(at,open(G+'atlas.json','w'),separators=(',',':')); print(S.size,os.path.getsize(G+'big.png'),len(S.convert('RGBA').getcolors(99999)))
