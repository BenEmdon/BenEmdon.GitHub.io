# opening, picture 2: the same tower from close below, and its lamp going out
from kit import *
CX=240; LY=128
ST=['080a1e','0e1230','161c42','222a58','38406f']; RIM='9c5c94'; TOPY=146
def hw(y): return 47+ (y-TOPY)*.150
def sky():
    s=pane(); xx,yy=s.xx,s.yy; v=np.clip((yy+10*vnoise(xx/60,yy/18,3))/H,0,1); s.tone(yy<H,v**1.5,['0c1034','141a4c','1e2464','30307c','4c3c8c','6c4894','905494','b4648c'],1.15)
    for y0,h,sd,a in((236,16,3,.7),(300,22,7,1.),(356,20,11,1.)): # long thin bars of cloud
        d=np.abs(yy-y0-6*np.sin(xx/70+sd))/h; k=np.clip(1-d,0,1)*np.clip(vnoise(xx/46,yy/3.2,sd)*1.7-.5,0,1)*a; s.mixdots(k>s.B,'2c2c70',.55); e=np.clip(1-np.abs(yy-y0-h*.55-6*np.sin(xx/70+sd))/(h*.4),0,1)*np.clip(vnoise(xx/46,yy/3.2,sd)*1.9-.5,0,1)*a; s.mixdots(e*.9>s.B,'d47c94',.42)
    return s
def drum(s,cx,f,y0,y1,p=ST,row=13,bw=24,c0=.0,c1=.30,lit=0):
    xx,yy=s.xx,s.yy; w=f(yy); u=np.clip((xx+.5-cx)/w,-1,1); lift=np.interp(yy,[y0,y1],[c1,c0])*w*(1-np.sqrt(1-u*u)); q=yy-lift
    m=(np.abs(xx+.5-cx)<w)&(q>=y0)&(yy<y1); t=(q-y0)/(H-y0); r=np.floor((np.clip(t,0,2)**.86)*(H-y0)/row); a=np.arcsin(u)/1.571; n=np.floor(a*8+(r%2)*.5); fr=(np.clip(t,0,2)**.86*(H-y0)/row)%1; fa=(a*8+(r%2)*.5)%1
    seam=(fr>.88)|(fa<.045); hi=(fr<.14)&~seam; g=vnoise(n*1.7+9,r*1.3+3,5); v=.30+np.abs(u)**3*.24+(g-.5)*.34+hi*.12+np.clip((yy-300)/300,0,1)*.1; s.tone(m,np.clip(v,0,1),p,.9); s.a[m&seam]=(*hx(p[0]),255)
    e=m&(np.abs(xx+.5-cx)>w-2.2); s.a[e&(s.B<.8)]=(*hx(RIM),255); return m
def slit(s,x,y,k=1.):
    m=((np.abs(s.xx+.5-x)<3.4*k)&(s.yy>y)&(s.yy<y+20*k))|ellm(s,x,y,3.4*k,4.6*k); s.a[m]=(*hx('04050f'),255); e=np.roll(m,1,1)&~m; s.a[e]=(*hx('38406f'),255); e=np.roll(m,1,0)&~m&(s.yy>y+8); s.a[e]=(*hx('4c5488'),255)
def turret(s,cx,y,w0,k,base):
    drum(s,cx,lambda q:w0+(q-y)*k,y,base,row=10); xx,yy=s.xx,s.yy
    ring(s,cx,y+3,w0*1.22,9,5); cone(s,cx,y-7,w0*1.36,58)
