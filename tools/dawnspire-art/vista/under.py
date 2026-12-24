from kit import *
from outside import LEAF,OAK,STONE,spread
import sys
X=xx+.5
def bricks(s,p,line,bw=18,bh=9,y1=L-3,seed=2,glowx=320,wide=250,base=.62,var=.3,m=None):
    """big plain stones, so the wall sits back and the figures stand out from it"""
    r=np.floor((y1-1-yy)/bh); o=xx+(r%2)*bw/2; i=np.floor(o/bw); k=(yy<y1) if m is None else m; ln=(((y1-1-yy)%bh)<1)|(np.floor(o)%bw==0); v=base+(grain(i,r,seed)-.5)*var-np.clip((np.abs(X-glowx)/wide)**2*.4,0,.4)-np.clip((110-yy)/110,0,1)*.38
    hi=(((y1-1-yy)%bh)>=bh-1.01); s.tone(k,v+hi*.10,p,.9); s.flat(k&ln&(grain(xx,yy,3)>.10),line); return s
def arch(x,y0,y1,w): r=w; return (np.abs(X-x)<w)&(yy<y1)&(yy>=y0)&((yy>=y0+r)|(((X-x)/w)**2+((yy+.5-y0-r)/r)**2<1))
def pointed(x,y0,y1,w): h=w*1.7; return (yy<y1)&(yy>=y0)&(np.abs(X-x)<w*np.where(yy<y0+h,np.clip(np.sin(np.clip((yy-y0)/h,0,1)*np.pi/2),0,1)**.8,1))
def rim(m,n=1):
    o=m.copy()
    for _ in range(n): o=o|np.roll(o,1,0)|np.roll(o,-1,0)|np.roll(o,1,1)|np.roll(o,-1,1)
    return o&~m
def frame(s,m,p,line,n=4,sill=None):
    a=rim(m,n); v=.8-(X-np.min(xx[m]))/(np.ptp(xx[m])+1)*.55; s.tone(a,v,p,.9); s.flat(rim(m|a,1),line); s.flat(rim(m,1),line)
    if sill: x0,x1,y=np.min(xx[m])-n-3,np.max(xx[m])+n+3,np.max(yy[m])+2; k=(xx>=x0)&(xx<=x1)&(yy>=y)&(yy<y+6); s.tone(k,.9-(yy-y)/7*.7,p,.7); s.flat(k&((yy==y+5)|(xx==x0)|(xx==x1)),line)
def column(s,x,w,p,line,y0=0,y1=L+6,base=True):
    d=(X-x)/w; m=(np.abs(d)<1)&(yy>=y0)&(yy<y1); s.tone(m,.80-(d+1)*.36-np.clip((90-yy)/90,0,1)*.35,p,.9); s.flat(m&((np.abs(d)>1-1.2/w)|(np.floor(yy-y1)%34==0)),line)
    for a,b,ex in ([(y1-9,y1,4),(y1-14,y1-9,2)] if base else []):
        k=(np.abs(X-x)<w+ex)&(yy>=a)&(yy<b); s.tone(k,.92-(X-x+w+ex)/(2*(w+ex))*.6,p,.8); s.flat(k&((np.abs(X-x)>w+ex-1)|(yy>=b-1)|(yy<a+1)),line)
def skirt(s,p,line,y=L-6,h=9):
    k=(yy>=y)&(yy<y+h); s.tone(k,.92-(yy-y)/h*.8,p,.7); s.flat(k&((yy==y)|(yy==y+h-1)),line)
def flame(s,x,y,big=1.):
    for r,c in((7,'e85c2c'),(5,'fc9c3c'),(3,'fce484'),(1.6,'fffcdc')): k=np.hypot((X-x)*(1+np.clip((y-yy)/14/big,0,1)*1.1),(yy-y+3*big)*.62)<r*big; s.flat(k,c)
