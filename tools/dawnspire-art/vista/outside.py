from kit import *
import sys
# leaves and stone in the map's own colours, and the same further off, paler and bluer
LEAF=R('1c4a48 2a6a50 459054 72b860 a4d874'); LF=R('4f8f86 68a892 86c0a0 a6d6b0'); LFF=R('7db2bc 92c4c4 aad6cc')
OAK=R('163a40 1f5048 2f6c4c 4a8c54'); STONE=R('4c5470 6c7894 909cb4 b8c4d0 dce4e4'); INK='1c2438'
def spread(a,b,n,seed,j=.5): return [a+(b-a)*(i+.5+(grain(i,7,seed)-.5)*j)/n for i in range(n)]
def forest():
    s=View('arches'); s.skyed(L,R('6fb0a4 92c8b0 b8dfc0 dcf0cc f4fadc'))
    # far trunks standing in mist, row before row
    for row,(p,pl,tw,n,sd) in enumerate([(LFF,LFF,3,34,1),(LF,LF,5,22,2),(R('2f6c64 40846c 5aa078'),R('2c5054 3c6860 548470'),8,13,3)]):
        base=L-10+row*5
        for i,x in enumerate(spread(-10,W+10,n,sd,.9)):
            w=tw*(.7+grain(i,3,sd)*.7); d=(xx+.5-x-np.sin(yy/38+i)*1.6)/w; m=(np.abs(d)<1+np.clip((yy-base+14)/14,0,1)**2*.8)&(yy<base+3); s.tone(m,.8-(d+1)*.4,pl,.9)
        s.clumps(lambda x,r=row:base-6-swell(x,0*x,26,sd+4)*12,p,None,5+row*2,2,sd+9,base+6)
        s.clumps(lambda x,r=row:-14+swell(x,0*x,40,sd+6)*26-row*4,p,None,12+row*3,4-row,sd+20,L-30)
        s.mist(base-4,34-row*6,'eef8dc',.5,.62-row*.14,sd)
    # a mossy old statue and tumbled ruins off to the sides, never in the middle
    for x,h,w in((232,58,9),(258,34,9),(452,46,9),(424,22,10)):
        d=(xx+.5-x)/w; t=L-h+np.floor(np.abs(np.sin(xx*.9+x))*3); m=(np.abs(d)<1)&(yy>=t)&(yy<L+4); s.tone(m,.78-(d+1)*.32+((np.floor(xx-x)%4==0)*-.14),STONE,.9); e=m&((np.abs(d)>1-1/w)|(yy<t+1)); s.flat(e,INK); cap=(np.abs(d)<1.3)&(yy>=L-1)&(yy<L+5); s.tone(cap,.8-(yy-L)*.12,STONE,.8); s.flat(cap&((np.abs(d)>1.2)|(yy>=L+4)),INK)
        k=m&(swell(xx,yy,7,x)>.40+(L-yy)/h*.36); s.tone(k,.7-(d+1)*.25,LEAF[1:],1.)
    # near trees, big enough that only their feet and a bough fit
    for i,(x,w,fl) in enumerate(((150,17,1),(500,20,-1),(338,12,1),(40,18,1),(606,19,-1))):
        ft=L+6 if w>13 else L-1; g=np.clip((yy-ft+30)/30,0,1)**2; d=(xx+.5-x-np.sin(yy/50+i*2)*4)/(w*(1+g*.9)); m=(np.abs(d)<1)&(yy<ft+np.cos(d*7)*2); BK=R('241c2c 3c2c34 5c4440 80604c a48460'); bark=np.sin((xx-x)*1.1+swell(xx,yy,14,i)*9)*.16
        s.tone(m,.74-(d+1)*.33+bark,BK,.9); s.flat(m&(np.abs(d)>1-1.2/w),'1c1828'); k=m&(swell(xx,yy*.6,11,i+3)>.60)&(d<.4); s.tone(k,.75-(d+1)*.3,LEAF,1.)
    s.clumps(lambda x:-34+swell(x,0*x,60,41)*46+18*np.cos((x-320)/320*3.1)*-1,OAK,'102c34',15,4,31,130)
    # ferns and roots where wood meets grass
    s.clumps(lambda x:L-7-swell(x,0*x,22,12)*9,LEAF,'163c40',6,2,17,L+9,lit=-.02)
    s.tufts(170,L+4,L+16,LEAF[1:],4,5); s.mist(L-2,16,'f0f8dc',.4,.5,8)
    return s.save('arches')