def ring(s,cx,y,w,h,n,lit=0):
    """a ring of battlements, from underneath"""
    xx,yy=s.xx,s.yy; u=np.clip((xx+.5-cx)/w,-1,1); f=y+.30*w*(1-np.sqrt(1-u*u)); inn=np.abs(xx+.5-cx)<w
    m=inn&(yy>=f-h)&(yy<f+h*.55); s.tone(m,np.clip(.44+np.abs(u)**3*.3-(yy-f+h)/h*.26,0,1),ST,.8)
    a=np.arcsin(u)/1.571; tooth=(np.floor(a*n*1.5+100.25)%2==0); m2=inn&(yy>=f-h*2.0)&(yy<f-h)&tooth; s.tone(m2,np.clip(.5+np.abs(u)**3*.3,0,1),ST,.8); s.a[inn&(np.abs(yy-f+h)<.8)]=(*hx(ST[4]),255)
    cor=inn&(yy>=f+h*.55)&(yy<f+h*1.15)&(((a*n*2.4)%1)<.52)&(np.abs(u)<.96); s.a[cor]=(*hx(ST[1]),255); s.a[inn&(np.abs(yy-f-h*.55)<.9)]=(*hx('04050f'),255)
    e=(m|m2)&(np.abs(xx+.5-cx)>w-2); s.a[e]=(*hx(RIM),255)
def cone(s,cx,y,w,h):
    xx,yy=s.xx,s.yy; u=np.clip((xx+.5-cx)/w,-1,1); f=y+.26*w*(1-np.sqrt(1-u*u)); t=(f-yy)/h; r=w*np.clip(1-t,0,1)**.92; m=(yy<=f)&(t<1)&(np.abs(xx+.5-cx)<r+.3); q=(xx+.5-cx)/np.maximum(r,.6)
    P=['070a22','0c1238','141e54','203070','38509c']; row=((f-yy)/ (4+3*(1-np.clip(t,0,1))))%1; s.tone(m,np.clip(.34+np.abs(q)**3*.3+(vnoise(np.floor(q*9),np.floor((f-yy)/6),4)-.5)*.3-(row<.2)*.2,0,1),P,.9)
    s.a[(np.abs(xx+.5-cx)<w)&(yy>f)&(yy<=f+3)]=(*hx('04050f'),255); e=m&(np.abs(xx+.5-cx)>r-1.6); s.a[e]=(*hx(RIM),255); s.a[int(y-h-9):int(y-h+2),int(cx)-1:int(cx)+1]=(*hx('38406f'),255)
def body():
    s=pane(); turret(s,CX-84,246,21,.09,H); turret(s,CX+92,206,23,.095,H); drum(s,CX,hw,TOPY,H,c1=.34)
    for x,y,k in((CX-14,196,.8),(CX+12,268,1.),(CX-16,346,1.25),(CX-86,300,.8),(CX+96,282,.85)): slit(s,x,y,k)
    # the lamp room: posts, and nothing to see between them now
    xx,yy=s.xx,s.yy; m=(np.abs(xx+.5-CX)<43)&(yy>=100)&(yy<146); s.tone(m,.2+(yy-100)/140,['05061a','0a0d28','101638'],.9)
    for q in(-.98,-.62,-.2,.2,.62,.98): x=CX+q*42; w=3.4 if abs(q)<.5 else 2.6; k=(np.abs(xx+.5-x)<w)&(yy>=98)&(yy<148); s.tone(k,np.clip(.4+(xx+.5-x)/w*.3,0,1),ST[1:],.8)
    ring(s,CX,150,61,13,11); cone(s,CX,104,57,72)
    # firs, crowding round its feet
    R=random.Random(5)
    for x,h,b in((18,150,452),(66,118,450),(104,84,448),(148,56,446),(338,60,446),(380,96,450),(424,136,452),(468,170,454)): fir(s,x,b,h,R)
    return s
def fir(s,x,b,h,R):
    xx,yy=s.xx,s.yy; t=(yy-(b-h))/h; saw=(t*(7+h/40)+R.random())%1; w=h*.30*np.clip(t,0,1)**.85*(.55+.55*saw)*(1+.25*(vnoise(yy/2.,xx*0+x,3)-.5)); d=np.abs(xx+.5-x-np.sin(t*9)*1.2); m=(t>0)&(yy<b)&(d<w); s.tone(m,np.clip(.2+(d/np.maximum(w,.5))**2*.35+saw*.18+(vnoise(xx/2,yy/2,int(x))-.5)*.3,0,1),['050818','0a1028','101c3c','203054'],.9)
