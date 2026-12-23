# Houses, boats, the wreck, the cave and the rest of the bigger things on the map.
from props import *
import props
props_out=dict(props.OUT); OUT={}
def reg(name,im,ax=None,ay=None,frames=1,acts=None): OUT[name]=dict(im=im,ax=im.width//frames//2 if ax is None else ax,ay=im.height-3 if ay is None else ay,frames=frames,acts=acts)
props.reg=reg
O='3b2436'
def rect(a,x0,y0,x1,y1,c):
    for y in range(y0,y1+1):
        for x in range(x0,x1+1): P(a,x,y,c)
def box(a,x0,y0,x1,y1,c,o=O): rect(a,x0,y0,x1,y1,o); rect(a,x0+1,y0+1,x1-1,y1-1,c)
def line(a,x0,y0,x1,y1,c):
    n=int(max(abs(x1-x0),abs(y1-y0),1))
    for i in range(n+1): P(a,int(round(x0+(x1-x0)*i/n)),int(round(y0+(y1-y0)*i/n)),c)
RED=['7a2c38','a83c40','cc5448','e47858','f8a878']; BLU=['2c3c64','3c5c8c','5480ac','78a8c8','a8d0dc']; STR=['8c5c34','b8843c','d8ac50','f0cc74','fce8a4']; TEAL=['1c5058','2c7474','44988c','6cbca4','a8dcc0']; ROSE=['74385c','9c5078','c0708c','dc98a4','f4c4c0']
WAL=['8c7468','c4a88c','e8d0ac','f8e8c8']; STONE=['5c5870','84809a','aca8bc','ccc8d4']; SANDW=['8c5c48','c08c60','e0b07c','f4d0a0']
def window(a,x,y,w=9,h=9,lit=True,sill=True):
    box(a,x,y,x+w-1,y+h-1,'5c84ac' if not lit else 'f8d06c'); g=['8cc0dc','5c94c0'] if not lit else ['fff0b8','f0b04c']
    for j in range(1,h-1):
        for i in range(1,w-1): P(a,x+i,y+j,g[0] if i+j<(w+h)//2-1 else g[1])
    line(a,x+w//2,y,x+w//2,y+h-1,O); line(a,x,y+h//2,x+w-1,y+h//2,O)
    if sill: rect(a,x-1,y+h,x+w,y+h,'b88454'); rect(a,x-1,y+h+1,x+w,y+h+1,O)
def door(a,x,y,w=11,h=16,c=('a86c40','8a5434','c98a4e'),arch=True):
    box(a,x,y,x+w-1,y+h-1,c[0])
    if arch:
        for i,j in((0,0),(1,0),(0,1)): P(a,x+i,y+j,'000000',0) if 0 else None
    for i in range(2,w-1,3): line(a,x+i,y+1,x+i,y+h-2,c[1])
    line(a,x+1,y+1,x+w-2,y+1,c[2]); P(a,x+w-3,y+h//2,'ffd05c'); P(a,x+w-3,y+h//2+1,'d08f38')
def roof(a,x0,x1,y0,y1,pal,inset=5,style='tile',seed=1):
    """hipped roof seen from above and in front: a wide trapezoid"""
    R=random.Random(seed); H=y1-y0
    for y in range(y0,y1+1):
        t=(y-y0)/H; l=int(round(x0+inset*(1-t))); r=int(round(x1-inset*(1-t))); row=(y-y0)//5; k=(y-y0)%5
        for x in range(l,r+1):
            u=(x-l)/(r-l); base=3 if u<.30 else 2 if u<.78 else 1
            if style=='tile':
                off=(row%2)*4; q=(x-x0+off)%8; c=base
                if k==4: c=base-1 if q not in(0,) else base-2
                elif k==0: c=min(4,base+1) if q in(2,3,4) else base
                if q==0 and k>1: c=base-1
                if hash((row,(x-x0+off)//8,seed))%9==0 and k<4: c=min(4,c+1)
            else:
                c=base+(1 if hash((x,y//3,seed))%5==0 else -1 if hash((x,y//4,seed+1))%4==0 else 0)
                if (y-y0)%9==8: c=base-1
            P(a,x,y,pal[max(0,min(4,c))])
        P(a,l,y,O);P(a,r,y,O)
    l0=x0+inset; r0=x1-inset; rect(a,l0,y0-2,r0,y0-1,pal[4]); line(a,l0,y0-3,r0,y0-3,O); line(a,l0-1,y0-2,l0-1,y0,O); line(a,r0+1,y0-2,r0+1,y0,O); line(a,l0,y0,r0,y0,pal[1])
    line(a,x0-1,y1+1,x1+1,y1+1,O); 
def house(name,w=50,h=56,pal=RED,wal=WAL,timber=True,style='tile',wins=((6,1),(35,1)),dx=19,chim=True,sign=None,lit=True,seed=1,moss=False,rh=27):
    a=new(w+6,h+4); x0,x1=2,w+2; ry=9 if chim else 5; wy=ry+rh-2; by=h
    if chim: box(a,x1-15,1,x1-8,ry+8,STONE[2]); line(a,x1-9,2,x1-9,ry+7,STONE[1]); rect(a,x1-16,1,x1-7,2,O); rect(a,x1-15,1,x1-8,1,STONE[3])
    rect(a,x0+2,wy,x1-2,by,O); rect(a,x0+3,wy,x1-3,by-1,wal[2]); rect(a,x1-9,wy,x1-3,by-1,wal[1]); rect(a,x0+3,wy,x1-3,wy+4,wal[0]); rect(a,x0+3,wy+5,x0+6,by-1,wal[3])
    rect(a,x0+3,by-4,x1-3,by-1,STONE[1]); 
    for x in range(x0+4,x1-3,6): line(a,x,by-4,x,by-1,STONE[0])
    line(a,x0+3,by-4,x1-3,by-4,STONE[2])
    if timber:
        for x in (x0+3,x1-5,x0+dx-3,x0+dx+12): rect(a,x,wy+4,x+1,by-5,'8a5434')
        rect(a,x0+3,wy+4,x1-3,wy+5,'8a5434')
    for wx,wh in wins: window(a,x0+wx,wy+8,lit=lit)
    door(a,x0+dx,by-17)
    rect(a,x0+dx-1,by,x0+dx+11,by+1,STONE[2]); line(a,x0+dx-1,by+2,x0+dx+11,by+2,O)
    roof(a,x0,x1,ry,ry+rh-1,pal,style=style,seed=seed)
    if moss:
        R=random.Random(seed)
        for _ in range(26):
            x,y=R.randrange(x0+3,x1-3),R.randrange(ry,ry+rh-4); [P(a,x+i,y+j,GREEN[3 if j==0 else 2]) for i in range(R.randrange(1,4)) for j in range(R.randrange(1,3))]
    if sign: sign(a,x0,wy,x1,by)
    shadow(a,w/2+4,h-1,w*.56,5); reg(name,Image.fromarray(a),ax=x0+w//2,ay=h)
house('prop/house-red',pal=RED,seed=1); house('prop/house-blue',pal=BLU,seed=2); house('prop/house-straw',pal=STR,style='straw',seed=3)
house('prop/house-teal',pal=TEAL,seed=5); house('prop/house-rose',pal=ROSE,seed=6)
def bread(a,x0,wy,x1,by):
    box(a,x1-7,wy-3,x1+2,wy+5,'fff0c8'); 
    for i,r in enumerate(["......",".TTTT.","TcTcTT","TTTTTb",".bbbb."]):
        for j,c in enumerate(r):
            if c!='.': P(a,x1-5+j-1,wy-2+i+1,dict(T='d89850',c='fce0a0',b='a4683c')[c])
def awn(c1,c2): 
    def f(a,x0,wy,x1,by):
        for x in range(x0+3,x0+17):
            for y in range(wy+4,wy+9): P(a,x,y,c1 if ((x-x0)//3)%2 else c2)
        line(a,x0+2,wy+9,x0+17,wy+9,O)
    return f
def bk(a,*q): bread(a,*q); awn('cc5448','fff0d8')(a,*q)
house('prop/bakery',pal=STR,sign=bk,seed=8)
house('prop/shed',w=34,h=46,pal=BLU,wins=(),dx=11,chim=True,seed=9,timber=False,wal=STONE,rh=22)
house('prop/house-sand',pal=['8c5c48','b88458','dcac74','f0cc98','fce8c4'],wal=SANDW,timber=False,style='straw',chim=False,seed=11,rh=22,h=48)
house('prop/house-stilt',pal=TEAL,wal=['7c5c4c','a87c58','d0a470','ecc890'],seed=12,moss=False)
house('prop/inn',w=66,h=70,pal=ROSE,wins=((6,1),(18,1),(50,1)),dx=33,seed=13,rh=33)
def stall(name,c1,c2,goods):
    w,h=36,36; a=new(w,h); rect(a,3,12,5,h-4,O); rect(a,4,12,4,h-5,'b88454'); rect(a,w-6,12,w-4,h-4,O); rect(a,w-5,12,w-5,h-5,'8a5434')
    box(a,2,20,w-3,h-5,'c98a4e'); rect(a,3,21,w-4,22,'e8bc7c'); [line(a,x,24,x,h-6,'94603c') for x in range(8,w-4,6)]
    for i,g in enumerate(goods): 
        x=5+i*7; rect(a,x,16,x+4,20,O); rect(a,x+1,16,x+3,19,g); P(a,x+1,16,'fff0d8')
    for y in range(2,13):
        t=(y-2)/10; l=int(round(4-3*t)); r=w-1-l
        for x in range(l,r+1): P(a,x,y,O if x in(l,r) or y==2 else (c1 if ((x-1)//5)%2 else c2) if y<12 else O)
    for x in range(2,w-2):
        if ((x-1)%5) in(1,2,3): P(a,x,12,c1 if ((x-1)//5)%2 else c2); P(a,x,13,O)
    shadow(a,w/2,h-4,w*.5,3.5); reg(name,Image.fromarray(a),ay=h-4)
stall('prop/stall','cc5448','fff0d8',['f0a848','cc5448','6cae48','8a62a8']); stall('prop/stall-blue','5480ac','fff0d8',['78a8c8','f8a878','d0e274','fff0b8'])
def palm(name,seed=1,h=58):
    w=52; a=new(w,h); R=random.Random(seed); bx,by=w//2-2,h-4; top=(w//2+3,20); pts=[]
    for i in range(41): t=i/40; x=bx+(top[0]-bx)*t+math.sin(t*3.1)*-4; y=by+(top[1]-by)*t; pts.append((x,y,3.2-1.2*t))
    for i,(x,y,r) in enumerate(pts):
        for k in range(-4,5):
            if abs(k)<=r: P(a,int(round(x+k)),int(round(y)),O if abs(k)>r-1 else ['c98a4e','b47c50','8a5640'][min(2,k+1+ (1 if k>0 else 0)) if k>-2 else 0] if int(y)%4 else '5e3a38')
    for dx in(-5,-4,4,5): P(a,bx+dx,by,O)
    PG=['1f4038','2f6440','478a42','6cae48','a0cc54','d0e274']
    for ang,l,dr in ((-2.95,20,.030),(-2.45,20,.030),(-1.85,15,.034),(-1.2,16,.034),(-.65,20,.030),(-.15,20,.030),(2.75,15,.02),(.35,15,.02)):
        x,y=top; dx,dy=math.cos(ang),math.sin(ang); m=[]
        for i in range(int(l*1.5)):
            u=i/(l*1.5); px=x+dx*i/1.5; py=y+dy*i/1.5+dr*(i/1.5)**2*1.25; ww=3.6*math.sin(min(1,u*1.5+.25)*math.pi*.62)*(1-u)**.35
            for k in np.arange(-ww,ww+.5,.5): m.append((px,py+k,k/ww if ww else 0,i))
        for q in(0,1):
            for px,py,k,i in m:
                X,Y=int(round(px)),int(round(py))
                if q==0: [P(a,X+i2,Y+j2,PG[0]) for i2,j2 in((1,0),(-1,0),(0,1),(0,-1))]
                else: P(a,X,Y,PG[1] if k>.55 or (i%6==5 and k>.0) else PG[2] if k>.15 else PG[4] if k<-.45 and ang<-1 else PG[3])
    for x,y in((top[0]-3,top[1]+3),(top[0]+2,top[1]+4)):
        for j,r in enumerate((".kk.","kbBk","kBdk",".kk.")):
            for i,c in enumerate(r):
                if c!='.': P(a,x+i,y+j,dict(k=O,b='c98a4e',B='94603c',d='66443c')[c])
    shadow(a,w/2,h-4,14,3.5); reg(name,Image.fromarray(a),ax=bx,ay=by)
palm('prop/palm')
def boatshape(name,w,h,hull=('fff6e2','d8c4b4','5480ac','3c5c8c'),seat=True,mast=False):
    H=h+(26 if mast else 0); a=new(w,H); y0=H-h
    for y in range(h):
        t=y/(h-1); 
        for x in range(w):
            u=(x-(w-1)/2)/((w-1)/2); e=abs(u)**2.6; top=3+(e*-3); bot=h-3-e*(h*.42)
            if top<=y<=bot: 
                rim=y-top<1.2 or bot-y<1.2 or abs(u)>.985; inside=(y-top)<h*.40
                c=O if rim else ('94603c' if y-top>h*.18 else '66443c') if inside else (hull[0] if (y-top)<h*.56 else hull[2] if u<.4 else hull[3])
                if not rim and abs((y-top)-h*.42)<.9: c='e8bc7c'
                P(a,x,y0+y,c)
    if seat:
        for sx in(w*.32,w*.62): rect(a,int(sx),y0+4,int(sx)+3,y0+int(h*.42),'e8bc7c'); line(a,int(sx)+4,y0+4,int(sx)+4,y0+int(h*.42),O)
    if mast:
        rect(a,w//2-1,2,w//2+1,y0+6,O); line(a,w//2,3,w//2,y0+6,'b88454')
        for y in range(4,y0-1):
            t=(y-4)/(y0-5); r=int(t*w*.36)
            for x in range(r): P(a,w//2+3+x,y,O if x==r-1 or y==y0-2 else 'fff6e2' if x<r*.6 else 'd8c4b4')
    reg(name,Image.fromarray(a),ay=H-5)
boatshape('prop/boat',36,18); boatshape('prop/boat-sail',38,18,('fff6e2','d8c4b4','cc5448','943040'),mast=True)
def raft():
    a=new(34,32)
    for i in range(6): y=3+i*4; box(a,1,y,32,y+4,'c98a4e'); line(a,2,y+1,31,y+1,'e8bc7c'); P(a,2,y+2,'fce0a0'); P(a,31,y+2,'94603c')
    for x in(6,26): rect(a,x,2,x+1,28,'e6cfae'); line(a,x+2,2,x+2,28,O)
    reg('prop/raft',Image.fromarray(a),ay=29)
raft()
def cart():
    a=new(38,36); box(a,3,14,33,25,'c98a4e'); [line(a,3,y,33,y,'94603c') for y in(18,22)]; line(a,4,15,32,15,'e8bc7c')
    for i,c in enumerate(('d9594c','f0cc74','8a62a8','5480ac')): x=5+i*7; box(a,x,7+(i%2)*2,x+7,15,c); line(a,x+1,8+(i%2)*2,x+3,8+(i%2)*2,'fff0d8')
    for cx in(11,27):
        for y in range(-6,7):
            for x in range(-6,7):
                d=x*x+y*y
                if d<=40: P(a,cx+x,27+y,O if d>30 or d<3 else 'b88454' if d>18 else ('94603c' if x==0 or y==0 or abs(x)==abs(y) else O))
    shadow(a,19,33,17,3); reg('prop/cart',Image.fromarray(a),ay=32)
cart()
def cavemouth(name,pal=PINK,inner='141030',fall=False):
    w,h=52,46; a=new(w,h); R=random.Random(3)
    for y in range(h-3):
        for x in range(w):
            u=(x-w/2+.5)/(w/2); top=2+abs(u)**2.2*16+noise2(x,3)*3
            if y>=top:
                d=((x-w/2+.5)/14)**2+((y-h+3)/25)**2; c=pal[4] if y-top<4 else pal[3] if y-top<7 else pal[2] if u<.3 else pal[1]
                if (x*3+y*5+int(noise2(x,y//5)*9))%17==0: c=pal[1]
                if y-top<1 or x in(0,w-1): c=pal[0]
                if d<1: c=pal[0] if d>.86 else inner
                P(a,x,y,c)
    if fall:
        for y in range(6,h-2):
            for x in range(16,37):
                q=(x*5+ (x//3)*3)%7; c=['a8dcf0','6cb0e0','d8f4fc','6cb0e0','4c8ccc','a8dcf0','ffffff'][q]
                if x in(16,36) : c='4c8ccc'
                if (y+q*4)%11<2: c='ffffff'
                P(a,x,y,c,235)
        for x in range(12,41): P(a,x,h-3,'ffffff'); P(a,x,h-4-(x%3),'d8f4fc')
    reg(name,Image.fromarray(a),ay=h-3)
def noise2(x,y): return ((x*374761393+y*668265263)^0x5bd1)%1000/1000
cavemouth('prop/cave'); cavemouth('prop/cave-sand',ROCK); cavemouth('prop/waterfall',PINK,fall=True)
def buried():
    a=new(52,34); roof(a,3,48,5,24,['8c5c48','b88458','dcac74','f0cc98','fce8c4'],inset=7,style='tile',seed=4)
    for x in range(0,52):
        t=22+math.sin(x*.16)*3+abs(x-26)*-.10
        for y in range(int(t),31): P(a,x,y,'f2d49c' if y<t+2 else 'ecc88c')
    box(a,20,12,31,24,'241e34'); line(a,20,12,31,12,'fce8c4'); [line(a,x,13,x,23,'94603c') for x in(23,28)]; [line(a,22,y,29,y,'c98a4e') for y in(15,18,21)]
    reg('prop/buried-roof',Image.fromarray(a),ay=29)
buried()
def steps(name,pal):
    a=new(50,34)
    for i in range(6): y=2+i*5; x=6-i; rect(a,x,y,49-x,y+5,O); rect(a,x+1,y,48-x,y+2,pal[4] if i%1==0 else pal[3]); rect(a,x+1,y+3,48-x,y+4,pal[2]); rect(a,44-x,y,48-x,y+2,pal[3])
    reg(name,Image.fromarray(a),ay=31)
def gatehouse():
    """the Queen's own front door: two round towers, a gate, a blue carpet down three steps. Bricks and roofs as on the title."""
    a=np.zeros((74,64,4),np.uint8); B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]; st=['d5d8d3','a9b2b4','78869a','4c5b77']; bl=['4a66d0','1f3fb5','15256e']
    def brick(x0,y0,w,h):
        for y in range(h):
            for x in range(w):
                r=(y0+y)//5; v=x/w+(B[(y0+y)%4][(x0+x)%4]-8)/40; a[y0+y,x0+x]=(*hx(st[3] if (y0+y)%5==4 or (x0+x+(r%2)*5)%10==0 else st[0] if v<.3 else st[1] if v<.72 else st[2])[:3],255)
    def cone(x0,y0,w,h):
        for y in range(h):
            r=w/2*y/h
            for x in range(-int(r),int(r)+1): a[y0+y,int(x0+w/2+x)]=(*hx(bl[2] if y%4==3 else bl[0] if x<-r*.2 else bl[1])[:3],255)
    def box(x,y,w,h,c): a[y:y+h,x:x+w]=(*hx(c)[:3],255)
    brick(14,32,36,32)
    for x in range(14,50,6): box(x,28,4,4,st[1]); box(x,28,4,1,st[0])
    for x in(4,44): brick(x,24,16,42); cone(x-3,6,22,18); box(x+6,32,3,6,'ffd98a'); box(x+7,0,1,7,'4c5b77'); box(x+8,1,5,3,'d9534a')
    box(23,42,18,22,st[3]); box(24,40,16,2,st[3]); box(25,43,14,21,'141a33'); box(26,41,12,2,'141a33')
    for y in range(46,64,3): box(26,y,12,1,'2a3560')
    for i,(x,w) in enumerate(((20,24),(17,30),(14,36))): box(x,64+i*3,w,3,st[0]); box(x,66+i*3,w,1,st[2])
    box(28,60,8,13,bl[1]); box(28,60,1,13,'f2cf6b'); box(35,60,1,13,'f2cf6b')
    from clay import dil
    m=a[...,3]>0; o=dil(m)&~m; a[o]=(*hx('241426')[:3],255); return Image.fromarray(a)
reg('prop/gatehouse',gatehouse())
steps('prop/steps',['3a3050','74688c','a49cb4','c8c0cc','ece6e4'])
def wreck():
    w,h=96,84; a=new(w,h)
    # hull lying on its side, broken open in the middle
    def hull(x,y):
        u=(x-48)/46; top=30+abs(u)**2*-18+ (6 if 30<x<62 else 0)+ (noise2(x//3,1)*5 if 28<x<66 else 0); bot=78-abs(u)**3*26; return top<=y<=bot and 0<x<95,(y-top),(bot-y)
    for y in range(h):
        for x in range(w):
            ins,t,b=hull(x,y)
            if not ins: continue
            o=not hull(x-1,y)[0] or not hull(x+1,y)[0] or t<1 or b<1; pl=(y-12-int((x-48)**2*-.006))%7
            c='8a5640' if x<60 else '6a4038'
            if pl==0: c='4c2c34'
            elif pl==1: c='b47c50' if x<60 else '8a5640'
            if (x+((y-12)//7)*13)%29==0 and pl!=0: c='4c2c34'
            if b<9: c='4c6858' if pl!=1 else '6c9468'
            if 32<x<60 and t<16-abs(x-46)*.55+noise2(x//2,5)*4: c='1a1428'
            P(a,x,y,O if o else c)
    for bx in(34,42,50,58):  # ribs in the hole
        for y in range(26,50): 
            if a[min(h-1,y+2),bx,3]: P(a,bx,y,'94603c'); P(a,bx+1,y,'5e3a38'); P(a,bx-1,y,O); P(a,bx+2,y,O)
    # mast and torn sail
    for i in range(46): x=20+i*.32; y=44-i; [P(a,int(x)+k,y,(O,'b88454','94603c',O)[k]) for k in range(4)]
    for y in range(4,30):
        t=(y-4)/26; l=int(27+ (30-y)*.32); r=int(l+10+t*20+math.sin(y*.7)*2)
        for x in range(l,r): 
            if noise2(x//4,y//4)>.10: P(a,x,y,O if x==r-1 or y==4 or y==29 else 'f8e8c8' if x<l+(r-l)*.6 else 'd8bca4')
    # little lit windows and a crooked door plate: somebody lives here
    window(a,70,44,9,8,True); window(a,14,46,8,8,True)
    for x in range(8,90):
        t=76+math.sin(x*.21)*2
        for y in range(int(t),81): P(a,x,y,'f6e2b8' if y<t+1.5 else 'f0d8a8')
    reg('prop/wreck',Image.fromarray(a),ay=79)
wreck()
K=props.K
cells2=props.cells
cells2('prop/torch-stand',[["..kkk..",".kBBBk.",".kdddk.","..kUk..","..kUk..","..kUk..","..kUk..","..kUk..",".kUUUk.",".kkkkk."],["...r...","..rG...","..rgr..",".rgyGr.",".rywgr.",".kGygk.",".kdddk.","..kUk..","..kUk..","..kUk..","..kUk..","..kUk..",".kUUUk.",".kkkkk."]],dict(K,U='94603c'),sh=(4,2))
cells2('prop/candle',[["..k..",".kok.",".kok.",".kck.",".kck.","kSTTk",".kkk."],["..g..",".gyg.",".gwg.","..k..",".kok.",".kok.",".kck.",".kck.","kSTTk",".kkk."]],K,sh=(4,1.5))
cells2('prop/brazier',[["kkkkkkkkkkk","kSsssssSTTk",".kSSSSSTTk.","..kkkkkkk..","...kSTTk...","...kSTTk...","..kSSTTTk..","..kkkkkkk.."],["....r......","...rGr..r..","..rGggGr...","..rgyygGr..",".rgywwygGr.","kkkGgyygkkk","kSsssssSTTk",".kSSSSSTTk.","..kkkkkkk..","...kSTTk...","...kSTTk...","..kSSTTTk..","..kkkkkkk.."]],K,sh=(7,2))
cells2('prop/hum-chest',[["...v......v.....","..kkkkkkkkkkkk..",".kvvvvvvvvvVVk..","kvpppppppppvVVk.","kvvvvvvvvvvVVVk.","kggggggggggGGGk.","kVVVVkkVVVVVddk.","kvvvvgGvvvvVVdk.","kvvvvggvvvvVVdk.","kvvvvvvvvvVVddk.","kggggggggggGGGk.",".kkkkkkkkkkkkk.."],["..kkkkkkkkkkkk..",".kddddddddddk...",".kdVVVVVVVVdk...","kggggggggggGGGk.","keepwwwwwpeeeek.","keepwwwwpeeeeek.","kggggggggggGGGk.","kvvvvgGvvvvVVdk.","kvvvvggvvvvVVdk.","kvvvvvvvvvVVddk.","kggggggggggGGGk.",".kkkkkkkkkkkkk.."]],K,sh=(8,2))
cells2('prop/ladder-down',[["kkkkkkkkkkkkkk","kSssssssssssTk","kSeeeeeeeeeeTk","kSekceeeekcetk"[:12]+"Tk","kSekcbbbbkceTk","kSekceeeekceTk","kSekcbbbbkceTk","kSekceeeekceTk","kSekcBBBBkceTk","kSeeeeeeeeeeTk","kTTTTTTTTTTTTk","kkkkkkkkkkkkkk"]],K,ay=11)
cells2('prop/nest',[["...w..w...","..wowwow..","k.owoowo.k",".kbkbbkbk.","kbBbBbbBbk","kBbBbBBbBk",".kBbBBbBk.","..kkkkkk.."]],K,sh=(6,2))
cells2('prop/float',[["..kk..",".krrk.","krwrRk","kwwwwk",".koSk.","..kk.."],["......","..kk..",".krrk.","krwrRk","kwwwwk",".kkkk."]],K)
cells2('prop/parcel',[["kkkkkkkkkk","kccrccccbk","kccrccccbk","krrrrrrrRk","kbbrbbbbBk","kbbrbbbbBk","kkkkkkkkkk"]],K,sh=(6,2))
cells2('prop/bucket',[["..kkkkkk..",".k......k.","kkkkkkkkkk","kuwuuuUUUk",".kbbbbBBk.",".kSSSSSTk.",".kbbbbBBk.","..kbbbBk..","..kkkkkk.."]],K,sh=(6,2))
cells2('prop/washing',[["kk............................................kk","kBkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkBk","kB..owwwwwwwwo..kuuuuuk...oppppppppo..kkrrrrkk..kB","kB..owwwwwwwso..kuuuuUk...oppppppppo..krrrrrRk..kB","kB..owwwwwwwso..kuuuuUk...opppppppPo...krrrrRk..kB","kB..owwwwwwsso..kuukUUk...opppppppPo...krrrrRk..kB","kB..owwwwwwsso..kuukkUk...oppppppPPo...krrrrRk..kB","kB..owwwwwwsso..kuuk.kk...oppppppPPo...kkkkkkk..kB","kB..owwwwwssso..kkk.......opppppPPPo............kB","kB..oooooooooo............oooooooooo............kB","kB..............................................kB","kB..............................................kB","kB..............................................kB","kk..............................................kk"]],K)
cells2('prop/chime',[["bbbbbbbbb","....k....","..kkkkk..","..k.k.k..",".gk.gk.gk",".gk.gk.gk",".gk.gk.gk",".Gk.gk.Gk","....Gk..."],["bbbbbbbbb","....k....","..kkkkk..",".k..k...k","gk.gk..gk","gk.gk..gk","gk.gk..gk","Gk.gk..Gk","...Gk...."]],K)
cells2('prop/statue',[["....kkkk....","...kssSTk...","...ksSSTk...","..kkkSTkkk..",".kssSSSTTTk.",".ksSkSSkTTk.",".ksSkSSkTTk.",".kkskSSkTkk.","..kksSSTkk..","...ksSSTk...","...ksSSTk...","..kkkkkkkk..",".kssssSSTTk.","ksssssSSTTTk","kSSSSSTTTTTk","kkkkkkkkkkkk"]],K,sh=(7,2))
cells2('prop/curtain',[["kkkkkkkkkkkkkkkk","gggggggggggggggg","krRrrRrrRrrRrrRk","krRrrRrrRrrRrrRk","krRrrRrrRrrRrrRk","krRrrRrrRrrRrrRk","krRrrRrrRrrRrrRk","krRrrRrrRrrRrrRk","krRrrRrrRrrRrrRk","krRrrRrrRrrRrrRk","krRrrRrrRrrRrrRk","krRrrRrrRrrRrrRk","krRrrRrrRrrRrrRk","krRrrRrrRrrRrrRk","kgGggGggGggGggGk","kkkkkkkkkkkkkkkk"]],K)
bushy=dict(STR=None)
a=new(26,26); leaves(a,[(13,13,10),(13,17,10)],['8c5c34','b8843c','d8ac50','f0cc74','fce8a4','fff4cc'],seed=9); shadow(a,13,22,12,3.5); reg('prop/haystack',Image.fromarray(a),ay=22)
def wheel():
    F=[]
    for f in range(4):
        a=new(38,38)
        for y in range(38):
            for x in range(38):
                dx,dy=x-18.5,y-18.5; d=math.hypot(dx,dy); ang=(math.atan2(dy,dx)+f*math.pi/16)%(math.pi/4)
                if d<18.5: 
                    if d>17.4 or 13.2<d<14.2 or d<2: P(a,x,y,O)
                    elif d>14: P(a,x,y,'c98a4e' if ang>.12 else O)
                    elif ang<.16 or ang>math.pi/4-.05: P(a,x,y,'94603c')
        F.append(Image.fromarray(a))
    S=Image.new('RGBA',(38*4,38)); [S.paste(f,(i*38,0)) for i,f in enumerate(F)]; reg('prop/wheel',S,frames=4,ay=36)
wheel()
# ---- marks on the floor and little signs over heads
def fx():
    a=new(16,16)
    for y in range(16):
        for x in range(16):
            if x in(0,15) or y in(0,15): 
                if (x+y)%3: P(a,x,y,'fff0b8',150)
            else: P(a,x,y,'ffd884',74)
    reg('fx/lit',Image.fromarray(a),ax=0,ay=0)
    props.cells('fx/mark',[["www....www","w........w","w........w","..........","....ww....","....ww....","..........","w........w","w........w","www....www"],["..........",".ww....ww.",".w......w.","..........","....gg....","....gg....","..........",".w......w.",".ww....ww.",".........."]],K,ax=5,ay=5)
    props.cells('fx/spot',[[".kkkk.","krrrrk","krrrrk","krrrrk",".krrk.",".krrk.",".krrk.","..kk..",".krrk.",".krrk.","..kk.."]],K); props.cells('fx/heard',[[".kkkkk.","kgggggk","kggkggk",".kkkggk","..kggk.","..kgk..","..kkk..","..kgk..","..kkk.."]],K)
    F=[]
    for f in range(4):
        a=new(16,16)
        for i,(y,l,o) in enumerate(((2,9,0),(5,12,7),(8,7,3),(11,11,11),(14,8,5))):
            for k in range(l): P(a,(o+f*4+k)%16,y,'fff6dc' if k>l*.4 else 'f2d49c',200 if k>l*.4 else 130)
        F.append(Image.fromarray(a))
    S=Image.new('RGBA',(64,16)); [S.paste(q,(i*16,0)) for i,q in enumerate(F)]; reg('fx/gust',S,frames=4,ax=0,ay=0)
    F=[]
    for f in range(3):
        a=new(16,16)
        for x in range(16):
            t=6+math.sin((x/16)*6.283+f*2.1)*2; 
            for y in range(16):
                if y<t-1: P(a,x,y,'4aa4d4',210)
                elif y<t+1.4: P(a,x,y,'ffffff')
                elif y<t+4 and (x*5+y*3+f)%7<3: P(a,x,y,'e8fcf8',200)
        F.append(Image.fromarray(a))
    S=Image.new('RGBA',(48,16)); [S.paste(q,(i*16,0)) for i,q in enumerate(F)]; reg('fx/foam',S,frames=3,ax=0,ay=0)
fx()
if __name__=='__main__':
    x=y=0; S=Image.new('RGBA',(420,330),(158,184,98,255)); rh=0
    for n,o in OUT.items():
        im=o['im']
        if x+im.width>420: x=0;y+=rh+2;rh=0
        S.alpha_composite(im,(x,y)); x+=im.width+3; rh=max(rh,im.height)
    S.resize((1680,1320),0).save('builds.png')
