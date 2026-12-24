from kit import *
K=1.74; OX,OY=240-70*K,206-54*K
def zoom():
    s=pane(k=K,o=(OX/K,OY/K)); s.xx=(s.xx-OX)/K; s.yy=(s.yy-OY)/K; return s
SKT=['4c2c4c','8c4c5c','c47c78','eca894','fccbb0','ffe6d0']
def thick(s,pts,w,c,taper=0):
    q=curve(pts); n=len(q); c=(*hx(c),255); D=np.full((H,W),9.)
    for i,(x,y) in enumerate(q): r=(np.interp(i/(n-1),np.linspace(0,1,len(w)),w) if isinstance(w,(list,tuple)) else w*(1-taper*i/n)); D=np.minimum(D,np.hypot(s.xx+.25-x,s.yy+.25-y)-r)
    s.a[D<0]=c; return D<0
def eye(s,cx,cy,f,shut,sg=1,q=1.):
    """one eye. shut: 0 open to 1 closed. sg -1: the other one"""
    xx,yy=(s.xx-cx)/q*sg+66,(s.yy-cy)/q+54; B=lambda P:[((x-66)*sg*q+cx,(y-54)*q+cy) for x,y in P]; c0=54
    U=c0-25*np.sqrt(np.clip(1-((xx-68)/43)**2,0,1))**.9+(xx-68)*-.05; L_=c0+17*np.sqrt(np.clip(1-((xx-66)/38)**2,0,1))**1.1+1; L_=L_-np.clip((xx-84)/20.6,0,1)**2*17; U=U+(L_-3-U)*shut
    e=(yy>U)&(yy<L_)&(xx>25)&(xx<107); s.tone(e,np.clip(.98-(1-(yy-U)/16)*.7,0,1),['7c6c9c','b4a8cc','e4dcec','fffaf4','ffffff'])
    ix,iy=68 if sg>0 else 70,51; d=np.hypot((xx+.25-ix)/23.5,(yy+.25-iy)/25); ir=e&(d<1); a=np.arctan2(yy-iy,xx-ix); fl=(vnoise(a*9,d*1.2,3)-.5)*.34+(np.abs(((a*14)%1)-.5)<.12)*(d>.5)*.13
    s.tone(ir,np.clip(.08+(yy-iy+22)/54+fl*(d>.4)-(d>.9)*.4,0,1),['0c2438','12485c','1c7c80','2cac9c','74dcc0','c8f8dc'],1.1)
    s.a[ir&(np.abs(d-.60)<.03)&(s.B<.6)]=(*hx('12485c'),255); pu=e&(np.hypot((xx+.25-ix)/11,(yy+.25-iy)/12.5)<1); s.a[pu]=(*hx('0a1020'),255); k=ir&(d>.95); s.a[k]=(*hx('0a1828'),255)
    k=e&((1-np.hypot((xx-ix)/20,(yy-iy-3)/20))*.8>s.B); s.mixdots(k,'f8a040',.75)
    if shut<.6: # the flame, standing in it
        t=pane(k=K,o=s.o); t.a[...]=0; fx,fy=B([(ix,iy+10)])[0]; flame(t,fx*K+OX,fy*K+OY,32*K*q,f,8,base=.29); t.a[~e]=0; over(s,t)
        for x,y,rx,ry,c in((ix-12,iy-13,5,4.6,'ffffff'),(ix+12.4,iy+12,2.8,2.2,'d8fff0'),(ix+15,iy-9,1.7,1.7,'ffe8b0')): k=e&(((xx-x)/rx)**2+((yy-y)/ry)**2<1); s.a[k]=(*hx(c),255)
    k=e&(yy<U+4.6); s.mixdots(k,'2c1c3c',.55); k=e&(yy<U+7)&(s.B<.5); s.mixdots(k,'2c1c3c',.4)
    KK='241426'; dn=lambda P:[(x,y+shut*max(0,(1-((x-68)/46)**2))*37) for x,y in P]
    thick(s,B(dn([(24,58),(28,44),(38,33),(52,27.6),(68,26),(86,28),(100,34),(110,43),(116,50)])),[v*q for v in(1.2,2.6,3.6,4.2,4.4,4.2,3.6,2.6,.8)],KK)
    for a_,b,c in(((26,50),(17,46),(9,37)),((30,42),(21,35),(15,24)),((38,33),(32,24),(29,13)),((25,56),(17,55),(8,49)),((48,28),(45,21),(44,13))):
        g=shut*22; thick(s,B([(a_[0],a_[1]+g*.5),(b[0],b[1]+g*1.3),(c[0],c[1]+g*1.9)]),[2.4*q,1.5*q,.4],KK)
    thick(s,B([(30,62),(44,70),(62,74),(82,71.6),(97,60),(107,46)]),[.5,.9,1.,.9,.6,.3],'7c4454')
    for x,y in((38,68),(46,72),(56,74.6),(67,75.6)): thick(s,B([(x,y),(x-1.6,y+2.6),(x-3.6,y+4.6)]),.7*q,'7c4454',.7)
    if shut<.6: # the fold over it
        thick(s,B(dn([(30,32),(42,21),(58,15.6),(76,15),(94,19),(108,27)])),[.3,.8,1.,1.,.8,.3],'9c5868'); thick(s,B([(36,28.6),(50,20.6),(66,17.6)]),.5,'d49088')