def lit():
    """the lamp still burning, and what it lights: laid over the dark one"""
    s=pane(); xx,yy=s.xx,s.yy; s.glow(CX,LY-6,170,'5c3c84',.5); s.glow(CX,LY-6,116,'b0587c',.6); s.glow(CX,LY-6,76,'f0945c',.9); t=pane(); over(t,body()); a=t.a[...,3]>0
    keep=np.zeros((H,W),bool); room=(np.abs(xx+.5-CX)<43)&(yy>=100)&(yy<139); C=np.asarray(t.a[...,:3]).sum(2); post=np.zeros((H,W),bool)
    for q in(-.98,-.62,-.2,.2,.62,.98): x=CX+q*42; w=3.4 if abs(q)<.5 else 2.6; post|=(np.abs(xx+.5-x)<w)
    s.a[a]=0; m=room&~post&(yy>=101); d=np.hypot((xx-CX)/46,(yy-LY)/30); s.tone(m,np.clip(1.08-d*.9,0,1),['e87c3c','fcac48','fcd470','fff2b0','ffffff'],1.1); k=room&post; s.tone(k,np.clip(1-d*.7,0,1),['4c2c44','8c4c48','d08848'],.9)
    # light up under the eaves, on the backs of the battlements, and down the wall a little way
    g=np.exp(-((yy-102)/9)**2)*(np.abs(xx-CX)<57)*np.clip(1.1-np.abs(xx-CX)/64,0,1); k=a&~room&(yy<108)&(g*1.1>s.B); s.a[k]=(*hx('d88848'),255); g=np.clip(1-(yy-138)/16,0,1)*(yy>137)*np.clip(1.1-np.abs(xx-CX)/64,0,1); k=a&~room&(yy>136)&(yy<158)&(g*.9>s.B); s.a[k]=(*hx('c87844'),255)
    g=np.clip(1-(yy-160)/90,0,1)*(yy>158)*(np.abs(xx-CX)<hw(yy)-2); k=a&(g*.42>s.B)&(C>90); s.a[k]=(*hx('6c4468'),255); return s
def smoke(f,n=8):
    s=pane(); xx,yy=s.xx,s.yy; ph=f/n; h=(112-yy)/112; q=np.clip(h,0,1.1)
    nz=lambda p:vnoise(xx/15+40,(yy+ (p*46))/11+40,6)*.62+vnoise(xx/6+9,(yy+p*70)/5+40,9)*.38
    N=nz(ph)*(1-ph)+nz(ph-1)*ph; cx=CX+30+34*q**1.2+9*np.sin(q*7-ph*math.tau)*q; w=5+26*q; d=np.abs(xx-cx)/w; v=(1-d**1.6)*(1.1-q*.55)+(N-.5)*1.9-.12; m=(h>-.02)&(v>s.B*.75+.12); s.tone(m,np.clip(v*.62,0,1),['2c2c64','443c7c','6c5494','a07ca8'],1.); s.a[body_mask()]=0; return s
_bm=None
def body_mask():
    global _bm
    if _bm is None: _bm=body().a[...,3]>0
    return _bm
if __name__=='__main__':
    b=body(); look([sky(),smoke(2),b,lit()] if len(sys.argv)>1 else [sky(),smoke(2),b],to='/tmp/fx.png'); look([sky(),b,lit()],to='/tmp/fy.png')
    A=Image.open('/tmp/fx.png'); B=Image.open('/tmp/fy.png'); A.paste(B.crop((0,0,585,1266)).resize((390,844),0),(1165,560)) if A.width>1400 else 0; A.save('/tmp/fx.png')
