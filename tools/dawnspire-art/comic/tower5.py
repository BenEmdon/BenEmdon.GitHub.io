from base import *
def p5(W=268,H=182,beam=0.,lit=1.):
    s=Pane(W,H); xx,yy=s.xx,s.yy; L=(66,49); HZ=88
    # --- the light: a wedge from the lamp to the far corner
    ang=np.arctan2(yy-L[1],xx-L[0]); a0,a1=(.03+beam,.66+beam); mid=(a0+a1)/2; half=(a1-a0)/2; edge=1-np.abs(ang-mid)/half; dist=np.hypot(xx-L[0],yy-L[1]); B=np.clip(edge*2.6,0,1)*(xx>L[0]); inb=(B>s.B)
    # --- sky
    v=np.clip(yy/HZ,0,1); s.tone(yy<HZ+6,v**1.1,['0c1040','141c58','20286c','343884','54489c','8460ac'],1.1); s.stars(90,70,seed=5)
    for cx,cy,w,h,sd in((206,30,70,13,3),(150,14,44,8,8),(250,60,60,10,5),(14,66,60,12,9)):
        m=np.zeros((H,W),bool)
        R=random.Random(sd)
        for i in range(9): x=cx+R.uniform(-.5,.5)*w; r=h*R.uniform(.45,1)*(1-abs(x-cx)/w); m|=ellm(s,x,cy-r*.3,r*1.7,r)
        m&=(yy<cy+3); lo=(cy+3-yy)/h; warm=np.clip(1-dist/230,0,1)
        s.tone(m,np.clip(.25+.5*lo+.3*vnoise(xx/9,yy/5,sd),0,1),['2c2c70','443c88','6450a0','9070b4']); k=m&(yy>cy-1-2*s.B)&(cx>L[0]); s.a[k]=(*hx('f0a478'),255)
    # --- the land, as a map of what and how light
    D={}; reg=np.full((H,W),-1); val=np.zeros((H,W))
    def put(m,r,v): reg[m]=r; val[m]=np.broadcast_to(v,(H,W))[m]
    rnd=lambda f:f
    def ridge(f,r,sd,depth=34,base=.8): y0=f(xx); m=yy>=y0; d=(yy-y0)/depth; put(m,r,np.clip(base-d*.55+(vnoise(xx/13,yy/4,sd)-.5)*.3+(d<.07)*.4,0,1))
    ridge(lambda x:HZ-7*np.exp(-((x-232)/26)**2)-3*np.sin(x*.05+1)-2*np.sin(x*.13),0,1,18)        # far hills, home's hill
    y0=HZ+4+1.5*np.sin(xx*.06); m=(yy>=y0); put(m,1,np.clip(.62-(yy-y0)/26+(vnoise(xx/11,yy/1.4,4)>.70)*.5,0,1))         # sea
    ridge(lambda x:104-10*np.clip((196-x)/90,-1,1)+3*np.sin(x*.045),2,7,26)                                              # sand
    for cx,cy,w in((178,110,34),(226,112,30),(136,107,26)): d=(xx-cx)/w; f=cy-6*np.clip(1-d*d,0,1); m=(yy>f)&(yy<f+7)&(np.abs(d)<1); put(m&(reg==2),2,np.clip(.95-(d>.1)*.5-(yy-f)/14,0,1))
    ridge(lambda x:122+5*np.sin(x*.035+.6)-4*np.clip((x-190)/60,0,1),3,9,30,.55)                                         # wood floor
    R=random.Random(4); T=[]
    for i in range(120): x=R.uniform(70,268); y=122+5*math.sin(x*.035+.6)+R.uniform(-1,20); T.append((y,x,R.uniform(4,6.6)*(.8+(y-118)/60)))
    ridge(lambda x:144+5*np.sin(x*.028+2.2),4,11,30,.8)                                                                   # the field
    for y,x,r in sorted(T):
        if y>146+5*math.sin(x*.028+2.2): continue
        m=ellm(s,x,y-r*.7,r,r*.95); d=((xx-x)/r*.7+(yy-y+r*.7)/r)/1.6; put(m,3,np.clip(.62-d*.6+(vnoise(xx/2.2,yy/2.2,int(x))-.5)*.35,0,1)); e=ellm(s,x,y-r*.7,r+1,r*.95+1)&~m&(yy>y-r*.7); put(e&(reg==3),3,0)
    f4=(reg==4); rows=np.abs(((xx*.55+yy*2.2+4*np.sin(yy*.2))%9)-4.5)/4.5; val[f4]=np.clip(val[f4]*.6+rows[f4]*.45,0,1)
    ridge(lambda x:166+4*np.sin(x*.03)-10*np.exp(-((x-66)/52)**2),5,13,26,.85)                                            # the tower's own hill
    # the long road home
    P=[(100,186,9),(150,170,7),(196,160,5.4),(176,149,4.2),(118,141,3.6),(108,131,3.),(150,123,2.6),(196,117,2.2),(192,110,1.9),(160,104,1.6),(170,98,1.3),(208,94,1.1),(230,88,.9),(232,83,.7)]; C=curve([p[:2] for p in P]); n=len(C)
    for i,(x,y) in enumerate(C): w=np.interp(i/(n-1)*(len(P)-1),range(len(P)),[p[2] for p in P]); m=(np.abs(xx+.5-x)<w)&(np.abs(yy+.5-y)<max(.6,w*.45)); put(m,6,np.clip(.7+(vnoise(xx/3,yy/2,3)-.5)*.6,0,1))
    dark={0:['141848','1c2458','283068','3c4080'],1:['101c54','18306c','244884','3c6ca0'],2:['34305c','4c4470','645880','7c6c90'],3:['0c1c38','142c48','1c4054','2c5464'],4:['28284c','3c3858','54505c','706858'],5:['0c2038','143048','1c4454','2c5c60'],6:['4c4468','645878','80708c','9c889c']}
    gold={0:['5c4078','905878','cc8074','f8b480'],1:['28589c','4c90c0','98d0d8','fffce0'],2:['b46848','e09858','f8c878','fff0b0'],3:['1c5044','348050','6cb058','c4e070'],4:['a86430','d89838','f8c850','fff098'],5:['20644c','40945c','80c464','d0ec84'],6:['a87450','d8a870','f8d8a0','fffadc']}
    for r in dark: s.tone((reg==r)&~inb,val,dark[r]); s.tone((reg==r)&inb,np.clip(val+.08,0,1),gold[r])
    # home: the castle, small, on its hill
    def castle(x,y):
        for a,b,w,h,c in((-9,0,5,9,0),(-3,0,7,13,0),(5,0,5,10,0),(-11,0,22,5,0)): 
            q=slice(int(y-h),int(y)),slice(int(x+a),int(x+a+w)); s.a[q]=(*hx('e8dcc8'),255); s.a[q[0],int(x+a+w-1)]=(*hx('a08c94'),255); s.a[q[0],int(x+a+w-2)]=(*hx('c4b4ac'),255)
        for a,w,h in((-9,5,9),(-3,7,13),(5,5,10)):
            for j in range(6): r=w/2*(1-j/6)+.6; s.a[int(y-h-1-j),int(x+a+w/2-r):int(x+a+w/2+r)]=(*hx('3c60d0' if j%3 else '2844a0'),255)
        for a,b in((-7,-5),(0,-8),(0,-4),(7,-6)): s.a[int(y+b),int(x+a)]=(*hx('fcc850'),255)
    castle(233,82)
    # lights that come on along the way
    for x,y in((206,150),(212,152),(142,158),(120,104),(125,104),(236,108),(186,140)): s.a[y-2:y+1,x-2:x+2]=(*hx('6c4858'),255); s.a[y-3,x-2:x+2]=(*hx('b04c48'),255); s.a[y-1,x-1]=(*hx('ffe890'),255)
    # the beam in the air, over the sky and the hills: dots, not haze
    air=np.clip(edge,0,1)*np.clip(1.15-dist/250,0,1)*(xx>L[0]); k=(air*.62>s.B)&(yy<HZ+2); s.mixdots(k,'ffe49c',.55); k=(air*.34>s.B)&(yy>=HZ+2); s.mixdots(k,'fff0b8',.4)
    s.glow(L[0],L[1],62,'8060a8',.55); s.glow(L[0],L[1],44,'e08c6c',.62); s.glow(L[0],L[1],30,'fcc868',.85)
    l=tower(s,66,200,20,17,lit=1)
    s.glow(L[0],L[1],13,'fffbe0',.8); m=ellm(s,L[0],L[1],5.6,5.6); s.a[m]=(*hx('ffffff'),255)
    for r in range(8,40): # a star of light, thinning out in dots
        for dx,dy in((1,0),(-1,0),(0,-1),(0,1)):
            if (dy and r>26) or (r>18 and r%2) or (r>28 and r%4): continue
            s.dot(int(L[0]+dx*r),int(L[1]+dy*r),'fffbe0'); 
            if r<14: s.dot(int(L[0]+dx*r+(dy!=0)),int(L[1]+dy*r+(dx!=0)),'fff0b0')
    return s
if __name__=='__main__':
    s=p5(); s.im().resize((268*5,182*5),0).convert('RGB').save('/tmp/p5.png')
