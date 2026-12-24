from kit import *
from outside import LEAF,OAK,STONE,spread
from under import *
GM='1a2a2c'; WICKS=[]
def bowl(s,x,y=L+8,c='fcb45c'):
    k=(np.abs(X-x)<8-np.clip(yy-y+20,0,6)*.7)&(yy>=y-20)&(yy<y-13); s.tone(k,.8-(X-x+8)/18,R('4c3440 8c5444 d08c50 fcd088'),.8); s.flat(rim(k),'20142c'); k=(np.abs(X-x)<2.4)&(yy>=y-13)&(yy<y-3); s.tone(k,.8-(X-x+3)/7,R('4c3440 8c5444 d08c50'),.6); s.flat((np.abs(X-x)<6)&(yy>=y-3)&(yy<y),'4c3440'); firel(s,x,y-26,58,c,.34)
def t_forest():
    """a tree older than the temple has come through the back wall, and somebody carved it a face to look at"""
    s=View('temple-forest'); s.a[:L+2]=0; P=R('1c3430 2c4c40 446c54 648c68 8cb080'); bricks(s,P[:4],GM,22,11,base=.62)
    # light from a hole in the roof, sky in it
    m=np.hypot((X-300)/92,(yy-34)/52)+(swell(xx,yy,14,4)-.5)*.3<1; s.sky(120,R('8cc8c0 b0dcc4 d8f0d0 f4fcdc'),m); s.clumps(lambda x:34+swell(x,0*x,20,3)*20+np.abs(x-300)*-.1+16,R('4f9a78 70b88c 98d4a0'),None,8,2,9,95,215,385) ; k=~m; s.a[k&(yy<100)&(xx>200)&(xx<400)]=s.a[k&(yy<100)&(xx>200)&(xx<400)]
    q=View('temple-forest'); q.a[:L+2]=0; bricks(q,P[:4],GM,22,11,base=.62); s.a[k&(yy<L-2)]=q.a[k&(yy<L-2)]; s.flat(rim(m),GM)
    # the great stone head, half in the roots
    hx0,hy=318,L-44; H1=R('38504c 587870 80a08c a8c4a4 d0e4c0'); f=(np.abs(X-hx0)<34)&(yy>hy-40)&(yy<L+2)&(np.hypot((X-hx0)/36,(yy-hy+4)/44)<1.12); s.tone(f,.72-(X-hx0+34)/68*.42+(swell(xx,yy,8,3)-.5)*.2-np.clip((yy-hy-14)/60,0,1)*.2,H1,.9); s.flat(rim(f),GM)
    b=(np.abs(X-hx0)<30)&(yy>=hy-20)&(yy<hy-14); s.tone(b,.95-(X-hx0+30)/60*.4,H1,.6); s.flat(b&(yy>=hy-15),GM)
    for d in(-1,1): e=np.hypot((X-hx0-d*14)/9,(yy-hy+8)/4.6)<1; s.tone(e,.45,H1,.6); s.flat(e&(yy>=hy-8)&(yy<hy-6),GM); s.flat(rim(e),GM); ear=(np.hypot((X-hx0-d*38)/6,(yy-hy)/14)<1); s.tone(ear,.6-d*.2,H1,.9); s.flat(rim(ear)&~f,GM)
    n=(np.abs(X-hx0)<3+(yy-hy+10)*.28)&(yy>=hy-12)&(yy<hy+10); s.tone(n,.95-(X-hx0+6)/12*.7,H1,.7); s.flat((np.abs(X-hx0)<15)&(np.abs(yy-hy-19-np.cos((X-hx0)/9)*2)<1),GM)
    s.light(np.where(f,np.clip((swell(xx,yy,9,7)-.52)*6,0,1)*np.clip(1.3-(yy-hy+44)/70,0,1),0),'5c9c54',.7)
    # roots down over everything, thick at the top
    BK=R('2c2028 4c3430 74503c a07c50 c8a870')
    for i,(x,w,l,sw) in enumerate(((236,11,L+8,9),(396,12,L+8,-10),(268,6,L+2,-12),(362,6,L+3,14),(180,7,L+4,12),(456,7,L+6,-9),(120,5,L,8),(520,6,L+2,8),(70,8,L+5,-9),(580,8,L+5,8))):
        cx=x+np.sin(yy/27+i*2)*sw*(yy/L); d=(X-cx)/(w*(1.15-yy/L*.5)+np.clip((yy-l+16)/16,0,1)**2*w*.8); m2=(np.abs(d)<1)&(yy<l); s.tone(m2,.76-(d+1)*.33+np.sin((X-cx)*1.2+yy/9)*.10,BK,.9); s.flat(m2&(np.abs(d)>1-1.3/w),'1c1420'); s.tone(m2&(d<.1)&(swell(xx,yy*.7,9,i)>.62),.7-(d+1)*.2,LEAF,.9)
    s.clumps(lambda x:-20+swell(x,0*x,44,8)*34+np.where(np.abs(x-300)<100,-40,10),OAK,'102c34',11,3,14,110)
    s.shafts([(330,17),(372,9),(410,13)],'f8fcc8',.30,.18,L+80,.62); s.clumps(lambda x:L-3-swell(x,0*x,18,3)*7+np.where(np.abs(x-318)<26,20,0),LEAF,'163c40',5,2,6,L+7); s.tufts(90,L+4,L+12,LEAF[1:],3,5)
    bowl(s,262); bowl(s,378); return s.save('temple-forest')
