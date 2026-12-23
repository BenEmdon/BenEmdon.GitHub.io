# the finished page as one sheet: every panel once, and only the bits of it that move, for each step
import json,sys; from page import *; from exact import savep; from multiprocessing import Pool
def one(a):
    f,b=a; P=panels(f)
    return [np.asarray(p).copy() for p in P[:4]]
def sky(b): return np.asarray(cut(tower5.p5(beam=b).im(),BOX[4],6,340)).copy()
def write(name):
    with Pool(5) as p: A=p.map(one,[(f,0) for f in range(4)]); S5=p.map(sky,[-.05,-.02,.02,.06,.10,.13])
    P=[[A[f][i] for f in range(4)] for i in range(4)]+[S5+S5[-2:0:-1]]; out=[]; items=[]
    def add(a): # trimmed, and the same picture only once
        m=a[...,3]>0; ys,xs=np.nonzero(m)
        if not len(ys): return None
        x0,y0,x1,y1=int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1; c=a[y0:y1,x0:x1]; k=c.tobytes()
        for i,(kk,q) in enumerate(items):
            if kk==k and q[1:3]==(x0,y0): return i
        items.append((k,(c,x0,y0))); return len(items)-1
    for i,F in enumerate(P):
        fr=[add(F[0])]; steps=[]
        for a in F:
            d=(a!=F[0]).any(2); q=np.zeros_like(a); 
            if d.any(): ys,xs=np.nonzero(d); q[ys.min():ys.max()+1,xs.min():xs.max()+1]=a[ys.min():ys.max()+1,xs.min():xs.max()+1]
            steps.append(add(q) if d.any() else None)
        out.append(dict(b=fr[0],s=steps))
    order=sorted(range(len(items)),key=lambda i:-items[i][1][0].shape[0]); WW=560; x=y=rh=0; pos={}
    for i in order:
        c=items[i][1][0]; h,w=c.shape[:2]
        if x+w>WW: x=0; y+=rh+1; rh=0
        pos[i]=(x,y); x+=w+1; rh=max(rh,h)
    T=np.zeros((y+rh,WW,4),np.uint8); q=[]
    for i,(k,(c,x0,y0)) in enumerate(items): X,Y=pos[i]; h,w=c.shape[:2]; T[Y:Y+h,X:X+w]=c; q.append([X,Y,w,h,x0,y0])
    G='/home/claude/benemdon.github.io/assets/img/game/'; im=Image.fromarray(T); u=np.unique(T.reshape(-1,4),axis=0); print(im.size,len(u)); 
    if len(u)>256: im=Image.fromarray(T).convert('RGBA'); al=T[...,3]; rq=Image.fromarray(T[...,:3]).quantize(255,method=Image.MEDIANCUT,dither=Image.NONE); a=np.asarray(rq).astype(np.uint8)+1; a[al==0]=0; pp=[255,0,255]+rq.getpalette()[:255*3]; o=Image.fromarray(a,'P'); o.putpalette(pp); o.save(G+f'comic-{name}.png',optimize=True,transparency=0)
    else: savep(im,G+f'comic-{name}.png')
    import os; print(os.path.getsize(G+f'comic-{name}.png')); json.dump(dict(w=W,h=H,q=q,p=out),open(f'/tmp/comic-{name}.json','w'),separators=(',',':')); print(open(f'/tmp/comic-{name}.json').read())
write('tower')
