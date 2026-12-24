from kit import *
LX,LY=150,118; HZ=226
def sky():
    s=pane(); xx,yy=s.xx,s.yy; v=np.clip(yy/HZ,0,1); s.tone(yy<H,v**1.25,['080a2a','0e1440','18205c','262e78','3c3c90','5c4ca4','8c64b4','c08cb8'],1.1); s.stars(230,170,seed=5)
    d=np.abs((yy-80)-(xx-240)*.30)/46; k=(1-d)*(.15+.6*vnoise(xx/24,yy/15,9))*.7>s.B; s.mixdots(k&(yy<190),'5c5cb8',.4); R=random.Random(4)
    for i in range(260): x=R.uniform(0,W); y=80+(x-240)*.30+R.gauss(0,16); s.dot(int(x),int(y),('8c94e8','d0d4ff','6c70c8')[i%3])
    return s
def cloud(w,h,sd):
    """a cloud, twice: by night, and with the light on it"""
    s=pane(w+20,h+14); xx,yy=s.xx,s.yy; cx,cy=w/2+10,h+6; R=random.Random(sd); m=np.zeros((h+14,w+20),bool); top=np.full((h+14,w+20),-9.)
    for i in range(15): x=cx+R.uniform(-.5,.5)*w*.9; r=h*R.uniform(.35,.8)*(1-abs(x-cx)/w*1.1); q=ellm(s,x,cy-r*.5,r*1.7,r); m|=q; u=(xx-x)/(r*1.7); v=(yy-cy+r*.5)/r; top=np.where(q,np.maximum(top,-(u*.5+v*.8)),top)
    m&=(yy<cy); lo=(cy-yy)/h; a=s.a.copy(); s.tone(m,np.clip(.34+.26*top+.22*lo+.2*(vnoise(xx/8,yy/4,sd)-.5),0,1),['24286c','3c3888','5c4ca4','8468bc','b088c8']); n=s.im().copy(); s.a[...]=0
    s.tone(m,np.clip(.40+.26*top-.12*lo+.2*(vnoise(xx/8,yy/4,sd)-.5),0,1),['6c4c98','a8689c','e8987c','f8c878','fff0b4']); return n,s.im()