def firel(s,x,y,r,c='fcb45c',k=.30): return s.light(np.clip(1-np.hypot(X-x,(yy-y)*1.1)/r,0,1)**1.2*.95,c,k)
def cloth(s,x,y,w,h,p,trim,line,mark=None):
    """a long banner with a swallow's tail, hanging in folds"""
    d=(X-x)/w; b=y+h-np.where(np.abs(d)<1,(1-np.abs(d))*w*.9,0); m=(np.abs(d)<1)&(yy>=y)&(yy<b); s.tone(m,.62+np.sin(d*6.2+.5)*.22-(yy-y)/h*.12,p,.9); s.flat(m&((np.abs(d)>1-3/w)&(np.abs(d)<1-1.6/w)),trim); s.flat(m&((np.abs(d)>1-1/w)|(yy>=b-1.2)),line); r=(np.abs(X-x)<w+3)&(yy>=y-3)&(yy<y); s.flat(r,trim); s.flat(rim(r),line)
    if mark: mark(s,x,y+h*.42)
def sunmark(s,x,y,c='fce08c',c2='e0a040'):
    r=np.hypot(X-x,yy-y); a=np.arctan2(yy-y,X-x); s.flat((r<9)&(r>5.6)&(np.cos(a*8)>.1),c2); s.flat(r<4.6,c)
def moonmark(s,x,y,c='dce8fc'): s.flat((np.hypot(X-x,yy-y)<7)&~(np.hypot(X-x-3.4,yy-y+1.6)<6),c)
GREY=R('32304a 4c4a66 6a6884 8c8aa2 b0aec0')
def great():
    s=View('great'); s.a[:L+2]=0; bricks(s,R('3c3a54 54526c 6c6a84 82809a'),'2c2a40',20,10); 
    # tall windows, high in the wall, with the day outside
    for i,x in enumerate((60,190,320,450,580)):
        m=pointed(x,38,L-48,19); s.sky(L-30,m=m); 
        for k,(a,b,r) in enumerate(((-8,96,9),(4,90,11),(14,99,8))): s.flat(m&(np.hypot(X-x-a+i*5%9,(yy-b)*1.2)<r),'f4fbff')
        t=L-66-np.sin(xx/19)*3; s.tone(m&(yy>=t),.8-(yy-t)/30,R('4c8c78 6cac80 94cc8c'),.9)
        s.flat(m&((np.abs(X-x)<1.2)|((np.floor(yy)-38)%20==0)),'2c2a40'); s.flat(m&(np.abs(np.abs(X-x)-10)<.6),'2c2a40')
        r=np.hypot(X-x,yy-66); s.flat(m&(r<9),'fcd46c'); s.flat(m&(r<7),'d84c50'); s.flat(m&(r<4),'fcecb4'); s.flat(m&(r<9.8)&(r>=9),'2c2a40')
        frame(s,m,GREY,'24223a',4,1)
    for i,x in enumerate((125,255,385,515)): cloth(s,x,46,15,98,R('101c64 1c3498 2c50c4 4c78e0') if i%2 else R('5c1430 942040 c43848 e4605c'),'f0c060','20142c',sunmark)
    for x in (-5,125,255,385,515,645): pass
    skirt(s,GREY,'24223a',L-7,9)
    for x in(284,356,98,542): s.put('prop/knight',x,L+7)
    for x in(158,482): column(s,x,11,GREY,'24223a',0,L+8)
    # a carpet laid across, from side to side
    k=(yy>=L+30)&(yy<L+88); s.tone(k,.58+np.sin(xx/9)*.03+(swell(xx,yy,9,4)-.5)*.3,R('841c3c b03048 cc4450'),.8)
    for y in(L+33,L+83): s.flat((yy>=y)&(yy<y+2),'f0c468')
    s.flat(k&((yy<L+31)|(yy>=L+87)),'4c1430'); dd=np.abs((xx%32)-16)+np.abs(yy-(L+59))*1.1; s.flat(k&(dd<6)&(dd>=4),'e8a05c')
    return s.save('great')
VIO=R('2c2448 40366a 5c5090 8074b8 b0a4e0')
def stars(s,m,n=260,seed=3,top=150):
    for i in range(n):
        x,y=int(grain(i,1,seed)*W),int(grain(i,2,seed)*top)
        if m[y,x]:
            s.a[y,x]=hx('ffffff' if i%4==0 else 'b8c8fc')
            if i%17==0:
                for a,b in((1,0),(-1,0),(0,1),(0,-1)):
                    if 0<=y+b<H and 0<=x+a<W and m[y+b,x+a]: s.a[y+b,x+a]=hx('94a8f0')
