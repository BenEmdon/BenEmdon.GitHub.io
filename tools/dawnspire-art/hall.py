# For inside the castle: a fountain that runs, statues, banners, armour, a hearth, a throne, a big flight of stairs. python3 hall.py -> hall.png + atlas
from camp import *
STONE=['54506c','7c7894','a8a4bc','d4d0e0','f4f0f8']; GOLD=['8c5c34','c48838','f0c060','fff0b0']; AQ=['2c5ca4','4a8cd4','84c4f0','e0f8ff']; RED=['701c38','9c2c44','c8485c','ec8078']
def ell(a,cx,cy,rx,ry,f):
    for y in range(int(cy-ry)-1,int(cy+ry)+2):
        for x in range(int(cx-rx)-1,int(cx+rx)+2):
            d=((x-cx)/rx)**2+((y-cy)/ry)**2
            if d<=1:
                c=f(x,y,d)
                if c: P(a,x,y,c)
def edge(a):
    b=a.copy(); s=a[...,3]==255; h,w=s.shape; t=np.zeros_like(s); t[1:]|=s[:-1]; t[:-1]|=s[1:]; t[:,1:]|=s[:,:-1]; t[:,:-1]|=s[:,1:]; m=t&~s; b[m]=(*O,255); return b
def lit(pal,x,cx,r,y=0,k=0): return tone(pal,max(0,min(1,.72-(x-cx)/r*.42+k)),x,y)
def fountain(f):
    w,h=64,60; a=new(w,h); cx=31.5
    # the low round basin
    for y in range(40,54):
        for x in range(w):
            for cy in (y,):
                pass
    for k in range(9,-1,-1): ell(a,cx,43+k*.9,28,9.5,lambda x,y,d:lit(STONE,x,cx,28,y,-.12))
    ell(a,cx,43,28,9.5,lambda x,y,d:lit(STONE,x,cx,28,y,.22))
    ell(a,cx,43.5,24.5,7.6,lambda x,y,d:O if d>.93 else AQ[0] if d>.78 and y<43 else AQ[1])
    for i in range(3): # rings going out
        r=((f/4+i)/3); 
        for t in np.linspace(0,6.283,90):
            if (int(t*7)+i)%4: P(a,cx+math.cos(t)*24*(.3+r*.66),43.5+math.sin(t)*7.4*(.3+r*.66),AQ[2 if r<.7 else 1])
    for x in range(4,60,9): 
        yy=43+9.4*math.sqrt(max(0,1-((x-cx)/28)**2)); [P(a,x,yy+j,STONE[1]) for j in range(1,8)]
    # stem and the upper bowl
    for y in range(20,45):
        r=3.2+abs(y-33)*.12+(2 if y>41 else 0)
        for x in range(int(cx-r),int(cx+r)+2): P(a,x,y,O if x in(int(cx-r),int(cx+r)+1) else lit(STONE,x,cx,r+1,y))
    for k in range(4,-1,-1): ell(a,cx,21+k,13-k*1.6,4.2,lambda x,y,d:lit(STONE,x,cx,13,y,-.1))
    ell(a,cx,20.6,13,4,lambda x,y,d:O if d>1.2 else lit(STONE,x,cx,13,y,.2)); ell(a,cx,20.8,10.4,2.6,lambda x,y,d:AQ[1])
    for y in range(9,21): r=1.8; [P(a,x,y,O if x in(29,34) else STONE[3 if x<32 else 1]) for x in range(29,35)]
    # water: up in the middle, and down in four ropes
    def rope(x0,y0,x1,y1,lift,n=26):
        for i in range(n):
            t=i/(n-1); x=x0+(x1-x0)*t; y=y0+(y1-y0)*t-math.sin(t*math.pi)*lift; b=(i-f*1.7)%5
            P(a,x,y,AQ[3] if b<2 else AQ[2]); P(a,x+1,y,AQ[2] if b<3 else AQ[1])
    for s in(-1,1):
        rope(cx,8,cx+s*8,20,5); rope(cx,7,cx+s*4,20,4,18)
        rope(cx+s*12,21,cx+s*18,42,1.5); rope(cx+s*6,24,cx+s*8,45,0)
        for i in range(3): P(a,cx+s*(18+math.sin(f*1.6+i*2.2)*2.4),41-((f+i)%3),AQ[3]); P(a,cx+s*(8+math.cos(f*1.6+i*2.2)*2.2),45-((f+i)%2),AQ[3])
    for i in range(4): P(a,cx-2+i,6-((f+i)%3),AQ[3])
    b=edge(a); shadow(b,cx+2,54,29,5); return Image.fromarray(b)
