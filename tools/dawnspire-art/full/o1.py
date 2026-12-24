# opening, picture 1 (and home, picture 4): the road over five hills to the tower
from kit import *
TX,TB=246,199; LAMP=(TX,TB-37)
DUSK=dict(sky=['141a4c','1e2a68','343c86','54489a','7c549f','a8609c','cc7090','e48884','f0a488'],far=['54408c','6c4c98','8c5ca0','b470a4'],
 hill=[['4c3c80','6c4c90','98649c','d48698','fcb490'],['38346e','4c4882','70608e','ac7c90','ec9c80'],['243460','345072','4c6c78','88887c','dca070'],['16284e','22485e','386a62','749064','d0a864'],['0c1c3c','163850','28584e','548454','b4ac60']],
 road=['544070','7c5c88','b0849c','f0b89c','ffdcb4'],tree=['101c40','1a3450','2c5450','6c7c58','d09c68'],grass=['0a1632','122c48','20504c','4c7c50','a8a058'],crest=(.42,1.))
NIGHT=dict(sky=['060820','0a1030','101a48','182860','243c78','345490','4c70a4'],far=['101c48','182858','203468','2c4478'],
 hill=[['142454','1c3468','2c4c80','50749c','88a8c0'],['102048','183060','284874','486c90','7c9cb4'],['0c1c40','143054','20486c','406c84','6c94a4'],['08162e','102844','1c4458','386470','608c8c'],['060e24','0c2038','163848','2c585c','4c7c74']],
 road=['28345c','3c4c78','5c7098','8ca0b8','bcccd4'],tree=['060e24','0c1c38','183848','34585c','608c84'],grass=['050a1c','0a1c34','143444','2c545a','54807c'],crest=(.35,.8))
def crest(i,x):
    return (lambda x:204-7*np.exp(-((x-TX)/46)**2)+9*np.clip(np.abs(x-TX)/240,0,1)+3*np.sin(x*.05+1),
            lambda x:228+8*np.sin(x*.017+.4)-9*np.exp(-((x-400)/60)**2)+2.4*np.sin(x*.06),
            lambda x:258-15*np.exp(-((x-120)/95)**2)+6*np.sin(x*.019+3)+2*np.sin(x*.07+1),
            lambda x:300-20*np.exp(-((x-392)/105)**2)+7*np.sin(x*.015+1.4),
            lambda x:356-26*np.exp(-((x-60)/130)**2)+8*np.sin(x*.012+5.2))[i](x)
DEEP=(26,33,46,62,96)
#        x at the top, x at the foot, half its width at each, how it bends
ROAD=((TX,214,.9,2.2,5),(268,214,1.7,4.4,-10),(196,284,3.,8.4,16),(292,150,6.4,17,-22),(208,262,13,33,26))
def sky(P=DUSK,night=0):
    s=pane(); xx,yy=s.xx,s.yy; v=np.clip(yy/210,0,1); d=np.hypot((xx-TX)/300,(yy-196)/120)
    s.tone(yy<H,np.clip(v**1.15+(0 if night else .14*np.clip(1-d,0,1)),0,1),P['sky'],1.15); s.stars(260 if night else 90,150 if night else 84,seed=5)
    if night:
        d=np.abs((yy-70)-(xx-240)*.26)/40; k=(1-d)*(.15+.6*vnoise(xx/24,yy/15,9))*.7>s.B; s.mixdots(k&(yy<170),'4c5cac',.35)
    return s
def cloud(w,h,sd,night=0):
    s=pane(w+20,h+14); xx,yy=s.xx,s.yy; cx,cy=w/2+10,h+6; R=random.Random(sd); m=np.zeros((h+14,w+20),bool); top=np.full((h+14,w+20),-9.)
    for i in range(17): x=cx+R.uniform(-.5,.5)*w*.92; r=h*R.uniform(.3,.8)*(1-abs(x-cx)/w*1.2); q=ellm(s,x,cy-r*.5,r*2.1,r); m|=q; u=(xx-x)/(r*2.1); v=(yy-cy+r*.5)/r; top=np.where(q,np.maximum(top,v*.8-u*.1),top)
    m&=yy<cy; s.tone(m,np.clip(.36+.34*top+.16*(yy-cy)/h+.22*(vnoise(xx/9,yy/3.4,sd)-.5)+.12,0,1),['16204c','20305c','2c4470','40608c'] if night else ['4c4494','7c549c','b8649c','f08c88','fcc08c','ffe4b0'],1.1); return s.im()
