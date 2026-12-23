# The last props: indoors, the ruins, the tent palace.
from clay import *
from props import cells,K,shadow,P as DOTP
OUT={}
WO=pal('3b2436','6c4038','945c40','bc8450','dcac6c'); ST=pal('3a3050','6c6484','948cA4'.lower(),'bcb4c0','e0dcdc'); SA=pal('6c4038','b4845c','d4a874','ecc894','fce4b8')
def reg(n,c,frames=1,ay=None):
    im=c.im() if isinstance(c,Clay) else c; OUT['prop/'+n]=dict(im=im,ax=im.width//frames//2,ay=im.height-3 if ay is None else ay,frames=frames)
def sh(c,rx,ry=3):
    a=c.a; shadow(a,c.w/2,c.h-4,rx,ry)
def box(c,x0,y0,x1,y1,p,**k): c.shape([(x0,y0,1),(x1,y0,1),(x1,y1,1),(x0,y1,1)],p,raw=True,**{'R':3,**k})
# bed, 2 x 2 tiles
c=Clay(36,40); box(c,2,3,34,37,WO); box(c,5,9,31,35,pal('8c7c94','d8d0dc','f4f0f0','ffffff'),R=4); c.shape([(8,9),(28,9),(30,16),(27,18),(9,18),(6,16)],pal('a894a8','dcd4e0','fffaf6','ffffff'),R=5)
c.shape([(4,20),(18,18.5),(32,20),(33,35),(18,36.5),(3,35)],pal('24386c','3c5ca0','5480c4','7ca8dc','a8ccec'),R=7,tex=fur(4,.10,.2,.1,20)); c.shape([(4,20),(18,18.5),(32,20),(32,24),(18,23),(4,24)],pal('8c98b8','dce4f0','ffffff'),R=2); box(c,1,1,35,8,WO,bias=.12); box(c,1,33,35,39,WO,bias=-.05)
for x,y in((10,28),(18,30),(26,28),(14,33),(23,33)): c.cells([".y.","yyy",".y."],x-1,y-1,dict(y='f8dc84'))
reg('bed',c)
# table with a loaf on it
c=Clay(24,24); sh(c,9); [box(c,x,12,x+3,21,WO) for x in(4,17)]; c.shape([(1.5,6),(12,3.5),(22.5,6),(23,11),(12,14),(1,11)],WO,R=4,bias=.1); c.ball(8,7,3.6,2.8,pal('6c3428','c07c40','ecb064','fcd890')); c.cells(["kkkk","kwwkk","kwwkk",".kk"],14,4,dict(k='3b2436',w='f8f0e4')); reg('table',c)
# window on a wall
c=Clay(18,18); box(c,0,0,18,18,WO,R=2); box(c,2,2,16,14,pal('5c8cb8','8cc4e4','c8ecf4','f4fcfc'),R=6); c.ink([(9,2),(9,14)],'6c4038',2); c.ink([(2,8),(16,8)],'6c4038'); box(c,0,14,18,18,WO,bias=.15); reg('window',c,ay=16)
cells('prop/plate',["..kkkkkkkk..",".kwwwwwwwWk.","kwwWWWWWWwWk","kwwWwwwwWwWk",".kWWWWWWWWk.","..kkkkkkkk.."],dict(k='3b2436',w='fffaf0',W='d8ccd8'))
cells('prop/roll',["...kkkk...",".kkccccbk.","kccocobbBk","kcbbobbBBk","kbbbbBBBdk",".kkkkkkkk."],dict(k='4a2830',c='fcd890',b='e8a858',B='c07c40',o='fff4cc',d='94583c'))
# doors
c=Clay(18,26); c.shape([(0.5,25.5,1),(0.5,7),(9,-1),(17.5,7),(17.5,25.5,1)],ST,R=3); c.shape([(3,25.5,1),(3,8),(9,2.5),(15,8),(15,25.5,1)],WO,R=5); [c.ink([(x,6),(x,25)],'6c4038') for x in(7,11)]; c.cells(["yy","oo"],12,15,dict(y='ffe08c',o='c08834')); reg('door',c,ay=24)
# a heap of sand over a doorway
c=Clay(32,20); c.shape([(0.5,19),(4,13),(10,9),(15,3),(20,8),(27,11),(31.5,19)],SA,R=10,tex=fur(5,.10,.12,.4,10)); reg('sandheap',c,ay=16)
# pillar, broken a bit
c=Clay(18,40); sh(c,8); box(c,1,32,17,38,ST,bias=.1); c.shape([(3,33,1),(3.5,8,1),(14.5,8,1),(15,33,1)],pal('3a3050','6c5c74','988494','c4acac','e8d4c4'),raw=True,R=6); [c.ink([(x,9),(x,32)],'84748c') for x in(7,11)]; box(c,1,3,17,9,ST,bias=.12); c.cells(["kk.","..k","..k",".k."],9,16,dict(k='5c4c68')); reg('pillar',c,ay=35)
# bookcase
R=random.Random(4); c=Clay(20,34); box(c,1,1,19,32,WO,R=3); 
for y in(4,13,22):
    for x in range(3,17):
        for q in range(8): c.dot(x,y+q,'2c1c30')
    x=3
    while x<16: 
        w=R.choice((2,2,3)); h=R.randint(5,8); A,B=R.choice((('d85c50','943844'),('5c8cc0','3c5c94'),('6ca85c','447444'),('ecc060','b88838'),('a878b8','6c4c84'),('f0e4d0','bcac9c'))); 
        for i in range(min(w,17-x)):
            for q in range(h): c.dot(x+i,y+8-q,A if i==0 else B)
        x+=w+(R.random()<.2)
reg('bookcase',c,ay=31)
# stone eye and mirror, for the light puzzles
c=Clay(20,26); sh(c,8); c.shape([(2,23,1),(3,6),(10,1.5),(17,6),(18,23,1)],pal('6c4038','a87454','c89868','e4c08c','f8e0b0'),R=6); c.shape([(4,11),(10,6),(16,11),(10,16)],pal('4a2c38','f4e8d0','fffaf0'),R=4); c.ball(10,11,2.7,2.7,pal('7c2c3c','e06048','ffb070')); c.cells(["k"],10,11,dict(k='3b1c2c')); c.ink([(5,19),(15,19)],'a87454'); reg('eye',c,ay=23)
c=Clay(20,26); sh(c,6); c.limb([(10,16),(10,22)],1.8,WO); c.limb([(5,23),(15,23)],1.4,WO); c.ball(10,9,8,8,pal('6c4420','c08834','ecc060','fff0a8')); c.ball(10,9,5.8,5.8,pal('5480b0','9cd0ec','d8f4fc','ffffff')); c.ink([(6.5,11),(11,5)],'ffffff'); c.ink([(9,13),(13.5,7)],'e8fcff'); reg('mirror',c,ay=23)
# torch, waiting in the wall of the cave
def tor(f):
    c=Clay(16,28); c.limb([(8,24),(8,13)],[1.4,2],WO); c.limb([(8,14),(8,11)],2.6,pal('3b2436','8c3c44','c85c4c')); k=(0,1,-1,.5)[f]
    c.shape([(4.4,12),(3.8,7),(6+k,5),(8+k,.8,1),(10,5),(12.2,7),(11.6,12)],pal('c04830','f07c38','ffb444','ffe08c','fffbe0'),R=5,bias=.2,line=False); return c.im()
S=Image.new('RGBA',(64,28)); [S.paste(tor(f),(f*16,0)) for f in range(4)]; reg('torch',S,4,25)
# the sand merchant's palace: a very big tent
RD=pal('5c2438','a83c44','d8584c','f08c60','fcc088'); CR=pal('6c4038','c8a47c','ecd0a0','fcecc8','fffbe8'); GO=pal('6c4420','c08834','ecc060','fff0a8')
c=Clay(96,92); sh(c,44,5)
def tent(cx,base,w,h,top):
    n=7
    for i in range(n):
        a,b=-1+2*i/n,-1+2*(i+1)/n; p=RD if i%2==0 else CR
        c.shape([(cx+a*w,base,1),(cx+a*w*.98,base-h*.55),(cx+a*w*.55,base-h*.78),(cx+a*1.4,top),(cx+b*1.4,top,1),(cx+b*w*.55,base-h*.78),(cx+b*w*.98,base-h*.55),(cx+b*w,base,1)],p,R=8,bias=.12-.12*(a+b)/2)
    for i in range(n): a=-1+2*(i+.5)/n; c.ball(cx+a*w*.99,base-h*.5,w/n*1.05,3,GO)
    c.limb([(cx,top+2),(cx,top-7)],.9,WO); c.shape([(cx,top-8,1),(cx+9,top-6),(cx,top-3,1)],RD,R=3)
tent(20,86,17,46,40); tent(76,86,17,46,40); tent(48,88,28,76,12)
c.shape([(38,89,1),(40,64),(48,54,1),(56,64),(58,89,1)],pal('2c1830','4a2438','6c3444'),R=8); c.shape([(37,89,1),(38,68),(47,54,1),(42,70),(41,89,1)],GO,R=3); c.shape([(59,89,1),(58,68),(49,54,1),(54,70),(55,89,1)],GO,R=3)
for x in(30,66): c.limb([(x,88),(x,72)],1,WO); c.ball(x,70,2.6,3,pal('c06c30','ffc858','fff0b0'))
reg('palace',c,ay=87)
if __name__=='__main__':
    from PIL import Image as I
    import props; O={**OUT,**{k:props.OUT[k] for k in('prop/plate','prop/roll')}}; S=I.new('RGBA',(330,190),(200,170,120,255)); x=0;y=0;rh=0
    for n,o in O.items():
        im=o['im']
        if x+im.width>330:x=0;y+=rh+2;rh=0
        S.alpha_composite(im,(x,y)); x+=im.width+3; rh=max(rh,im.height)
    S.resize((1320,760),0).save('props2.png')
import leafy
for _n,_i in leafy.all().items(): OUT[_n]=dict(im=_i,ax=_i.width//2,ay=_i.height-4,frames=1,acts=None)
