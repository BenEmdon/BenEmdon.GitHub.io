import sys; sys.path[:0]=['/home/claude/work/map','/home/claude/work/map/comic']
import warden as w, numpy as np
from base import Pane,hx,B4
from PIL import Image
def hall():
    I=Image.open('/tmp/hall.png').convert('RGBA'); W,H=I.size; s=Pane(W,H); xx,yy=s.xx,s.yy
    T=lambda x,y:(x*16+24,y*16+30-0)
    I.load(); s.a[...]=np.asarray(I); keep=np.asarray(I).copy()
    lk=(8,3)
    # what it sees: the longest and widest on the road, always drawn on the floor
    on=set()
    for d in range(1,9):
        r=min(4,(d+1)//2)
        for k in range(-r,r+1): on.add((lk[0]+k,lk[1]+d))
    
    for x,y in on:
        a,b=T(x,y); m=(xx>=a)&(xx<a+16)&(yy>=b)&(yy<b+16); h=m&(((xx+yy)%8)<2); q=s.a[m,:3].astype(float); s.a[m,:3]=(q*.72+np.array(hx('f8a840'))*.28).astype(np.uint8); q=s.a[h,:3].astype(float); s.a[h,:3]=(q*.4+np.array(hx('ffc850'))*.6).astype(np.uint8)
        for (i,j),e in(((0,-1),m&(yy<b+1)),((0,1),m&(yy>=b+15)),((-1,0),m&(xx<a+1)),((1,0),m&(xx>=a+15))):
            if (x+i,y+j) not in on: s.a[e]=(*hx('fff0b0'),255)
    items=[]
    def put(im,x,y,glow=None): items.append((y,im,x,y,glow))
    off=dict(on=0); K=w.wee(w.keeper,**off); B=w.wee(w.bell,**off); D=w.wee(w.door); L=w.wee(w.lookout); K1=w.wee(w.keeper)
    for y in(5.6,8.8): put(K,2.4,y)
    for y in(5.6,8.8,12): put(K if y!=8.8 else K1,14.6,y,None if y!=8.8 else 26)
    put(L,lk[0]+.5,lk[1]+1,58); put(D,4.1,2.5,30); put(B,12.4,2.6); put(B,5.4,14)
    chest=Image.open('/tmp/chest.png') if False else None
    for y,im,x,yy0,g in sorted(items,key=lambda q:q[0]):
        px,py=int(x*16+24),int(yy0*16+30)
        if g: s.glow(px,py-int(im.height*.75 if im.height>50 else im.height*.6),g,'fcc060',.5,m=(yy>18)&(xx>24)); 
        s.shadow(px,py-1,im.width//2-3,3,120); s.over(im,px-im.width//2,py-im.height+1) if hasattr(s,'over') and False else None
        b=Image.fromarray(s.a); b.alpha_composite(im,(px-im.width//2,py-im.height+2)); s.a[...]=np.asarray(b)
    return Image.fromarray(s.a)
if __name__=='__main__': i=hall(); i.resize((i.width*4,i.height*4),0).convert('RGB').save('/tmp/h4.png')