def tree(s,x,y,r,p,kind=0,sd=1):
    xx,yy=s.xx,s.yy
    if kind: # a poplar: tall, thin, leaning on nothing
        h=r*3.4; u=(yy+.5-(y-h))/h; w=r*.52*np.sin(np.clip(u,0,1)**.62*math.pi)**.7+.3; m=(np.abs(xx+.5-x)<w)&(u>0)&(u<.97); v=.36-(xx-x)/r*.05+(np.abs(xx+.5-x)>w-1.1)*.42*(1-u*.5)+(vnoise(xx/1.6,yy/2.6,sd)-.5)*.5; s.tone(m,np.clip(v,0,1),p,.8); return
    s.a[int(y-r*.4):int(y+1),int(x):int(x+max(1,r*.16))]=(*hx(p[0]),255); m=np.zeros(xx.shape,bool); L=np.full(xx.shape,-9.)
    for dx,dy,q in((0,0,1),(-.62,.26,.62),(.62,.3,.6),(-.2,-.5,.66),(.34,-.36,.6)): c=ellm(s,x+dx*r,y-r*.95+dy*r,r*q*.86,r*q*.76); m|=c; L=np.where(c,np.maximum(L,.40-((yy-y+r*.95-dy*r)/(r*q))*.46),L)
    s.tone(m,np.clip(L-np.clip((yy-y+r*.7)/r,0,1)*.3+(vnoise(xx/2.2,yy/2,sd)-.5)*.5,0,1),p,.9)
def land(P=DUSK,night=0):
    s=pane(); xx,yy=s.xx,s.yy; R=random.Random(8)
    y0=196-9*np.exp(-((xx-90)/60)**2)-12*np.exp(-((xx-400)/80)**2)-4*np.sin(xx*.04); m=yy>=y0; s.tone(m,np.clip(.9-(yy-y0)/22+(vnoise(xx/14,yy/4,2)-.5)*.4,0,1),P['far'])
    for i in range(5):
        y0=crest(i,xx); d=yy-y0; m=d>=0; D=DEEP[i]; near=(i+1)/5; g=vnoise(xx/(5+i*5),yy/(2+i*1.8),20+i)-.5; tuft=vnoise(xx/(1.2+i*.5),yy/(1.6+i*.9),40+i)-.5
        # lit along the top, where the last of the light comes over it, and dark in the dip behind the next
        v=P['crest'][0]+.10-np.clip(d/D,0,1.2)*.44+g*.42+tuft*.30*near+np.exp(-d/(1.4+i*.9))*.55*P['crest'][1]
        s.tone(m,np.clip(v,0,1),P['hill'][i],1.)
        if i>1: # rows of something somebody planted, on two of them
            f=m&(d>4)&(((xx>330+i*6)&(i==2))|((xx<150)&(i==3))); r=np.abs(((xx*(.5 if i==2 else -.62)+yy*2.0+5*np.sin(yy*.1))%(9+i*2))-(4.5+i))/(4.5+i); k=f&(r<.34); s.mixdots(k,P['hill'][i][0],.5)
        x0,x1,w0,w1,b=ROAD[i]; t=np.clip(d/D,0,1.4); xc=x0+(x1-x0)*t**1.15+b*np.sin(np.clip(t,0,1)*math.pi); w=w0+(w1-w0)*t**1.1; w=w*(1+.12*(vnoise(yy/3.,xx*0+i,7)-.5)); r=m&(np.abs(xx+.5-xc)<w); u=(xx+.5-xc)/np.maximum(w,.5)
        rut=(np.abs(np.abs(u)-.45)<.12)&(w>6); s.tone(r,np.clip(.74-t*.42+(vnoise(xx/(2+i),yy/(1.2+i*.6),9)-.5)*.5-(np.abs(u)>.8)*.22-rut*.2+np.exp(-d/2.5)*.25,0,1),P['road'],1.)
        if w1>8: # grass over the edges of it
            for q in range(90 if i==4 else 50):
                tt=R.uniform(.02,1.1); yq=int(crest(i,np.array(x0*1.))+tt*D); sg=R.choice((-1,1)); xq=x0+(x1-x0)*tt**1.15+b*math.sin(min(1,tt)*math.pi)+sg*(w0+(w1-w0)*tt**1.1); h=R.uniform(2,3+i*1.3)
                for z in range(int(h)): X=int(xq-sg*z*.3); Y=yq-z; 0<=X<W and 0<=Y<H and m[Y,X] and s.dot(X,Y,P['hill'][i][1 if z<h*.5 else 3])
        T=P['tree']; TR={0:[(60,4.2),(70,5),(82,3.6),(150,3),(158,3.6),(318,3.4),(326,4.4),(336,3.6),(440,4),(452,5)],1:[(28,6),(42,7.4),(56,6),(128,5),(320,5),(334,6.4),(422,7),(438,8),(456,6)],
             2:[(20,8),(38,10),(352,8.6),(372,10.4),(392,8),(468,9),(142,6.4)],3:[(24,12),(50,14),(76,11),(396,12),(424,16),(454,13)],4:[(6,20),(38,17)]}[i]
        for j,(x,r) in enumerate(TR): tree(s,x,float(crest(i,np.array(x*1.)))+1.5,r,T if i>1 else [P['hill'][i][0],P['hill'][i][0],P['hill'][i][1],P['hill'][i][2],P['hill'][i][4]],0,j+i*7)
        PO={1:[(248,3.3),(256,3.6)],2:[(176,5),(212,5.6),(222,5.2)],3:[(276,8),(320,8.6),(334,8)],4:[(172,13),(156,12)]}.get(i,[])
        for j,(x,r) in enumerate(PO): tree(s,x,float(crest(i,np.array(x*1.)))+2,r,T if i>1 else [P['hill'][i][0],P['hill'][i][0],P['hill'][i][1],P['hill'][i][2],P['hill'][i][4]],1,j+i*5)
        if i==0: tower_(s,night)
    # a wall with a gap in it for the road, and a milestone, on the nearest hill
    for sg,x0,x1 in((-1,-4,150),(1,300,486)):
        for x in range(x0,x1,1):
            y=crest(4,np.array(x*1.))+30+abs(x-226)*.10; 
            for z in range(11):
                Y=int(y-z); r=z//4; q=(x+r*5)%11; e=q==0 or z%4==3; n=vnoise(np.array((x+r*5)//11*1.7),np.array(r*2.3),5); 
                if 0<=x<W and 0<=Y<H and not (z>7 and vnoise(np.array(x/7.),np.array(0.),3)<.3): s.a[Y,x]=(*hx(P['road'][0] if e else P['road'][3] if z>=9 else P['road'][2] if n>.55 else P['road'][1]),255)
    return s
