# opening, picture 4: two old hands, and a paper bird unfolded into a letter
from kit import *
K=1.5; O=(240-80*K,222-60*K)
SK=pal('6c3444','b4746c','dca084','f4c8a4','ffe8d0'); QN=pal('7c4458','c08088','e4b4a8','f8dcc8','fff4ea'); CU=(-.12,.26,.66,.95); CY=(-.45,-.08,.30,.97)
BLU=pal('101c4c','1c3480','2c50b4','4c7cdc','94b8f4'); FUR=pal('8c7c94','c8bccc','ece4e8','ffffff'); PLM=pal('4c1c30','84304c','b84c5c','dc7c74','f8b89c'); GLD=pal('7c4c1c','c88428','f4c458','fff0a4')
PAP=['a88468','d4b490','f0d8b4','fcf0d4','fffcf0']
def sun(xx,yy,f=0.):
    b=xx-(yy*-.55+372); w=np.clip(1-np.abs(b)/86,0,1); return np.clip(w*2.2,0,1)*(1-.75*((np.abs(b-14)<4)|(np.abs(b+30)<3)))
def sunlit(s,m,B,mul=(1.62,1.46,1.10),add=(30,20,2),a=.92):
    k=m&(sun(s.xx,s.yy)*a>B); s.a[k,:3]=np.clip(s.a[k,:3]*np.array(mul)+add,0,255).astype(np.uint8); return s
def back():
    """a dark table by a tall window: a bar of sun comes across it, and there's a candle nobody's thought to put out"""
    s=pane(); xx,yy=s.xx,s.yy; hz=132
    # the room behind, out of the light
    m=yy<hz; r=np.floor(yy/18); q=(xx+(r%2)*22)%44; g=vnoise(np.floor((xx+(r%2)*22)/44)*1.7,r*2.3,4); s.tone(m,np.clip(.30+(g-.5)*.3+np.clip((xx-240)/500,-.3,.3)*-.5-((yy%18<1.2)|(q<1.4))*.2,0,1),['14162e','1e2240','2a3054','384068','4c5480'],.9)
    # the table: old boards, running away from us
    m=yy>=hz; t=(yy-hz)/(H-hz); u=(xx-240)/(1+t*1.5)/62; n=np.floor(u+50); f=(u+50)%1; gr=vnoise(u*9+n*7,yy/26+n*3,8)*.55+vnoise(u*30+n*5,yy/40,9)*.45; s.tone(m,np.clip(.34+(gr-.5)*.55+(vnoise(n*3.1,n*0,5)-.5)*.25-(f<.025)*.4-(1-t)*.08,0,1),['1c1020','341c28','502c30','70423a','925c46'],1.)
    s.a[(yy>=hz)&(yy<hz+3)]=(*hx('8c5c4c'),255); s.a[(yy>=hz+3)&(yy<hz+4)]=(*hx('140c1c'),255)
    sunlit(s,yy<hz,s.B,(1.25,1.2,1.05),(18,14,6),.5); sunlit(s,yy>=hz,s.B); return s
def candle(f=0,n=8):
    s=pane(); x,y=172,112; s.k=1; s.o=(0,0); IR=pal('2c1c2c','6c4428','b87c34','e8b858','fff0a4'); W_=pal('8c6c5c','d0b090','f4e0bc','fffaec')
    s.ball(x,y+38,24,7,IR); s.ball(x,y+35,15,4,IR); s.shape([(x-7,y),(x+7,y),(x+7.6,y+34),(x-7.6,y+34)],W_,R=6); m=s.last; s.shape([(x-8,y),(x-4,y-3),(x+5,y-3),(x+8,y),(x+8,y+6),(x+5.6,y+13),(x+3,y+5),(x-2,y+4),(x-5,y+17),(x-8,y+8)],W_,R=3); s.ink([(x,y-2),(x+.6,y-8)],'2c1c2c',1.6); return s