def face(f=0,shut=0,both=True):
    s=zoom(); xx,yy=s.xx,s.yy
    # skin: lit from the right and below, by the fire she's looking at
    v=.55+(xx-66)/330-(yy-60)*.0008; so=lambda cx,cy,a,b: np.clip(1-np.hypot((xx-cx)/a,(yy-cy)/b),0,1); v=v-so(66,40,66,40)*.17-so(192,40,60,38)*.17-np.clip((24-xx)/70,0,1)*.45+so(92,112,74,46)*.22-np.clip((-6-yy)/50,0,1)*.30-np.clip((yy-128)/60,0,1)*.20
    s.tone(yy<999,np.clip(v,0,1),SKT,1.)
    k=(np.hypot((xx-102.6)/4,(yy-49)/5)<1)|(np.hypot((xx-161)/4,(yy-49)/5)<1)
    # the bridge of her nose: light one side, shade the other, and the tip of it
    k=np.exp(-((xx-(130+np.clip(yy-20,0,99)*.03))/7)**2)*np.clip((yy-2)/40,0,1)*np.clip((122-yy)/16,0,1); s.mixdots(k*1.1>s.B,'fff4e0',.75); k=np.exp(-((xx-(143+np.clip(yy-20,0,99)*.05))/5)**2)*np.clip((yy-10)/40,0,1)*np.clip((128-yy)/16,0,1); s.mixdots(k*.8>s.B,'d88c80',.6)
    k=so(134,117,11,8); s.mixdots(k*1.5>s.B,'fff8ec',.8); thick(s,[(141,124),(136,127.6),(129,127)],[.4,1.,.3],'9c5060')
    # blush: laid on in dots, with little strokes
    for cx in(56,196): s.mixdots(so(cx,99,38,17)*.95>s.B,'f0846c',.42)
    for x in(44,52,60,68): thick(s,[(x+4,93),(x+1,98),(x-2,103)],.7,'dc7468')
    eye(s,66,54,f,shut); both and eye(s,196,54,f,shut,-1,.94)
    # brows, pulled in and up: not a smile anywhere
    BR=pal('3c2028','6c4030','8c5838','b07c4c'); s.shape([(18,21,1),(42,5.6),(72,-4),(102,-6.4),(121,-1),(122,3.4),(100,-1),(72,1.8),(46,10.6)],BR,R=4); m=s.last; [s.ink([(x,y),(x+4,y-2.6),(x+9,y-3.6)],BR[0],1,m) for x,y in((34,13),(46,8),(58,4),(70,1.6),(84,-.6),(98,-1.4))]
    s.shape([(143,-1),(162,-6.4),(190,-4),(218,5),(242,21,1),(214,10.6),(190,1.8),(162,-1),(142,3.4)],BR,R=4); m=s.last; [s.ink([(x,y),(x-4,y-2.6),(x-9,y-3.6)],BR[0],1,m) for x,y in((224,13),(212,8),(200,4),(188,1.6),(174,-.6),(160,-1.4))]
    k=(np.clip((xx-70)/150,0,1)*.42+np.clip((yy-90)/90,0,1)*.2>s.B); s.mixdots(k,'ffc070',.34); return s
