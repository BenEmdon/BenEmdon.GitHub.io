# Map props: leaf masses, rocks, houses and small things. One light, upper left. Dark coloured outlines.
from PIL import Image, ImageDraw
import random, math
import numpy as np
def hx(s): return tuple(int(s[i:i+2],16) for i in (0,2,4))
GREEN=['1f4038','2f6440','478a42','6cae48','a0cc54','d0e274']
OUT={}
def reg(name,im,ax=None,ay=None,frames=1): OUT[name]=dict(im=im,ax=im.width//frames//2 if ax is None else ax,ay=im.height-3 if ay is None else ay,frames=frames)
def new(w,h): return np.zeros((h,w,4),np.uint8)
def P(a,x,y,c,al=255):
    if 0<=x<a.shape[1] and 0<=y<a.shape[0]: a[y,x]=(*(hx(c) if isinstance(c,str) else c),al)
def shadow(a,cx,cy,rx,ry):
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            if ((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1 and a[y,x,3]==0: a[y,x]=(30,44,52,80)
def leaves(a,cl,pal=GREEN,seed=1,flat=.62,lit=(-.55,-.72,.42),leaf=True):
    """cl: big clumps (cx,cy,r). Small clumps are scattered over them, each a little dome. Light falls on the whole mass first, then on each clump."""
    R=random.Random(seed); h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]+.5
    x0=min(c[0]-c[2] for c in cl);x1=max(c[0]+c[2] for c in cl);y0=min(c[1]-c[2]*.9 for c in cl);y1=max(c[1]+c[2]*.9 for c in cl); mx,my,rx,ry=(x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2
    sm=[]
    for cx,cy,r in cl:
        n=int(5+r*1.1)
        for i in range(n):
            t=R.random()*6.283;q=math.sqrt(R.random())*r*.82; sm.append((cx+math.cos(t)*q,cy+math.sin(t)*q*.88,R.uniform(2.8,4.4)*(1+r/40)))
        for i in range(int(r*1.5)):
            t=i/int(r*1.5)*6.283+R.random()*.2; sm.append((cx+math.cos(t)*r*.80,cy+math.sin(t)*r*.72,R.uniform(2.4,3.2)*(1+r/40)))
    for cx,cy,r in cl: sm.append((cx,cy-1,r*.8))
    sm.sort(key=lambda s:s[1]); best=np.full((h,w),-1e9); idx=np.full((h,w),-1); nz=np.zeros((h,w)); nx=np.zeros((h,w)); ny=np.zeros((h,w))
    for i,(cx,cy,r) in enumerate(sm):
        d=((xx-cx)**2+((yy-cy)*1.1)**2)/r**2; m=d<1; z=np.sqrt(np.clip(1-d,0,1)); H=z*r+cy*.5
        t=m&(H>best); best[t]=H[t]; idx[t]=i; nz[t]=z[t]; nx[t]=((xx-cx)/r)[t]; ny[t]=((yy-cy)/r)[t]
    M=idx>=0
    gx=(xx-mx)/rx; gy=(yy-my)/ry; gz=np.sqrt(np.clip(1-gx**2-gy**2,0,1))
    L=(gx*lit[0]+gy*lit[1]+gz*lit[2])*.55+(nx*lit[0]+ny*lit[1]+nz*lit[2])*flat
    ed=[-.42,-.08,.20,.46,.72]; tone=np.zeros((h,w),int)
    for e in ed: tone+=L>e
    if leaf:
        for i in range(int(M.sum()/16)):  # loose leaf marks, two dots, one tone lighter or darker
            x=R.randrange(1,w-2);y=R.randrange(1,h-2)
            if M[y,x] and M[y,x+1]:
                s=1 if R.random()<.55 else -1; tone[y,x]=np.clip(tone[y,x]+s,0,5); tone[y+(1 if R.random()<.5 else 0),x+1]=np.clip(tone[y,x+1]+s,0,5) if M[y+1,x+1] else tone[y,x+1]
    for y in range(h):
        for x in range(w):
            if M[y,x]:
                o=any(not(0<=y+j<h and 0<=x+i<w and M[y+j,x+i]) for i,j in((1,0),(-1,0),(0,1),(0,-1)))
                P(a,x,y,pal[0] if o else pal[max(tone[y,x],1 if not o else 0)])
    return M
def trunk(a,cx,y0,y1,w,pal=('3b2436','5e3a38','8a5640','b47c50'),roots=True):
    for y in range(y0,y1+1):
        t=(y-y0)/(y1-y0); hw=w/2*(1+ (max(0,t-.55)*1.6 if roots else 0)); l=int(round(cx-hw)); r=int(round(cx+hw))
        for x in range(l,r+1): u=(x-l)/max(1,r-l); P(a,x,y,pal[0] if x in(l,r) or y==y1 else pal[3] if u<.35 else pal[2] if u<.65 else pal[1])
    if roots:
        for dx,s in((-w*.95,-1),(w*.95,1)): 
            for k in range(4): P(a,int(cx+dx+s*k),y1-1+(k>1),pal[1] if k<3 else pal[0]); P(a,int(cx+dx+s*k),y1+(k>1),pal[0])
        for k in range(3): P(a,int(cx-1),y1-k,pal[1])
def tree(name,w,h,cl,pal=GREEN,seed=1,tw=6,ty=None,fruit=None):
    a=new(w,h); cx=w/2; base=h-4; trunk(a,cx-.5,int(max(c[1] for c in cl)),base,tw); M=leaves(a,cl,pal,seed)
    if fruit:
        R=random.Random(seed+5); pts=[]
        for _ in range(400):
            x,y=R.randrange(4,w-5),R.randrange(4,h-14)
            if M[y,x] and M[y+2,x+2] and M[y-2,x-2] and all((x-p)**2+(y-q)**2>70 for p,q in pts): pts.append((x,y))
            if len(pts)>=fruit[1]: break
        for x,y in pts:
            for j,r in enumerate((".oo.","oabo","obbo",".oo.")):
                for i,c in enumerate(r):
                    if c!='.': P(a,x+i,y+j,fruit[0]['oab'.index(c)])
    shadow(a,cx,base-1,w*.42,5); reg(name,Image.fromarray(a),ay=base)
def poly(w,h,pts): im=Image.new('L',(w,h)); ImageDraw.Draw(im).polygon(pts,fill=1,outline=1); return np.asarray(im)>0
ROCK=['3e2c3c','6a4c4c','94705c','bc9870','dcbc8c','f2dca8']; GREYR=['33304c','545674','7c80980'[:6],'a4a8b4','ccced0','eceae0']; PINK=['4c2c48','84485c','b46c70','dc9484','f4bc9c','ffdcb8']
def rock(name,w,h,blocks,pal=ROCK,moss=None):
    a=new(w,h)
    for pts,top in blocks:
        m=poly(w,h,pts); t=poly(w,h,top); x0=min(p[0] for p in pts);x1=max(p[0] for p in pts)
        for y in range(h):
            for x in range(w):
                if m[y,x]:
                    o=any(not(0<=y+j<h and 0<=x+i<w and m[y+j,x+i]) for i,j in((1,0),(-1,0),(0,1),(0,-1)))
                    if o: P(a,x,y,pal[0])
                    elif t[y,x]: 
                        e=not t[y-1,x] or not t[y,x-1]; P(a,x,y,pal[5] if e else pal[4])
                    else: P(a,x,y,pal[2] if (x-x0)/(x1-x0)<.6 else pal[1])
        for y in range(1,h-1):  # the lit rim where the top turns into the side
            for x in range(1,w-1):
                if t[y,x] and not t[y+1,x] and m[y+1,x]: P(a,x,y,pal[3])
    if moss:
        R=random.Random(4)
        for x in range(w):
            ys=[y for y in range(h) if a[y,x,3]]
            if ys and R.random()<.8:
                for k in range(R.randrange(1,4)): P(a,x,ys[0]+1+k,GREEN[3 if k<1 else 2])
    shadow(a,w/2+1,h-4,w*.5,4); reg(name,Image.fromarray(a),ay=h-4)
def cells(name,rows,pal,frames=1,ax=None,ay=None,sh=None):
    """drawn dot by dot. frames side by side if rows is a list of lists"""
    F=rows if isinstance(rows[0],list) else [rows]; h=max(len(f) for f in F); w=max(len(r) for f in F for r in f); a=new(w*len(F),h)
    for k,f in enumerate(F):
        b=new(w,h)
        for y,r in enumerate(f):
            for x,c in enumerate(r):
                if c not in '. ': P(b,x,y+h-len(f),pal[c])
        if sh: shadow(b,w/2,h-sh[1],sh[0],sh[1])
        a[:,k*w:(k+1)*w]=b
    reg(name,Image.fromarray(a),frames=len(F),ay=ay if ay is not None else h-2,ax=ax)
# ---- trees and bushes
CAN=[(22,17,13),(13,26,11),(31,26,11),(22,29,12)]
tree('prop/tree',44,54,CAN,seed=3)
tree('prop/tree2',36,46,[(18,15,11),(11,22,9),(25,22,9)],seed=8)
tree('prop/fruit',44,54,CAN,seed=5,fruit=(('7c2a30','f07858','cc4440'),7))
AUT=['4c2838','8c4434','c46c38','e89c44','f8c864','ffe89c']; DEEP=['16293c','1f4450','2c6458','488460','78a868','b0cc80']; PINKT=['5c2c50','984c70','d07890','f0a0a8','ffc8c0','ffe8dc']
tree('prop/tree-autumn',44,54,CAN,AUT,seed=12)
tree('prop/tree-deep',44,60,[(22,16,11),(15,25,11),(29,25,11),(12,34,10),(32,34,10),(22,36,11)],DEEP,seed=21)
tree('prop/tree-pink',44,54,CAN,PINKT,seed=31)
def bush(name,w,h,cl,pal=GREEN,seed=1): a=new(w,h); leaves(a,cl,pal,seed); shadow(a,w/2,h-4,w*.48,3.5); reg(name,Image.fromarray(a),ay=h-4)
bush('prop/bush',22,20,[(11,10,8)],seed=4); bush('prop/bush2',34,22,[(11,11,8),(22,11,9)],seed=6)
# ---- rocks
rock('prop/rock',20,18,[([(3,14),(2,8),(5,3),(12,1),(17,5),(18,12),(15,15),(6,15)],[(4,7),(6,3),(12,2),(16,5),(14,8),(8,9)])])
rock('prop/bigrock',38,30,[([(12,25),(10,12),(14,4),(24,1),(33,6),(35,18),(32,26),(16,27)],[(12,11),(15,5),(24,2),(32,6),(30,12),(20,14)]),([(2,25),(1,18),(5,13),(13,13),(17,18),(16,26),(6,27)],[(3,17),(6,14),(12,14),(15,18),(10,20)])])
rock('prop/pebble',10,8,[([(1,5),(2,2),(5,1),(8,3),(8,5)],[(2,3),(5,1),(7,3),(5,4)])])
rock('prop/rock-pink',20,18,[([(3,14),(2,8),(5,3),(12,1),(17,5),(18,12),(15,15),(6,15)],[(4,7),(6,3),(12,2),(16,5),(14,8),(8,9)])],PINK)
rock('prop/rock-grey',20,18,[([(3,14),(2,8),(5,3),(12,1),(17,5),(18,12),(15,15),(6,15)],[(4,7),(6,3),(12,2),(16,5),(14,8),(8,9)])],GREYR,moss=1)
K=dict(k='3b2436',o='fff6e2',c='e6cfae',b='c98a4e',B='94603c',d='66443c',r='d9594c',R='943040',g='ffd05c',G='d08f38',s='c8ccd8',S='8890a4',T='5c6480',l='6cae48',L='2f6440',m='478a42',w='ffffff',u='5c9cc8',U='3c6494',p='f59cb0',P='c86484',y='fff4c0',e='241e34',v='8a62a8',V='644684',n='a0cc54',t='2ea89a')
# ---- small things
def flower(n,A,B):
    cells('prop/flower-'+n,["..A.....","AAgA..A.",".AAB.AgA","..l...B.","..l..l..",".ll.l...","..lll..."],dict(K,A=A,B=B))
flower('white','ffffff','c8d0e4'); flower('red','f0604c','a83440'); flower('gold','ffd84c','d08f38'); flower('blue','6c90ec','44549c')
cells('prop/mushroom',["..kkk...",".kroRk..","krroRRk.",".kcock..","..kok...","..kkk..."],K)
cells('prop/stump',["....kkkkkkk....","..kkccccccckk..",".kcccbbbbcccbk.",".kccbccccbccbk.",".kbcbbbbbbccBk.",".kBbbbbbbbbBdk.",".kBbBbbBbBBddk.",".kBbBbbBbBdddk.","kBbBBbbBbBBdddk","kkkkkBBkkBdkkkk"],K,sh=(8,2))
cells('prop/sign',["..kkkkkkkkkk..",".kccccccccccbk","kcBBcBBBcBBccbk"[:14]+"k","kcccccccccccbk.","kcBBBBcBBccbk..",".kkkkkkkkkkkk..","......kBk.....","......kBk.....","......kBk.....",".....lkBkl....","....lLkkkLl..."],K,sh=(5,2))
cells('prop/chest',[["................","..kkkkkkkkkkkk..",".kbbbbbbbbbbBBk.","kbccccccccccbBBk","kbbbbbbbbbbbBBBk","kggggggggggggGGk","kBBBBBkkBBBBBddk","kbbbbbgGbbbbBBdk","kbbbbbggbbbbBBdk","kbbbbbbbbbbBBddk","kggggggggggggGGk",".kkkkkkkkkkkkkk."],
 [".kkkkkkkkkkkk...","kbbbbbbbbbbBBk..","kbccccccccccBBk.","kbbbbbbbbbbbBBBk","kggggggggggggGGk",".kBBBBkkBBBBddk.","kbbbbbgGbbbbBBdk","kbbbbbggbbbbBBdk","kbbbbbbbbbbBBddk","kggggggggggggGGk",".kkkkkkkkkkkkkk."],
 ["..kkkkkkkkkkkk..",".kddddddddddddk.",".kdBBBBBBBBBBdk.",".kggggggggggGGk.","keeeegyyygeeeeek","keeegywwwygeeeek","kggggggggggggGGk","kbbbbbgGbbbbBBdk","kbbbbbggbbbbBBdk","kbbbbbbbbbbBBddk","kggggggggggggGGk",".kkkkkkkkkkkkkk."]],K,sh=(8,2))
cells('prop/crate',["kkkkkkkkkkkkkk","kccccccccccbbk","kcbbbbbbbbbBBk","kkkkkkkkkkkkkk","kbBbbbbbbbBbBk","kbbBbbbbbBbbBk","kbbbBbbbBbbbBk","kbbbbBbBbbbbBk","kbbbbBbBbbbbBk","kbbbBbbbBbbbBk","kbbBbbbbbBbbBk","kBBBBBBBBBBBBk","kkkkkkkkkkkkkk"],K,sh=(8,2))
cells('prop/barrel',["...kkkkkkk...","..kcccccccbk.",".kcBBBBBBBcbk",".kbcccccccbBk",".kSsssssssSTk"[:13],"kbbbBbbbBbBBk","kbcbBbbbBbBBk","kbcbBbbbBbBdk","kbcbBbbbBbBdk","kbbbBbbbBbBBk",".kSsssssSSSTk"[:12]+"k",".kbbBbbbBBBk.","..kkkkkkkkk.."],K,sh=(7,2))
POT=dict(K,a='e08c5c',A='b45c44',q='7c3a3c')
cells('prop/pot',["...kkkkk...","..kaaaaAk..","...kqqqk...","..kaaaAAk..",".kaocaaAAk.","kaocaaaaAqk","kaoaaaaaAqk","krrrrrrrRRk","kaaaaaaAAqk",".kaaaaAAqk.","..kkkkkkk.."],POT,sh=(6,2))
cells('prop/fence',["..kk........kk..",".kcbk......kcbk.","kkcbkkkkkkkkcbkk","ccccbbbbbccccbbb","kkcbkkkkkkkkcbkk",".kcbk......kcbk.","kkcbkkkkkkkkcbkk","ccccbbbbbccccbbb","kkcbkkkkkkkkcbkk",".kcbk......kcbk.",".kkkk......kkkk."],K)
cells('prop/well',["...kkkkkkkkkkkkkk...","..krrrrrrrrrrrrRRk..",".krrrRrrrrRrrrrRRRk.","krrrrrrRrrrrrRrrRRRk","krrRrrrrrrRrrrrrRRRk","kkkkkkkkkkkkkkkkkkkk","...kbBk......kbBk...","...kbBk..kk..kbBk...","...kbBk..kk..kbBk...","...kbBk.kbBk.kbBk...","..kkkkkkkkkkkkkkkk..",".ksssssSSSsssSSSTTk.","ksseeeeeeeeeeeeeSTTk","kssueeeeeeeeeeUuSTTk","kSsssssssssssSSSSTTk","ksssSsssSsssSSsSSTTk","kSSSSSSSSSSSSSSSTTTk","ksSsssSsssSssSSSTSTk",".kkkkkkkkkkkkkkkkkk."],K,sh=(11,3))
LAMP=[".....kkk.....","....kTSTk....","...kkkkkkk...","..kTSSSSTTk..","...k%%%%%k...","...k%%%%%k...","...k%%%%%k...","...k%%%%%k...","...kkkkkkk...","....kTTTk....",".....kSk.....",".....kSk.....",".....kSk.....",".....kSk.....",".....kSk.....",".....kSk.....",".....kSk.....",".....kSk.....",".....kSk.....","....kSTTk....","...kSTTTTk...","...kkkkkkk..."]
def lampf(g): 
    r=list(LAMP); 
    for i in range(4): r[4+i]=r[4+i].replace('%%%%%',g[i])
    return r
cells('prop/lamp',[lampf(['eeeee','eeTee','eTeee','eeeee']),lampf(['eeeee','eeGee','eGgGe','eeGee']),lampf(['eGGGe','GgygG','GywyG','GgygG']),lampf(['gyyyg','ywwwy','ywwwy','gyyyg'])],K,sh=(5,2))
cells('prop/bird',[["......kk....","kkk..kook...",".kwwkkoock..","..kwwwwok...","...kwwck....","....kck.....",".....k......"],["............","....kk.kk...",".kkkwwkook..","kwwwwwwoock.",".kkwwwwok...","...kkck.....",".....k......"]],K,sh=(4,1))
cells('prop/fire',[["......r.......",".....rG.......","....rGgr......","....rggGr.....","...rGgygr..r..","...rgyygGr....","...rgywygr....","...rGgygGr....",".kkBrGgGrBkk..","kbbBkkkkkkbbk.","kBBbbbkBbbBBk.",".kkkkkkkkkkk.."],[".......r......","......rr......","......Ggr.....","....rGggr.....","..r.rgygGr....","....rgyygr....","...rgywygr....","...rGgygGr....",".kkBrGgGrBkk..","kbbBkkkkkkbbk.","kBBbbbkBbbBBk.",".kkkkkkkkkkk.."],[".....r........","....r..r......",".....rgr......","....rGggr.....","...rGgygr.....","...rgyygGr....","...rgywygr....","...rGgygGr....",".kkBrGgGrBkk..","kbbBkkkkkkbbk.","kBBbbbkBbbBBk.",".kkkkkkkkkkk.."]],K,sh=(8,2))
cells('prop/gate',[["kk............kk","SSkkkkkkkkkkkkSS","sSbkcbkcbkcbkcsS","sSbkcbkcbkcbkcsS","sSkkkkkkkkkkkksS","sSbkcbkcbkcbkcsS","sSbkcbkcbkcbkcsS","sSbkcbkcbkcbkcsS","sSbkcbkcgkcbkcsS","sSbkcbkcbkcbkcsS","sSkkkkkkkkkkkksS","sSbkcbkcbkcbkcsS","sSbkcbkcbkcbkcsS","sSbkcbkcbkcbkcsS","kkkkkkkkkkkkkkkk"],["kk............kk","SSk..........kSS","sSk..........ksS","sSk..........ksS","sSk..........ksS","sSk..........ksS","sSk..........ksS","sSk..........ksS","sSk..........ksS","sSk..........ksS","sSk..........ksS","sSk..........ksS","sSk..........ksS","sSk..........ksS","kkk..........kkk"]],K)
cells('prop/lever',[["..........kk.",".........krrk",".........krRk","........kSkk.",".......kSk...","......kSk....","..kkkkkkkkk..",".ksssssSSTTk.",".kSSSSSSTTTk.",".kkkkkkkkkkk."],[".kk..........","krrk.........","krRk.........",".kkSk........","...kSk.......","....kSk......","..kkkkkkkkk..",".ksssssSSTTk.",".kSSSSSSTTTk.",".kkkkkkkkkkk."]],K,sh=(7,2))
cells('prop/ladder',["kck....kBk","kck....kBk","kcbbbbbbBk","kckkkkkkBk"]*5,K,ay=18)
cells('prop/bench',["kkkkkkkkkkkkkkkkkkkkkkkk","kccccccccccccccccccccbbk","kkkkkkkkkkkkkkkkkkkkkkkk",".kBk................kBk.","kkkkkkkkkkkkkkkkkkkkkkkk","kccccccccccccccccccccbbk","kbbbbbbbbbbbbbbbbbbbbBBk","kkkkkkkkkkkkkkkkkkkkkkkk",".kBk................kBk.",".kBk................kBk.",".kkk................kkk."],K,sh=(12,2))
cells('prop/post',["..kkk..",".kcbBk.",".kkkkk.",".kbbBk.",".kbbBk.",".krrRk.",".kbbBk.",".kbbBk.",".kbbBk.",".kbbBk.",".kBBdk.","..kkk.."],K,sh=(4,2))
cells('prop/lobster-pot',["....kkkkkk....","..kkbkbkbkkk..",".kbkbkbkbkbBk.",".kkbkbkbkbkkk.","kbkbkeekbkbkBk","kkbkeeeekbkbkk","kbkbkeekbkbkBk","kccccccccccbBk","kkkkkkkkkkkkkk"],K,sh=(8,2))
if __name__=='__main__':
    x=y=0; S=Image.new('RGBA',(330,250),(158,184,98,255)); rh=0
    for n,o in OUT.items():
        im=o['im']
        if x+im.width>330: x=0;y+=rh+2;rh=0
        S.alpha_composite(im,(x,y)); x+=im.width+2; rh=max(rh,im.height)
    S.resize((1320,1000),0).save('props.png')
