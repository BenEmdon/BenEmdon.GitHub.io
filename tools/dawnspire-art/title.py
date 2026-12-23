from paint import *
W,H=720,430; X0,Y0=120,110
DW=dict(sky=['1c1c50','2c2c6c','443c84','6c4c94','a0609c','dc8098','f8a88c','fcd09c','fff0c0'])
def tower(s,cx,base,h,w,P,far=False):
    """Dawnspire: a tower as big as a cliff, with trees on it. Its light is out."""
    top=base-h
    # rock foot
    s.shape([(cx-w*1.9,base+6),(cx-w*1.4,base-h*.10),(cx-w*.9,base-h*.17),(cx-w*.5,base-h*.30),(cx+w*.5,base-h*.27),(cx+w*1.0,base-h*.15),(cx+w*1.6,base-h*.08),(cx+w*2.1,base+6)],P,R=w*.7,tex=fur(3,.16,.10,.3,12))
    s.shape([(cx-w*.56,base-h*.12,1),(cx-w*.40,base-h*.55),(cx-w*.33,top+h*.16,1),(cx+w*.33,top+h*.16,1),(cx+w*.40,base-h*.55),(cx+w*.56,base-h*.12,1)],P,R=w*.42,tex=fur(5,.10,.35,.12,2))
    # ledges with small roofs and trees
    for i,(k,ww) in enumerate(((.30,.60),(.46,.52),(.62,.47),(.76,.42))):
        y=base-h*k; s.shape([(cx-w*ww,y+4),(cx-w*ww*1.12,y-1,1),(cx+w*ww*1.12,y-1,1),(cx+w*ww,y+4),(cx,y+6)],P,R=3,bias=.1)
        g=pal('2c3c50','3c5c58','5c8464','8cac74','c8cc8c'); R=random.Random(i+4)
        for q in range(4): x=cx+R.uniform(-1,1)*w*ww; r=R.uniform(2.4,4.6)*(w/34); s.ball(x,y-r*.8,r,r*.9,g,R=r)
        for q in range(3): x=int(cx+R.uniform(-.7,.7)*w*ww); y2=int(y+8+R.random()*h*.05); s.cells(["kk","kk","kk"],x,y2,dict(k='2c2448'))
    # waterfall off a ledge
    x=cx-w*.36
    for y in range(int(base-h*.46),int(base-h*.08)): 
        for i in range(2): s.d(x-1+i-(y-(base-h*.46))*.05,y,'e8dcf4' if (y+i*3)%5 else 'b8b4dc')
    # crown and the dark lamp
    s.shape([(cx-w*.46,top+h*.17,1),(cx-w*.52,top+h*.125,1),(cx+w*.52,top+h*.125,1),(cx+w*.46,top+h*.17,1),(cx,top+h*.19)],P,R=4,bias=.12)
    s.shape([(cx-w*.28,top+h*.13,1),(cx-w*.28,top+h*.055,1),(cx+w*.28,top+h*.055,1),(cx+w*.28,top+h*.13,1)],pal('1c1838','2c2850','443c6c'),raw=True,R=6); [s.ink([(cx+q*w,top+h*.055),(cx+q*w,top+h*.13)],P[3]) for q in(-.27,-.09,.09,.27)]
    s.shape([(cx-w*.40,top+h*.06,1),(cx-w*.2,top+h*.025),(cx,top-h*.045,1),(cx+w*.2,top+h*.025),(cx+w*.40,top+h*.06,1)],pal('2c2850','4c4880','7468a4','b08cb4','f0b4a8'),R=8); s.ink([(cx,top-h*.045),(cx,top-h*.085)],P[1])
def pondhill(x): # the hill that is somebody
    u=(x-116)/72; return 212-38*max(0,1-abs(u)**2.3)**.7 if abs(u)<1 else 999
