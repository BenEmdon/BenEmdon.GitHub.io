from base import *
def p4(W=134,H=96,f=0):
    """one eye of hers, and what's in it. She isn't smiling."""
    s=Pane(W,H); xx,yy=s.xx,s.yy; SK=['4c2c4c','8c4c5c','c47c78','eca894','fccbb0','ffe6d0']; cx,cy=66,54
    v=.52+(xx-cx)/W*.62-(yy-cy)/H*.12-np.clip((np.hypot((xx-cx)/62,(yy-cy+2)/34)<1)*(1-np.hypot((xx-cx)/62,(yy-cy+2)/34)),0,1)*.16; s.tone(yy<H,np.clip(v,0,1),SK,1.)
    # the socket's shade and the side of her nose
    k=(1-np.hypot((xx-14)/40,(yy-66)/54))*.8>s.B; s.mixdots(k,'6c3c58',.5); m=(1-np.hypot((xx-126)/22,(yy-88)/26))*.9>s.B; s.mixdots(m,'fff2dc',.8)
    # the eye
    up=lambda x:cy-25*np.sqrt(np.clip(1-((x-68)/43)**2,0,1))**.9+(x-68)*-.05; lo=lambda x:cy+17*np.sqrt(np.clip(1-((x-66)/38)**2,0,1))**1.1+1
    eye=(yy>up(xx))&(yy<lo(xx))&(xx>25)&(xx<111); s.tone(eye,np.clip(.98-(1-(yy-up(xx))/16)*.7,0,1),['7c6c9c','b4a8cc','e4dcec','fffaf4','ffffff'])
    ix,iy=69,51; d=np.hypot((xx+.5-ix)/23.5,(yy+.5-iy)/25); ir=eye&(d<1); a=np.arctan2(yy-iy,xx-ix); fl=(vnoise(a*9,d*1.2,3)-.5)*.34
    s.tone(ir,np.clip(.08+(yy-iy+22)/54+fl*(d>.4)-(d>.9)*.4,0,1),['0c2438','12485c','1c7c80','2cac9c','74dcc0','c8f8dc'],1.1)
    pu=eye&(np.hypot((xx+.5-ix)/11,(yy+.5-iy)/12.5)<1); s.a[pu]=(*hx('0a1020'),255); e=ir&~ero(ir|~eye); s.a[e]=(*hx('0a1828'),255)
    # the light of it in the iris, then the flame itself
    k=eye&((1-np.hypot((xx-ix)/19,(yy-iy-3)/19))*.75>s.B); s.mixdots(k,'f8a040',.75)
    fw=(0,1,0,-1)[f%4]; s.shape([(ix-7,iy+6),(ix-8,iy-2),(ix-4,iy-8),(ix+fw,iy-19,1),(ix+4,iy-9),(ix+8,iy-2),(ix+6,iy+7),(ix,iy+10)],pal('c8482c','f0803c','ffb848','ffe47c','fffbe0'),R=8,cuts=(-.4,.05,.45,.8),line=False)
    s.shape([(ix-3.4,iy+6),(ix-3,iy),(ix+fw*.5,iy-7,1),(ix+3.4,iy),(ix+3,iy+6)],pal('fff4b0','fff4b0','ffffff'),line=False)
    s.ball(ix-12,iy-13,5,4.4,pal('ffffff','ffffff','ffffff'),line=False); s.ball(ix+12,iy+12,2.6,2,pal('d8fff0','d8fff0','ffffff'),line=False)
    # lids and lashes
    sh=eye&(yy<up(xx)+4.4); s.mixdots(sh&~((yy<up(xx)+1)),'2c1c3c',.55)
    K='241426'; T=[(24,58),(28,44),(38,33),(52,27.6),(68,26),(86,28),(100,34),(110,43),(116,50)]; c=curve(T); n=len(c)
    for i,(x,y) in enumerate(c): w=np.interp(i/n,[0,.12,.5,.85,1],[1.2,3.2,4.4,3.4,.8]); m=np.hypot(xx+.5-x,yy+.5-y)<w; s.a[m]=(*hx(K),255)
    for a,b,q in(((26,50),(17,46),(10,38)),((30,42),(21,35),(16,25)),((38,33),(32,25),(29,15)),((25,56),(17,55),(9,50))): 
        c=curve([a,b,q]); [s.a.__setitem__(np.hypot(xx+.5-x,yy+.5-y)<2.6*(1-i/len(c))+.5,(*hx(K),255)) for i,(x,y) in enumerate(c)]
    s.ink([(30,62),(44,70),(62,74),(82,72.6),(98,65),(107,56)],'5c3044',1.6); [s.ink([(x,y),(x-3,y+4)],'5c3044') for x,y in((40,69),(48,72),(57,74))]
    s.ink([(30,32),(42,22),(58,16.6),(76,16),(94,20),(108,28)],'8c4c5c',1.6); s.ink([(36,29),(50,21),(66,18.4)],'c47c78')
    # brow, pulled in and up: not a smile anywhere
    s.shape([(24,20),(44,7),(72,-1),(100,-3),(122,2),(123,8),(98,4.6),(72,7),(48,13.6),(28,23)],pal('3c2028','6c4030','8c5838','b07c4c'),R=4)
    # her hair down the near side
    for q,(x0,x1) in enumerate(((-6,18),(6,26),(-10,8))): w=(9,5,10)[q]; s.shape([(x0,-4),(x0+w,-4),(x1+w*.3,H*.4),(x1-4,H+6),(x1-w-5,H+6),(x1-w,H*.4)],BC.HAI,R=6,cuts=(-.05,.34,.9)); s.ink([(x0+w*.5,-2),(x1-w*.3,H*.4),(x1-w*.6-4,H)],BC.HAI[1])
    k=(np.clip((26-xx)/40,0,1)*1.1>s.B)&(xx<34); s.mixdots(k,'2c1c4c',.5)
    # firelight on the far edge of everything
    k=(np.clip((xx-96)/50,0,1)*.7>s.B); s.mixdots(k,'ffc070',.5)
    return s
if __name__=='__main__': p4().im().resize((134*6,96*6),0).convert('RGB').save('/tmp/p4.png')
