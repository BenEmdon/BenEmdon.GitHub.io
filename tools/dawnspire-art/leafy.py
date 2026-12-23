# Trees and bushes for the map in the title's way: heaps of round clumps, a checker where two tones meet, one light from the upper left.
import numpy as np, math
from PIL import Image
from nd import dil
B4=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
def grain(x,y,s=1):
    h=(int(x)*374761393+int(y)*668265263+s*982451653)&0xffffffff; h=((h^(h>>13))*1274126177)&0xffffffff; return ((h^(h>>16))&0xffffffff)/4294967296
hx=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))
PALS=dict(green=['1e4534','2b5c46','3e7f45','5da24e','8fbc5e','bcd26c'],deep=['10282c','1a3f3c','28584a','3e7452','5c945a','90b868'],autumn=['4c2430','8c4a28','c06c2c','e49440','f4c060','fff0a4'],pink=['4c2440','8c4868','c46c8c','e89cb0','f8c8cc','fff0ec'])
WOOD=['3c2430','6e4a2c','9a6d3f','c79a5b']
def tree(w,h,pal,top,r=6,seed=1,trunk=True,fruit=None,mask=None):
    a=np.zeros((h,w,4),np.uint8); P=[hx(c) for c in PALS[pal]]; cx=w/2-.5; cy,rx,ry=top
    ax_,ay_=rx-r*1.02,ry-r*.86; inm=mask or (lambda x,y:((x-cx)/ax_)**2+((y-cy)/ay_)**2<1)
    if trunk:
        base=h-4; W=[hx(c) for c in WOOD]
        for y in range(int(cy),base+1):
            k=3+max(0,y-base+4)*.8
            for x in range(int(cx-k),int(cx+k)+1):
                v=(x-cx)/k; a[y,x]=(*(W[0] if abs(v)>.8 else W[3] if v<-.35 else W[2] if v+(B4[y%4][x%4]-7.5)/30<.2 else W[1]),255)
        for y in range(int(cy+ry*.4),min(base,int(cy+ry)+5)): # shade under the leaves
            for x in range(w):
                if a[y,x,3] and tuple(a[y,x,:3])!=W[0]: a[y,x,:3]=W[1]
        for s in(-1,1):
            for q in range(3): a[base,int(cx+s*(4+q))]=(*W[0],255)
    balls=[]; gx,gy=r*1.25,r*.86
    for j in range(-1,int(h/gy)+2):
        for i in range(-1,int(w/gx)+2):
            k=r*(.85+grain(i,j,seed+2)*.4); x=(i+.5+(j&1)*.5+(grain(i,j,seed)-.5)*.5)*gx; y=(j+.5+(grain(i,j,seed+1)-.5)*.45)*gy
            if inm(x,y): balls.append((x,y,k))
    balls.sort(key=lambda b:b[1]); own=-np.ones((h,w),int)
    for n,(bx,by,k) in enumerate(balls):
        for y in range(max(0,int(by-k-1)),min(h-2,int(by+k+2))):
            for x in range(max(1,int(bx-k*1.2-1)),min(w-1,int(bx+k*1.2+2))):
                if (((x+.5-bx)/(k*1.12))**2+((y+.5-by)/k)**2)*(.8+grain(x>>1,y>>1,seed+9)*.5)<1: own[y,x]=n
    m=own>=0; o=dil(m)&~m
    for y in range(h):
        for x in range(w):
            if o[y,x]: a[y,x]=(*P[0],255); continue
            n=own[y,x]
            if n<0: continue
            bx,by,k=balls[n]; u=(x+.5-bx)/(k*1.12); v=(y+.5-by)/k; U=(x-cx)/rx; V=(y-cy)/ry
            l=.47-u*.2-v*.32-U*.14-V*.24; g=grain(x>>1,y>>1,seed+5); l+=.18 if g>.86 else -.16 if g<.1 else 0
            q=max(1,min(5,1+math.floor(l*5+(B4[y%4][x%4]-7.5)/16*.9))); dn=own[min(h-1,y+1),x]; rt=own[y,min(w-1,x+1)]
            if ((dn!=n and dn>=0) or (rt!=n and rt>n)) and u+v>-.1: q=max(1,q-1)
            a[y,x]=(*P[q],255)
    if fruit:
        for i in range(60):
            x,y=int(cx+(grain(i,1,seed)-.5)*rx*1.7),int(cy+(grain(i,2,seed)-.5)*ry*1.6)
            if i<7 and m[y,x] and m[y+2,min(w-1,x+3)]:
                for d,c in(((0,0),fruit[0]),((1,0),fruit[1]),((0,1),fruit[1]),((1,1),fruit[2])): a[y+d[1],x+d[0]]=(*hx(c),255)
    # soft ground shadow
    yy,xx=np.mgrid[0:h,0:w]; sh=(((xx-cx-1)/(rx*.8 if trunk else rx*.95))**2+((yy-(h-4))/3.4)**2<1)&(a[...,3]==0); a[sh]=(30,30,56,70)
    return Image.fromarray(a)
def all():
    red=('f49c8c','d9534a','8f2d3c'); T={}
    big=(21.5,20.6,18.6)
    T['prop/tree']=tree(44,54,'green',big,6.4,3); T['prop/fruit']=tree(44,54,'green',big,6.4,8,fruit=red); T['prop/tree-deep']=tree(46,60,'deep',(24,21.6,20.4),7.4,5); T['prop/tree-autumn']=tree(44,54,'autumn',big,6.4,11); T['prop/tree-pink']=tree(44,54,'pink',big,6.4,14); T['prop/tree2']=tree(36,46,'green',(16,16.4,14.6),5.4,21)
    T['prop/bush']=tree(22,20,'green',(9,10.4,8.6),4,4,trunk=False); T['prop/bush2']=tree(36,20,'green',(9.4,16.4,8.6),4.4,9,trunk=False)
    return T
if __name__=='__main__':
    T=all(); S=Image.new('RGBA',(sum(i.width+6 for i in T.values()),60),(143,188,94,255)); x=0
    for i in T.values(): S.alpha_composite(i,(x,58-i.height)); x+=i.width+6
    S.resize((S.width*5,S.height*5),0).save('leafy.png')
