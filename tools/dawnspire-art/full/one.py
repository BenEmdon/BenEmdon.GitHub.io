from kit import *
LX,LY=240,186 # the middle of the lens
TX,TY=205,224 # the torch's flame stands here
TORCH=1
def sky():
    s=pane(); xx,yy=s.xx,s.yy; s.tone(yy<H,np.clip(yy/300,0,1),['070824','0c1036','121a4a','1a2660','263678','3a4c94'],1.); s.stars(260,280,seed=8)
    R=random.Random(4)
    for i in range(16): x,y=R.uniform(0,W),R.uniform(20,230); [s.dot(int(x+a),int(y+b),'c8d4ff') for a,b in((0,0),(1,0),(-1,0),(0,1),(0,-1))]; s.dot(int(x),int(y),'ffffff')
    # a band of stars, thick in the middle
    d=np.abs((yy-150)+(xx-240)*.42)/60; k=(1-d)*(.20+.55*vnoise(xx/26,yy/17,9))*.75>s.B; s.mixdots(k&(yy<300),'4c5cb0',.42)
    for i in range(300): x=R.uniform(0,W); y=150-(x-240)*.42+R.gauss(0,20); s.dot(int(x),int(y),('8ca0e8','c8d4ff','6478c8')[i%3])
    s.glow(155,128,54,'34449c',.55); s.glow(155,128,33,'5468bc',.6); m=ellm(s,155,128,15,15); u=(xx-155+(yy-128)*.8)/21; s.tone(m,np.clip(.72-u*.35+(vnoise(xx/7,yy/6,3)-.5)*.35,0,1),['98a8dc','c4d0f4','ecf0ff','ffffff'],.9)
    # clouds low down, and the hills under them
    for cx,cy,w,h,sd in((60,232,100,15,3),(236,252,130,13,8),(420,226,110,17,5)):
        r=random.Random(sd); m=np.zeros((H,W),bool)
        for i in range(11): x=cx+r.uniform(-.5,.5)*w; q=h*r.uniform(.5,1)*(1-abs(x-cx)/w); m|=ellm(s,x,cy-q*.3,q*1.9,q)
        m&=yy<cy+4; s.tone(m,np.clip((cy+4-yy)/h*.55+.3*vnoise(xx/11,yy/5,sd),0,1),['1c2866','2c3c80','44569c','7084c4'])
    for y0,sd,c in((272,1,['182458','1c2c64','24387c']),(286,7,['101a44','142050','1a2a60'])): f=y0+7*np.sin(xx*.021+sd)+4*np.sin(xx*.05+sd*2); s.tone(yy>f,np.clip(.8-(yy-f)/24,0,1),c)
    for x,y in((52,282),(61,284),(181,287),(402,281),(411,283),(300,286)): s.a[y:y+2,x:x+2]=(*hx('f0b058'),255)
    return s