def t_desert():
    """a wall of gold sun, statues that sit with their hands on their knees, and the desert getting in through the roof"""
    s=View('temple-desert'); s.a[:L+2]=0; P=R('6c3c38 a06848 cc9860 ecc48c fce4b0'); LN='5c2c34'; bricks(s,P[:4],LN,26,13,base=.66,var=.22)
    cx,cy=320,L-84; r=np.hypot(X-cx,yy-cy); a=np.arctan2(yy-cy,X-cx); G1=R('a85c28 e09c38 fcd468 fff4b4')
    pl=(np.abs(X-cx)<74)&(yy>18)&(yy<L-24); s.tone(pl,.42+(swell(xx,yy,30,3)-.5)*.2,R('5c2c34 7c4038 a05c44'),.9); s.flat(rim(pl,2),'fcd468'); s.flat(rim(pl|rim(pl,2)),LN)
    ray=(r<68)&(r>30)&(np.abs(np.mod(a*16/(2*np.pi),1)-.5)<np.where(np.mod(np.floor(a*16/(2*np.pi)),2)==0,.36,.20)*(1.15-r/80))&pl; s.tone(ray,.9-(r-30)/50-(np.cos(a-.8))*.12,G1,.9); s.flat(rim(ray)&pl,'5c2030')
    d=r<29; s.tone(d,.72-((X-cx)*.4+(yy-cy)*.7)/29*.35,G1,.9); s.flat(rim(d),'5c2030'); s.flat((r<24)&(r>22.6),'a85c28')
    for q in(-1,1): e=(np.hypot((X-cx-q*9)/5.5,(yy-cy+3)/2.6)<1); s.flat(e,'7c3828'); s.flat((np.hypot(X-cx-q*9,yy-cy+3)<1.6),'fff4b4')
    s.flat((np.abs(X-cx)<9)&(np.abs(yy-cy-9+((X-cx)/9)**2*2)<1),'7c3828')
    s.light(np.clip(1.1-r/120,0,.7)*(yy<L),'fcdc84',.26)
    # little pictures cut in rows between the pillars
    for x0 in(80,190,450,560):
        for j in range(6):
            for i in range(5):
                gx,gy=x0-24+i*11,44+j*17; k=int(grain(gx,gy,5)*6); u,v=X-gx-4,yy-gy-5
                g=[np.hypot(u,v)<3,(np.abs(u)<1)&(np.abs(v)<5),(np.abs(v)<1)&(np.abs(u)<4),(np.abs(u)+np.abs(v)<4)&(np.abs(u)+np.abs(v)>2),(np.abs(np.abs(u)-2)<.8)&(np.abs(v)<4),(np.abs(v-np.sin(u*1.4)*2)<1)&(np.abs(u)<4)][k]; s.flat(g,'7c4838'); s.flat(np.roll(g,1,0)&~g&(np.roll(g,2,0)|True)&(grain(xx,yy,2)>.4),'f8d8a0')
    for x in(136,506,24,616): column(s,x,14,P,LN,0,L+6); 
    skirt(s,P,LN,L-6,13)
    for x in(136,506,24,616):
        for y,c in((36,'3c7cc0'),(42,'fcd468'),(48,'c84848')): s.flat((np.abs(X-x)<13)&(yy>=y)&(yy<y+5),c); s.flat((np.abs(X-x)<13)&(yy==y+5),LN)
    # the two who sit and wait
    for q in(-1,1):
        x=cx+q*102; F=lambda m,v=0.:(s.tone(m,.80-(X-x+16)/34*.42-np.clip((yy-L+60)/90,0,1)*.15+v,R('7c4838 b07850 d8a870 f4d4a0'),.9),s.flat(rim(m),LN))
        F((np.abs(X-x)<21)&(yy>=L-8)&(yy<L+8)); F((np.abs(X-x)<16)&(yy>=L-34)&(yy<L-8)); F((np.abs(X-x)<14)&(yy>=L-62)&(yy<L-30),.06); 
        for e in(-1,1): F((np.abs(X-x-e*14)<4)&(yy>=L-60)&(yy<L-32)); F((np.abs(X-x-e*8)<5.5)&(yy>=L-30)&(yy<L-5),.05)
        h=(np.abs(X-x)<11+np.clip((yy-L+86)/22,0,1)*5)&(yy>=L-90)&(yy<L-60); F(h); st=h&(np.abs(X-x)>7)&(np.floor(yy)%4<2); s.flat(st,'3c7cc0'); fc=(np.abs(X-x)<7)&(yy>=L-84)&(yy<L-64); s.tone(fc,.9-(X-x+7)/14*.4,R('b07850 d8a870 f4d4a0'),.7); s.flat((np.abs(np.abs(X-x)-3.2)<1.6)&(np.abs(yy-L+76)<1),'3c1c2c'); s.flat((np.abs(X-x)<2.6)&(yy==L-69),'7c3828'); s.flat((np.abs(X-x)<2)&(yy>=L-94)&(yy<L-86),'fcd468')
    # sand, in two thin streams, and what they've made so far
    for x in(76,564,262):
        s.tone((np.abs(X-x-np.sin(yy/14)*.8)<2.6+yy/160)&(yy<L-4),.7+np.sin(yy*.9)*.25,R('dca468 f4d090 fff0c0'),1.); 
        m=(yy>=L+7-24*np.exp(-((X-x)/19)**2))&(yy<L+8); s.tone(m,.80-(X-x+30)/70*.5,R('b87c50 d8a068 ecc088 fce4b4'),1.); s.flat(m&(np.roll(~m,1,0)),'fff0c8')
    s.shafts([(300,12),(486,16)],'fff0b0',.26,.35,L+80,.6); bowl(s,296); bowl(s,350); return s.save('temple-desert')