def field():
    s=View('barley'); s.sky(L-20)
    s.cloud(300,92,150,3); s.cloud(500,70,120,4); s.cloud(120,80,130,6); s.cloud(400,118,70,8)
    s.ridge(lambda x:L-54-np.sin(x/70+1)*9-swell(x,0*x,50,2)*10,R('7aa4c4 8cb8cc a4ccd4'),k=.9)
    s.ridge(lambda x:L-38-np.sin(x/52+3)*7-swell(x,0*x,34,4)*5,R('6cac88 88c490 a8d898'),'bce4a4')
    s.clumps(lambda x:L-42-np.sin(x/52+3)*7,R('3c8468 54a070 78bc7c'),None,4,1,5,step=3.4)
    # the mill on its rise, sails turned at run time stand still here
    r=lambda x:L-24-np.sin(x/62+4.6)*8; s.ridge(r,R('98b048 bcc858 dcdc74 f0ec98'),'f8f4b4',v=.8-(yy-r(xx))/70+np.sin((yy-r(xx))*1.3+np.sin(xx/40)*2)*.16)
    mx,my=326,float(r(np.array(326.))); d=(xx+.5-mx)/(9+(yy-my+44)*.12); m=(np.abs(d)<1)&(yy>my-44)&(yy<my+3); s.tone(m,.8-(d+1)*.34,R('a07858 ccac84 ecd8b0 fcf4d8'),.9); s.flat(m&(np.abs(d)>.9),'4c3440'); c=(np.abs(xx+.5-mx)<(yy-my+58)*.85)&(yy>my-58)&(yy<=my-44); s.tone(c,.8-((xx-mx)/12+1)*.35,R('7c2c38 b04440 dc6c50'),.9); s.flat((np.abs(xx+.5-mx)<13)&(np.floor(yy)==np.floor(my-43)),'4c3440'); s.flat((np.abs(xx-mx)<2)&(yy>my-26)&(yy<my-19),'4c3440')
    # a farm with its own tree, then the standing corn, row after row, tall enough to hide in
    s.put('prop/house-red',236,L-15,to='c8dcc0',k=.10); s.tree(282,L-14,44,LEAF,'1c4448',seed=3); s.tree(196,L-14,34,LEAF,'1c4448',seed=5); s.tree(560,L-16,46,LEAF,'1c4448',seed=9); s.tree(92,L-14,48,LEAF,'1c4448',seed=11); s.put('prop/haystack',378,L-9); s.put('prop/haystack',400,L-6); s.put('prop/haystack',470,L-8); s.put('prop/scarecrow',500,L-4) if 'prop/scarecrow' in s.atlas else 0
    CORN=R('8c6428 b48834 d8b048 f4d468 fcf0a0')
    for q in range(5):
        y0=L-15+q*5
        for x in range(0,W):
            t=y0+math.sin(x/33+q*1.7)*1.6-grain(x,q,31)*4; lean=0; n=int(L+9-t) if q==4 else 10
            for j in range(n):
                y=int(t+j); v=.86-j/11-(q%2)*.06+(grain(x>>1,q,8)-.5)*.35
                if y<H: s.a[y,x]=CORN[int(np.clip(v*5+(B[y%4,x%4]-.5),0,4))]
    s.tufts(150,L+8,L+15,CORN[1:],7,6); s.tufts(60,L+10,L+20,LEAF[1:],8,4)
    return s.save('barley')
