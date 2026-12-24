import sys; sys.path[:0]=['/home/claude/work/map','/home/claude/work/map/comic']
import warden2 as w, numpy as np, os
from base import *
from tall1 import small
import hallpic2 as hallpic
W=452; R1,R2,R3=166,226,264; H=R1+R2+R3+8
s=Pane(W,H); xx,yy=s.xx,s.yy
def put(im,cx,by): b=Image.fromarray(s.a); b.alpha_composite(im,(int(cx-im.width/2),int(by-im.height+3))); s.a[...]=np.asarray(b)
def room(y0,h,fl,seed,lite): # the lamp hall's wall and floor, in the tower's own stone
    wall=(yy>=y0)&(yy<y0+fl); r=np.floor((yy-y0)/12); o=xx+(r%2)*13; q=np.floor(o/26); v=.36+(vnoise(q*3.3,r*2.7,seed)-.5)*.35-(np.abs((yy-y0)/fl-.6))*.25
    for x,y,rr,a in lite: v=v+a*np.clip(1-np.hypot(xx-x,yy-y)/rr,0,1)
    P=['14122a','231f40','352f58','4c4674','6c6694','948cb4']; s.tone(wall,np.clip(v,0,1),P); sm=wall&(((yy-y0)%12<1)|(o%26<1)); s.a[sm,:3]=(s.a[sm,:3]*.6).astype(np.uint8)
    f=(yy>=y0+fl)&(yy<y0+h); d=(yy-y0-fl)/(h-fl+.01); rr_=np.floor(np.sqrt(d+.001)*4); o=(xx-W/2)/(1+d*.5)+(rr_%2)*17; q=np.floor(o/34); v=.5+(vnoise(q*2.1,rr_*3.1,seed+4)-.5)*.3-d*.12
    for x,y,k,a in lite: v=v+a*.8*np.clip(1-np.hypot((xx-x)*.8,(yy-y0-fl-8)*2)/k,0,1)
    s.tone(f,np.clip(v,0,1),P); sm=f&((np.abs(np.sqrt(d+.001)*4%1)<.05)|(o%34<1)); s.a[sm,:3]=(s.a[sm,:3]*.66).astype(np.uint8); e=(yy>=y0+fl-5)&(yy<y0+fl); s.a[e]=(*hx('4c4674'),255); e=(yy>=y0+fl-5)&(yy<y0+fl-4); s.a[e]=(*hx('8c84b0'),255); e=(yy==y0+fl-1); s.a[e]=(*hx('0c0a1c'),255)
    e=(yy==y0+h-1)|(yy==y0+h-2); s.a[e]=(*hx('08061a'),255)
B1=R1-16; room(0,R1,R1-34,3,[(170,30,90,.2),(376,96,80,.12)])
X=[(42,'her'),(116,w.keeper),(196,w.lookout),(264,w.bell),(370,w.door)]
for x,f in X[1:]: s.shadow(x,B1+1,{w.keeper:34,w.lookout:20,w.bell:22,w.door:48}[f],4,150)
s.shadow(42,B1+1,13,3,150); B2=R1+R2-18; room(R1,R2,R2-40,8,[(150,R1+90,110,.14)]); s.shadow(140,B2+1,84,7,160); s.shadow(318,B2+1,40,4,150); s.shadow(414,B2+1,13,3,150); y3=R1+R2
m=(xx>=304)&(yy>=y3); s.tone(m,.4+0*yy,['14122a','231f40','2c284c']); s.a[(xx>=304)&(xx<306)&(yy>=y3)]=(*hx('08061a'),255)
base=s.a.copy(); N=12; F=[]
for k in range(N):
    ph=k/N; s.a[...]=base
    small(s,42,B1,'her',0,'idle'); 
    for j,(x,f) in enumerate(X[1:]): put(f(ph=(ph+j*.17)%1).im(),x,B1+2)
    put(w.first(ph=ph).im(),140,B2+2); put(w.gloam(ph).im(),318,B2+3); small(s,414,B2,'her',0,'idle',True)
    b=Image.fromarray(s.a); b.paste(hallpic.hall(ph),(0,y3)); s.a[...]=np.asarray(b)
    for i,(f,x,y) in enumerate(((w.keeper,342,66),(w.lookout,404,66),(w.bell,342,120),(w.door,404,130),(w.gloam,342,196))): im=w.wee(f,ph=ph); s.shadow(x,y3+y-1,im.width//2-3,2.4,150); put(im,x,y3+y)
    F.append(Image.fromarray(s.a).crop((0,0,W,H-8)).convert('RGB'))
F[0].resize((F[0].width*3,F[0].height*3),0).save('/tmp/ws.png')
pal_=F[0].quantize(128,dither=0); G=[f.quantize(palette=pal_,dither=0).resize((f.width*2,f.height*2),0) for f in F]; G[0].save('/tmp/ws.gif',save_all=True,append_images=G[1:],duration=130,loop=0,disposal=1); print(os.path.getsize('/tmp/ws.gif')//1024,'KB')