NIGHT=R('0c1038 141c54 202c78 34449c 5468bc 8494d8')
def spire():
    s=View('spire'); s.a[:L+2]=0; bricks(s,R('1c1638 2c2450 3c3466 4c447c'),'140f2c',22,11,base=.6)
    # the top of the tower: one long gallery of open windows with the night and the clouds below
    for i,x in enumerate((50,140,230,320,410,500,590)):
        m=pointed(x,30,L-32,31); s.tone(m,(yy-20)/150+(swell(xx,yy*2,50,3)-.5)*.16,NIGHT,1.); stars(s,m,330,3)
        if abs(x-320)<100: 
            r=np.hypot(X-302,yy-88); s.light(np.where(m,np.clip(1.1-r/64,0,.8),0),'a8b8fc',.42); q=m&(r<25); s.tone(q,.9-((X-302)*.5+(yy-88)*.6)/50,R('b8c0ec e0e8fc fffff4'),.8); 
            for a,b,c in((-8,-6,5),(7,4,6),(-3,11,3.4),(10,-10,3)): s.flat(q&(np.hypot(X-302-a,yy-88-b)<c),'b8c0ec')
        t=L-62+np.sin(xx/17)*4-np.abs(np.sin(xx/31+1))*9; q=m&(yy>=t); s.tone(q,.95-(yy-t)/36,R('343c80 4c58a4 7484cc a8b8ec'),1.1)
        t=L-46+np.sin(xx/13+2)*3-np.abs(np.sin(xx/22+2))*6; q=m&(yy>=t); s.tone(q,.95-(yy-t)/22,R('4c58a4 7484cc a8b8ec dce4fc'),1.1)
        frame(s,m,VIO,'140f2c',4)
    k=(yy>=L-31)&(yy<L-24); s.tone(k,.95-(yy-L+31)/8*.7,VIO,.8); s.flat(k&((yy==L-31)|(yy==L-25)),'140f2c')
    for i,x in enumerate((95,185,275,365,455,545)): 
        column(s,x,6,VIO,'140f2c',0,L-24,False); k=(np.abs(X-x)<5)&(yy>100)&(yy<112); 
    for x in(185,455): cloth(s,x,66,13,86,R('2c1050 4c1c80 7434ac a058d4'),'c8b0f8','140f2c',moonmark)
    skirt(s,VIO,'140f2c',L-6,8)
    for x in(140,500,275,365): # tall candlesticks, burning blue
        s.flat((np.abs(X-x)<1.5)&(yy>L-24)&(yy<L+8),'5c5090'); s.flat((np.abs(X-x)<5)&(yy>=L+6)&(yy<L+9),'40366a'); s.flat((np.abs(X-x)<4.5)&(yy>=L-26)&(yy<L-23),'8074b8'); s.flat((np.abs(X-x)<2)&(yy>=L-34)&(yy<L-26),'ece4fc'); firel(s,x,L-38,34,'7c8cfc',.34)
    s.light(np.where(yy>L+2,np.clip(1-np.abs((X-302)-(yy-L)*.5)/ (60+(yy-L)*.3),0,1)*.6,0),'9cacf4',.24)
    return s.save('spire')
