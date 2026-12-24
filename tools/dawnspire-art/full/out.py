# every picture of a moment, cut into sheets, with a note of what goes where: python3 out.py -> assets/img/game/moment-tower-<n>.png and the notes for comic.js
import json; from kit import *; from exact import savep,trimpack
G='/home/claude/benemdon.github.io/assets/img/game/'
def few(I,n=255):
    a=np.asarray(I).copy(); a[a[...,3]<128]=0; a[a[...,3]>=128,3]=255; I=Image.fromarray(a); u=len(np.unique(a.view(np.uint32)))
    if u<=256: return I
    q=I.convert('RGB').quantize(n,Image.MEDIANCUT,dither=0,kmeans=2).convert('RGBA'); b=np.asarray(q).copy(); b[...,3]=a[...,3]; b[a[...,3]==0]=0; return Image.fromarray(b)
def sheet(name,layers):
    """layers: name -> list of pictures"""
    fr=[]; ix={}
    for k,L in layers.items(): ix[k]=list(range(len(fr),len(fr)+len(L))); fr+=[l if isinstance(l,Image.Image) else l.im() for l in L]
    S,q=trimpack(fr,960); S=few(S); f=f'{G}moment-{name}.png'; savep(S,f); import os; print(name,S.size,os.path.getsize(f)//1024,'KB'); return {k:[q[i] for i in v] for k,v in ix.items()}
def stars(s,n=60,ymax=230):
    a=s.a.astype(int); b=a[...,:3].sum(2); P=[(x,y) for y in range(4,ymax) for x in range(2,W-2) if b[y,x]>680 and b[y,x+1]<560 and b[y,x-1]<560 and b[y+1,x]<560]; random.Random(1).shuffle(P); return P[:n]
def run(id,G):
    """python3 <moment>.py for all of its pictures, or python3 <moment>.py 2 for one"""
    from concurrent.futures import ProcessPoolExecutor
    F=f'/home/claude/work/map/full/{id}.json'; w=[int(v)-1 for v in sys.argv[1:]] or range(len(G)); R=json.load(open(F)) if len(sys.argv)>1 else [0]*len(G)
    with ProcessPoolExecutor(4) as E:
        for i,f in [(i,E.submit(G[i])) for i in w]: R[i]=f.result()
    json.dump(R,open(F,'w'),default=float)