def room():
    s=pane(); xx,yy=s.xx,s.yy; BR=['241826','4c3034','84583a','bc8c48','ecc878']
    lit=lambda r: np.clip(1-np.hypot(xx-TX,(yy-TY)*.95)/r,0,1)
    sill=292-10*((xx-240)/240)**2
    # posts of the windows, bending round, with a pointed arch over each window
    P=[240+240*math.sin(a) for a in(-1.4,-1.02,-.64,-.27,.27,.64,1.02,1.4)]; wd=[5+abs(p-240)/52 for p in P]; W0=np.full((H,W),False)
    for i,(p,q) in enumerate(zip(P,wd)):
        m=(np.abs(xx+.5-p)<q)&(yy<sill)&(yy>40); u=(xx+.5-p)/q; s.tone(m,np.clip(.34-u*.26*(1 if p>240 else -1)+(np.abs(u)<.3)*.10+lit(150)*.35,0,1),['0c1030','1c2656','303e7c','4c5ca0','8494cc']); e=m&(np.abs(xx+.5-p)>q-1.2); s.a[e]=(*hx('080a20'),255)
        for y in(66,206): k=(np.abs(xx+.5-p)<q+3)&(np.abs(yy-y)<4); s.tone(k,np.clip(.7-(yy-y+4)/10+lit(150)*.3,0,1),['0c1030','303e7c','5c6cac','98a8d8']); e=k&((np.abs(yy-y)>=3)|(np.abs(xx+.5-p)>q+2)); s.a[e]=(*hx('080a20'),255)
    for i in range(len(P)-1):
        a,b=P[i]+wd[i],P[i+1]-wd[i+1]; c=(a+b)/2; w=(b-a)/2+1; hgt=min(46,w*1.3+10); y0=74; t=np.clip(np.abs(xx+.5-c)/w,0,1); arc=y0-14+hgt*(1-np.sqrt(np.clip(1-(1-t)**2*0-(t)**1.7,0,1)))*1. ; m=(np.abs(xx+.5-c)<w)&(yy<arc)&(yy>40); s.tone(m,np.clip(.22+(vnoise(xx/7,yy/7,i)-.5)*.2+lit(170)*.3,0,1),['0c1030','161e48','222c60','34427c']); e=m&(yy>arc-2.4); s.a[e]=(*hx('5c6cac'),255); e=m&(yy>arc-1.2); s.a[e]=(*hx('0c1030'),255)
        # lead across the glass
        for y in(150,): k=(np.abs(xx+.5-c)<w)&(np.abs(yy-y+4*((xx-240)/240)**2)<1.2); s.a[k]=(*hx('1c2656'),255)
        k=(np.abs(xx+.5-c)<1.2)&(yy>=arc)&(yy<sill); s.a[k]=(*hx('1c2656'),255)
    # the roof, going up into the dark: beams, and boards between
    C=(240,-150); d=np.hypot((xx-C[0])*.62,yy-C[1]); rf=d<206; a=np.arctan2(yy-C[1],(xx-C[0])*.62); f=(a*9.5)%1; n=np.floor(a*9.5); bd=np.floor((d+n*5)/11)
    s.tone(rf,np.clip(.30+(vnoise(n*2.3,bd*1.7,5)-.5)*.34+(d-120)/200*.3+lit(230)*.2,0,1),['090c26','121838','1e2850','2c386c','44548c']); s.a[rf&((d+n*5)%11<1)]=(*hx('0a0e28'),255)
    k=rf&(np.abs(f-.5)<.13); s.tone(k,np.clip(.55-(f-.5)*3+lit(230)*.3,0,1),['121838','2c386c','4c5c98','7c8cc4']); k=rf&(np.abs(np.abs(f-.5)-.14)<.018); s.a[k]=(*hx('070a1e'),255)
    for r0,r1,p in((206,216,['1c2656','3c4c88','6474b0','a4b4e0']),(216,219,['080a20']*3)): k=(d>=r0)&(d<r1); s.tone(k,np.clip(1-(d-r0)/(r1-r0)+lit(200)*.2,0,1),p,.8)
    for q in range(-9,10): x=C[0]+math.sin(q*.17)*211/.62; y=C[1]+math.cos(q*.17)*211; s.ball(x,y,2.6,2.6,pal('141a40','6474b0','b4c4f0'))
    # sill and floor
    m=(yy>=sill)&(yy<sill+14); s.tone(m,np.clip(.95-(yy-sill)/15+lit(130)*.4-(yy-sill>9)*.2,0,1),['10163c','242e62','3c4a84','6474b0','a8b8e4']); s.a[m&((yy<sill+1)|(yy>=sill+13))]=(*hx('080a20'),255)
    fl=yy>=sill+14; X,Y=(xx-240)*.40,(yy-300)*1.; R_=np.hypot(X,Y+2); ring=np.floor(R_/15); an=np.arctan2(Y+2,X)*(ring*1.5+4); st=np.floor(an); L=lit(205)
    s.tone(fl,np.clip(.20+(vnoise(ring*3.1,st*1.3,6)-.5)*.30+L**1.1*1.15,0,1),['0a0e28','141c40','242e5c','443c68','745070','b47860','ecb070','ffe0a0'],1.); seam=(R_%15<1.3)|((an%1)<.055); s.a[fl&seam,:3]=(s.a[fl&seam,:3]*.5).astype(np.uint8); hi=fl&~seam&((R_%15>1.3)&(R_%15<2.6)); s.mixdots(hi,'a0a8d8',.16)
    # window light on the floor, in long pale strips
    for i in(1,2,4,5): c=(P[i]+P[i+1])/2; x0=240+(c-240)*.9; k=fl&(np.abs((xx-x0)-(yy-300)*(.55 if c<240 else .55))<16+(yy-300)*.1)&(.42*(1-(yy-300)/120)>s.B); s.mixdots(k,'5c74c8',.34)
    return s