def land():
    """what's under the tower, all the way home, twice: in the dark, and lit"""
    s=pane(); xx,yy=s.xx,s.yy; reg=np.full((H,W),-1); val=np.zeros((H,W)); Q=1.55
    def put(m,r,v): reg[m]=r; val[m]=np.broadcast_to(v,(H,W))[m]
    def ridge(f,r,sd,depth=34,base=.8,nx=15,ny=5): y0=f(xx); m=yy>=y0; d=(yy-y0)/depth; put(m,r,np.clip(base-d*.55+(vnoise(xx/nx,yy/ny,sd)-.5)*.34+(d<.07)*.4,0,1))
    ridge(lambda x:HZ-13*np.exp(-((x-60)/70)**2)-8*np.sin(x*.021+1)-4*np.sin(x*.06),7,1,26,.7)   # hills past the hills
    ridge(lambda x:HZ+8-20*np.exp(-((x-372)/40)**2)-5*np.sin(x*.03+1)-3*np.sin(x*.08),0,1,28)      # home's hill
    y0=HZ+15+2*np.sin(xx*.03); m=(yy>=y0); put(m,1,np.clip(.60-(yy-y0)/50+(vnoise(xx/15,yy/1.7,4)>.68)*.45,0,1))   # sea
    ridge(lambda x:264-16*np.clip((300-x)/140,-1,1)+5*np.sin(x*.027),2,7,40)
    for cx,cy,w in((270,272,54),(420,282,52),(196,262,40),(340,292,60)): d=(xx-cx)/w; f=cy-10*np.clip(1-d*d,0,1); m=(yy>f)&(yy<f+11)&(np.abs(d)<1); put(m&(reg==2),2,np.clip(.95-(d>.1)*.5-(yy-f)/22,0,1))
    ridge(lambda x:302+8*np.sin(x*.021+.6)-8*np.clip((x-330)/100,0,1),3,9,46,.55)
    R=random.Random(4); T=[]
    for i in range(210): x=R.uniform(40,W+6); y=300+8*math.sin(x*.021+.6)+R.uniform(0,40); T.append((y,x,R.uniform(6,10.5)*(.75+(y-296)/70)))
    fy=lambda x:346+9*np.sin(x*.017+2.2); ridge(fy,4,11,60,.8,19,6)
    for y,x,r in sorted(T):
        if y>fy(x)+3: continue
        e=ellm(s,x,y-r*.7,r+1.4,r*.95+1.4)&(yy>y-r*.9); put(e&(reg==3),3,.02); m=np.zeros((H,W),bool); L=np.full((H,W),-9.)
        for dx,dy,q in((0,0,1),(-.5,.2,.62),(.5,.24,.6),(-.1,-.45,.62)): c=ellm(s,x+dx*r,y-r*.7+dy*r,r*q*.8,r*q*.78); m|=c; L=np.where(c,np.maximum(L,.62-(((xx-x-dx*r)/(r*q))*.55+((yy-y+r*.7-dy*r)/(r*q)))*.38),L)
        put(m,3,np.clip(L-np.clip((yy-y+r*.6)/r,0,1)*.2+(vnoise(xx/2.4,yy/2.4,int(x))-.5)*.34,0,1))
    f4=(reg==4); rows=np.abs(((xx*.55+yy*2.2+6*np.sin(yy*.13)+3*np.sin(xx*.03))%13)-6.5)/6.5; val[f4]=np.clip(val[f4]*.55+rows[f4]*.42,0,1); k=f4&((np.abs(((xx*.9-yy*1.1)%118)-59)>57)); val[k]=.1
    ridge(lambda x:398+6*np.sin(x*.02)-22*np.exp(-((x-LX)/110)**2),5,13,46,.85,9,4)
    # the long road home
    P=[(196,452,17),(262,424,14),(322,398,11),(300,374,8.4),(214,352,6.8),(176,332,5.8),(238,314,5),(330,303,4.2),(338,289,3.6),(272,275,3),(284,263,2.5),(346,254,2.1),(378,243,1.8),(374,233,1.4),(371,224,1.)]; C=curve([p[:2] for p in P]); n=len(C)
    for i,(x,y) in enumerate(C): w=np.interp(i/(n-1)*(len(P)-1),range(len(P)),[p[2] for p in P]); m=(np.abs(xx+.5-x)<w)&(np.abs(yy+.5-y)<max(.7,w*.45)); put(m,6,np.clip(.68+(vnoise(xx/4,yy/2.4,3)-.5)*.6-(np.abs(xx+.5-x)>w*.82)*.35,0,1))
    dark={0:['141848','1c2458','283068','3c4080'],7:['242a68','303478','444490','5c54a0'],1:['101c54','18306c','244884','3c6ca0'],2:['34305c','4c4470','645880','7c6c90'],3:['0c1a34','122844','1a3a50','285060'],4:['28284c','3c3858','54505c','706858'],5:['0c2038','143048','1c4454','2c5c60'],6:['4c4468','645878','80708c','9c889c']}
    gold={0:['5c4078','905878','cc8074','f8b480'],7:['6c4c90','a06c98','d89090','f8c098'],1:['28589c','4c90c0','98d0d8','fffce0'],2:['b46848','e09858','f8c878','fff0b0'],3:['1c5044','348050','6cb058','c8e474'],4:['a86430','d89838','f8c850','fff098'],5:['20644c','40945c','80c464','d0ec84'],6:['a87450','d8a870','f8d8a0','fffadc']}
    out=[]
    for pals,up in((dark,0),(gold,.08)):
        s=pane()
        for r in pals: s.tone(reg==r,np.clip(val+up,0,1),pals[r])
        # home: the castle, on its hill, and the towns along the way
        w3=(('5c6494','444c7c','343a68') if not up else ('fff4dc','d8c0b0','b09898')); rf=('1c2c80','142060') if not up else ('4068dc','2c48ac'); X0,Y0=372,217
        for a,b,h in((-15,8,15),(-5,12,23),(9,8,17),(-18,37,8)):
            q=slice(Y0-h,Y0),slice(X0+a,X0+a+b); s.a[q]=(*hx(w3[0]),255); s.a[q[0],X0+a+b-2:X0+a+b]=(*hx(w3[2]),255); s.a[q[0],X0+a+b-4:X0+a+b-2]=(*hx(w3[1]),255); s.a[Y0-h:Y0-h+1,X0+a:X0+a+b:3]=(*hx(w3[2]),255)
        for a,b,h in((-15,8,15),(-5,12,23),(9,8,17)):
            for j in range(9): r=b/2*(1-j/9)+.8; s.a[Y0-h-1-j,int(X0+a+b/2-r):int(X0+a+b/2+r)]=(*hx(rf[j%3==0]),255)
        s.a[Y0-39:Y0-32,X0+1]=(*hx('c8b890'),255); s.a[Y0-39:Y0-36,X0+2:X0+6]=(*hx('d8483c' if up else '7c2c50'),255)
        for a,b in((-12,-8),(0,-14),(0,-8),(12,-10)): s.a[Y0+b:Y0+b+2,X0+a:X0+a+2]=(*hx('fcc850'),255)
        for x,y in((330,352),(341,356),(352,350),(232,368),(205,252),(214,254),(420,262),(303,328),(312,331),(420,380),(432,384),(262,254)):
            wl,dk,ro=('f8e4c0','c8a488','c85448') if up else ('5c4c70','443858','6c3450'); s.a[y-5:y,x-4:x+4]=(*hx(wl),255); s.a[y-5:y,x+2:x+4]=(*hx(dk),255)
            for j in range(4): s.a[y-6-j,x-5+j:x+5-j]=(*hx(ro),255)
            if up: s.a[y-4:y-2,x-2:x]=(*hx('fff0a0'),255)
        out.append(s)
    return out