def tower_(s,night):
    x,b=TX,TB; st=['241c50','3c3070','54448c','7c5ca0','c88098'] if not night else ['142050','243464','384c80','6480a4','a0b8cc']
    def drum(a,w,y0,y1): m=(np.abs(s.xx+.5-a)<w)&(s.yy>=y0)&(s.yy<y1); u=(s.xx+.5-a)/w; s.tone(m,np.clip(.42+np.abs(u)**2*.42*np.sign(u)*1+(s.yy%3==0)*-.12,0,1),st,.7)
    def cone(a,w,y0,y1):
        for y in range(y0,y1): r=w*((y+1-y0)/(y1-y0)); m=(s.yy==y)&(np.abs(s.xx+.5-a)<r); s.tone(m,np.clip(.3+(s.xx+.5-a)/r*.4,0,1),['1c2468','2c3c94','4c5cb8','a878b8'] if not night else ['101c58','1c3080','3450a4','6c8cc8'],.6)
    drum(x-9,3,b-18,b+3); cone(x-9,4.4,b-26,b-18); drum(x+10,3,b-22,b+3); cone(x+10,4.4,b-30,b-22)
    drum(x,5,b-32,b+3); drum(x,6.4,b-34,b-31); m=(np.abs(s.xx+.5-x)<4.4)&(s.yy>=b-41)&(s.yy<b-34); s.a[m]=(*hx('fff4c0'),255); s.a[m&(np.abs(s.xx+.5-x)>3.4)]=(*hx('fcb858'),255); s.a[b-41:b-34,x-2:x-1]=(*hx('c87848'),255); s.a[b-41:b-34,x+1:x+2]=(*hx('c87848'),255); cone(x,7,b-54,b-41)
    s.a[b-59:b-53,x-1:x]=(*hx(st[3]),255); s.a[b-22:b-19,x-1:x+1]=(*hx(st[0]),255); s.a[b-12:b-9,x-1:x+1]=(*hx(st[0]),255)
CL=((150,22,3,262,88),(96,15,8,62,54),(104,13,5,92,126))
def grass(f,n=6,P=DUSK,sd=3):
    """long grass, close, on both sides. It leans and comes back"""
    s=pane(); R=random.Random(sd); g=P['grass']; B=[]
    for i in range(330):
        x=R.uniform(-10,W+10); e=abs(x-238)/98; 
        if e<.52: continue
        B.append((R.uniform(0,1),x,min(1.35,.5+e*.62)*R.uniform(40,84)))
    for z,x,h in sorted(B):
        by=H+6-z*0; t=f/n*math.tau; lean=(3+5*math.sin(t+x*.030))*(h/60)+R.uniform(-3,5); c=g[1 if z<.35 else 2 if z<.7 else 3]; pts=[(x,by),(x+lean*.25,by-h*.5),(x+lean,by-h)]; q=curve(pts) if False else [((1-u)**2*pts[0][0]+2*u*(1-u)*pts[1][0]+u*u*pts[2][0],(1-u)**2*pts[0][1]+2*u*(1-u)*pts[1][1]+u*u*pts[2][1]) for u in np.linspace(0,1,int(h))]
        for j,(a,b) in enumerate(q):
            u=j/len(q); w=2 if u<.55 and h>46 else 1; a=int(a); b=int(b); k=g[4] if u>.86 and z>.4 else c if u>.2 else g[0]
            for d in range(w): 0<=a+d<W and 0<=b<H and s.dot(a+d,b,k)
        if z>.72 and h>56: # and gone to seed, some of it
            a,b=q[-1]
            for j in range(7): 
                for d in(-1,0,1) if 1<j<6 else(0,): X,Y=int(a+d+j*lean*-.01),int(b+j-3); 0<=X<W and 0<=Y<H and s.dot(X,Y,g[4] if d<1 else g[3])
    return s
if __name__=='__main__':
    P,n=(NIGHT,1) if len(sys.argv)>1 else (DUSK,0); S=sky(P,n); 
    for w,h,sd,x,y in CL: put(S,cloud(w,h,sd,n),x,y)
    look([S,land(P,n),grass(1,P=P)],to='/tmp/fx.png')