def paper(dy=0,sk=0.):
    """creased where it was a bird. Two neat lines"""
    s=pane(k=K,o=(O[0]/K,O[1]/K+dy)); T_=[(39,3),(80,-3+sk),(121,2),(125,40),(122,88),(80,94-sk),(38,89),(35,42)]; 
    s.shape([(x+3,y+6) for x,y in T_[:]],pal('140c1c','1c1020','1c1020'),raw=True,line=False); m=s.mask([s.T([(39,3),(80,-3+sk),(121,2),(125,42),(122,89),(80,94-sk),(38,89),(35,42)])])
    X=(s.xx+.5-O[0])/K; Y=(s.yy+.5-O[1])/K-dy; v=np.full((H,W),.74)
    # folds: each side of a crease faces another way
    for (ax,ay,bx,by),a in(((80,-4,80,92),.10),((30,42,130,42),-.07),((39,3,122,89),.09),((121,2,38,89),-.08),((80,-4,30,42),.05),((80,-4,130,42),-.05),((56,20,56,70),.03)):
        q=((bx-ax)*(Y-ay)-(by-ay)*(X-ax))/math.hypot(bx-ax,by-ay); v+=a*np.sign(q)*.5+a*np.exp(-np.abs(q)/7)*np.sign(q); v-=np.exp(-(q/.7)**2)*.16
    v+=(vnoise(s.xx/7,s.yy/5,3)-.5)*.08-np.clip((X-80)/160,-1,1)*-.12-np.clip((Y-60)/140,0,1)*.2; s.tone(m,np.clip(v,0,1),PAP,.75); e=m&~ero(m); s.a[e]=(*hx('8c6450'),255); sunlit(s,m,s.B,(1.05,1.02,.94),(10,7,0),.9)
    # the writing: loops and strokes, nothing you could read
    R=random.Random(12); INK='3c2c5c'
    for y0,xs,words in((27,49,(12,6,17,5,8)),(41,49,(8,15,5,12,6))):
        x=xs
        for w in words:
            x1=min(x+w,112); pts=[]; q=x
            while q<x1: h=R.choice((1.6,1.6,1.8,4.2,1.7)); pts+=[(q,y0),(q+.7,y0-h),(q+1.5,y0-.2)]; R.random()<.14 and pts.append((q+1.2,y0+2.8)); q+=1.9
            for a,b in zip(pts,pts[1:]): s.ink([a,b],INK,1,m)
            x=x1+4
    # signed, with a flourish
    s.ink([(66,60),(70,53),(72,60),(75,56),(77,60),(80,54),(82,60),(85,57),(87,60),(91,53),(94,60),(98,58)],INK,1,m); s.ink([(62,65),(76,63),(92,64.4),(101,61)],INK,1,m); return s
def nail(s,x,y,a,p):
    s.pose(0,0,a,x,y); s.shape([(x-1.9,y-1.5),(x+1.9,y-1.5),(x+2.1,y+1.2),(x,y+2.1),(x-2.1,y+1.2)],[p[1],p[3],p[4]],R=2,inner='c08c80'); s.pose()
def sleeve(s,a,b,wa,wb,p,trim=None):
    s.limb([a,b],[wa,wb],p,cuts=(-.1,.34,.84)); m=s.last; dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy); ux,uy=dx/l,dy/l; nx,ny=-uy,ux
    for i in range(7):
        t=.18+i*.76/7; w=wa+(wb-wa)*t; o=(-.7,.2,-.25,.62,-.5,.4,-.05)[i]*w; x,y=a[0]+dx*t+nx*o,a[1]+dy*t+ny*o; L=l*(.16+.05*(i%3)); s.ink([(x,y),(x+ux*L*.5+nx*2,y+uy*L*.5+ny*2),(x+ux*L,y+uy*L)],p[1],1.8,m,taper=1); s.ink([(x+nx*1.4,y+ny*1.4),(x+ux*L*.45+nx*3.2,y+uy*L*.45+ny*3.2)],p[-1],1,m)
    return ux,uy,nx,ny
def cuff(s,c,ux,uy,nx,ny,w,fur=1):
    if fur:
        s.limb([(c[0]-nx*w,c[1]-ny*w),(c[0]+nx*w,c[1]+ny*w)],[6.6,6.6],FUR,cuts=(-.2,.3,.8)); m=s.last
        for i in range(5): q=-.8+i*.4; x,y=c[0]+nx*w*q+ux*(1.8 if i%2 else -1.8),c[1]+ny*w*q+uy*(1.8 if i%2 else -1.8); s.ink([(x-ux*1.4,y-uy*1.4),(x+ux*1.4,y+uy*1.4)],'2c2440',1.8,m)
    else: s.limb([(c[0]-nx*w,c[1]-ny*w),(c[0]+nx*w,c[1]+ny*w)],[3.4,3.4],GLD)
