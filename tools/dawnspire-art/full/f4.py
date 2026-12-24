# the rescue, picture 4: her face, turned to the window, and the valley with no lights in it. Her shadow's a little too tall
from faces import *
K=1.72; OX,OY=205,240
HX=270 # the wall stops here, and the window starts
def back():
    s=pane(); xx,yy=s.xx,s.yy; hz=250
    # out there
    s.tone(yy<H,np.clip(yy/hz,0,1)**1.2,['080c2c','0e143e','182058','243074','384890','5868ac'],1.1); s.stars(230,190,seed=21); s.glow(420,70,76,'34449c',.5); s.glow(420,70,40,'5870c4',.6); m=ellm(s,420,70,17,17); u=(xx-420-(yy-70)*.7)/22; s.tone(m,np.clip(.8+u*.3+(vnoise(xx/7,yy/6,3)-.5)*.3,0,1),['98a8dc','c4d0f4','ecf0ff','ffffff'],.9)
    for y0,am,sd,c,z in((222,11,2,['1c2864','263478','36488c'],.4),(248,13,5,['141c50','1c2862','2a3a78'],.6),(284,12,9,['0e1540','16204e','223064'],.8),(326,14,14,['0a1030','10183e','1a2652'],1.),(378,12,20,['060a22','0a1130','121c44'],1.2)):
        f=y0+am*np.sin(xx*.017+sd)+am*.5*np.sin(xx*.043+sd*2.1); m=yy>f; s.tone(m,np.clip(.95-(yy-f)/40+(vnoise(xx/9,yy/4,sd)-.5)*.3,0,1),c,1.); R=random.Random(sd)
        for i in range(int(16*z)+5):
            x=R.uniform(HX-10,W); y=y0+am*math.sin(x*.017+sd)+am*.5*math.sin(x*.043+sd*2.1); h=R.uniform(5,9)*(z+.5); m=(np.abs(xx+.5-x)<(yy-y+h)*.30)&(yy<y+2)&(yy>y-h); s.a[m]=(*hx(c[0]),255)
    # the river, the only thing that shines
    r=np.clip((yy-258)/140,0,1); x=392-60*np.sin(r*4.4+.6)*r+10*np.sin(r*13); m=(yy>262)&(yy<400)&(np.abs(xx-x)<1+r*5)&(s.B<.75); s.tone(m,.9-r*.4,['4c64b4','8ca8e4','c4d8ff'],.9)
    # a village, all its windows dark
    for x,y,w in((352,304,9),(364,302,8),(376,305,10),(424,258,6),(433,258,5)): m=(np.abs(xx-x)<w*.6)&(yy>y-w*.7)&(yy<y+2); s.a[m]=(*hx('0a0e2c'),255); m=(np.abs(xx-x)<w*.8-(y-w*.7-yy)*1.1)&(yy<=y-w*.7)&(yy>y-w*1.5); s.tone(m,np.clip(.7-(xx-x)/w*.5,0,1),['141c4c','2c3c7c','5068b0']); m=(np.abs(xx-x-1)<1.2)&(yy>y-w*.45)&(yy<y-w*.1); s.a[m]=(*hx('04061a'),255)
    # the edge of the window: thick stone, moon on it
    for x in(HX,462):
        m=np.abs(xx-x)<13; u=(xx-x)/13; s.tone(m,np.clip(.34+u*.34+(vnoise(np.floor(yy/26)*3.1,x+0*xx,3)-.5)*.2,0,1),['0a0e2a','1a2250','323e78','5868a8','90a4dc'],.9); s.a[m&(yy%26<1.4)]=(*hx('080b22'),255); s.a[m&(np.abs(u)>.92)]=(*hx('060818'),255)
    # the wall behind her
    m=xx<HX-13; r=np.floor(yy/30); q=(xx+(r%2)*34)/68; n=np.floor(q); fq=q%1; L=np.clip(1-np.hypot((xx-190)/190,(yy-190)/230),0,1); s.tone(m,np.clip(.20+(vnoise(n*2.3+7,r*3.1,4)-.5)*.16+L*.62+(vnoise(xx/5,yy/4,9)-.5)*.06,0,1),['0e1234','1a2250','2a3670','40508e','5c70b0','8094cc'],1.); sm=m&((yy%30<1.5)|(fq<.022)); s.a[sm]=(*hx('0c1030'),255); s.mixdots(m&~sm&(yy%30<3)&(L>s.B*.8),'a0b4e8',.3); return s
