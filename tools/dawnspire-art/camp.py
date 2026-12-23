# Caravan camps: wagons with a rounded roof, a bonfire, tents, a log to sit on, flags on a string.  python3 camp.py  -> camp.png + atlas entries
import json,os,math,random
import numpy as np
from PIL import Image
G='/home/claude/benemdon.github.io/assets/img/game/'; O=(42,24,40)
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16
H=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))
def new(w,h): return np.zeros((h,w,4),np.uint8)
def P(a,x,y,c,al=255):
    x,y=int(x),int(y)
    if 0<=x<a.shape[1] and 0<=y<a.shape[0]: a[y,x]=(*(H(c) if isinstance(c,str) else c),al)
def rect(a,x0,y0,x1,y1,c): [P(a,x,y,c) for y in range(y0,y1+1) for x in range(x0,x1+1)]
def box(a,x0,y0,x1,y1,c): rect(a,x0,y0,x1,y1,O); rect(a,x0+1,y0+1,x1-1,y1-1,c)
def tone(pal,v,x,y): # v 0..1 light, in dots between the steps
    k=v*(len(pal)-1); i=int(k); return pal[min(len(pal)-1,i+(1 if k-i>BAY[y%4,x%4]*.6+.2 else 0))]
def shadow(a,cx,y,rx,ry):
    for j in range(-int(ry)-1,int(ry)+2):
        for i in range(-int(rx)-1,int(rx)+2):
            if (i/rx)**2+(j/ry)**2<=1:
                X,Y=int(cx+i),int(y+j)
                if 0<=X<a.shape[1] and 0<=Y<a.shape[0] and a[Y,X,3]==0: a[Y,X]=(*H('28384c'),92)
WOOD=['5c3830','84503c','a86c40','c98a4e','e0ac68']
ROOF=dict(red=['8c3040','b44848','d9685c','f09478'],blue=['2c4478','3c64a0','5490c4','8cc0dc'],green=['1f5c54','2f8468','54ac74','98d088'],gold=['94603c','c48838','e8b84c','fce08c'],plum=['503468','78508c','a478b0','d0a8d0'])
SIDE=dict(red=['b8885c','e0bc88','f8e4b8'],blue=['a08878','d4c0a4','f4e8cc'],green=['a88c58','d8c088','f4e8bc'],gold=['4c7c7c','70a8a0','a4d4c0'],plum=['b4886c','e0b890','f8dcb8'])
def wheel(a,cx,cy,r,hub='e8b84c'):
    for y in range(-r,r+1):
        for x in range(-r,r+1):
            d=math.hypot(x,y)
            if d>r+.3: continue
            if d>r-.8: c=O
            elif d>r-2.6: c=WOOD[3] if y<0 else WOOD[2]
            elif d<1.6: c=hub
            else:
                an=(math.atan2(y,x)/math.pi*4+8.0)%1; c=WOOD[2] if min(an,1-an)*d<.75 else (34,22,40)
            P(a,cx+x,cy+y,c)