def lamp():
    """the great lamp: a lens in rings, in a brass cage. Dead, but it gives back whatever's in front of it"""
    s=pane(); xx,yy=s.xx,s.yy; BR=['1c1424','3c2832','6c4838','a87840','dcb060','ffe8a0']; dx=xx+.5-LX
    tl=lambda x,y,r: np.clip(1-np.hypot(xx-x,yy-y)/r,0,1); T=tl(TX,TY,150)
    s.a[(((xx-LX)/98)**2+((yy-330)/17)**2<1)&(s.B<.8)]=(*hx('060818'),255)
    def drum(y0,y1,w0,w1,k=0,p=BR,bow=5):
        yb=yy-bow*np.sqrt(np.clip(1-(dx/np.maximum(w0,w1))**2,0,1)); t=np.clip((yb-y0)/max(1,(y1-y0)),0,1); w=w0+(w1-w0)*t; m=(yb>=y0)&(yb<y1)&(np.abs(dx)<w); u=dx/w; s.tone(m,np.clip(.30+k-.32*np.abs(u+.25)**1.3+.34*np.exp(-((u+.45)/.12)**2)+.22*np.exp(-((u-.72)/.08)**2)+T*.42,0,1),p,.9); e=m&((np.abs(dx)>w-1.4)|(yb>=y1-1)|(yb<y0+1)); s.a[e]=(*hx('0c0818'),255); return m,u,t
    # steps and foot
    drum(312,326,96,99,-.05,['10143a','262e60','465488','7484b8','b0c0e8'],8); drum(300,312,82,84,.05,['10143a','262e60','465488','7484b8','b0c0e8'],7)
    m,u,t=drum(268,300,40,66,.0); 
    for q in range(-6,7): x=LX+math.sin(q*.24)*62; k=m&(np.abs(xx+.5-(LX+(x-LX)*(.62+.38*t)))<1); s.a[k]=(*hx('3c2832'),255)
    drum(262,270,78,78,.18); drum(255,262,70,72,.05)
    # the lens
    gx,gy=74,82; u,v=dx/gx,(yy+.5-LY)/gy; g=(u*u+np.abs(v)**2.6<=1); hd=np.hypot(dx,(yy+.5-LY)*1.); bull=hd<36
    band=np.where(bull,np.floor(hd/6),np.floor((yy+.5-LY-7*np.sqrt(np.clip(1-u*u,0,1))*np.sign(v)*(np.abs(v)))/9)+40); fr=np.where(bull,(hd/6)%1,((yy+.5-LY-7*np.sqrt(np.clip(1-u*u,0,1))*np.sign(v)*(np.abs(v)))/9)%1)
    base=.20+.20*np.clip(1-np.hypot(u+.42,v+.42)*1.1,0,1)*1.6+np.where(bull,.10*(1-fr),.13*(1-fr))-.12*np.abs(u)+.10*(((band*7)%5)/5-.5)
    s.tone(g,np.clip(base,0,1),['04050f','090d24','121a40','1e2c60','344a8c','6c88c8'],1.)
    s.a[g&(fr<.14)&~bull]=(*hx('050716'),255); s.a[g&bull&(fr<.17)]=(*hx('060a1c'),255); s.a[g&(np.abs(hd-36)<1.2)]=(*hx('3c5494'),255)
    # moon in it on one side, and the torch in every ring on the other
    k=g&(np.exp(-((u+.56+.10*v*v)/.055)**2)*(.35+.65*(1-fr))>s.B*1.0); s.mixdots(k,'c4d8ff',.62)
    k=g&bool(TORCH)&(np.exp(-((u+.02+.36*v)/.13)**2)*np.clip(1.15-np.abs(v-.42)*1.6,0,1)*(1-fr)*1.35>s.B); s.mixdots(k,'f08c40',.8); k=g&bool(TORCH)&(np.exp(-((u+.02+.36*v)/.05)**2)*np.clip(1.1-np.abs(v-.42)*2,0,1)*(fr<.6)*1.1>s.B); s.mixdots(k,'ffe08c',.95)
    e=g&~ero(g,iterations=2); s.a[e]=(*hx('04050f'),255)
    # cage
    for q in(-1.,-.62,.62,1.):
        for y in range(int(LY-gy)-2,int(LY+gy)+3): t=(y+.5-LY)/gy; x=LX+q*gx*(max(0,1-abs(t)**2.6)**.5); m=(yy==y)&(np.abs(xx+.5-x)<3.1); w=(xx+.5-x)/3.1; s.tone(m,np.clip(.46-w*.34+T*.5-(.12 if q>0 else 0),0,1),BR[1:],.9); s.a[m&(np.abs(w)>.68)]=(*hx('0c0818'),255)
    for y0,w in((LY-46,68),(LY+46,68)):
        yb=yy-6*np.sqrt(np.clip(1-(dx/w)**2,0,1))*np.sign(y0-LY); m=(np.abs(yb-y0)<2.6)&(np.abs(dx)<w); s.tone(m,np.clip(.55-(yb-y0)*.12-.3*np.abs(dx/w+.3)+T*.45,0,1),BR[1:],.9); s.a[m&(np.abs(yb-y0)>1.8)]=(*hx('0c0818'),255)
        for q in(-1.,-.62,.62,1.): s.ball(LX+q*(66 if abs(q)==1 else 62),y0+(6*math.sqrt(1-min(1,q*q*.95))*(1 if y0>LY else -1)),3.8,3.8,pal(*BR[1:]))
    # cap
    drum(96,106,50,62,.10); drum(84,97,30,44,.0); drum(74,85,34,34,.15); drum(58,74,8,26,.0,bow=4); s.ball(LX,52,9,9,pal(*BR)); s.ball(LX,42,4,5,pal(*BR))
    for y in range(-4,40,9): s.shape([(LX-3.2,y),(LX+3.2,y),(LX+3.2,y+7),(LX-3.2,y+7)],pal('0c0818','6c4838','a87840','dcb060'),R=2); s.a[y+3 if y>0 else 0:y+5 if y>0 else 1,LX-1:LX+1]=(*hx('0c0818'),255)
    # a cobweb between the cap and the cage. Nine nights.
    A,B_,C_=(LX+62,112),(LX+96,70),(LX+80,150); 
    return s