def vault():
    s=View('vault'); s.a[:L+8]=0; bricks(s,R('242c4c 384468 4c5c80 647494'),'1a2038',20,10,L-20,base=.55)
    # vaulted ribs overhead, and barrels bigger than you are, two high along the wall
    XS=(40,152,264,376,488,600); WD=R('4c2430 7c4434 b06c40 d89c58 f4c884'); 
    for i,x in enumerate(XS):
        r=np.hypot((X-x)/56,(yy-118)/62); m=(r<1)&(yy<118); s.mix(m,'141a34',.45); e=(r>=.93)&(r<1.07)&(yy<118); s.tone(e,.72-((X-x)/56+1)*.18-((np.floor(np.arctan2(yy-118,X-x)*11)%2)*.2),R('384468 5c6c90 8494b4 a8b8d0'),.8); s.flat(((r>=.92)&(r<.945)|(r>=1.055)&(r<1.08))&(yy<118),'1a2038')
    for x in(-16,96,208,320,432,544,656): column(s,x,9,R('2c3658 4c5c80 7484a4 9cacc4'),'1a2038',112,L-16); k=(np.abs(X-x)<13)&(yy>=108)&(yy<116); s.tone(k,.85-(X-x+13)/40,R('384468 5c6c90 8494b4 a8b8d0'),.8); s.flat(rim(k),'1a2038')
    def cask(cx,cy,r):
        q=np.hypot(X-cx,yy-cy); a=np.arctan2(yy-cy,X-cx); m=q<r; s.tone(m,.62-((X-cx)*.4+(yy-cy)*.7)/r*.30-((np.floor((X-cx+60)/5)%2)*.09),WD,.9); s.flat(m&(np.floor(X-cx+60)%5==0)&(q<r-3),'5c3030'); g=(q<r)&(q>r-3); s.tone(g,.62-((X-cx)*.5+(yy-cy)*.8)/r*.45,R('343c5c 5c6884 94a4bc d4dce8'),.8); s.flat((q>=r-3.9)&(q<=r-3)|(q>=r-.5)&(q<r+.6),'20162c'); k=(np.abs(X-cx)<r-4)&(np.abs(yy-cy)<3)&(q<r-4); s.tone(k,.8-(yy-cy+3)/9,WD[2:],.6); s.flat((np.abs(X-cx)<2.4)&(np.abs(yy-cy-r*.55)<2.4),'20162c'); s.flat((np.abs(X-cx)<1.2)&(yy>=cy+r*.55)&(yy<cy+r*.55+5),'d4a048')
    for i,x in enumerate(XS):
        for dx,dy,r in((-21,-36,20),(21,-36,20),(0,-70,19)): 
            if not(i==2 and dy<-60) and not(i==4 and dy<-60): cask(x+dx,L+dy,r)
        k=(np.abs(X-x)<46)&(yy>=L-20)&(yy<L-15); s.tone(k,.8-(yy-L+20)/7,WD,.7); s.flat(rim(k),'20162c')
    for i,x in enumerate((96,208,320,432,544)):
        ly=L-62; s.flat((np.abs(X-x)<4.5)&(yy>=ly-1)&(yy<ly+11),'10142c'); s.flat((np.abs(X-x)<3)&(yy>=ly)&(yy<ly+10),'fcd468'); s.flat((np.abs(X-x)<1.4)&(yy>=ly+2)&(yy<ly+8),'fffce0'); firel(s,x,ly+5,64,'fcb04c',.34)
    k=(yy>=L-20)&(yy<L+7); w=(swell(xx,yy*7,34,4)-.5)*.5; s.tone(k,.42+w-(yy-L+20)/60,R('10183c 183058 245078 3c80a0'),1.)
    for i,lx in enumerate((96,208,320,432,544)): z=np.abs(X-lx+np.sin(yy*1.7)*2.4); s.light(np.where(k,np.clip(1-z/8,0,1)*.95,0),'fcc45c',.75)
    k=(yy>=L+5)&(yy<L+13); s.tone(k,.95-(yy-L-5)/9*.75,R('384468 5c6c90 8494b4 a8b8d0'),.8); s.flat(k&((yy<L+6)|(yy>=L+12)|((np.floor(xx)%22==0)&(yy>L+7))),'1a2038')
    s.put('prop/raft',330,L+2) if 0 else s.put('prop/boat',336,L-1)
    for n,x,y in(('barrel',286,L+12),('barrel',302,L+15),('crate',420,L+14),('barrel',404,L+18),('barrel',120,L+16),('crate',512,L+15),('crate',528,L+18)): s.put('prop/'+n,x,y)
    return s.save('vault')