def wagon(col,shop=None,seed=0):
    w,h=64,60; a=new(w,h); pal,wal=ROOF[col],SIDE[col]; x0,x1=8,55; top,bot=22,46
    # the bed it sits on, then the side
    rect(a,x0-2,bot,x1+2,bot+3,O); rect(a,x0-1,bot+1,x1+1,bot+2,WOOD[2]); rect(a,x0-1,bot+1,x1+1,bot+1,WOOD[3])
    for y in range(top,bot+1):
        lean=(bot-y)//9 # wider at the top, as these are
        for x in range(x0-lean,x1+lean+1):
            e=x in(x0-lean,x1+lean); v=.95-(x-x0)/(x1-x0)*.55-(y<top+5)*.45
            P(a,x,y,O if e else wal[0] if (x-x0)%8==7 else tone(wal,max(0,v),x,y))
    rect(a,x0,bot-4,x1,bot-4,O); [P(a,x,y,pal[2 if y==bot-3 else 1]) for y in range(bot-3,bot) for x in range(x0+1,x1)]
    # the roof: a barrel, with ribs
    for y in range(3,top+4):
        t=(y-3)/(top+1); half=30*(1-(1-min(1,t*1.15))**2.4)**.5 if y<top else 30
        cx=31.5; L,R=int(round(cx-half)),int(round(cx+half))
        for x in range(L,R+1):
            u=(x-cx)/30; v=1.05-t*.85-u*.28; k=tone(pal,max(0,min(1,v)),x,y)
            if (x-3)%10==0 and y>5: k=pal[0] if v<.6 else pal[1]
            P(a,x,y,k)
    E=a[...,3]>0
    # a scalloped edge of cream along the eave
    for x in range(2,62):
        k=(x-2)%6
        for y in range(top,top+(5 if k in(1,2,3,4) else 4)): P(a,x,y,'fff0d0' if ((x-2)//6)%2 else pal[2])
        P(a,x,top+(5 if k in(1,2,3,4) else 4),O); P(a,x,top-1,O)
    rect(a,1,top-1,1,top+4,O); rect(a,62,top-1,62,top+4,O)
    # chimney
    rect(a,44,0,49,6,O); rect(a,45,1,48,5,'9890a8'); rect(a,45,1,45,5,'c8c4d4'); rect(a,43,0,50,1,O); rect(a,44,1,49,1,'b4b0c4')
    if shop: # the side lets down into a counter
        box(a,14,28,49,39,(48,28,44)); 
        for x in range(15,49): P(a,x,29,'2c1828'); 
        for i,g in enumerate(shop):
            gx=16+i*8
            if g=='card': box(a,gx,30,gx+6,38,'fff0d0'); rect(a,gx+2,32,gx+4,35,pal[1]); P(a,gx+3,33,'ffe48c')
            elif g=='jar': box(a,gx,32,gx+5,38,'58a8b0'); rect(a,gx+1,33,gx+2,36,'b4f0e4'); rect(a,gx+1,31,gx+4,31,WOOD[3])
            elif g=='pot': box(a,gx,33,gx+6,38,'d9685c'); rect(a,gx+1,34,gx+2,35,'f8b898'); rect(a,gx+1,31,gx+5,32,'54ac74'); P(a,gx+3,30,'f09cb0')
            elif g=='lamp': rect(a,gx+3,30,gx+3,31,O); box(a,gx+1,32,gx+5,38,'ffd060'); rect(a,gx+2,33,gx+3,35,'fffce0')
            elif g=='bun': box(a,gx,33,gx+6,38,'e0984c'); rect(a,gx+1,34,gx+5,35,'fcd890'); P(a,gx+2,34,'fff6d8'); P(a,gx+4,35,'b8703c')
        rect(a,11,39,52,42,O); rect(a,12,40,51,41,WOOD[3]); rect(a,12,40,51,40,WOOD[4]); [rect(a,x,43,x+1,45,O) for x in(14,48)]
        # the flap, propped up over it
        for x in range(13,51): P(a,x,28,WOOD[4]); P(a,x,27,WOOD[2]) if x%2 else 0
    else:
        # a round-topped door with steps down between the wheels, a warm window either side
        rect(a,26,30,38,45,O); rect(a,27,29,37,29,O); rect(a,27,30,37,45,pal[1]); rect(a,28,30,36,44,pal[2]); rect(a,32,31,32,44,pal[1]); rect(a,28,30,28,44,pal[3]); P(a,35,39,'ffe48c'); P(a,35,40,'c48838')
        box(a,29,32,35,36,'ffd878'); rect(a,32,33,32,35,O)
        for wx in(12,43):
            box(a,wx,30,wx+9,38,'ffd070'); rect(a,wx+1,31,wx+3,33,'fff0b0'); rect(a,wx+4,30,wx+4,38,O); rect(a,wx,34,wx+9,34,O)
            rect(a,wx-1,39,wx+10,41,O); [P(a,x,40,WOOD[3]) for x in range(wx,wx+10)]; [P(a,x,38,('54ac74','f09478','54ac74','fce08c')[x%4]) for x in range(wx,wx+10)]
    wheel(a,16,50,7,H(('fce08c'))); wheel(a,48,50,7,H('fce08c'))
    if not shop: rect(a,26,48,38,50,O); rect(a,27,47,37,49,WOOD[3]); rect(a,25,51,39,54,O); rect(a,26,51,38,53,WOOD[2]); rect(a,26,51,38,51,WOOD[4])
    # the shafts, resting on the ground
    for i in range(9): P(a,x0-3-i,bot+2+i,O); P(a,x0-3-i,bot+1+i,WOOD[3]); P(a,x0-3-i,bot+i,O)
    # one outline round the roof
    b=a.copy(); s=a[...,3]==255
    for y in range(h):
        for x in range(w):
            if not s[y,x] and any(0<=y+j<h and 0<=x+i<w and s[y+j,x+i] and tuple(a[y+j,x+i,:3])!=O for i,j in((1,0),(-1,0),(0,1),(0,-1))): b[y,x]=(*O,255)
    shadow(b,w/2+2,h-5,30,4); return Image.fromarray(b)
def fire(f,k=1.,state='lit'):
    w,h=44,48; a=new(w,h); cx,by=21.5,41; R=random.Random(4)
    # stones in a ring, back ones first
    ring=[(math.cos(t)*16,math.sin(t)*5.4) for t in np.linspace(math.pi*1.02,math.pi*3.02,12,endpoint=False)]
    def stone(x,y,i):
        r=3.6+(i*7%3)*.4
        for j in range(-5,5):
            for m in range(-5,6):
                d=(m/r)**2+(j/(r*.8))**2
                if d<=1.0: P(a,cx+x+m,by+y+j,O if d>.68 else ['6c6480','8c84a0','b4acc4'][0 if j>0 else 2 if m<0 and j<-1 else 1])
    for i,(x,y) in enumerate(ring):
        if y<0: stone(x,y,i)
    for j in range(-4,5):
        for m in range(-14,15):
            if (m/14)**2+(j/4.4)**2<=1: P(a,cx+m,by+j,'3c2c3c' if state!='lit' or (m*3+j*5+f)%7 else 'd9685c')
    for s,(dx,hh) in enumerate(((-11,-9),(11,-9),(-5,-13),(6,-12))): # logs leaning together
        for t in np.linspace(0,1,24):
            x=cx+dx*(1-t*.86); y=by+2+hh*t
            for m in(-2,-1,0,1,2): P(a,x+m,y,O if abs(m)==2 else WOOD[2 if m<0 else 1] if state!='lit' or t<.6 else 'b44848')
    if state!='dead':
        cols=['c83c38','f07838','fcb040','ffe484','fffce0']; hgt=(30 if state=='lit' else 13)*k
        for y in range(0,int(by+3)):
            t=(by+2-y)/hgt
            if t<0 or t>1.12: continue
            for x in range(w):
                sw=math.sin(t*5.2-f*math.pi/3+.6)*2.6*t+math.sin(t*9+f*math.pi*2/3)*1.1*t; u=abs(x-cx-sw)
                wd=(11 if state=='lit' else 6)*(1-t**1.35)*(1+.18*math.sin(t*8-f*math.pi/3*2+x*.5)) if t<1 else 0
                if u<wd: q=(1-u/max(.1,wd))*.75+(1-t)*.45; P(a,x,y,cols[min(4,int(q*4.4+BAY[y%4,x%4]*.55))])
        for i in range(5): # sparks
            t=((f/6)+i*.23)%1; X=cx+math.sin(i*2.4+t*3)*(6+t*7); Y=by-14-t*28
            if state=='lit' and t<.85: P(a,X,Y,'ffe484' if t<.5 else 'f07838')
    for i,(x,y) in enumerate(ring):
        if y>=0: stone(x,y,i)
    shadow(a,cx+1,by+3,20,5); return Image.fromarray(a)
def tent(col):
    w,h=46,40; a=new(w,h); pal=ROOF[col]; top,by=4,34
    for y in range(top,by+1):
        t=(y-top)/(by-top); L=22-20*t**1.12; R=22+20*t**1.12
        for x in range(int(L),int(R)+1):
            st=int((x-22)/(t*20+.6)*3.4+20)%2; v=.95-((x-L)/(R-L+1))*.75
            P(a,x,y,tone(pal if st else ['c8a884','e8d0a8','fff0d0'],max(0,v),x,y))
        l=6.5*max(0,t-.18)/.82
        for x in range(int(22-l),int(22+l)+1):
            if t>.2: P(a,x,y,(52,28,48) if t<.86 else (76,40,56))
        if t>.2: P(a,22-l-1,y,pal[3]); P(a,22-l-2,y,pal[2]); P(a,22+l+1,y,pal[0])
    for y in range(0,top+3): P(a,22,y,WOOD[1])
    for i,l in enumerate((5,7,6,4)): [P(a,23+x,i,pal[2]) for x in range(l)]
    b=a.copy(); s=a[...,3]==255
    for y in range(h):
        for x in range(w):
            if not s[y,x] and any(0<=y+j<h and 0<=x+i<w and s[y+j,x+i] for i,j in((1,0),(-1,0),(0,1),(0,-1))): b[y,x]=(*O,255)
    shadow(b,24,35,21,3.4); return Image.fromarray(b)
def log():
    a=new(30,16)
    for y in range(3,12):
        for x in range(2,26): d=(y-7)/4.4; P(a,x,y,O if abs(d)>.9 or x==2 else tone(WOOD[:4],.9-(d+1)*.42,x,y) if (x*5+y*9)%17 else WOOD[1])
    for y in range(-5,6):
        for x in range(-4,5):
            d=(x/3.8)**2+(y/4.8)**2
            if d<=1: P(a,25+x,7+y,O if d>.72 else 'f0cc94' if d>.4 or d<.12 else 'c98a4e')
    shadow(a,15,12,14,2.6); return Image.fromarray(a)
def flags(): # a string of flags, 64 across, hung over the way in
    a=new(66,18); C=['d9685c','fce08c','5490c4','fff0d0','54ac74']
    for x in range(1,65): P(a,x,1+round(5*(1-((x-32.5)/32)**2)),O)
    for i in range(8):
        x=3+i*8; y=2+round(5*(1-((x+3-32.5)/32)**2))
        for j in range(6): 
            l=3-j//2
            for m in range(-l,l+1): P(a,x+3+m,y+j,O if abs(m)==l or j==5 else C[i%5])
    return Image.fromarray(a)
OUT={}
def reg(n,ims,ay,acts=None): OUT[n]=(ims if isinstance(ims,list) else [ims],ay,acts)
for c in ROOF: reg('prop/wagon-'+c,wagon(c),54); reg('prop/tent-'+c,tent(c),34)
reg('prop/wagon-shop',wagon('red',['card','jar','pot','card','lamp']),54); reg('prop/wagon-bakes',wagon('gold',['bun','jar','bun','lamp','bun']),54); reg('prop/wagon-charms',wagon('plum',['lamp','pot','card','jar','lamp']),54)
reg('prop/bonfire',[fire(0,state='dead')]+[fire(i,.5,'catching') for i in range(3)]+[fire(i) for i in range(6)],41,dict(dead=[0,1],catching=[1,3,8],lit=[4,6,8]))
reg('prop/log',log(),11); reg('prop/flags',flags(),2)
if __name__=='__main__':
    W=512;x=y=rh=0;pos={}
    for n,(I,ay,ac) in OUT.items():
        w=I[0].width*len(I)
        if x+w>W: x=0;y+=rh;rh=0
        pos[n]=(x,y); x+=w; rh=max(rh,I[0].height)
    S=Image.new('RGBA',(W,y+rh)); at=json.load(open(G+'atlas.json'))
    for n,(I,ay,ac) in OUT.items():
        for i,im in enumerate(I): S.paste(im,(pos[n][0]+i*im.width,pos[n][1]))
        at[n]=dict(s='camp',x=pos[n][0],y=pos[n][1],w=I[0].width,h=I[0].height,ax=I[0].width//2,ay=ay,f=len(I),k='s',**(dict(acts=ac) if ac else {}))
    S.save(G+'camp.png',optimize=True); json.dump(at,open(G+'atlas.json','w'),separators=(',',':')); print(S.size,os.path.getsize(G+'camp.png'))
    b=Image.new('RGBA',S.size,(143,188,94,255)); b.alpha_composite(S); b.resize((S.width*3,S.height*3),0).convert('RGB').save('/tmp/z.png')