def king(part=0):
    """holding it by its two lower corners. 0: what's behind the paper, 1: the thumbs, on top of it"""
    s=pane(k=K,o=(O[0]/K,O[1]/K))
    for sg in(-1,1):
        c=lambda x:80+sg*x
        if not part:
            a=(c(128),236); b=(c(60),112); u=sleeve(s,a,b,44,19,BLU); s.limb([(c(58),108),(c(50),90)],[11.6,10.4],SK,cuts=CU); cuff(s,(c(57.6),108),*u,18.4)
            # the back of the hand, and what the years have left on it; the fingers go on behind the sheet
            for j,(x,y) in enumerate(((50,64.6),(53.4,70.4),(55,76.8),(54.6,83))): s.limb([(c(x-10),y-3.4),(c(x-3),y-1.4),(c(x),y)],[4.6,4.7,4.3],SK,cuts=CY,inner='b87c6c'); m=s.last; s.ink([(c(x-1),y-2.6),(c(x+2),y-1)],SK[4],1,m); s.ink([(c(x-4),y+2),(c(x-1.6),y+3)],'c88c78',1,m)
            if sg<0: s.limb([(c(48.6),66.8),(c(51.6),61)],[1.7,1.7],GLD); s.ball(c(53),62.6,2.3,2.5,pal('4c1430','a82844','f06070','ffd0c8')) # his ring
        else:
            # the ball of the thumb, and the thumb lying along the paper
            s.shape([(c(58),100),(c(60),90),(c(56),80),(c(48),76),(c(41),80),(c(39),88),(c(43),97),(c(50),103)],SK,R=9,cuts=CY,inner='c08470'); m=s.last
            for p in([(c(55),98),(c(50),94),(c(46),86)],[(c(57),92),(c(53),88),(c(50),82)]): s.ink(p,'c88c78',1,m)
            s.limb([(c(48),88),(c(38.6),78.6),(c(31),68)],[7,5.4,4.3],SK,cuts=CY,inner='b87c6c'); m=s.last; [s.ink([(c(37+q),74.4+q),(c(41.4+q),80.4+q)],'c88c78',1,m) for q in(-1.6,1)]; s.ink([(c(45),83),(c(39),76),(c(33.6),68.4)],SK[4],1,m); nail(s,c(31.6),66.8,sg*-34,SK)
            for x,y in((52,92),(47,95),(54,87)): s.dot(int((c(x)+O[0]/K)*K),int((y+O[1]/K)*K),'c08470',m)
    return s
def queen():
    """hers, on his sleeve"""
    s=pane(k=K,o=(O[0]/K-10,O[1]/K+13)); u=sleeve(s,(262,84),(176,104),36,15,PLM)
    s.limb([(176,104),(162,108)],[8,7.2],QN,cuts=CU); cuff(s,(175,104.2),*u,15.6,0); cuff(s,(179,103.2),*u,16.2,0)
    s.ball(155,110,11.4,8.8,QN,rot=-14,cuts=CY,inner='d0988c'); m=s.last; [s.ink(q,'dca898',1,m) for q in([(161,106),(153,107),(147,109)],[(162,111),(154,112),(148,114)])]
    for j,(ex,ey) in enumerate(((131,110),(130.6,117.4),(134,124),(141,128.6))):
        mx,my=148+j*1.8,106.6+j*3.2; s.limb([(mx,my),((mx+ex)/2-.6,(my+ey)/2-2),(ex,ey)],[4.1,3.8,2.8],QN,cuts=CY,inner='c08088'); m=s.last; kx,ky=(mx+ex)/2-1,(my+ey)/2-1.8; s.ink([(kx-.4,ky-2),(kx+.4,ky+2)],'d8a098',1,m); nail(s,ex+.4,ey+.2,78-j*13,QN)
        if j==2: s.limb([(mx-5.6,my-2.6),(mx-4.4,my+4.6)],[1.4,1.4],GLD)
    s.limb([(158,102.6),(147,98.6),(139,99.4)],[3.8,3.6,2.7],QN,cuts=CY,inner='c08088'); nail(s,139.4,99.2,84,QN); return s
def warm(s):
    """out of the sun it's all a shade bluer, and in it, gold"""
    m=s.a[...,3]>0; n=m&~(sun(s.xx,s.yy)>s.B); s.a[n,:3]=np.clip(s.a[n,:3]*np.array((.76,.74,.88)),0,255).astype(np.uint8); return sunlit(s,m,s.B,(1.08,1.02,.92),(14,8,0),1.)
def all_(sk=0,dy=0):
    out=[king(0).outline('24142c'),paper(dy,sk),king(1).outline('24142c'),queen().outline('24142c')]; return [warm(out[0]),out[1],warm(out[2]),warm(out[3])]
if __name__=='__main__':
    c=candle(); fl=pane(); flame(fl,172.6,106,26,1); g=pane(); g.glow(172,96,110,'8c4c40',.45); g.glow(172,96,50,'f0a050',.6)
    look([back(),c,g,fl]+all_(),to='/tmp/fx.png')