def strands(f=0,n=6):
    """her hair, loose, across the near side and over her brow"""
    s=pane(k=K,o=(OX/K,OY/K)); t=f/n*math.tau; HA=BC.HAI
    for i,(P,w,sw) in enumerate((([(-84,-90),(-74,10),(-66,90),(-72,190)],[18,17,17,16],.5),([(-60,-90),(-52,0),(-40,90),(-52,190)],[17,15,16,14],.8),([(-34,-90),(-34,10),(-22,90),(-30,190)],[14,13,12,11],1.1),([(-50,-90),(-40,-10),(-52,70),(-36,190)],[6,5,5,4],1.6),([(-20,-90),(-22,-4),(-8,60),(-18,190)],[13,13,11,8],1.4),([(4,-90),(-6,-20),(2,24),(-6,70),(-2,120)],[9,8,6.4,4,.3],2.2),([(30,-90),(10,-34),(6,2),(16,34),(12,64)],[8,7,5,2.6,.3],2.8),([(-2,-90),(-14,0),(-2,64),(-12,130),(-4,168)],[5,5,4,2.4,.3],2.),([(66,-90),(40,-46),(26,-24),(22,-6)],[8,7,4,.3],1.4),([(150,-90),(122,-50),(100,-30),(92,-12)],[10,8.4,4.4,.3],1.6),([(130,-90),(140,-44),(160,-28),(176,-22)],[9,8,4.4,.3],1.5),([(214,-90),(216,-40),(226,20),(214,100),(222,190)],[24,20,17,13,11],.8),([(196,-80),(188,-40),(200,-14),(190,16)],[9,8,5,.3],2.),([(100,-90),(104,-60),(122,-42),(128,-26)],[9,8,4.4,.3],1.5))):
        g=lambda u:math.sin(t-u*2.4+i*.9)*sw*u*u; m_=len(P)-1; Q=[(x+g(j/m_),y) for j,(x,y) in enumerate(P)]; s.limb(Q,w,HA,cuts=(-.05,.34,.9)); m=s.last
        for o in(-.5,.1,.55): s.ink([(x+o*np.interp(j/m_,np.linspace(0,1,len(w)),w),y) for j,(x,y) in enumerate(Q)],HA[1] if o>-.4 else HA[-1],1.4 if w[0]>9 else 1,m)
    a=s.a[...,3]>0; X=(s.xx-OX)/K; k=a&(np.clip((10-X)/60,0,1)*1.05>s.B); s.mixdots(k,'2c1c4c',.45); rim=a&~np.roll(a,-1,1); rim=np.roll(rim,-1,1)&a; s.a[rim&(X<60),:3]=hx('f8c07c'); s.outline('241426'); return s
if __name__=='__main__':
    look([face(),strands()],to='/tmp/full.png'); I=face(0,.5).im(); I.alpha_composite(strands(2).im()); J=face(0,1).im(); J.alpha_composite(strands(3).im()); S=Image.open('/tmp/full.png'); S.paste(I.resize((360,330),0).convert('RGB'),(1320,560)); S.paste(J.resize((360,330),0).convert('RGB'),(1320,900)); S.save('/tmp/fx.png')