def shadow():
    """hers, but the neck's a good deal too long, and it's got its head on one side"""
    def flat(q): return q.a[...,3]>0
    h=flat(face()); b=flat(body()); ys=np.arange(H)[:,None]; xs=np.arange(W)[None,:]; cx=OX-24
    # the head: hers, tipped, and lifted right off
    a=math.radians(-13); dx,dy=(xs-cx+6)/.94,(ys-92)/1.04; X=dx*math.cos(a)+dy*math.sin(a)+OX; Y=-dx*math.sin(a)+dy*math.cos(a)+OY; g=h[np.clip(Y,0,H-1).astype(int),np.clip(X,0,W-1).astype(int)]
    u=np.clip((ys-140)/128,0,1); g|=(np.abs(xs-cx-7*np.sin(u*3.1))<9+22*u**5+6*(1-u)**4)&(ys>140)&(ys<272)
    X=(xs-cx)/1.04+OX; Y=(ys-262)/1.+OY+96*1.; g|=b[np.clip(Y,0,H-1).astype(int),np.clip(X,0,W-1).astype(int)]&(ys>=258)
    s=pane(); s.a[g]=(*hx('090c22'),255); q=g
    for v in(.25,.5,.75): e=q&~ero(q,iterations=2); s.a[e&(s.B>v)]=0; q=ero(q,iterations=2)
    s.a[s.xx>=HX-13]=0; return s
def body():
    s=pane(k=K,o=(OX/K,OY/K)); s.limb([(4,30),(2,56)],[9,11],SKB,cuts=(-.2,.3,.97)); s.shape([(-54,120),(-48,76),(-30,60),(-10,54),(14,54),(32,59),(48,74),(56,120)],SKB,R=16,cuts=(-.4,-.05,.97)); m=s.last; [s.ink(P,SKB[1],1.5,m) for P in([(-26,68),(-7,73)],[(12,73),(30,67)])]
    s.shape([(-64,130),(-60,92),(-46,74),(-22,82),(3,87),(26,82),(46,72),(60,90),(66,130)],BC.GOW,R=14); m=s.last; s.ink([(-46,76),(-21,84),(3,89),(25,84),(46,74)],BC.GLD[2],2.6,m); return s
def hair(sw=0): s=pane(k=K,o=(OX/K,OY/K)); back_hair(s,sw,104); return s
def front(sw=0):
    s=pane(k=K,o=(OX/K,OY/K)); s.shape([(-35,20),(-27,36),(-23,60),(-26,86),(-34+sw,112,1),(-36+sw*.7,96),(-44+sw,106,1),(-44,74),(-40,44)],HB,R=7,cuts=(-.05,.34,.9)); m=s.last; [s.ink(P,HB[1],1.6,m) for P in([(-33,34),(-31,66),(-36+sw*.8,98)],[(-38,42),(-39,68),(-42+sw*.8,96)])]; return s
def face(e='soft',look_=(.85,-.1),mo='calm',sw=0): s=pane(k=K,o=(OX/K,OY/K)); head(s,e,mo,look_,5,1,wild=1,sw=sw); return s
def light(s):
    """the moon's on the window side of her now"""
    a=s.a[...,3]>0; x=(s.xx-OX+16+(s.yy-OY)*.10)/22; k=a&(np.clip(.5-x,0,1)>s.B); s.a[k,:3]=np.clip(s.a[k,:3]*np.array((.50,.54,.78)),0,255).astype(np.uint8); k=a&~k; s.a[k,:3]=np.clip(s.a[k,:3]*np.array((.88,.93,1.05)),0,255).astype(np.uint8); r=a&~np.roll(a,-3,1)&np.roll(a,1,1)&(s.xx>OX); s.a[r&(s.B<.9),:3]=hx('c4d8ff'); return s
if __name__=='__main__': look([back(),shadow()]+[light(p.outline('0c0a1c')) for p in(hair(),body(),front(),face())],to='/tmp/fx.png')