def statue(k=0): # a cloaked somebody holding up a lamp
    w,h=30,54; a=new(w,h); cx=14
    box(a,4,41,24,50,STONE[2]); rect(a,5,42,23,42,STONE[3]); rect(a,3,38,25,41,O); rect(a,4,39,24,40,STONE[3]); rect(a,18,43,23,49,STONE[1])
    for y in range(14,39):
        t=(y-14)/25; r=4.2+t*4.6
        for x in range(int(cx-r),int(cx+r)+1): P(a,x,y,lit(STONE[:4],x,cx,r,y,.05-(.3 if (x*2+int(t*3))%7==0 and t>.25 else 0)))
    ell(a,cx,10,4.6,5,lambda x,y,d:lit(STONE[:4],x,cx,4.6,y,.12)); rect(a,12,10,15,13,STONE[0]); P(a,12,11,STONE[2]); P(a,14,11,STONE[2])
    for t in np.linspace(0,1,14): [P(a,18+t*5+i,20-t*11,STONE[2 if i<1 else 1]) for i in(0,1,2)]
    box(a,21,2,26,9,'ffe48c' if k else STONE[1]); rect(a,22,3,24,5,'fffce0' if k else STONE[2]); rect(a,23,0,24,1,O)
    b=edge(a); shadow(b,15,50,13,3); return Image.fromarray(b)