def t_sea():
    """drowned once and nearly dry again: a round window onto the inside of the sea"""
    s=View('temple-seaside'); s.a[:L+2]=0; P=R('244468 3c6c8c 5c94ac 88bcc8 bce0e0'); LN='14284c'; bricks(s,P[:4],LN,24,12,base=.60)
    def port(cx,cy,R0,fish,seed):
        r=np.hypot(X-cx,yy-cy); m=r<R0; s.tone(m,.95-(yy-cy+R0)/(2*R0)*.8+(swell(xx+yy*.5,yy*.3,16,seed)-.5)*.25,R('0c2c64 144c8c 1c78b4 34a8cc 7cdce0'),1.)
        u=X+yy*.5; s.light(np.where(m,np.clip((np.sin(u/7.5)+np.sin(u/13+2)-.8)*.7,0,1)*np.clip(1-(yy-cy+R0)/(1.5*R0),0,1),0),'ccfcf4',.4)
        for i in range(9): # weed
            x=cx-R0*.8+i*R0*.2; w=m&(np.abs(X-x-np.sin(yy/6+i)*2.4)<1.8)&(yy>cy+R0*(.35+.4*grain(i,2,seed))); s.flat(w,'1c7c74' if i%2 else '2ca484')
        for i in range(10): bx,by=cx+(grain(i,5,seed)-.5)*R0*1.5,cy+(grain(i,6,seed)-.5)*R0*1.7; b=np.hypot(X-bx,yy-by); s.flat((b<2.2)&(b>1.0)&m,'d4fcfc')
        f=(r>=R0)&(r<R0+7); s.tone(f,.75-((X-cx)*.45+(yy-cy)*.7)/R0*.35,R('8c5444 c88c50 f4cc78 fff4c4'),.9); s.flat((np.abs(r-R0)<.7)|(np.abs(r-R0-7)<.7),LN); s.flat(f&(np.hypot(np.mod(np.arctan2(yy-cy,X-cx)*R0/ (R0*np.pi/6),1)*R0*np.pi/6-R0*np.pi/12,(r-R0-3.5))<1.6),'8c5444')
    port(320,L-86,54,7,3); port(168,L-84,30,3,5); port(472,L-84,30,3,8); port(34,L-84,30,3,11); port(606,L-84,30,3,14)
    for x in(236,404,100,540): 
        column(s,x,11,P,LN,0,L+6); c=R('8c3c5c d0647c f49c9c fcd0c0')
        for j in range(3): yb=L+4-j*7; u=(X-x)*(1 if (x//4)%2 else -1); k=(np.hypot((u-4+j*2)/5,(yy-yb)/6)<1)&(yy<L+6); s.tone(k,.8-(yy-yb+6)/14*.6,c,.9); s.flat(rim(k)&(yy<L+7),'5c1c3c')
    # the last of the water, all along the wall
    k=(yy>=L-12)&(yy<L+9+np.sin(xx/27)*2.4); s.tone(k,.55+(swell(xx,yy*7,30,4)-.5)*.8,R('145088 1c78a8 3ca4c4 84d8dc'),1.); s.flat(k&(yy>=L+7+np.sin(xx/27)*2.4),'d4f8f4'); s.flat(k&(yy<L-11),'d4f8f4')
    for x in(60,136,204,436,504,580): # spouts
        m=(np.abs(X-x)<3.4)&(yy>=L-40)&(yy<L-4); s.tone(m,.6+np.sin(X*1.7+yy*.3)*.35,R('3ca4c4 84d8dc dcfcfc'),1.); h=np.hypot((X-x)/9,(yy-L+45)/8)<1; s.tone(h,.8-((X-x)+(yy-L+45))/30,P[1:],.9); s.flat(rim(h),LN); s.flat((np.abs(np.abs(X-x)-4)<1.1)&(np.abs(yy-L+47)<1.1),LN); s.flat((np.abs(X-x)<4)&(yy>=L-43)&(yy<L-39),LN); s.light(np.hypot((X-x)/11,(yy-L+4)/4)<1,'e8fcfc',.7)
    for x,y in((262,L+12),(388,L+13),(120,L+13),(526,L+12)): s.put('prop/shell',x,y)
    return s.save('temple-seaside')
def t_field():
    """a barrow: old kings of not very much, each with a shield, a seat and a great many candles"""
    s=View('temple-field'); s.a[:L+2]=0; P=R('4c3420 74542c a07c3c c8a454 ecd088'); LN='2c1c18'; bricks(s,P[:4],LN,24,12,base=.50)
    SH=[('2c4c9c','5c84dc','fce08c'),('8c2438','d44c50','fcecc4'),('1c6c4c','4cac6c','fce08c'),('5c3478','9c6cc4','fcecc4')]
    for i,x in enumerate((44,136,228,320,412,504,596)):
        big=x==320; w=34 if big else 27; top=26 if big else 50; y1=L-16; m=(np.abs(X-x)<w)&(yy<y1)&(yy>=top)&((yy>=top+w)|(np.hypot(X-x,yy-top-w)<w)); s.tone(m,.62-((X-x)/w+1)*.2-(np.clip((yy-top)/80,0,1))*.1+(swell(xx,yy,16,i)-.5)*.2,R('2c1c18 4c3420 6c4c28 8c6830'),.9); 
        e=rim(m,6)&(yy<y1); s.tone(e,.80-((X-x)/w+1)*.24-((np.floor(np.arctan2(yy-top-w,X-x)*7)%2))*.12,P[1:],.8); s.flat(rim(m|e)&(yy<y1),LN); s.flat(rim(m)&(yy<y1),LN)
        # the king: crown, beard, hands on a sword
        k=1.35 if big else 1.; f=y1; G2=R('5c4834 8c7450 bca474 e4d4a4 fcf4d0'); T=lambda q,v=0.:(s.tone(q&m,.82-(X-x+14*k)/(30*k)*.42+v,G2,.9),s.flat(rim(q&m),LN))
        T((np.abs(X-x)<(10+(yy-f+44*k)*.13)*k)&(yy>=f-44*k)&(yy<f)); 
        for q in(-1,1): T(np.hypot((X-x-q*12*k)/(6*k),(yy-f+38*k)/(9*k))<1)
        T(np.hypot((X-x)/(7.5*k),(yy-f+53*k)/(9*k))<1,.05); b=(np.abs(X-x)<(7-(yy-f+50*k)*.26)*1.0*k)&(yy>=f-49*k)&(yy<f-28*k); T(b,.1); s.flat(b&(np.floor(X-x)%3==0),'bca474'); s.flat((np.abs(np.abs(X-x)-3*k)<1.2)&(np.abs(yy-f+55*k)<1),LN)
        cr=(np.abs(X-x)<8*k)&(yy<f-58*k)&(yy>=f-(63+4*(np.abs((X-x)/(8*k)*1.5%1-.5)<.25))*k); s.tone(cr,.9-(X-x+8*k)/(16*k)*.5,R('b0742c e8b040 fce484'),.7); s.flat(rim(cr),LN)
        sw=(np.abs(X-x)<1.6*k)&(yy>=f-26*k)&(yy<f); s.flat(sw,'dce4ec'); s.flat((X-x>0)&sw,'94a4bc'); s.flat(rim(sw)&m,LN); s.flat((np.abs(X-x)<6*k)&(np.abs(yy-f+27*k)<1.4),'e8b040')
        if i<6: # a shield between each
            sx,sy=x+46,L-86; c=SH[i%4]; u,v=X-sx,yy-sy; sh=(np.abs(u)<9*np.sqrt(np.clip(1-np.clip(v,0,99)/15,0,1)))&(v>-9)&(v<15); s.tone(sh,.8-(u+9)/18*.6,R(c[0],c[1]),.7); s.flat(sh&((np.abs(u)<1.3)|(np.abs(v)<1.3)),c[2]); s.flat(rim(sh),LN)
    skirt(s,P,LN,L-17,6); skirt(s,P,LN,L-7,9)
    for i in range(44): # candles, wherever there was room
        x=int(8+grain(i,1,5)*624); y=int(L+4+grain(i,2,5)*8); h=int(4+grain(i,3,5)*7)
        s.flat((np.abs(X-x)<2)&(yy>=y-h)&(yy<y),'fcf0cc'); s.flat((X>x)&(X<x+2)&(yy>=y-h)&(yy<y),'d8bc8c'); s.flat((np.abs(X-x)<4)&(yy>=y-1)&(yy<y+1),'d8bc8c'); WICKS.append((x,y-h-1)); firel(s,x,y-h-3,26,'fcb450',.24)
    bowl(s,274,L+11); bowl(s,366,L+11); return s.save('temple-field')
def t_ward():
    """where the Wardens were made, and where the ones that weren't needed still stand"""
    s=View('temple-wardens'); s.a[:L+2]=0; P=R('1c2434 303c50 48586c 6c7c90 9cacbc'); LN='101624'; bricks(s,P[:4],LN,32,16,base=.50,var=.2)
    BL=R('143c8c 2c7cdc 6cc4fc e0f8ff'); cx,cy=320,L-84; r=np.hypot(X-cx,yy-cy); a=np.arctan2(yy-cy,X-cx)
    def cog(x,y,R0,n,p,ph=0.,hole=.4):
        q=np.hypot(X-x,yy-y); t=np.arctan2(yy-y,X-x); m=(q<R0+4*(np.abs(np.mod(t*n/(2*np.pi)+ph,1)-.5)<.24))&(q>R0*hole); s.tone(m,.68-((X-x)*.45+(yy-y)*.7)/R0*.30+(np.abs(q-R0*.75)<1.2)*-.25,p,.9); s.flat(rim(m),LN); return m
    cog(226,L-120,24,12,P[:4]); cog(414,L-54,26,12,P[:4],.3); cog(404,L-122,15,9,P[:4],.2); cog(238,L-52,17,9,P[:4],.1); cog(90,L-96,30,14,P[:4]); cog(556,L-96,30,14,P[:4],.4)
    cog(cx,cy,56,20,P,0,.74); m=r<40; s.tone(m,.95-r/44+(np.sin(a*3+r/5)*.0),BL,1.1); s.flat(rim(m),LN); 
    for k in range(8): d=np.abs(np.mod(a-k*np.pi/4+np.pi,2*np.pi)-np.pi)*r; q=(d<2.2)&(r>12)&(r<42); s.flat(q,'303c50'); s.flat((d>=2.2)&(d<3)&(r>12)&(r<41),LN)
    s.flat((r<13)&(r>11),LN); s.flat((r>=11.9)&(r<14),'6c7c90'); s.flat(r<8,'f4fcff'); s.light(np.clip(1.2-r/130,0,.85)*(yy<L),'5cb4fc',.30)
    # pipes of light, running from the heart of it
    for pts in(((320,L-28),(320,L-14),(190,L-14),(190,40)),((320,L-14),(450,L-14),(450,40)),((190,L-60),(130,L-60),(130,30)),((450,L-60),(512,L-60),(512,30))):
        for (x0,y0),(x1,y1) in zip(pts,pts[1:]): 
            k=(X>min(x0,x1)-2)&(X<max(x0,x1)+2)&(yy>=min(y0,y1)-2)&(yy<max(y0,y1)+2); s.flat(rim(k,2),'303c50'); s.flat(rim(k,3)&~rim(k,2),LN); s.tone(k,.55+np.sin((xx+yy)/9)*.4,BL,1.)
    # the ones still standing in their places, eyes out
    for x,z,nm in((160,1,0),(480,1,1),(262,.0,2),(378,.0,2),(60,1,1),(586,1,0)):
        if z: 
            w=22; m=(np.abs(X-x)<w)&(yy<L-14)&(yy>=L-88)&((yy>=L-88+w)|(np.hypot(X-x,yy-L+88-w)<w)); s.tone(m,.35-(X-x)/w*.12,R('0c1220 161e30 222c40'),.9); e=rim(m,4)&(yy<L-10); s.tone(e,.75-(X-x+w)/(2*w)*.4,P,.8); s.flat(rim(m|e)&(yy<L-9),LN)
            D=R('283448 3c4c60 5c6c80 8494a4'); F=lambda q,v=0.:(s.tone(q,.78-(X-x+14)/30*.45+v,D,.9),s.flat(rim(q),LN)); 
            for d in(-1,1): F(np.hypot((X-x-d*15)/5,(yy-L+46)/11)<1); F((np.abs(X-x-d*7)<5)&(yy>=L-24)&(yy<L-14))
            F(np.hypot((X-x)/14,(yy-L+40)/19)<1); F(np.hypot((X-x)/10,(yy-L+64)/9)<1,.04); s.flat((np.abs(X-x)<8)&(np.abs(yy-L+64)<2.4),'0c1220'); c=np.hypot(X-x,yy-L+44); s.flat(c<5,'101c3c'); s.flat((c<5)&(c>3.8),'48586c')
            if nm==1: s.flat((np.abs(np.abs(X-x)-3.4)<1.6)&(np.abs(yy-L+64)<1),'7c2030')
    skirt(s,P,LN,L-6,9)
    for x in(190,450,320): k=(np.abs(X-x)<40)&(yy>=L-2)&(yy<L); s.light(np.where(yy>L+2,np.clip(1-np.hypot((X-x)/70,(yy-L-8)/26),0,1)*.7,0),'5cb4fc',.24)
    return s.save('temple-wardens')
if __name__=='__main__':
    J={'temple-forest':t_forest,'temple-desert':t_desert,'temple-seaside':t_sea,'temple-field':t_field,'temple-wardens':t_ward}; N=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1] else list(J)
    for n in N: J[n]()
    print(WICKS); sheet(N+(['wall'] if len(N)>4 else []),phone=len(sys.argv)>2)