RED=R('7c3048 a84c50 d07458 f0a470 fcd098'); SAND=R('b87c50 d8a068 ecc088 f8dca8 fff0c8')
def desert():
    s=View('dunes'); s.sky(L-10,R('4f9ad6 7cbce4 b4dcec e4ecdc fcecc0')); 
    def mesa(x,w,h,p,line,base,sd):
        e=np.abs(xx-x)-w/2-((yy-(base-h))*.16)-(swell(yy,0*yy+sd,9,sd)-.5)*7-np.floor((yy-base)/11)%2*2; t=base-h+np.floor(swell(xx,0*xx,13,sd)*5); m=(e<0)&(yy>=t)&(yy<base+8); lay=np.sin((yy+swell(xx,0*yy,40,sd)*5)*.62)*.13; s.tone(m,.74-((xx-x)/w+.5)*.55+lay-(swell(xx,yy*.3,7,sd)-.5)*.5,p,.9); s.flat(m&((e>-1)|(yy<t+1)),line)
    FAR=R('b07c9c d09cA4 ecbcac'.lower())
    for x,w,h in((60,80,46),(170,46,34),(372,60,42),(560,90,52)): mesa(x,w,h,FAR,'b07c9c',L-14,int(x))
    # the great arch of rock, and the bones of a town going under the sand
    mesa(452,92,92,RED,'5c2440',L-6,7); mesa(196,36,64,RED,'5c2440',L-6,9)
    mesa(414,26,64,RED,'5c2440',L-4,17)
    for i,(x,y,h) in enumerate(((300,L-4,34),(322,L-6,22),(346,L-5,40))): # broken columns
        d=(xx+.5-x)/5; t=y-h+np.floor(np.abs(np.sin(xx*1.3+i))*3); m=(np.abs(d)<1)&(yy>=t)&(yy<y+4); s.tone(m,.8-(d+1)*.33-(np.floor(xx)%3==0)*.08,R('9c6450 cc9468 ecc490 fce8bc'),.8); s.flat(m&(np.abs(d)>.8),'6c3c44'); s.flat((np.abs(d)<1.45)&(yy>=t.min()-2)&(yy<t.min())&(i!=1),'6c3c44')
    # dunes, one lean, a crisp crest and shade running out behind it
    for k,(b,tl,ln,sd) in enumerate(((L-14,13,64,1.2),(L-5,10,46,4.4),(L+6,9,58,2.4))):
        f=lambda x,b=b,tl=tl,ln=ln,sd=sd:b-(1-np.abs(np.sin(x/ln+sd)))**1.5*tl-np.sin(x/ln*.5+sd)*3
        t=f(xx); m=(yy>=np.floor(t))&(yy<L+14); lee=np.sin((xx+(yy-t)*2.2)/ln*2+sd*2)>0; dd=yy-t; s.tone(m,np.where(lee,.80-dd/80,.40+dd/60)+np.sin(dd*1.1+np.sin(xx/19)*1.4)*.05,SAND,.9); s.flat(m&(dd<1),'fff8dc')
    fade=(yy>=L+4)&(yy<L+26); keepg=View('dunes').a; k=fade&(((yy-L-4)/22)>B); s.a[k]=keepg[k]; s.a[yy>=L+26]=keepg[yy>=L+26]
    for x,y,w in((262,L+7,34),(120,L+8,26)): # a pool that shouldn't be there
        r=np.hypot((xx+.5-x)/w,(yy-y)/5.2); s.flat(r<1.12,'c8905c'); s.tone(r<1,.3+(yy-y+5)/11*.6+(swell(xx,yy*6,18,3)-.5)*.5,R('2468a4 3c98c8 74ccdc c4f0ec'),1.); s.clumps(lambda q,x=x,w=w:0*q+L-1,LEAF[1:],'1c4448',3,1,int(x),L+6,x-w,x-w+20); s.clumps(lambda q:0*q+L-1,LEAF[1:],'1c4448',3,1,int(x)+1,L+6,x+w-16,x+w)
    s.put('prop/palm',232,L+5); s.put('prop/palm',292,L+4,flip=True); s.put('prop/palm',104,L+6); s.put('prop/bigrock',498,L+6); s.put('prop/tree-dead',532,L+6)
    return s.save('dunes')