def banner(pal,sign):
    a=new(18,40); rect(a,0,1,17,3,O); rect(a,1,2,16,2,GOLD[2])
    for y in range(4,38):
        for x in range(2,16):
            if y>32 and abs(x-8.5)<(y-32)*1.3: continue
            P(a,x,y,GOLD[1] if x in(3,14) else tone(pal,max(0,.8-(x-2)/14*.6-(.2 if (x+y//9)%6==0 else 0)),x,y))
    if sign=='sun': ell(a,8.5,17,3.4,3.4,lambda x,y,d:GOLD[2]); [P(a,8.5+math.cos(t)*5.4,17+math.sin(t)*5.4,GOLD[2]) for t in np.linspace(0,6.28,9)[:-1]]
    b=edge(a); return Image.fromarray(b)
def armour():
    a=new(24,44); cx=11
    box(a,3,36,19,41,'84503c'); rect(a,4,37,18,37,'a86c40')
    for x0 in(6,12): rect(a,x0,27,x0+3,36,STONE[2]); rect(a,x0,27,x0,36,STONE[3]); rect(a,x0,31,x0+3,31,STONE[1])
    for y in range(15,28): r=5.6-abs(y-18)*.18; [P(a,x,y,lit(STONE,x,cx,r,y,.08 if y!=24 else -.4)) for x in range(int(cx-r),int(cx+r)+1)]
    for s in(-1,1): ell(a,cx+s*6,17,3,3,lambda x,y,d:lit(STONE,x,cx+s*6,3,y,.15)); rect(a,cx+s*7-1,20,cx+s*7+1,26,STONE[2]); rect(a,cx+s*7-1,26,cx+s*7+1,28,STONE[3])
    ell(a,cx,9,4.6,5.4,lambda x,y,d:lit(STONE,x,cx,4.6,y,.12)); rect(a,8,9,14,10,O); [P(a,x,12,STONE[0]) for x in(9,11,13)]; [P(a,11+i,2-i//3+abs(i)//2,RED[2]) for i in range(-1,5)]; [P(a,11+i,3-i//3+abs(i)//2,RED[1]) for i in range(-1,6)]
    b=edge(a); rect(b,20,6,21,40,O); [P(b,20,y,WOOD[3]) for y in range(12,40)]; box(b,18,3,22,11,STONE[3]); shadow(b,12,41,11,2.6); return Image.fromarray(b)
GREYS=['4a4e62','767c92','a2a8ba','cacfdc','eef1f8']
def knight(k=0):
    """a stone knight on a plinth, both hands on a sword stood point down; a blue sash, so he belongs to the house"""
    w,h=28,58; a=new(w,h); cx=13.5; S=GREYS; B=['203064','2f50a0','5080d0','90b8f0']
    box(a,3,45,23,54,S[2]); rect(a,4,46,22,46,S[3]); rect(a,17,47,22,53,S[1]); box(a,1,41,25,45,S[3]); rect(a,2,42,24,42,S[4]); rect(a,18,43,24,44,S[2])
    for y in range(20,42): # cloak
        t=(y-20)/22; r=7.4+t*2.4; [P(a,x,y,tone(S[:3],max(0,min(1,.62-(x-cx)/r*.5-t*.2)),x,y)) for x in range(int(cx-r),int(cx+r)+1)]
    for x0 in(8,14): rect(a,x0,30,x0+4,40,S[2]); rect(a,x0,30,x0,40,S[3]); rect(a,x0+4,30,x0+4,40,S[1]); rect(a,x0,34,x0+4,34,S[1]); rect(a,x0-1,39,x0+4,41,S[3])
    for y in range(17,31): r=6.4-abs(y-19)*.13; [P(a,x,y,lit(S,x,cx,r,y,.1)) for x in range(int(cx-r),int(cx+r)+1)]
    for y in range(26,33): [P(a,x,y,B[2] if x<cx else B[1]) for x in range(8,20)]
    rect(a,8,25,19,25,GOLD[1]); rect(a,8,33,19,33,B[0])
    for s_ in(-1,1): ell(a,cx+s_*7,19,3.6,3.4,lambda x,y,d:lit(S,x,cx+s_*7,3.6,y,.2 if s_<0 else -.02)); rect(a,int(cx+s_*7-1.4),22,int(cx+s_*7+1.6),26,S[2 if s_<0 else 1])
    ell(a,cx,10.6,5.2,6.4,lambda x,y,d:lit(S,x,cx,5.2,y,.16)); rect(a,9,10,18,11,O); rect(a,13,11,14,15,O); [P(a,x,14,S[0]) for x in(10,17)]
    for i in range(7): P(a,13+i//4,int(3-i*.2),B[2]); 
    for t in np.linspace(0,1,12): x=13+t*7; y=4-math.sin(t*2.6)*3+t*3; [P(a,x,y+q,B[2 if q<2 else 1]) for q in range(3)]
    rect(a,13,22,14,40,S[4]); rect(a,14,22,14,40,S[2]); rect(a,9,22,18,23,GOLD[2]); rect(a,9,23,18,23,GOLD[1]); rect(a,13,18,14,21,GOLD[1]); ell(a,13.5,17,1.6,1.6,lambda x,y,d:GOLD[2])
    for x in(11,15): rect(a,x-1,19,x+1,21,S[3]); rect(a,x-1,21,x+1,21,S[1])
    b=edge(a); shadow(b,15,54,13,3); return Image.fromarray(b)
LEAFS=['1e4534','2b5c46','3e7f45','5da24e','8fbc5e','bcd26c']
def leafy_(im):
    """the same shape, grown and clipped: its light and dark, in leaves"""
    rng=np.random.RandomState(4); a=np.asarray(im).copy(); h,w=a.shape[:2]; o=a.copy(); n=rng.rand(h//2+1,w//3+2)
    for y in range(h):
        for x in range(w):
            if a[y,x,3]!=255: continue
            r,g,b=map(int,a[y,x,:3]); L=(r*3+g*6+b)/2550
            if (r,g,b)==tuple(O): c=LEAFS[0]
            else: v=L*.62+(n[y//2,(x+(y//2)%2)//3]-.5)*.34+.12; c=tone(LEAFS[1:],max(0,min(1,v)),x,y)
            P(o,x,y,c)
    return Image.fromarray(o)
def pot(a,cx,y0,w,h):
    for y in range(y0,y0+h):
        r=w-(y-y0)*.28; [P(a,x,y,tone(['8c4c3c','c0704c','e8a070'],max(0,min(1,.75-(x-cx)/r*.45)),x,y)) for x in range(int(cx-r),int(cx+r)+1)]
    rect(a,int(cx-w-1),y0,int(cx+w+1),y0+2,'e8a070'); rect(a,int(cx+2),y0,int(cx+w+1),y0+2,'c0704c')
def topiary():
    w,h=26,50; a=new(w,h); cx=12.5; rect(a,12,18,13,42,'8c5830'); rect(a,13,18,13,42,'5c3824')
    for cy,r in((30,8.6),(17,6.8),(7,4.6)): ell(a,cx,cy,r,r*.86,lambda x,y,d:('f4f0f8' if 0 else GREYS[max(0,min(4,int(2.6-(x-cx)/r*1.2-(y-cy)/r*1.7+((x+y)%2)*.5)))]))
    b=edge(a); g=np.asarray(leafy_(Image.fromarray(b))).copy(); m=np.zeros((h,w),bool); m[37:]=True; g[m]=a[m]; pot(g,cx,39,6,8); b=edge(g); shadow(b,14,46,9,2.4); return Image.fromarray(b)
def topknight():
    im=knight(); a=np.asarray(im).copy(); a[41:]=0; g=np.asarray(leafy_(Image.fromarray(a))).copy(); h=np.zeros((58,28,4),np.uint8); h[3:44]=g[:41]; pot(h,13.5,43,9,9); b=edge(h); shadow(b,15,53,12,2.6); return Image.fromarray(b)
def throne2(pal,flip=0):
    a=new(36,60); 
    for y in range(6,42):
        r=11 if y>14 else 11-(14-y)*.9; [P(a,x,y,GOLD[2] if x<17.5-r+2 else GOLD[1] if x>17.5+r-2 else tone(pal,.86-(x-7)/22*.5-(y-6)/90,x,y)) for x in range(int(17.5-r),int(17.5+r)+1)]
    for y in range(18,40,7):
        for x in(12,17,22): P(a,x+(y//7%2)*2,y,GOLD[3])
    ell(a,17.5,5,3.4,3.4,lambda x,y,d:GOLD[3 if x<17 else 2]); 
    for x in(7,27): ell(a,x+.5,12,2,2,lambda x_,y,d:GOLD[2])
    rect(a,5,34,30,43,pal[2]); rect(a,5,34,30,35,pal[3]); rect(a,5,42,30,43,pal[1]); rect(a,5,44,30,50,GOLD[1]); rect(a,5,44,30,44,GOLD[3]); [rect(a,x,46,x,49,GOLD[0]) for x in range(9,30,5)]
    for x in(2,29): rect(a,x,29,x+4,51,GOLD[1]); rect(a,x-(x<9),28,x+4+(x>9),31,GOLD[2]); rect(a,x-(x<9),28,x+4+(x>9),28,GOLD[3]); rect(a,x,32,x,51,GOLD[2])
    b=edge(a); shadow(b,18,52,16,3); return Image.fromarray(b)
def hearth(f):
    a=new(48,46); box(a,2,8,45,42,STONE[2])
    for y in range(9,42):
        for x in range(3,45): 
            r=(y-9)//6; q=(x+(r%2)*5)%10; P(a,x,y,STONE[1] if (y-9)%6==5 or q==0 else tone(STONE[1:],.75-(x-3)/42*.4,x,y))
    rect(a,0,4,47,9,O); rect(a,1,5,46,8,WOOD[2]); rect(a,1,5,46,5,WOOD[4])
    for y in range(17,42):
        r=13 if y>22 else 13-(22-y)**1.35*.55
        rect(a,int(23.5-r)-1,y,int(23.5+r)+2,y,O); rect(a,int(23.5-r)+1,y,int(23.5+r),y,(44,22,40))
    cols=['c83c38','f07838','fcb040','ffe484','fffce0']
    for x0,x1,y in((14,33,38),(16,31,36)): rect(a,x0,y,x1,y+1,WOOD[1]); rect(a,x0,y,x1,y,WOOD[2])
    for y in range(20,40):
        t=(39-y)/18
        for x in range(12,36):
            sw=math.sin(t*5-f*math.pi/2)*2*t; u=abs(x-23.5-sw); wd=9*(1-t**1.3)*(1+.2*math.sin(t*8-f*math.pi/2+x*.7)) if t<1 else 0
            if u<wd: P(a,x,y,cols[min(4,int(((1-u/max(.1,wd))*.75+(1-t)*.45)*4.4+BAY[y%4,x%4]*.55))])
    for x,c in((6,'5490c4'),(38,'d9685c')): rect(a,x,0,x+4,4,O); rect(a,x+1,0,x+3,3,c); P(a,x+1,1,'fff0d0')
    rect(a,22,0,25,4,O); rect(a,23,1,24,3,'ffe48c')
    return Image.fromarray(edge(a))
def throne():
    a=new(34,52); 
    for y in range(4,40):
        r=10 if y>9 else 10-(9-y)*1.2; [P(a,x,y,GOLD[1] if abs(x-16.5)>r-1.6 else tone(RED,.8-(x-6)/21*.55,x,y)) for x in range(int(16.5-r),int(16.5+r)+1)]
    for x in(10,16,22): P(a,x,15,GOLD[2]); P(a,x,24,GOLD[2])
    ell(a,16.5,4,3,3,lambda x,y,d:GOLD[3 if x<16 else 2])
    rect(a,4,30,29,38,RED[2]); rect(a,4,30,29,31,RED[3]); rect(a,4,38,29,45,GOLD[1]); rect(a,4,38,29,38,GOLD[3])
    for x in(2,28): rect(a,x,26,x+4,45,GOLD[1]); rect(a,x,26,x+4,28,GOLD[2]); rect(a,x,26,x,45,GOLD[3])
    b=edge(a); shadow(b,18,46,15,3); return Image.fromarray(b)
def urn(c):
    a=new(20,32)
    for y in range(12,27): r=[4,5,6,6.6,7,7,6.8,6.4,6,5.4,4.8,4.2,3.8,4.4,5][y-12]; [P(a,x,y,lit(c,x,9.5,r,y,.05 if y!=15 else -.3)) for x in range(int(9.5-r),int(9.5+r)+1)]
    for x,y,k in((5,8,0),(9,5,1),(13,8,2),(7,10,1),(11,10,0),(9,9,2)): ell(a,x,y,2.6,2.6,lambda i,j,d:['f09cb0','fff0d8','e86c84'][k] if d>.3 else 'fce08c')
    for x,y in((3,11),(15,11),(12,5),(6,5)): P(a,x,y,'54ac74'); P(a,x+1,y,'2f8468')
    b=edge(a); shadow(b,10,27,8,2.2); return Image.fromarray(b)
def dead_tree(k=0):
    a=new(48,58); R=random.Random(5+k)
    pal=['3c2c3c','54404c','74585c','9c8080']
    def stroke(p,r0,r1):
        n=90
        for i in range(n):
            t=i/(n-1); u=1-t; x=sum(c*q[0] for c,q in zip((u**3,3*u*u*t,3*u*t*t,t**3),p)); y=sum(c*q[1] for c,q in zip((u**3,3*u*u*t,3*u*t*t,t**3),p)); q=r0+(r1-r0)*t
            for j in range(-6,7):
                for m in range(-6,7):
                    if m*m+j*j<=q*q+.3: P(a,x+m,y+j,tone(pal,max(0,min(1,.5-(m-j*.3)/max(q,1)*.42)),int(x+m),int(y+j)))
    stroke([(23,34),(26,26),(36,26),(41,14)],2.2,.4); stroke([(34,25),(38,24),(42,25),(45,22)],1.1,.3); stroke([(22,36),(16,30),(9,30),(5,19)],2.4,.4); stroke([(11,29),(8,28),(5,30),(2,28)],1.1,.3); stroke([(12,27),(13,22),(12,18),(14,12)],1.1,.3)
    stroke([(23,32),(21,22),(27,16),(24,4)],2.6,.4); stroke([(24,18),(28,14),(31,12),(31,6)],1.1,.3); stroke([(23,22),(20,17),(18,14),(19,8)],1.1,.3); stroke([(24,50),(21,45),(25,40),(23,30)],4.6,3)
    for t in(-1,1): 
        for i in range(8): [P(a,23+t*(3+i),50+i*.55+j,'54404c') for j in range(max(1,3-i//3))]
    P(a,22,36,O); P(a,23,36,O); P(a,22,37,O); P(a,23,37,O); P(a,22,38,O)
    b=edge(a); shadow(b,24,54,14,3); return Image.fromarray(b)
def headstone():
    a=new(20,24)
    for y in range(3,20):
        r=7 if y>8 else math.sqrt(max(0,49-(9-y)**2*1.3)); [P(a,x,y,lit(STONE,x,9,r+1,y,.08)) for x in range(int(9.5-r),int(9.5+r)+1)]
    for y,l in((8,7),(11,9),(14,5)): rect(a,9-l//2,y,9-l//2+l-1,y,STONE[0])
    for x,y in((4,18),(5,17),(3,19),(13,19),(14,18),(4,19),(5,19),(6,19),(3,12),(4,13)): P(a,x,y,'54ac74'); P(a,x+1,y,'2f8468')
    b=edge(a); shadow(b,10,20,9,2.4); return Image.fromarray(b)
def glowcap(f=0):
    a=new(24,22)
    for cx,cy,r in((8,8,6),(16,13,4.4)):
        rect(a,cx-1,cy,cx+1,18,'c8d8d0'); rect(a,cx+1,cy,cx+1,18,'88a0a4')
        ell(a,cx,cy,r,r*.72,lambda x,y,d:None if y>cy+1 else tone(['2f8c94','54c8b8','a0f4d8','f0fff0'],max(0,min(1,.62-(x-cx)/r*.4-(y-cy)/r*.3+f*.12)),x,y)); rect(a,int(cx-r+1),cy+1,int(cx+r-1),cy+1,'2f8c94')
        P(a,cx-2,cy-2,'ffffff'); P(a,cx+2,cy-1,'f0fff0')
    b=edge(a); shadow(b,12,18,9,2.2); return Image.fromarray(b)
def shell():
    a=new(14,12)
    for y in range(2,10):
        for x in range(1,12):
            d=((x-6)/5.6)**2+((y-9)/7.4)**2
            if d<=1 and y<=9: P(a,x,y,'d88c94' if int(math.atan2(9.6-y,x-6)*3.2)%2 else 'fcd8cc' if x<7 else 'f0b4b0')
    rect(a,4,9,8,10,'f0b4b0'); return Image.fromarray(edge(a))
def bottle():
    a=new(18,12); ell(a,10,6,5.6,3.4,lambda x,y,d:'58a88c' if y>6 else '84d0a8'); rect(a,1,5,4,7,'58a88c'); rect(a,1,5,2,7,'c98a4e'); rect(a,7,5,12,7,'fff0d0'); P(a,8,3,'e0fff0'); P(a,9,3,'e0fff0'); return Image.fromarray(edge(a))
OUT.clear()
reg('prop/fountain',[fountain(f) for f in range(4)],53,dict(run=[0,4,7])); reg('prop/statue',[statue(0),statue(1)],49,dict(dark=[0,1],lit=[1,1])); reg('prop/banner',banner(RED,'sun'),37); reg('prop/banner-blue',banner(['203064','2f50a0','5080d0','90b8f0'],'sun'),37)
reg('prop/armour',armour(),41); reg('prop/throne',throne2(RED),52); reg('prop/throne-blue',throne2(['203064','2f50a0','5080d0','90b8f0']),52); reg('prop/knight',knight(),54); reg('prop/topiary',topiary(),46); reg('prop/topiary-knight',topknight(),53); reg('prop/urn',urn(['2c4478','3c64a0','5490c4','8cc0dc']),27)
reg('prop/tree-dead',dead_tree(),53); reg('prop/headstone',headstone(),20); reg('prop/glowcap',[glowcap(0),glowcap(1)],18,dict(idle=[0,2,2])); reg('prop/shell',shell(),9); reg('prop/bottle',bottle(),8)
if __name__=='__main__':
    W=512;x=y=rh=0;pos={}
    for n,(I,ay,ac) in OUT.items():
        w=I[0].width*len(I)
        if x+w>W: x=0;y+=rh;rh=0
        pos[n]=(x,y); x+=w; rh=max(rh,I[0].height)
    S=Image.new('RGBA',(W,y+rh)); at=json.load(open(G+'atlas.json'))
    for n,(I,ay,ac) in OUT.items():
        for i,im in enumerate(I): S.paste(im,(pos[n][0]+i*im.width,pos[n][1]))
        at[n]=dict(s='hall',x=pos[n][0],y=pos[n][1],w=I[0].width,h=I[0].height,ax=I[0].width//2,ay=ay,f=len(I),k='s',**(dict(acts=ac) if ac else {}))
    S.save(G+'hall.png',optimize=True); json.dump(at,open(G+'atlas.json','w'),separators=(',',':')); print(S.size,os.path.getsize(G+'hall.png'))
    b=Image.new('RGBA',S.size,(180,120,84,255)); b.alpha_composite(S); b.resize((S.width*3,S.height*3),0).convert('RGB').save('/tmp/z.png')