def make():
    L={}
    s=Scene(W,H,X0,Y0); s.sky(DW['sky'],-40,212); s.stars(170,100); 
    # sun not up yet: glow behind the tower
    for r,c in((96,'fcd09c'),(64,'fde0ac'),(38,'fff0c0')):
        d=np.hypot((s.xx-262),(s.yy-206)*1.25); b=np.tile(B4,(H//4+1,W//4+1))[:H,:W]; m=d<r-(b*10); s.put(m,c)
    L['sky']=s
    c=Scene(W,H,X0,Y0); far=pal('8468a8','b884b0','eca4a8','fcd0b0'); big=pal('8078b4','a88cbc','d8a4b8','f8c4b4','fff0dc')
    c.cloud(400,196,170,92,big,seed=4,light=(-.8,-.2)); c.cloud(70,196,150,66,big,seed=9,light=(.7,-.2)); c.cloud(330,120,70,22,far,seed=2,light=(-.7,.3)); c.cloud(178,96,56,14,far,seed=5,light=(.6,.4)); c.cloud(440,72,60,14,far,seed=6,light=(-.6,.4)); c.cloud(40,70,64,14,far,seed=7,light=(.6,.4))
    c.cloud(-60,192,140,50,big,seed=14,light=(.8,-.2)); c.cloud(545,192,150,60,big,seed=15,light=(-.8,-.2)); c.cloud(-70,120,70,16,far,seed=16,light=(.6,.4)); c.cloud(530,110,80,18,far,seed=17,light=(-.6,.4)); c.cloud(520,20,64,12,far,seed=19,light=(-.6,.4))
    L['clouds']=c
    f=Scene(W,H,X0,Y0)
    f.ridge(lambda x:206+sin(x*.021+1)*9+sin(x*.067)*4,pal('7c6ca8','9478b0','b08cb8','d4a4b8'),rim=1,depth=30,mist=('f4bca4',8,26,.8))
    tower(f,262,214,142,27,pal('3c3468','5c4c88','8468a0','bc8cac','f4bca8'))
    # sea on the left, dunes on the right, mist between
    m=(f.yy>212)&(f.yy<246)&(f.xx<210); f.put(m,'7c84bc'); 
    for y in range(213,246):
        for x in range(-120,210):
            if vnoise(np.array(x/16.),np.array(y/1.6),7)>.66: f.d(x,y,'f0b8b0' if x>120 else 'a49ccc')
    [ (f.shape([(x,218+q),(x+5,206+q,1),(x+6,218+q)],pal('b8a0c8','fff0e0'),R=2,line=False),f.limb([(x-2,220+q),(x+9,220+q)],1,pal('4c3c6c','6c5484'))) for x,q in((34,4),(88,10),(12,14))]
    f.ridge(lambda x:236-sin(max(0,(x-250))/230*3.14)*16+sin(x*.05)*2 if x>236 else 999,pal('8c6494','b87c94','e0a08c','f8c89c'),depth=26,sx=40)
    L['far']=f
    n=Scene(W,H,X0,Y0); A=pal('24385c','2c5468','3c7468','64986c','a4b874'); 
    h1=lambda x:238+sin(x*.018+.6)*8+sin(x*.05)*2; n.ridge(h1,A,depth=44,mist=('8c7ca8',0,30,.35)); n.trees([-104,-92,-60,-30,10,24,36,196,206,318,330,344,402,414,430,452,466,492,506,540,560,584],h1,pal('1c2c50','2c4c60','3c6c64','6c9468','b8b87c'),(3,5.6),8)
    L['near']=n; n=Scene(W,H,X0,Y0)
    # the pond man, asleep beside the road
    PM=pal('24385c','2c5868','3c7c68','68a06c','b4c47c'); n.ridge(lambda x:pondhill(x)+26,PM,depth=52,tex=.25,bot=268)
    px=138; py=pondhill(px)+27; n.limb([(px,py),(px+3,py-9),(px-2,py-16),(px+4,py-24)],[2,1.7,1.4,1],pal('2c2040','5c3c54','8c5c64')); n.ball(px+8,py-26,8,5,PM); n.ball(px-3,py-22,5,3.6,PM); n.ball(px+2,py-30,6,4,PM)
    n.ball(76,247,4,4.4,pal('5c3c3c','b07c50','f0b86c')); n.ink([(70,238),(76,243)],'5c3c3c')
    L['man']=n; n=Scene(W,H,X0,Y0)
    # Wick: a few roofs with their lights on
    h2=lambda x:262+sin(x*.014+2.4)*12+sin(x*.041)*3; n.ridge(h2,pal('20385c','2c5864','3c7c60','6ca468','b8c870'),depth=50,seed=5)
    for x,y,rp,k in((330,250,('6c2c44','b04c54','e88468'),1),(356,246,('2c3c6c','4c6ca0','88acc8'),1),(378,254,('8c5c34','d0983c','fcd470'),.9),(344,264,('8c5c34','d0983c','fcd470'),1.1),(398,262,('6c2c44','b04c54','e88468'),1)):
        w_=int(16*k); n.shape([(x,y,1),(x,y-8*k,1),(x+w_,y-8*k,1),(x+w_,y,1)],pal('4c3850','a88c98','e8ccb4'),raw=True,R=5); n.shape([(x-3,y-7*k,1),(x+2,y-17*k,1),(x+w_-2,y-17*k,1),(x+w_+3,y-7*k,1)],pal(*rp),raw=True,R=5); n.cells(["yy","yy"],x+3,y-6,dict(y='ffd870')); n.cells(["yy","yy"],x+w_-5,y-6,dict(y='ffd870'))
    n.trees([316,322,410,418,424,470,480,520,574,586],h2,pal('1c3050','2c5458','3c7c58','74a860','c0cc78'),(4,7),12)
    # the long road, from under our feet to the tower
    rd=[(238,334,50),(244,304,27),(280,280,16),(300,266,11),(270,254,8),(226,246,6),(232,239,4.4),(268,234,3.2),(284,228,2.2),(268,222,1.6),(262,216,1)]
    P=curve([(x,y) for x,y,_ in rd],n=30); Wd=np.interp(np.arange(len(P))/30,range(len(rd)),[q[2] for q in rd]); msk=np.zeros((H,W),bool); edge=np.zeros((H,W),bool)
    for (x,y),r in zip(P,Wd): msk|=((n.xx+.5-x)/r)**2+((n.yy+.5-y)/max(.8,r*.42))**2<1; 
    ns=vnoise(n.xx/14,n.yy/4,9); n.put(msk&(ns<.4),'c08878'); n.put(msk&(ns>=.4),'e0ac84'); n.put(msk&(ns>.72),'f4cc98'); e=msk&~ero(msk); n.put(e&(n.yy>250),'8c6470')
    L['near2']=n
    g=Scene(W,H,X0,Y0); h3=lambda x:296-10*math.exp(-((x-70)/90)**2)-16*math.exp(-((x-420)/80)**2)-12*math.exp(-((x+90)/60)**2)+sin(x*.03)*3+max(0,18-abs(x-240)*.34)
    G=pal('1c3854','28585c','3c8058','68ac60','b0d068'); g.ridge(h3,G,depth=34,seed=8,sx=14,sy=4); 
    R0=lambda x:h3(x); gm=[hx(q) for q in('28585c','3c8058','68ac60','b0d068','e0e488')]
    ok=lambda x:abs(x-238)>34
    g.grass(lambda x:h3(x) if ok(x) else 400,322,gm,300,h=(4,9)); g.flowers(lambda x:h3(x)+4 if ok(x) else 400,316,34,['fff4e8','ffd45c','f07868','a8b4f8'])
    msk2=np.zeros((H,W),bool)
    for (x,y),r in zip(P[:80],Wd): msk2|=(((g.xx+.5-x)/r)**2+((g.yy+.5-y)/max(.8,r*.42))**2<1)
    msk2&=g.yy>288; ns=vnoise(g.xx/12,g.yy/4,9); g.put(msk2&(ns<.4),'c08878'); g.put(msk2&(ns>=.4),'e0ac84'); g.put(msk2&(ns>.72),'f4cc98')
    # signpost
    x0=300; g.limb([(x0,312),(x0,276)],2.4,WOOD:=pal('3c2430','6c4438','9c6c48','c89c64','f0d098')); g.shape([(x0-16,280,1),(x0+14,278,1),(x0+22,284,1),(x0+14,290,1),(x0-16,291,1)],WOOD,raw=True,R=4); [g.ink([(x0-10+i*7,284),(x0-6+i*7,284)],WOOD[0]) for i in range(3)]; g.ink([(x0-9,288),(x0+4,287)],WOOD[0])
    L['front']=g
    return L
GL=dict(D=["########..","##########",".###...###",".###....##",".###....##",".###....##",".###....##",".###....##",".###....##",".###....##",".###...###","#########.","########.."],
A=["....##....","....##....","...####...","...####...","..##.##...","..##..##..","..##..##..",".##...##..",".########.",".##....##.","##.....##.","##.....###","###....###"],
W=["###..##..###","###..##..###",".##..##..##.",".##..##..##.",".##.####.##.",".##.####.##.",".##.####.##.",".####..####.","..###..###..","..###..###..","..##....##..","..##....##..","..##....##.."],
N=["###....###","####...###",".###....#.",".####...#.",".##.##..#.",".##.##..#.",".##..##.#.",".##..##.#.",".##...###.",".##...###.",".##....##.","###....##.","###.....#."],
S=["..#####.","########","###...##","##......","###.....","######..","..######","....####",".....###","##....##","###...##","########",".#####.."],
P=["########.","#########",".###...##",".###...##",".###...##",".###...##",".#######.",".######..",".###.....",".###.....",".###.....","#####....","#####...."],
I=["#####","#####",".###.",".###.",".###.",".###.",".###.",".###.",".###.",".###.",".###.","#####","#####"],
R=["########..","#########.",".###...##.",".###...##.",".###...##.",".###...##.",".#######..",".######...",".###.###..",".###..###.",".###..###.","#####..###","#####...##"],
E=["#########","#########",".###...##",".###....#",".###.#...",".#####...",".#####...",".###.#...",".###....#",".###...##",".###...##","#########","#########"])
SM=dict(T=["#####","..#..","..#..","..#..","..#..","..#..","..#.."],h=["#....","#....","#.##.","##..#","#...#","#...#","#...#"],e=[".....",".....",".###.","#...#","#####","#....",".###."],L=["#....","#....","#....","#....","#....","#....","#####"],o=[".....",".....",".###.","#...#","#...#","#...#",".###."],n=[".....",".....","#.##.","##..#","#...#","#...#","#...#"],g=[".....",".....",".####","#...#","#...#",".####","....#",".###."],R=["####.","#...#","#...#","####.","#.#..","#..#.","#...#"],a=[".....",".....",".###.","....#",".####","#...#",".####"],d=["....#","....#",".####","#...#","#...#","#...#",".####"],t=[".#...",".#...","####.",".#...",".#...",".#..#","..##."])
SM[" "]=["..."]*7
def logo():
    """flat letters: cream over warm yellow with the checker between, a cobalt shadow, no gradient"""
    W0=196; s=Clay(W0,54); y0=20; k=2; small="The Long Road to"; w=sum(len(SM[c][0])+1 for c in small)-1; X=(W0-w)//2
    big="DAWNSPIRE"; bw=sum(len(GL[c][0])*k+1 for c in big)-1; x=(W0-bw)//2; m=np.zeros((54,W0),bool)
    for c in big:
        for j,r in enumerate(GL[c]):
            for i,q in enumerate(r):
                if q=='#': m[y0+j*k:y0+j*k+k,x+i*k:x+i*k+k]=True
        x+=len(GL[c][0])*k+1
    sh=np.zeros_like(m)
    for a,b in((1,1),(2,2),(1,2),(2,1)): sh|=np.roll(np.roll(m,a,0),b,1)
    s.a[sh&~m]=(*hx('15256e'),255)
    for y,xx in zip(*np.nonzero(m)): v=(y-y0)/26+(B4[y%4,xx%4]-.5)*.42; s.a[y,xx]=(*hx('fff6da' if v<.42 else 'ffd98a'),255)
    m2=np.zeros((54,W0),bool); x=X
    for c in small:
        for j,r in enumerate(SM[c]):
            for i,q in enumerate(r):
                if q=='#': m2[7+j,x+i]=True
        x+=len(SM[c][0])+1
    s.a[np.roll(np.roll(m2,1,0),1,1)&~m2]=(*hx('15256e'),255); s.a[m2]=(*hx('fff6da'),255); return s
if __name__=='__main__':
    import os
    L=make(); O='/home/claude/benemdon.github.io/assets/img/game/'
    for k,s in L.items(): savep(s.im(),O+'title-'+k+'.png'); print(k,os.path.getsize(O+'title-'+k+'.png'))
    lg=logo(); savep(lg.im(),O+'logo.png')
    I=L['sky'].im(); [I.alpha_composite(L[k].im()) for k in('clouds','far','near','man','near2','front')]; import ppl; h=ppl.strip(ppl.CAST['hero-her']); I.alpha_composite(h.crop((34,38,68,76)),(X0+238-17,Y0+304-33)); I.save('title.png'); J=I.copy(); J.alpha_composite(lg.im(),(X0+133,Y0+6)); J.resize((W*2,H*2),0).save('title_l.png'); J=I; I.resize((W*3,H*3),0).save('title3.png')