SEA=R('1c5c9c 2878b8 3c98cc 5cb8d8 8cd8e4')
def shore():
    s=View('shore'); z=L-52; s.sky(z)
    s.cloud(380,120,170,5); s.cloud(210,104,110,9); s.cloud(540,92,150,2); s.cloud(60,112,140,3); s.cloud(300,132,60,12)
    # an island with a light on it, a cliff the other side, a ship going by
    s.ridge(lambda x:z+20-26*np.exp(-((x-250)/38)**2)-swell(x,0*x,14,3)*3,R('6c98b4 84b0c0 a0c8cc'),k=.9,to=z)
    s.tone((yy>=z)&(yy<L+6),1-((yy-z)/60)**.8*.95+(swell(xx,yy*6,40,4)-.5)*.35,SEA,1.); s.flat(np.floor(yy)==z,'c8f0f0')
    for i in range(420):
        y=int(z+2+grain(i,1,6)**.8*54); n=int(2+(y-z)/58*9); x=int(grain(i,2,6)*W); s.a[y,x:x+n]=hx('b4ecec' if i%3 else 'f4ffff')
    lx=258; m=(np.abs(xx+.5-lx)<3)&(yy>z-28)&(yy<z-4); s.tone(m,.8-(xx-lx+3)/8,R('b8c8d4 e0e8ec ffffff'),.6); s.flat(m&(np.floor(yy/5)%2==0),'d8605c'); s.flat((np.abs(xx+.5-lx)<4)&(yy>z-34)&(yy<=z-29),'fce48c'); s.flat((np.abs(xx+.5-lx)<(yy-z+39))&(yy>z-39)&(yy<=z-34),'a43c48')
    s.put('prop/boat-sail',352,z+15,k=.12,to='c8e8f0'); s.put('prop/boat-sail',90,z+12,k=.2,to='c8e8f0')
    for x0,w,h,sd in((560,120,92,5),(92,100,62,8)): # headlands
        e=np.abs(xx-x0)-w/2-(swell(yy,0*yy,8,sd)-.5)*10-(yy-L)*.12; t=L-6-h+((xx-x0)/w)**2*50+np.floor(swell(xx,0*xx,12,sd)*6); m=(e<0)&(yy>=t)&(yy<L-2); s.tone(m,.72-((xx-x0)/w+.5)*.4-(swell(xx,yy*.25,6,sd)-.5)*.7,R('6c5870 947c84 c4a894 ecd8b4'),.9); s.flat(m&(e>-1),'4c4058'); g=m&(yy<t+6+swell(xx,0*xx,5,sd)*5); s.tone(g,.9-(yy-t)/11,LEAF,.9)
    # the tide coming in over the sand, foam on the edge of it
    G=View('shore').a; sh=lambda x:L-2+np.sin(x/40+1)*5+np.sin(x/17)*1.6; d=yy-sh(xx); k=d>=0; s.a[k]=G[k]; s.mix(k&(d<9)&(1-d/9>B),'b88858',.42); s.flat((d>=-3)&(d<0),'ffffff'); s.flat((d>=-5)&(d<-3),'a8e4e8'); f2=yy-(sh(xx)-13-np.sin(xx/23)*2); s.flat((f2>=0)&(f2<1.3)&(np.sin(xx/9+2)>-.5),'e8fcfc')
    s.put('prop/palm',160,L+2); s.put('prop/palm',484,L+4,flip=True); s.put('prop/palm',520,L+9); s.put('prop/bigrock',118,L+8); s.put('prop/shell',352,L+13); s.put('prop/lobster-pot',214,L+10)
    return s.save('shore')