def two(f=0,who='her'):
    s=pane(); t=f/8*math.tau; w=math.sin(t); xx,yy=s.xx,s.yy
    b=person('becalyn','hope',(f%8)/8); b.a[b.a[...,3]<255]=0; I=b.im().transpose(Image.FLIP_LEFT_RIGHT); 
    p=dict(near=((37,60),(44,71)),far=((71,54),(80,37+w*.6)),tilt=-9,eye='open',mouth='calm',dy=.6+.6*w); 
    h=person(who,ph=(f%8)/8,**p); hx0,hy0=172-93,362-143; s2=pane(); put(s2,h.im(),hx0,hy0); put(s2,I,306-(156-93),362-143)
    # where the light gets to them: warm on what faces it, the night's blue on the rest
    hnd=(hx0+42+80,hy0+26+37+w*.6); d=np.hypot(xx-TX,yy-TY); shade(s2,(58-d)/40,(1.06,.97,.80),.16); shade(s2,(d-84)/70,(.74,.68,.88),.16); shade(s2,(d-118)/60,(.72,.72,.94),.2)
    e=s2.a[...,3]>0; rim=e&~np.roll(e,-1,1)&(xx<TX)&(d<90); s2.a[rim,:3]=hx('ffcf78'); rim=e&~np.roll(e,1,1)&(xx>TX)&(d<150); s2.a[rim,:3]=hx('ffc070')
    # shadows, thrown away from the torch
    for x,sg in((172,-1),(306,1)): u=(xx-x)*sg; k=(u>-14)&(u<74)&(np.abs(yy-361-u*.13)<6+u*.02)&(.95-np.clip(u,0,99)/84>s.B); s.a[k]=(*hx('0a0c22'),255)
    over(s,s2); stick(s,hnd[0]-1,hnd[1]+9,hnd[0]+4,hnd[1]-10); fist=pane(); fist.ball(hnd[0]+.6,hnd[1]+.4,3.7,3.5,HR.SKN,cuts=(-.4,.1,.95)); over(s,fist); return s,(hnd[0]+4,hnd[1]-9)
if __name__=='__main__':
    s,t=two(0); print(t); fl=pane(); flame(fl,*t,22,0); look([sky(),room(),lamp(),s,fl])