def cave():
    s=View('blue'); s.a[:L+6]=0; far=R('0c1840 142860 204084 3060a8'); s.tone(yy<L+6,.42+(swell(xx,yy,40,5)-.5)*.6-np.abs(X-320)/900,far,1.)
    s.light(np.clip(1-np.hypot((X-320)/220,(yy-(L-60))/110),0,1)*.9,'4c8cd4',.4)
    # rock behind rock, hung with teeth, and the falls coming down somewhere far off
    for r,(p,ln,d,sd) in enumerate(((R('142454 1e3a74 2c5494'),None,74,3),(R('101c48 1c3468 2c5088 4470a8'),'0c1438',52,8))):
        t=lambda x:d+(swell(x,0*x,30,sd)-.5)*40-np.cos((x-320)/320*np.pi)*(30 if r else 14)*1.; z=t(X); 
        z=z+np.max([np.clip(1-np.abs(X-q)/(5+3*grain(i,2,sd)),0,1)**1.6*(16+26*grain(i,3,sd)) for i,q in enumerate(spread(0,W,26,sd,.9))],0); m=yy<z; s.tone(m,.30+yy/np.maximum(z,1)*.5+(swell(xx,yy*.5,9,sd)-.5)*.4,p,1.); 
        if ln: s.flat(m&(yy>=z-1),ln)
        g=L-22+r*10-np.max([np.clip(1-np.abs(X-q)/(6+4*grain(i,2,sd+2)),0,1)**1.5*(8+20*grain(i,3,sd+2)) for i,q in enumerate(spread(0,W,20,sd+5,.9))],0)-np.clip(np.abs(X-320)/320,0,1)**2*26*r; m=(yy>=g)&(yy<L+2); s.tone(m,.82-(yy-g)/44+(swell(xx,yy*.5,8,sd)-.5)*.4,p,1.); 
        if ln: s.flat(m&(yy<g+1),ln)
    # the falls, from somewhere up in the dark down into the pool
    for x,w in((262,9),(404,14)):
        m=(np.abs(X-x-np.sin(yy/20)*1.5)<w)&(yy<L-5); s.flat(rim(m),'142860'); s.tone(m,.60+np.sin((X-x)*1.25+np.sin(yy/13)*.8)*.34+(yy-120)/500,R('3c80c0 64acdc 9cdcf4 e4fcff'),1.); pass
        k=np.hypot((X-x)/(w*2.4),(yy-L+7)/7)<1; s.light(np.where(k,.6,0),'dcf8ff',.7)
    # a still pool that gives the light back
    k=(yy>=L-8)&(yy<L+8)&(yy>L-8+np.clip(np.abs(X-330)/300,0,1)**4*20); s.tone(k,.55+(swell(xx,yy*8,30,4)-.5)*.8,R('184488 2468ac 3c98cc 7cd4ec'),1.); s.flat(rim(k)&(yy>L),'0c1840')
    for x,z in((262,8),(404,11)): s.light(np.where(k,np.clip(1.2-np.abs(X-x+np.sin(yy*2)*3)/z,0,1),0),'dcfcff',.7)
    CR=[R('1c4c9c 3488d8 6cc8f8 c8f8ff'),R('4c2c94 7c54d0 b08cf4 ecdcff'),R('146c7c 24a4a4 64dcc8 d4fff0')]
    for i,(x,y,h) in enumerate(((214,L+6,34),(226,L+9,22),(203,L+8,18),(444,L+7,40),(458,L+10,24),(432,L+10,20),(96,L+8,44),(112,L+10,26),(560,L+8,46),(544,L+11,24),(346,L-20,14),(300,L-19,11))): # crystals, lit from inside
        p=CR[(i//3)%3]; lean=(grain(i,1,5)-.5)*.5; w=h*.17+1.5; u=X-x-(y-yy)*lean; top=np.clip((y-yy-h*.72)/(h*.28),0,1); m=(np.abs(u)<w*(1-top))&(yy<y)&(yy>y-h); s.flat(rim(m),'0c1440'); s.flat(m,'%02x%02x%02x'%tuple(p[1])); s.tone(m&(u<-w*.15*(1-top)),.9-(y-yy)/h*.1,p[2:],.5); s.flat(m&(u>w*.45*(1-top)),'%02x%02x%02x'%tuple(p[0])); firel(s,x,y-h*.5,h*1.1,'%02x%02x%02x'%tuple(p[2]),.26)
    for i,(x,y) in enumerate(((160,L+10),(250,L+13),(410,L+13),(500,L+11))): s.put('prop/glowcap',x,y)
    return s.save('blue')
def ruins():
    # a town that went under the ground, with one hole left in the roof for the light
    s=View('wall'); s.a[:L+4]=0; s.tone(yy<L+4,.40+(swell(xx,yy,44,5)-.5)*.7-np.abs(X-300)/800,R('12122c 1c1e44 2a3060 3c4880'),1.)
    z=np.max([np.clip(1-np.abs(X-q)/(6+4*grain(i,2,3)),0,1)**1.6*(14+22*grain(i,3,3)) for i,q in enumerate(spread(0,W,24,3,.9))],0)+66+(swell(xx,0*xx,34,3)-.5)*44-np.cos((X-300)/320*np.pi)*22; m=yy<z; s.tone(m,.15+yy/np.maximum(z,1)*.45+(swell(xx,yy*.5,9,3)-.5)*.4,R('0c0c22 181a3c 262a58 384078'),1.); s.flat(m&(yy>=z-1),'08081c')
    for n,x,d in(('house-blue',318,8),('house-straw',366,20),('house-rose',150,14),('house-teal',250,24)): s.put('prop/'+n,x,L+d,to='141c48',k=.45)
    q=View('wall').a; s.a[L+3:]=q[L+3:]
    BEAM=np.clip(1.25-np.abs(X-274-(yy-60)*.10)/(20+yy*.17),0,1); s.light(np.where(yy<L+6,BEAM*.75,0),'c4dcfc',.34)
    ST=R('34365c 4c5480 7078a4 98a4c8 c8d4ec'); LN='1c1c40'
    # what's left of a great house: a broken wall with the sky in its windows
    t=L-30-np.floor((swell(xx,0*xx,44,7)*.7+swell(xx,0*xx,13,8)*.3)*9)*9-np.where(np.abs(X-140)<90,34,0)-np.where(np.abs(X-500)<96,40,0)+np.where(np.abs(X-312)<88,90,0); m=(yy>=t)&(yy<L+3); 
    for x,y in((110,L-74),(168,L-74),(456,L-78),(508,L-78),(562,L-78)): m&=~pointed(x,y,y+38,11)
    bricks(s,ST,LN,18,9,L+3,base=.66,var=.4,glowx=300,wide=420,m=m); s.flat(rim(~m)&(yy<L+2),LN)
    LN2=R('14304c 1c4c5c 2c6c6c 509888 88c8a8'); k=m&(swell(xx,yy,12,5)>.62); s.tone(k,.7-(yy-t)/120,LN2[:4],1.); g=m&(yy<t+4+swell(xx,0*xx,4,5)*5); s.tone(g,.9-(yy-t)/9,LN2,.9)
    for i,(x,h) in enumerate(((236,52),(404,68),(370,24),(62,70),(604,74))): 
        d=(X-x)/9; tt=L+4-h+np.floor(np.abs(np.sin(xx*.8+i))*4); m=(np.abs(d)<1)&(yy>=tt)&(yy<L+4); s.tone(m,.86-(d+1)*.36-(np.floor(X-x)%4==0)*.12,ST,.9); s.flat(m&((np.abs(d)>.9)|(yy<tt+1)),LN); b=(np.abs(d)<1.4)&(yy>=L+1)&(yy<L+8); s.tone(b,.85-(d+1.4)*.24,ST,.8); s.flat(b&((np.abs(d)>1.3)|(yy>=L+7)),LN)
    k=yy>=L+3; s.a[k]=np.clip(s.a[k]*np.array([.62,.66,.98]),0,255).astype(np.uint8); s.light(np.where(yy>L+2,np.clip(1.15-np.hypot((X-292)/86,(yy-L-34)/30),0,1)*.7,0),'c4dcfc',.26)
    s.put('prop/statue',446,L+8); s.put('prop/headstone',188,L+9); s.put('prop/headstone',206,L+12); s.put('prop/urn',338,L+8); s.tufts(120,L+3,L+13,LN2,6,5)
    return s.save('wall')
if __name__=='__main__':
    J=dict(great=great,spire=spire,vault=vault,blue=cave,wall=ruins); N=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1] else list(J)
    for n in N: J[n]()
    sheet(N,phone=len(sys.argv)>2)