def garden():
    s=View('hedges'); s.sky(L-30); s.cloud(210,110,130,3); s.cloud(420,86,150,7); s.cloud(560,104,110,4); s.cloud(60,96,110,9)
    s.ridge(lambda x:L-50-np.sin(x/60+2)*8,R('84b4c8 9cc8d0 b4dcd8'),k=.9)
    # home, up the hill: grey brick and blue roofs
    CS=R('5c6888 808cac a8b4cc d0d8e4 f0f4f4'); CR=R('24389c 3c58c8 6c8cec 9cb8fc'); cx,b=330,L-34
    s.ridge(lambda x:b+16-26*np.exp(-((x-cx)/90)**2),R('5c9c6c 7cb878 a0d088'),'b8e49c')
    def tower(x,w,h):
        y0=b-h; m=(np.abs(xx+.5-x)<w)&(yy>=y0)&(yy<b+6); seam=(np.floor(yy)%4==3)|((np.floor(xx+(np.floor(yy/4)%2)*3))%6==0); s.tone(m,.82-((xx-x)/w+1)*.32-seam*.10,CS,.7); s.flat(m&(np.abs(xx+.5-x)>w-1),'3c4468'); t=np.floor(xx-x)%4<2; s.tone((np.abs(xx+.5-x)<w+1.5)&(yy>=y0-3)&(yy<y0+2)&((yy>=y0)|t),.8-((xx-x)/w+1)*.3,CS,.6)
        return y0
    def roof(x,y,w,h): m=(yy>=y-h)&(yy<y)&(np.abs(xx+.5-x)<(yy-y+h)/h*w+.6); s.tone(m,.85-((xx-x)/w+1)*.38,CR,.8); s.flat(m&(yy>=y-1),'18246c'); s.flat((np.floor(xx)==x)&(yy>y-h-7)&(yy<=y-h),'3c4468'); s.flat((xx>x)&(xx<x+6)&(yy>y-h-7)&(yy<y-h-3),'dc4c48')
    tower(cx,40,26); 
    for x,w,h,r in((cx-40,8,40,16),(cx+40,8,40,16),(cx-18,7,48,15),(cx+20,7,54,15),(cx,9,66,20)): roof(x,tower(x,w,h)-3,w+3,r)
    for x,y in((cx,b-50),(cx-40,b-26),(cx+40,b-26),(cx-18,b-34),(cx+20,b-40),(cx-26,b-12),(cx+28,b-12),(cx,b-12)): s.flat((np.abs(xx+.5-x)<1.2)&(yy>=y)&(yy<y+5),'2c3460')
    # the garden falls away towards you: clipped hedges in tiers, roses, fountains
    s.clumps(lambda x:L-34-swell(x,0*x,30,3)*8+22*np.exp(-((x-cx)/60)**2),R('3c8468 54a070 7cc080 a4d88c'),'2c6458',6,2,5,L-14)
    HG=R('1f5c48 2f7a4c 4c9c50 78c060 a8dc78')
    def hedge(y0,y1,seed,gap=None):
        t=y0+(np.floor(xx/2)%2)*0; m=(yy>=t)&(yy<y1); 
        if gap: m&=np.abs(xx-gap[0])>gap[1]
        top=yy<t+(y1-y0)*.34; s.tone(m,np.where(top,.86,.46)+(swell(xx,yy,3,seed)-.5)*.5-(yy-t)/(y1-y0)*.16,HG,.8); s.flat(m&((np.floor(yy)==y0)|(np.floor(yy)==y1-1)),'163c40'); return m
    hedge(L-22,L-13,3); 
    for i,x in enumerate(spread(0,W,21,4,.2)): s.ball(x,L-24,5,5,HG,'163c40',seed=i)
    h=hedge(L-10,L+6,5); 
    for i in range(210): # roses in the near one
        x=int(grain(i,1,9)*W); y=int(L-8+grain(i,2,9)*11); c=[('e84c5c','fc9c9c'),('fcf4f0','ffffff'),('f088a8','fcc4d0')][int(grain(x//46,3,9)*3)]
        if x<W-2 and (x//46)%2==0: s.a[y:y+2,x:x+2]=hx(c[0]); s.a[y,x]=hx(c[1])
    s.put('prop/fountain',246,L+9); s.put('prop/fountain',456,L+9)
    for i,x in enumerate((186,300,352,498,580,80,30)): s.put('prop/topiary' if i%3 else 'prop/topiary-knight',x,L+9)
    s.tufts(120,L+8,L+16,HG[1:],7,4)
    return s.save('hedges')
def lasthill():
    """the bare hill, on the way home: the tower's lit behind you, and something big enough to stand in front of the moon"""
    s=View('barley'); S=R('070a24 101440 1e1e5c 3a2c78 6c3c84 a8506c dc7850'); s.skyed(L,S)
    for i in range(300):
        x,y=int(grain(i,1,5)*W),int(grain(i,2,5)**1.4*120); s.a[y,x]=(255,255,255) if i%4==0 else (150,160,232)
        if i%23==0 and 0<x<W-1 and y: 
            for a,b in((1,0),(-1,0),(0,1),(0,-1)): s.a[y+b,x+a]=(110,120,210)
    mx,my=374,L-76; d=np.hypot(xx-mx,yy-my)
    for r,c,al in((150,'c8607c',.55),(116,'e88a68',.6),(84,'fcc48c',.6)): s.light(np.clip(1-(d-46)/(r-46),0,1)*(d>46)*al,c,.5)
    m=d<48; s.tone(m,.96-((xx-mx)*.4+(yy-my)*.7)/48*.24+(swell(xx,yy,15,4)-.5)*.16,R('f0a878 fcd098 fff0c8 fffbe8'),.8)
    for a,b,c in((-16,-10,10),(14,6,12),(-6,20,7),(20,-20,6),(-28,8,5),(4,-30,5)): k=np.hypot(xx-mx-a,yy-my-b)<c; s.tone(k,.45-((xx-mx-a)*.4+(yy-my-b)*.7)/c*-.2,R('e09870 f0b888 fcd8a8'),.8)
    for cy,cx,w_ in((L-110,300,90),(L-92,410,120),(L-60,250,130),(L-46,440,110)): # thin cloud across it
        v=1-np.abs(yy-cy-np.sin(xx/26)*2)/(4-np.clip(np.abs(xx-cx)/w_,0,1)*4+.01); s.light(np.where(np.abs(xx-cx)<w_,np.clip(v,0,1)*1.3,0),'4c2c68',.8)
    f1=lambda x:L-30-np.sin(x/58+1)*11-np.sin(x/19)*3; s.ridge(f1,R('241c4c 34285c 4c3468'),'8c5080',k=.9)
    # Dawnspire, lit, a long way back now
    tx,ty=246,L-44; rays=np.arctan2(yy-(ty-24),xx-tx); q=np.hypot(xx-tx,yy-ty+24); s.light(np.where((yy<L-26)&(np.cos(rays*9+.6)>.55),np.clip(1-q/120,0,1)*.65,0),'fce8a0',.5); s.light(np.clip(1-q/40,0,1)*.9*(yy<L-24),'fcd49c',.6)
    s.flat((np.abs(xx+.5-tx)<3.4)&(yy>ty-20)&(yy<ty+16),'141030'); s.flat((np.abs(xx+.5-tx)<4.6)&(yy>=ty-27)&(yy<=ty-20),'141030'); s.flat((np.abs(xx+.5-tx)<3)&(yy>=ty-26)&(yy<ty-21),'fffbe0'); s.flat((np.abs(xx+.5-tx)<(yy-ty+38)*.5)&(yy>ty-38)&(yy<ty-26),'1c2470'); 
    f2=lambda x:L-10-np.sin(x/46+2.4)*9-np.sin(x/15)*1.5; s.ridge(f2,R('120e30 1c1640 2a2052'),'5c3c78',k=.9)
    for x,h in((206,26),(212,19),(438,30),(446,22),(452,16),(140,24),(560,28)): s.flat((np.abs(xx+.5-x)<(yy-(f2(x)-h))*.26)&(yy>f2(x)-h)&(yy<f2(x)+4),'120e30')
    G=View('barley').a.astype(float); k=yy>=L+1; N_=np.clip(G*np.array([.34,.33,.62]),0,255); s.a[k]=N_[k].astype(np.uint8)
    s.light(np.where(k,np.clip(1.1-np.hypot((xx-mx)/110,(yy-L-10)/46),0,1)*.8,0),'fc9c78',.22)
    s.tufts(260,L+1,L+7,R('0c0a26 1c1640 3a2c60 8c5080'),7,6); s.tufts(90,L+16,H-4,R('141238 2a2458 4c3c78'),9,4)
    s.put('prop/tree-dead',476,L+6,to='140f30',k=.72); s.put('prop/headstone',300,L+8,to='1c1640',k=.6) if 0 else None
    return s.save('hill')
if __name__=='__main__':
    J=dict(arches=forest,barley=field,dunes=desert,shore=shore,hedges=garden,hill=lasthill); N=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1] else list(J)
    for n in N: J[n]()
    sheet(N,phone=len(sys.argv)>2)