def spire(lit=1):
    s=pane(); s.glow(LX,LY,150,'7c5cac',.42) if lit else 0
    if lit: s.glow(LX,LY,104,'d8806c',.55); s.glow(LX,LY,70,'fcc060',.8)
    tower(s,LX,416,int(LY-28*36/16-0),36,lit=1)
    # the door, with a light over it, and bushes where the walls come down
    m=(np.abs(s.xx+.5-LX)<11)&(s.yy>388)&(s.yy<416)|ellm(s,LX,388,11,10); s.a[m]=(*hx('10142c'),255); r=ellm(s,LX,388,14,13)&~m&(s.yy<389)|((np.abs(s.xx+.5-LX)<14)&~m&(s.yy>=389)&(s.yy<416)); s.tone(r,np.clip(.7-(s.xx-LX)/40,0,1),['30406c','6c7cac','a8b8e0']); s.tone(m&(s.yy>394),np.clip((s.yy-392)/30,0,1)*0+.5,['3c2c40','4c3444'],.8)
    R=random.Random(6)
    for i in range(26):
        x=LX+R.uniform(-92,92); 
        if abs(x-LX)<16: continue
        q=R.uniform(4,8); s.ball(x,417-q*.3,q*1.25,q,pal('0c2038','1c4c4c','34804c','7cc060','ccec84'),cuts=(-.1,.3,.8))
    return s
if __name__=='__main__':
    d,g=land(); n,l=cloud(120,30,3); S=sky(); put(S,n,300,60); T=spire()
    look([S,g,T],to='/tmp/full5.png'); I=S.im(); I.alpha_composite(d.im()); I.alpha_composite(T.im()); I.resize((960,880),0).convert('RGB').save('/tmp/f5d.png')
